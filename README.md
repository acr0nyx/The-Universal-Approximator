# The Universal Approximator

An interactive explanation of the universal approximation theorem.

## Structure

- `index.html`, `style.css`, and `app.js` are the browser UI and visualisation.
- `neural_network.py` contains the safe expression evaluator and the complete one-hidden-layer network implementation.
- `server.py` serves the UI and exposes `POST /api/fit` to run training in Python.

The network supports tanh, ReLU, Leaky ReLU, sigmoid, softplus, GELU, sine, and ELU
activations.

## Run

```text
python server.py
```

Then open <http://127.0.0.1:8000>. Python 3.10+ is recommended. The server
uses only the standard library, so no package installation is required.
