from __future__ import annotations

import ast
import math
import random
from dataclasses import dataclass
from typing import Callable, Iterable


DOMAIN = (-1.0, 1.0)
DEFAULT_SAMPLES = 161
CONSTANT_NAMES = {"x", "pi", "e", "tau", "phi"}
MAX_EXPRESSION_LENGTH = 300
# samples * units * epochs: keeps one request to roughly ten seconds of pure-Python work.
MAX_TRAINING_WORK = 40_000_000
FUNCTION_NAMES = {
    "sin", "cos", "tan", "sinh", "cosh", "tanh", "asin", "acos", "atan",
    "exp", "log", "ln", "log10", "abs", "sqrt", "cbrt", "sigmoid",
    "min", "max",
}


class ExpressionError(ValueError):
    """Raised when a target expression is invalid or not finite on the domain."""


def _sigmoid(value: float) -> float:
    return 1.0 / (1.0 + math.exp(-max(-40.0, min(40.0, value))))


def _softplus(value: float) -> float:
    if value > 20.0:
        return value
    return math.log1p(math.exp(value))


def _gelu(value: float) -> float:
    """The common tanh approximation to the Gaussian error linear unit."""
    scale = math.sqrt(2.0 / math.pi)
    inner = scale * (value + 0.044715 * value ** 3)
    return 0.5 * value * (1.0 + math.tanh(inner))


def _gelu_derivative(input_value: float) -> float:
    scale = math.sqrt(2.0 / math.pi)
    inner = scale * (input_value + 0.044715 * input_value ** 3)
    hyperbolic_tangent = math.tanh(inner)
    inner_derivative = scale * (1.0 + 3.0 * 0.044715 * input_value ** 2)
    return 0.5 * (1.0 + hyperbolic_tangent) + 0.5 * input_value * (1.0 - hyperbolic_tangent ** 2) * inner_derivative


FUNCTIONS: dict[str, Callable[..., float]] = {
    "sin": math.sin,
    "cos": math.cos,
    "tan": math.tan,
    "sinh": math.sinh,
    "cosh": math.cosh,
    "tanh": math.tanh,
    "asin": math.asin,
    "acos": math.acos,
    "atan": math.atan,
    "exp": math.exp,
    "log": math.log,
    "ln": math.log,
    "log10": math.log10,
    "abs": abs,
    "sqrt": math.sqrt,
    "cbrt": lambda value: math.copysign(abs(value) ** (1.0 / 3.0), value),
    "sigmoid": _sigmoid,
}


class Expression:
    def __init__(self, source: str) -> None:
        self.source = source.strip().lower().replace("π", "pi").replace("^", "**")
        if not self.source:
            raise ExpressionError("Expression is empty")
        if len(self.source) > MAX_EXPRESSION_LENGTH:
            raise ExpressionError("Expression is too long")
        try:
            tree = ast.parse(self.source, mode="eval")
        except (SyntaxError, ValueError, RecursionError, MemoryError) as error:
            raise ExpressionError("Invalid expression") from error
        self.tree = tree.body
        try:
            self._validate(self.tree)
        except RecursionError as error:
            raise ExpressionError("Expression is too complex") from error

    def _validate(self, node: ast.AST) -> None:
        if isinstance(node, ast.Constant):
            if isinstance(node.value, bool) or not isinstance(node.value, (int, float)):
                raise ExpressionError("Only numeric constants are allowed")
            return
        if isinstance(node, ast.Name):
            # Function names are only valid as calls such as sin(x), never as bare values.
            if node.id not in CONSTANT_NAMES:
                raise ExpressionError(f"Unknown name: {node.id}")
            return
        if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Sub, ast.Mult, ast.Div, ast.Pow)):
            self._validate(node.left)
            self._validate(node.right)
            return
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
            self._validate(node.operand)
            return
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in FUNCTION_NAMES:
            if node.keywords or (node.func.id in {"min", "max"} and len(node.args) != 2) or (node.func.id not in {"min", "max"} and len(node.args) != 1):
                raise ExpressionError(f"{node.func.id} has the wrong number of arguments")
            for argument in node.args:
                self._validate(argument)
            return
        raise ExpressionError("Unsupported expression")

    def _evaluate(self, node: ast.AST, x: float) -> float:
        if isinstance(node, ast.Constant):
            return float(node.value)
        if isinstance(node, ast.Name):
            return {"x": x, "pi": math.pi, "e": math.e, "tau": math.tau, "phi": (1.0 + math.sqrt(5.0)) / 2.0}[node.id]
        if isinstance(node, ast.UnaryOp):
            value = self._evaluate(node.operand, x)
            return value if isinstance(node.op, ast.UAdd) else -value
        if isinstance(node, ast.BinOp):
            left = self._evaluate(node.left, x)
            right = self._evaluate(node.right, x)
            if isinstance(node.op, ast.Add):
                return left + right
            if isinstance(node.op, ast.Sub):
                return left - right
            if isinstance(node.op, ast.Mult):
                return left * right
            if isinstance(node.op, ast.Div):
                return left / right
            result = left ** right
            if isinstance(result, complex):
                raise ArithmeticError("complex result")
            return result
        if isinstance(node, ast.Call):
            values = [self._evaluate(argument, x) for argument in node.args]
            return min(values) if node.func.id == "min" and values else max(values) if node.func.id == "max" and values else FUNCTIONS[node.func.id](*values)
        raise ExpressionError("Unsupported expression")

    def __call__(self, x: float) -> float:
        try:
            value = self._evaluate(self.tree, x)
        except (ArithmeticError, ValueError, TypeError) as error:
            raise ExpressionError("Expression is not finite here") from error
        if not math.isfinite(value):
            raise ExpressionError("Expression is not finite here")
        return value


def _activation(name: str) -> tuple[Callable[[float], float], Callable[[float, float], float]]:
    if name == "tanh":
        return math.tanh, lambda value, _input: 1.0 - value * value
    if name == "relu":
        return lambda value: max(0.0, value), lambda _value, input_value: 1.0 if input_value > 0 else 0.0
    if name == "leaky_relu":
        return lambda value: value if value > 0 else 0.01 * value, lambda _value, input_value: 1.0 if input_value > 0 else 0.01
    if name == "sigmoid":
        return _sigmoid, lambda value, _input: value * (1.0 - value)
    if name == "softplus":
        return _softplus, lambda _value, input_value: _sigmoid(input_value)
    if name == "gelu":
        return _gelu, lambda _value, input_value: _gelu_derivative(input_value)
    if name == "sine":
        return math.sin, lambda _value, input_value: math.cos(input_value)
    if name == "elu":
        return lambda value: value if value > 0 else math.expm1(value), lambda value, input_value: 1.0 if input_value > 0 else value + 1.0
    raise ValueError(f"Unsupported activation: {name}")


@dataclass
class NeuralNetwork:
    """One-hidden-layer network: f(x) = a₀ + Σ aᵢ σ(wᵢx + bᵢ)."""

    units: int
    activation: str = "tanh"
    decay: float = 0.001
    seed: int = 42
    learning_rate: float = 1.0

    def __post_init__(self) -> None:
        if not 1 <= self.units <= 128:
            raise ValueError("units must be between 1 and 128")
        if not 0.1 <= self.learning_rate <= 2:
            raise ValueError("learning_rate must be between 0.1 and 2")
        self._activate, self._derivative = _activation(self.activation)
        randomizer = random.Random(self.seed)
        self.w: list[float] = []
        self.b: list[float] = []
        self.a: list[float] = [0.0] * (self.units + 1)
        for index in range(self.units):
            center = -1.0 + (2.0 * (index + 0.5) / self.units)
            center = max(-1.0, min(1.0, center + (randomizer.random() - 0.5) * 0.035))
            if self.activation in {"relu", "leaky_relu", "elu"}:
                direction = 1.0 if index % 2 == 0 else -1.0
                self.w.append(direction)
                self.b.append(-direction * center)
            else:
                slope = (3.0, 4.5, 6.0, 8.0, 10.0, 12.0)[index % 6] * (0.96 + randomizer.random() * 0.08)
                self.w.append(slope)
                self.b.append(-slope * center)

    def features(self, x: float) -> list[float]:
        return [1.0] + [self._activate(weight * x + bias) for weight, bias in zip(self.w, self.b)]

    def predict(self, x: float) -> float:
        return sum(value * weight for value, weight in zip(self.features(x), self.a))

    @staticmethod
    def _solve(matrix: list[list[float]], vector: list[float]) -> list[float]:
        size = len(vector)
        for index in range(size):
            pivot_row = max(range(index, size), key=lambda row: abs(matrix[row][index]))
            matrix[index], matrix[pivot_row] = matrix[pivot_row], matrix[index]
            vector[index], vector[pivot_row] = vector[pivot_row], vector[index]
            pivot = matrix[index][index] or 1e-10
            for row in range(index + 1, size):
                ratio = matrix[row][index] / pivot
                for column in range(index, size):
                    matrix[row][column] -= ratio * matrix[index][column]
                vector[row] -= ratio * vector[index]
        solution = [0.0] * size
        for index in range(size - 1, -1, -1):
            remainder = vector[index] - sum(matrix[index][column] * solution[column] for column in range(index + 1, size))
            solution[index] = remainder / (matrix[index][index] or 1e-10)
        return solution

    def _fit_output_layer(self, points: list[tuple[float, float]]) -> None:
        size = self.units + 1
        matrix = [[0.0] * size for _ in range(size)]
        vector = [0.0] * size
        for x, target in points:
            row = self.features(x)
            for index in range(size):
                vector[index] += row[index] * target
                for column in range(size):
                    matrix[index][column] += row[index] * row[column]
        for index in range(size):
            matrix[index][index] += self.decay
        self.a = self._solve(matrix, vector)

    def error(self, points: Iterable[tuple[float, float]]) -> float:
        values = list(points)
        return math.sqrt(sum((self.predict(x) - target) ** 2 for x, target in values) / len(values))

    def train(self, points: list[tuple[float, float]], epochs: int) -> None:
        self._fit_output_layer(points)
        moments = {key: [0.0] * len(values) for key, values in {"a": self.a, "w": self.w, "b": self.b}.items()}
        second = {key: [0.0] * len(values) for key, values in {"a": self.a, "w": self.w, "b": self.b}.items()}
        best = (self.error(points), self.a[:], self.w[:], self.b[:])
        rates = {"a": 0.018, "hidden": 0.006 if self.activation in {"relu", "leaky_relu", "elu"} else 0.012}
        beta1, beta2, epsilon = 0.9, 0.999, 1e-8

        for epoch in range(1, epochs + 1):
            gradients = {"a": [0.0] * (self.units + 1), "w": [0.0] * self.units, "b": [0.0] * self.units}
            for x, target in points:
                pre = [weight * x + bias for weight, bias in zip(self.w, self.b)]
                hidden = [self._activate(value) for value in pre]
                prediction = self.a[0] + sum(value * weight for value, weight in zip(hidden, self.a[1:]))
                error = prediction - target
                gradients["a"][0] += error
                for index, value in enumerate(hidden):
                    gradients["a"][index + 1] += error * value
                    hidden_gradient = error * self.a[index + 1] * self._derivative(value, pre[index])
                    gradients["w"][index] += hidden_gradient * x
                    gradients["b"][index] += hidden_gradient

            for key, values in (("a", self.a), ("w", self.w), ("b", self.b)):
                rate = (rates["a"] if key == "a" else rates["hidden"]) * self.learning_rate
                for index, value in enumerate(values):
                    gradient = gradients[key][index] * (2.0 / len(points)) + self.decay * value
                    moments[key][index] = beta1 * moments[key][index] + (1.0 - beta1) * gradient
                    second[key][index] = beta2 * second[key][index] + (1.0 - beta2) * gradient * gradient
                    first_hat = moments[key][index] / (1.0 - beta1**epoch)
                    second_hat = second[key][index] / (1.0 - beta2**epoch)
                    values[index] -= rate * first_hat / (math.sqrt(second_hat) + epsilon)

            current = self.error(points)
            if current < best[0]:
                best = (current, self.a[:], self.w[:], self.b[:])
        _, self.a, self.w, self.b = best

    def as_dict(self) -> dict[str, object]:
        return {"units": self.units, "activation": self.activation, "w": self.w, "b": self.b, "a": self.a}


def fit_expression(expression: str, *, units: int = 24, epochs: int = 400, activation: str = "tanh", decay: float = 0.001, samples: int = DEFAULT_SAMPLES, seed: int = 42, learning_rate: float = 1.0) -> dict[str, object]:
    """Evaluate a target function, train a network, and return JSON-safe data."""
    if samples < 2 or samples > 1000:
        raise ValueError("samples must be between 2 and 1000")
    if epochs < 1 or epochs > 5000:
        raise ValueError("epochs must be between 1 and 5000")
    if decay < 0 or decay > 1:
        raise ValueError("decay must be between 0 and 1")
    if not 0.1 <= learning_rate <= 2:
        raise ValueError("learning_rate must be between 0.1 and 2")
    if samples * max(units, 1) * epochs > MAX_TRAINING_WORK:
        raise ValueError("samples × units × epochs is too large; reduce the units or the training passes")
    target = Expression(expression)
    points = []
    for index in range(samples):
        x = DOMAIN[0] + (DOMAIN[1] - DOMAIN[0]) * index / (samples - 1)
        points.append((x, target(x)))
    model = NeuralNetwork(units=units, activation=activation, decay=decay, learning_rate=learning_rate, seed=seed)
    model.train(points, epochs)
    errors = [abs(model.predict(x) - y) for x, y in points]
    return {
        "model": model.as_dict(),
        "points": [{"x": x, "y": y} for x, y in points],
        "metrics": {
            "rmse": model.error(points),
            "maxError": max(errors),
            "parameters": model.units * 3 + 1,
        },
    }


__all__ = ["ExpressionError", "NeuralNetwork", "fit_expression"]