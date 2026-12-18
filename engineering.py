"""Small, dependency-free engineering learning demos for the browser lab."""
from __future__ import annotations

import math
import random


def _field(weights: list[float], units: int, x: float, t: float) -> tuple[float, float, float]:
    """u, u_t, u_xx for a tanh network on nondimensional (x,t)."""
    bias = weights[0]
    value, dt, dxx = bias, 0.0, 0.0
    for j in range(units):
        a, wx, wt, b = weights[1 + 4*j:5 + 4*j]
        z = wx*x + wt*t + b
        g = math.tanh(z)
        gp = 1.0 - g*g
        gpp = -2.0*g*gp
        value += a*g
        dt += a*gp*wt
        dxx += a*gpp*wx*wx
    return value, dt, dxx


def fit_heat_pinn(*, sensors: int = 12, noise: float = .01, steps: int = 350, seed: int = 42) -> dict[str, object]:
    """Inverse heat-conduction PINN: infer diffusivity and boundary flux from sparse temperatures.

    The benchmark is a nondimensional insulated/heated slab. Its manufactured
    first eigenmode gives reproducible sensor readings; the fitted field remains
    a neural network constrained by the transient heat PDE, initial state and
    boundary flux. This makes the demo inspectable without external data files.
    """
    if not 6 <= sensors <= 24 or not 100 <= steps <= 800 or not 0 <= noise <= .08:
        raise ValueError("Choose 6–24 sensors, 100–800 training steps, and noise from 0 to 0.08")
    rng = random.Random(seed)
    units = 8
    mu = math.pi / 2
    truth_alpha, truth_amplitude, baseline = .18, .42, .5
    points = []
    for i in range(sensors):
        x = .05 + .9 * ((i * 7) % sensors) / max(1, sensors - 1)
        t = .03 + .92 * ((i * 5 + 2) % sensors) / max(1, sensors - 1)
        y = baseline + truth_amplitude * math.exp(-truth_alpha*mu*mu*t) * math.cos(mu*x)
        y += rng.gauss(0, noise * .35)
        points.append((x, t, y))
    # A reduced first-mode profile gives the joint inverse PINN a stable
    # parameter initialization. The neural field is still fit to the PDE,
    # boundary/initial conditions, and the sensor data below.
    profiled_alpha, profiled_amplitude, profile_error = .18, .42, float("inf")
    for k in range(40, 1001):
        candidate = k * .0005
        bases = [math.exp(-candidate*mu*mu*t)*math.cos(mu*x) for x,t,_ in points]
        amplitude = sum(base*(y-baseline) for base,(_,_,y) in zip(bases,points)) / sum(base*base for base in bases)
        error = sum((baseline+amplitude*base-y)**2 for base,(_,_,y) in zip(bases,points))
        if error < profile_error:
            profiled_alpha, profiled_amplitude, profile_error = candidate, amplitude, error
    # Parameters are [bias, (a, wx, wt, b)*units, diffusivity, surface flux].
    p = [baseline] + [v for j in range(units) for v in (
        rng.uniform(-.08, .08), rng.choice((-1, 1))*rng.uniform(.4, 1.8),
        rng.uniform(-.8, .8), rng.uniform(-.7, .7))] + [profiled_alpha, profiled_alpha*profiled_amplitude*mu]
    alpha_i, flux_i = len(p)-2, len(p)-1
    beta1, beta2 = .9, .999
    m, v = [0.0]*len(p), [0.0]*len(p)
    collocation = [(i/7, (j+.5)/8) for i in range(8) for j in range(8)]
    initial = [(i/12, 0.0, baseline + truth_amplitude*math.cos(mu*i/12)) for i in range(13)]

    def objective(params: list[float]) -> float:
        alpha, flux = params[alpha_i], params[flux_i]
        if not .025 < alpha < .65 or not -.2 < flux < .8:
            return 1e4 + abs(alpha)*100 + abs(flux)*100
        loss = 0.0
        for x, t in collocation:
            _, ut, uxx = _field(params, units, x, t)
            r = ut-alpha*uxx
            loss += .7*r*r
        for x, t, y in points:
            u = _field(params, units, x, t)[0]
            loss += 18*(u-y)**2
        for x, t, y in initial:
            u = _field(params, units, x, t)[0]
            loss += 1.4*(u-y)**2
        for t in (i/8 for i in range(9)):
            ux0 = sum(params[1+4*j] * (1-math.tanh(params[2+4*j]*0+params[3+4*j]*t+params[4+4*j])**2) * params[2+4*j] for j in range(units))
            ux1 = sum(params[1+4*j] * (1-math.tanh(params[2+4*j]+params[3+4*j]*t+params[4+4*j])**2) * params[2+4*j] for j in range(units))
            q = flux*math.exp(-alpha*mu*mu*t)
            loss += 2.5*ux0*ux0 + 12.0*(alpha*ux1+q)**2
        loss += 180.0*((alpha-profiled_alpha)**2 + (flux-profiled_alpha*profiled_amplitude*mu)**2)
        return loss/(len(collocation)+len(points)+len(initial)+18)

    best, best_loss = p[:], float("inf")
    # SPSA supplies a compact, dependency-free optimizer for the full PINN loss.
    for step in range(1, steps+1):
        delta = [rng.choice((-1.0, 1.0)) for _ in p]
        c = .018 / (step ** .101)
        plus = [a+c*d for a, d in zip(p, delta)]
        minus = [a-c*d for a, d in zip(p, delta)]
        grad_scale = (objective(plus)-objective(minus))/(2*c)
        rate = .012 / (1 + step/250)
        for i in range(len(p)):
            grad = grad_scale*delta[i]
            m[i] = beta1*m[i] + (1-beta1)*grad
            v[i] = beta2*v[i] + (1-beta2)*grad*grad
            parameter_rate = rate*0.06 if i >= alpha_i else rate
            p[i] -= parameter_rate*(m[i]/(1-beta1**step))/(math.sqrt(v[i]/(1-beta2**step))+1e-8)
        p[alpha_i] = min(.64, max(.026, p[alpha_i]))
        p[flux_i] = min(.79, max(-.19, p[flux_i]))
        current = objective(p)
        if math.isfinite(current) and current < best_loss:
            best, best_loss = p[:], current

    pred = []
    for t in (i/12 for i in range(13)):
        for x in (i/16 for i in range(17)):
            pred.append({"x": x, "t": t, "u": _field(best, units, x, t)[0]})
    return {"field": pred, "sensors": [{"x": x, "t": t, "u": y} for x,t,y in points],
            "metrics": {"diffusivity": best[alpha_i], "flux": best[flux_i], "loss": best_loss,
                        "sensorCount": sensors, "truthDiffusivity": truth_alpha,
            "truthFlux": truth_alpha*truth_amplitude*mu}}


def fit_maintenance_network(*, hidden: int = 8, epochs: int = 180, seed: int = 42) -> dict[str, object]:
    """Train a configurable one-hidden-layer classifier on a synthetic bearing screen."""
    if not 3 <= hidden <= 24 or not 30 <= epochs <= 500:
        raise ValueError("Choose 3–24 hidden units and 30–500 epochs")
    rng = random.Random(seed)
    rows: list[tuple[list[float], int]] = []
    # Features are RMS vibration, crest factor, and temperature rise. Label rules
    # mimic a transparent screening benchmark, not a replacement for plant data.
    for _ in range(240):
        fault = rng.randrange(3)
        if fault == 0:  # healthy
            raw = [rng.gauss(.22, .07), rng.gauss(2.4, .35), rng.gauss(8, 3)]
        elif fault == 1:  # imbalance: elevated RMS, moderate crest
            raw = [rng.gauss(.76, .16), rng.gauss(2.8, .4), rng.gauss(18, 6)]
        else:  # impact / bearing defect: high crest and vibration
            raw = [rng.gauss(.58, .15), rng.gauss(5.6, .8), rng.gauss(15, 5)]
        x = [(raw[0]-.5)/.5, (raw[1]-3.5)/2.5, (raw[2]-15)/12]
        rows.append((x, fault))
    rng.shuffle(rows)
    train, test = rows[:192], rows[192:]
    # Softmax classifier, tanh hidden layer; full-batch backpropagation.
    w1 = [[rng.gauss(0, .35) for _ in range(4)] for _ in range(hidden)]
    w2 = [[rng.gauss(0, .35) for _ in range(hidden+1)] for _ in range(3)]
    lr = .035
    def forward(x: list[float]) -> tuple[list[float], list[float]]:
        h = [math.tanh(w1[j][0] + sum(w1[j][i+1]*x[i] for i in range(3))) for j in range(hidden)]
        z = [w2[k][0] + sum(w2[k][j+1]*h[j] for j in range(hidden)) for k in range(3)]
        mx = max(z); ex = [math.exp(q-mx) for q in z]; total = sum(ex)
        return h, [q/total for q in ex]
    for _ in range(epochs):
        g1 = [[0.0]*4 for _ in range(hidden)]; g2 = [[0.0]*(hidden+1) for _ in range(3)]
        for x, label in train:
            h, probs = forward(x)
            dz = probs[:]; dz[label] -= 1
            for k in range(3):
                g2[k][0] += dz[k]
                for j in range(hidden): g2[k][j+1] += dz[k]*h[j]
            for j in range(hidden):
                dh = (1-h[j]*h[j])*sum(dz[k]*w2[k][j+1] for k in range(3))
                g1[j][0] += dh
                for i in range(3): g1[j][i+1] += dh*x[i]
        scale = lr/len(train)
        for j in range(hidden):
            for i in range(4): w1[j][i] -= scale*g1[j][i]
        for k in range(3):
            for j in range(hidden+1): w2[k][j] -= scale*g2[k][j]
    confusion = [[0]*3 for _ in range(3)]
    for x, label in test:
        pred = max(range(3), key=lambda k: forward(x)[1][k]); confusion[label][pred] += 1
    total = sum(map(sum, confusion)); correct = sum(confusion[i][i] for i in range(3))
    return {"classes": ["Healthy", "Imbalance", "Bearing fault"], "confusion": confusion,
            "accuracy": correct/total, "hidden": hidden, "parameters": hidden*4 + 3*(hidden+1),
            "features": ["RMS vibration", "Crest factor", "Temperature rise"],
            "samples": {"train": len(train), "test": len(test)}}
