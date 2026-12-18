"""Compact, reproducible benchmark observations for the PINN studio."""
from __future__ import annotations

import math


def builtin_data(problem: str) -> tuple[list[tuple[float, float, float]], float]:
    if problem == "heat":
        diffusivity = .12
        wave = math.pi / 2
        rows = [(x, t, math.sin(wave*(x+1))*math.exp(-diffusivity*wave**2*t))
                for t in (i/12 for i in range(13))
                for x in (-1+2*i/16 for i in range(17))]
        return rows, diffusivity
    if problem == "transport":
        diffusivity, velocity, wave = .025, .3, math.pi
        rows = [(x, t, math.sin(wave*(x+1-velocity*t))*math.exp(-diffusivity*wave**2*t))
                for t in (i/16 for i in range(17))
                for x in (-1+2*i/32 for i in range(33))]
        return rows, diffusivity
    if problem == "wave":
        speed, wave = .6, math.pi
        rows = [(x, t, math.cos(wave*x)*math.cos(speed*wave*t))
                for t in (i/16 for i in range(17))
                for x in (-1+2*i/32 for i in range(33))]
        return rows, speed
    if problem != "burgers":
        raise ValueError("problem must be heat, burgers, transport, or wave")
    # Cole–Hopf transforms this periodic Burgers solution into the heat
    # equation, yielding a smooth reference field without finite-difference
    # truncation error in the inverse parameter benchmark.
    viscosity, modes, samples = .08, 256, 80
    locations = [-1+2*i/modes for i in range(modes)]
    potential = [math.exp(-math.cos(math.pi*x)/(2*math.pi*viscosity)) for x in locations]
    coefficients = [sum(potential)/modes]
    for k in range(1, samples+1):
        coefficients.append(2/modes*sum(value*math.cos(k*math.pi*x) for x,value in zip(locations,potential)))
    rows = []
    for ti in range(31):
        t = ti/100
        decay = [math.exp(-viscosity*(k*math.pi)**2*t) for k in range(samples+1)]
        for i in range(64):
            x = -1+2*i/64
            field = coefficients[0]
            derivative = 0.0
            for k in range(1,samples+1):
                angle = k*math.pi*x
                field += coefficients[k]*math.cos(angle)*decay[k]
                derivative -= coefficients[k]*k*math.pi*math.sin(angle)*decay[k]
            rows.append((x,t,-2*viscosity*derivative/field))
    return rows,viscosity
