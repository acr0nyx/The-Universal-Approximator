# The Universal Approximator

An interactive explanation of the universal approximation theorem.

## Structure

- `index.html`, `style.css`, and `app.js` are the browser UI and visualisation.
- `neural_network.py` contains the safe expression evaluator and the complete one-hidden-layer network implementation.
- `engineering.py` retains a Python reference classifier; it is not part of the static website UI.
- `pinn.js` generates built-in heat, viscous Burgers, groundwater-transport, and structural-wave observations, and trains the inverse PINN entirely in the browser. The PINN uses analytic derivatives for the PDE residual, Adam updates, robust Huber data loss, and held-out validation.
- `pinn.py` and `pinn_torch.py` retain the Python reference implementation and tests; the website no longer calls them for PINN training.
- `ocr.js` uses the quantized TrOCR handwriting model for English and numbers, with numeric output constrained to digits and common punctuation. It denoises, thresholds, crops, and upscales images locally; no inference API receives them.
- `server.py` can serve the UI and retains optional reference API routes; the website does not call them.

## Engineering studio

- The inverse PINN accepts training and optional validation CSV files with three numeric columns: `x,t,u` (header optional), where `x` is in `[-1, 1]`, `t >= 0`, and `u` is the observed field. Files are parsed and used only in the browser. Without a validation file, the selected 10–40% split is held out before training.
- Built-in benchmark observations are generated in `pinn.js`; no PINN API endpoint or Python runtime is needed by the website. The inverse model learns viscosity, diffusivity/dispersion, or wave speed alongside the field network, minimizes the corresponding PDE residual, and reports held-out RMSE. Huber loss limits isolated outlier influence but does not guarantee recovery from arbitrary noise or poor data.
- The new groundwater case is a 1D advection-dispersion concentration field with known velocity and unknown effective dispersion. It is inspired by PINN use in groundwater flow and subsurface parameter estimation, but its periodic manufactured data are a teaching benchmark, not an aquifer model. See [Cuomo et al. (2023)](https://doi.org/10.1016/j.camwa.2023.05.036) and [Tartakovsky et al. (2020)](https://doi.org/10.1029/2019WR026731).
- The structural case is a 1D elastic wave with unknown wave speed, a compact stand-in for vibration-based structural identification. It does not model a real beam or replace finite-element analysis. PINN-based identification of structural parameters from vibration measurements is studied by [Yuan et al. (2024)](https://doi.org/10.1088/1742-6596/2647/19/192013).

The recommended inverse benchmark remains **1D viscous Burgers**, not full Navier–Stokes. It demonstrates nonlinear advection, diffusion, periodic boundaries, and unknown-viscosity recovery with a small scalar space-time dataset. Full inverse Navier–Stokes would require vector velocity/pressure observations, more boundary conditions, and substantially greater computational cost. PINNs originated as a framework for solving forward and inverse nonlinear PDE problems; see [Raissi, Perdikaris & Karniadakis (2019)](https://doi.org/10.1016/j.jcp.2018.10.045). All built-in data here are synthetic, so parameter recovery is testable but not representative of field measurements.

PINNs are most compelling when physical equations can be combined with sparse measurements to infer hidden states or parameters. They are not general replacements for finite-element or finite-volume solvers on well-specified forward problems. See also the [critical review of PINN formulation and evaluation](https://www.mdpi.com/2079-3197/14/10/242).

The UAT demonstration trains its one-hidden-layer network locally in the browser; it does not call `/api/fit` and needs no Python runtime. It exposes hidden width, epochs, activation, weight decay, learning-rate multiplier, training-point count, and random seed, with a recommended default for each. The network supports tanh, ReLU, Leaky ReLU, sigmoid, softplus, GELU, sine, and ELU activations.

The OCR tool uses [Xenova's TrOCR handwritten model](https://huggingface.co/Xenova/trocr-small-handwritten) for both English and numbers. In number mode, output is restricted to digits and common numeric punctuation. The quantized model is about 65 MB and is downloaded/cached on first use; inference runs locally in the browser. Ukrainian OCR is intentionally not offered because comparable handwritten quality is not assured. The handwriting model is MIT-licensed and Transformers.js is Apache-2.0.

## Run

```text
python server.py
```

Then open <http://127.0.0.1:8000>. The UAT fit, inverse PINN, and OCR work client-side on a static HTTP(S) host
and do not send expressions, measurements, or images to an inference API. The
TrOCR weights and Transformers.js are fetched from CDNs on first use. Python
3.10+ and the pinned requirements are only needed for the optional reference
API and Python tests.
