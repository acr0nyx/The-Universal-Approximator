(() => {
  'use strict';

  const PROBLEMS = new Set(['heat', 'burgers', 'transport', 'wave']);
  const ACTIVATIONS = new Set(['tanh', 'sine']);

  function seededRandom(seed) {
    let value = seed >>> 0;
    return () => {
      value += 0x6D2B79F5;
      let next = value;
      next = Math.imul(next ^ (next >>> 15), next | 1);
      next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
      return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
    };
  }

  function median(values) {
    const sorted = values.slice().sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
  }

  function validateRows(rows, label, min, max) {
    if (!Array.isArray(rows) || rows.length < min || rows.length > max) {
      throw new Error(`${label} must contain ${min}–${max} observations.`);
    }
    return rows.map((row) => {
      if (!Array.isArray(row) || row.length < 3) throw new Error(`${label} rows must contain x,t,u.`);
      const values = row.slice(0, 3).map(Number);
      if (!values.every(Number.isFinite)) throw new Error(`${label} observations must be finite numbers.`);
      if (values[0] < -1.00001 || values[0] > 1.00001 || values[1] < 0) {
        throw new Error(`${label} requires x in [−1, 1] and t ≥ 0.`);
      }
      return values;
    });
  }

  function finiteDifferenceSeed(rows, problem) {
    const xs = [...new Set(rows.map((row) => Number(row[0].toFixed(8))))].sort((a, b) => a - b);
    const ts = [...new Set(rows.map((row) => Number(row[1].toFixed(8))))].sort((a, b) => a - b);
    if (xs.length < 8 || ts.length < 4) return null;
    const dxs = xs.slice(1).map((value, i) => value - xs[i]);
    const dts = ts.slice(1).map((value, i) => value - ts[i]);
    const dx = median(dxs), dt = median(dts);
    if (dx <= 0 || dt <= 0 || dxs.some((value) => Math.abs(value - dx) > dx * .02) ||
        dts.some((value) => Math.abs(value - dt) > dt * .02)) return null;
    const grid = new Map(rows.map(([x, t, u]) => [`${Number(x.toFixed(8))},${Number(t.toFixed(8))}`, u]));
    const at = (x, t) => grid.get(`${Number(x.toFixed(8))},${Number(t.toFixed(8))}`);
    const estimates = [];
    for (const [x, t, u] of rows) {
      if (t - dt < ts[0] - 1e-7 || t + dt > ts[ts.length - 1] + 1e-7) continue;
      let xm = Number((x - dx).toFixed(8)), xp = Number((x + dx).toFixed(8));
      if (problem === 'burgers' || problem === 'transport') {
        const xmax = xs[xs.length - 1] + dx;
        if (xm < xs[0] - 1e-7) xm = Number((xmax - dx).toFixed(8));
        if (xp > xmax - 1e-7) xp = xs[0];
      }
      const um = at(xm, t), up = at(xp, t), tm = at(x, t - dt), tp = at(x, t + dt);
      if ([um, up, tm, tp].some((value) => value === undefined)) continue;
      const ux = (up - um) / (2 * dx), uxx = (up - 2 * u + um) / (dx * dx);
      if (Math.abs(uxx) < .06) continue;
      const ut = (tp - tm) / (2 * dt);
      const estimate = problem === 'burgers' ? (ut + u * ux) / uxx
        : problem === 'transport' ? (ut + .3 * ux) / uxx
          : problem === 'wave' ? (tp - 2 * u + tm) / (dt * dt * uxx)
            : ut / uxx;
      const lower = problem === 'wave' ? .0025 : .0002;
      const upper = problem === 'wave' ? .9025 : .2;
      if (Number.isFinite(estimate) && estimate > lower && estimate < upper) estimates.push(estimate);
    }
    if (estimates.length < 8) return null;
    const estimate = median(estimates);
    const estimateMad = median(estimates.map((value) => Math.abs(value - estimate)));
    if (estimateMad > Math.abs(estimate) * .35) return null;
    return Math.max(problem === 'wave' ? .0025 : .0002,
      Math.min(problem === 'wave' ? .9025 : .2, estimate));
  }

  function builtinData(problem) {
    const rows = [];
    if (problem === 'heat') {
      const diffusivity = .12, wave = Math.PI / 2;
      for (let ti = 0; ti <= 12; ti += 1) {
        for (let xi = 0; xi <= 16; xi += 1) {
          const x = -1 + 2 * xi / 16, t = ti / 12;
          rows.push([x, t, Math.sin(wave * (x + 1)) * Math.exp(-diffusivity * wave ** 2 * t)]);
        }
      }
      return { rows, referenceParameter: diffusivity };
    }
    if (problem === 'transport') {
      const diffusivity = .025, velocity = .3, wave = Math.PI;
      for (let ti = 0; ti <= 16; ti += 1) {
        for (let xi = 0; xi <= 32; xi += 1) {
          const x = -1 + 2 * xi / 32, t = ti / 16;
          rows.push([x, t, Math.sin(wave * (x + 1 - velocity * t)) * Math.exp(-diffusivity * wave ** 2 * t)]);
        }
      }
      return { rows, referenceParameter: diffusivity };
    }
    if (problem === 'wave') {
      const speed = .6, wave = Math.PI;
      for (let ti = 0; ti <= 16; ti += 1) {
        for (let xi = 0; xi <= 32; xi += 1) {
          const x = -1 + 2 * xi / 32, t = ti / 16;
          rows.push([x, t, Math.cos(wave * x) * Math.cos(speed * wave * t)]);
        }
      }
      return { rows, referenceParameter: speed };
    }
    if (problem !== 'burgers') throw new Error('Choose heat, burgers, transport, or wave.');
    const viscosity = .08, modes = 256, samples = 80;
    const locations = Array.from({ length: modes }, (_, i) => -1 + 2 * i / modes);
    const potential = locations.map((x) => Math.exp(-Math.cos(Math.PI * x) / (2 * Math.PI * viscosity)));
    const coefficients = [potential.reduce((sum, value) => sum + value, 0) / modes];
    for (let k = 1; k <= samples; k += 1) {
      coefficients.push(2 / modes * potential.reduce((sum, value, i) =>
        sum + value * Math.cos(k * Math.PI * locations[i]), 0));
    }
    for (let ti = 0; ti <= 30; ti += 1) {
      const t = ti / 100;
      const decay = coefficients.map((_value, k) => Math.exp(-viscosity * (k * Math.PI) ** 2 * t));
      for (let i = 0; i < 64; i += 1) {
        const x = -1 + 2 * i / 64;
        let field = coefficients[0], derivative = 0;
        for (let k = 1; k <= samples; k += 1) {
          const angle = k * Math.PI * x;
          field += coefficients[k] * Math.cos(angle) * decay[k];
          derivative -= coefficients[k] * k * Math.PI * Math.sin(angle) * decay[k];
        }
        rows.push([x, t, -2 * viscosity * derivative / field]);
      }
    }
    return { rows, referenceParameter: viscosity };
  }

  async function fitInversePinn(options, onProgress = () => {}) {
    const {
      problem, training, validation = null, validationPercent = 20, width = 32, epochs = 1200,
      learningRate = .008, activation = 'tanh', seed = 42, referenceParameter = null
    } = options;
    if (!PROBLEMS.has(problem)) throw new Error('Choose heat, burgers, transport, or wave.');
    if (!Number.isInteger(width) || width < 4 || width > 48 || !Number.isInteger(epochs) || epochs < 50 || epochs > 1200) {
      throw new Error('Choose 4–48 hidden units and 50–1200 epochs.');
    }
    if (!Number.isFinite(learningRate) || learningRate < .0001 || learningRate > .02) {
      throw new Error('Learning rate must be between 0.0001 and 0.02.');
    }
    if (!Number.isInteger(validationPercent) || validationPercent < 10 || validationPercent > 40) {
      throw new Error('Validation split must be 10–40 percent.');
    }
    if (!Number.isInteger(seed) || seed < 0 || seed > 2147483647) throw new Error('Seed must be an integer from 0 to 2147483647.');
    if (!ACTIVATIONS.has(activation)) throw new Error('PINN activation must be tanh or sine.');
    if (referenceParameter !== null && (!Number.isFinite(referenceParameter) || referenceParameter <= 0)) {
      throw new Error('Reference parameter must be a positive finite number.');
    }

    let trainRows = validateRows(training, 'Training data', 12, 10000);
    const seedCoefficient = finiteDifferenceSeed(trainRows, problem);
    const rng = seededRandom(seed);
    let validationRows, splitUsed = false;
    if (validation !== null) {
      validationRows = validateRows(validation, 'Validation data', 1, 10000);
    } else {
      const shuffled = trainRows.slice();
      for (let i = shuffled.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      const count = Math.max(1, Math.round(shuffled.length * validationPercent / 100));
      validationRows = shuffled.slice(0, count);
      trainRows = shuffled.slice(count);
      splitUsed = true;
    }
    if (trainRows.length < 8) throw new Error('Training and validation data need at least 8 training rows.');

    const minTime = Math.min(...trainRows.map((row) => row[1]));
    const maxTime = Math.max(...trainRows.map((row) => row[1]));
    const timeScale = Math.max(maxTime - minTime, 1e-6);
    const targets = trainRows.map((row) => row[2]);
    const targetMedian = median(targets);
    const targetMad = median(targets.map((value) => Math.abs(value - targetMedian)));
    const targetScale = Math.max(1e-6, 2.5 * targetMad, .01 * Math.abs(targetMedian));
    let huberDelta = targetScale * .005;
    const coefficientMin = problem === 'wave' ? .0025 : .0002;
    const coefficientMax = problem === 'wave' ? .9025 : .1998;
    const initialCoefficient = seedCoefficient === null ? (problem === 'wave' ? .36 : .03) : seedCoefficient;
    const fraction = Math.max(.001, Math.min(.999,
      (initialCoefficient - coefficientMin) / (coefficientMax - coefficientMin)));

    const parameterCount = width * 4 + 2;
    const outputBiasIndex = width * 4;
    const rawCoefficientIndex = outputBiasIndex + 1;
    const parameters = new Float64Array(parameterCount);
    const firstBound = activation === 'sine' ? Math.PI : Math.sqrt(6 / (width + 2));
    const lastBound = Math.sqrt(6 / (width + 1));
    for (let j = 0; j < width; j += 1) {
      const offset = j * 4;
      parameters[offset] = (rng() * 2 - 1) * firstBound;
      parameters[offset + 1] = (rng() * 2 - 1) * firstBound;
      parameters[offset + 2] = activation === 'sine' ? (rng() * 2 - 1) * Math.PI : 0;
      parameters[offset + 3] = (rng() * 2 - 1) * lastBound;
    }
    parameters[rawCoefficientIndex] = Math.log(fraction / (1 - fraction));

    const firstMoment = new Float64Array(parameterCount), secondMoment = new Float64Array(parameterCount);
    let step = 0, bestScore = Infinity, bestLoss = Infinity, bestParameter = initialCoefficient;
    let bestParameters = parameters.slice();
    const beta1 = .9, beta2 = .999, epsilon = 1e-8;
    const collocationCount = 192, boundaryCount = 20;
    const collocation = Array.from({ length: collocationCount }, (_, i) => {
      const index = i + Math.floor(rng() * 4096) + 1;
      const radicalInverse = (value, base) => {
        let result = 0, factor = 1 / base, remaining = value;
        while (remaining > 0) {
          result += (remaining % base) * factor;
          remaining = Math.floor(remaining / base);
          factor /= base;
        }
        return result;
      };
      return [2 * radicalInverse(index, 2) - 1, radicalInverse(index, 3)];
    });

    const coefficient = () => {
      const raw = parameters[rawCoefficientIndex];
      const sigmoid = 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, raw))));
      return coefficientMin + (coefficientMax - coefficientMin) * sigmoid;
    };
    const coefficientDerivative = () => {
      const value = coefficient();
      return (value - coefficientMin) * (coefficientMax - value) / (coefficientMax - coefficientMin);
    };
    function evaluate(x, time) {
      const tau = (time - minTime) / timeScale;
      let value = parameters[outputBiasIndex], ux = 0, utau = 0, uxx = 0, utta = 0;
      const features = new Array(width);
      for (let j = 0; j < width; j += 1) {
        const offset = j * 4, wx = parameters[offset], wt = parameters[offset + 1];
        const z = wx * x + wt * tau + parameters[offset + 2];
        const h = activation === 'sine' ? Math.sin(z) : Math.tanh(z);
        const hp = activation === 'sine' ? Math.cos(z) : 1 - h * h;
        const hpp = activation === 'sine' ? -h : -2 * h * hp;
        const hppp = activation === 'sine' ? -hp : -2 * hp * hp - 2 * h * hpp;
        const a = parameters[offset + 3];
        features[j] = { h, hp, hpp, hppp, wx, wt, a, x, tau };
        value += a * h;
        ux += a * hp * wx;
        utau += a * hp * wt;
        uxx += a * hpp * wx * wx;
        utta += a * hpp * wt * wt;
      }
      return { value, ux, ut: utau / timeScale, uxx, utt: utta / (timeScale * timeScale), features };
    }
    function residualDerivative(du, dux, dut, duxx, dutt, point, currentCoefficient) {
      if (problem === 'heat') return dut - currentCoefficient * duxx;
      if (problem === 'transport') return dut + .3 * dux - currentCoefficient * duxx;
      if (problem === 'burgers') return dut + du * point.ux + point.value * dux - currentCoefficient * duxx;
      return dutt - currentCoefficient * duxx;
    }
    function addPdeGradient(gradient, point, residual, scale) {
      const currentCoefficient = coefficient();
      for (let j = 0; j < width; j += 1) {
        const feature = point.features[j], { h, hp, hpp, hppp, wx, wt, a, x, tau } = feature;
        const offset = j * 4;
        const variants = [
          [a * hp * x, a * (hpp * x * wx + hp), a * hpp * x * wt,
            a * (hppp * x * wx * wx + 2 * hpp * wx), a * hppp * x * wt * wt],
          [a * hp * tau, a * hpp * tau * wx, a * (hpp * tau * wt + hp),
            a * hppp * tau * wx * wx, a * (hppp * tau * wt * wt + 2 * hpp * wt)],
          [a * hp, a * hpp * wx, a * hpp * wt, a * hppp * wx * wx, a * hppp * wt * wt],
          [h, hp * wx, hp * wt, hpp * wx * wx, hpp * wt * wt]
        ];
        for (let k = 0; k < variants.length; k += 1) {
          const [du, dux, dut, duxx, dutt] = variants[k];
          const derivative = residualDerivative(du, dux, dut / timeScale,
            duxx, dutt / (timeScale * timeScale), point, currentCoefficient);
          gradient[offset + k] += scale * 2 * residual * derivative;
        }
      }
      gradient[outputBiasIndex] += scale * 2 * residual * residualDerivative(1, 0, 0, 0, 0, point, currentCoefficient);
      const dCoefficient = coefficientDerivative();
      gradient[rawCoefficientIndex] += scale * 2 * residual * (-dCoefficient * point.uxx);
    }
    function huber(residual) {
      return Math.abs(residual) <= huberDelta
        ? { loss: .5 * residual * residual, gradient: residual }
        : { loss: huberDelta * (Math.abs(residual) - .5 * huberDelta), gradient: Math.sign(residual) * huberDelta };
    }
    function lossFor(rows) {
      let loss = 0;
      rows.forEach(([x, time, target]) => {
        const difference = evaluate(x, time).value - target;
        loss += huber(difference).loss;
      });
      return loss / rows.length;
    }

    for (let epoch = 1; epoch <= epochs; epoch += 1) {
      const gradient = new Float64Array(parameterCount);
      const batch = trainRows.length > 768
        ? Array.from({ length: 768 }, () => trainRows[Math.floor(rng() * trainRows.length)])
        : trainRows;
      const observedBatch = batch.map(([x, time, target]) => {
        const point = evaluate(x, time);
        return { point, target, residual: point.value - target };
      });
      const residualMedian = median(observedBatch.map((item) => item.residual));
      const residualMad = median(observedBatch.map((item) => Math.abs(item.residual - residualMedian)));
      huberDelta = Math.max(targetScale * .005, 1.5 * 1.4826 * residualMad);
      let dataLoss = 0;
      for (const { point, target, residual } of observedBatch) {
        const robust = huber(residual);
        dataLoss += robust.loss;
        const weight = robust.gradient * 12 / batch.length;
        for (let j = 0; j < width; j += 1) {
          const feature = point.features[j], offset = j * 4;
          gradient[offset] += weight * feature.a * feature.hp * feature.x;
          gradient[offset + 1] += weight * feature.a * feature.hp * feature.tau;
          gradient[offset + 2] += weight * feature.a * feature.hp;
          gradient[offset + 3] += weight * feature.h;
        }
        gradient[outputBiasIndex] += weight;
      }
      dataLoss /= batch.length;

      let pdeLoss = 0;
      for (const [x, tau] of collocation) {
        const point = evaluate(x, minTime + tau * timeScale);
        let residual;
        if (problem === 'heat') residual = point.ut - coefficient() * point.uxx;
        else if (problem === 'transport') residual = point.ut + .3 * point.ux - coefficient() * point.uxx;
        else if (problem === 'burgers') residual = point.ut + point.value * point.ux - coefficient() * point.uxx;
        else residual = point.utt - coefficient() * point.uxx;
        pdeLoss += residual * residual;
        addPdeGradient(gradient, point, residual, 1 / collocationCount);
      }
      pdeLoss /= collocationCount;

      let boundaryLoss = 0;
      for (let i = 0; i < boundaryCount; i += 1) {
        const time = minTime + timeScale * i / (boundaryCount - 1);
        const left = evaluate(-1, time), right = evaluate(1, time);
        const pairs = problem === 'heat'
          ? [[left, 1, 'left'], [right, 1, 'right']]
          : [[left, 1, 'left'], [right, -1, 'right']];
        const addBoundary = (point, coefficientWeight, residual, useXDerivative, countLoss = true) => {
          if (countLoss) boundaryLoss += residual * residual / boundaryCount;
          for (let j = 0; j < width; j += 1) {
            const feature = point.features[j], { h, hp, hpp, wx, wt, a, x, tau } = feature;
            const offset = j * 4;
            const derivatives = [
              [a * hp * x, a * (hpp * x * wx + hp)],
              [a * hp * tau, a * hpp * tau * wx],
              [a * hp, a * hpp * wx],
              [h, hp * wx]
            ];
            for (let k = 0; k < derivatives.length; k += 1) {
              const valueDerivative = derivatives[k][useXDerivative ? 1 : 0];
              gradient[offset + k] += 6 * coefficientWeight * residual * valueDerivative / boundaryCount;
            }
          }
          gradient[outputBiasIndex] += useXDerivative ? 0 : 6 * coefficientWeight * residual / boundaryCount;
        };
        if (problem === 'heat') {
          addBoundary(left, 1, left.value, false);
          addBoundary(right, 1, right.value, false);
        } else {
          addBoundary(left, 1, left.value - right.value, false);
          addBoundary(right, -1, left.value - right.value, false, false);
          if (problem === 'transport' || problem === 'wave') {
            const derivativeResidual = left.ux - right.ux;
            addBoundary(left, 1, derivativeResidual, true);
            addBoundary(right, -1, derivativeResidual, true, false);
          }
        }
      }
      const currentCoefficient = coefficient();
      const prior = seedCoefficient === null ? 0 : 100 * (currentCoefficient - seedCoefficient) ** 2;
      if (seedCoefficient !== null) {
        gradient[rawCoefficientIndex] += 200 * (currentCoefficient - seedCoefficient) * coefficientDerivative();
      }
      const objective = 12 * dataLoss + pdeLoss + 3 * boundaryLoss + prior;
      if (!Number.isFinite(objective) || !gradient.every(Number.isFinite)) {
        throw new Error('Training diverged. Try a lower learning rate or more representative measurements.');
      }
      const gradientNorm = Math.sqrt(gradient.reduce((sum, value) => sum + value * value, 0));
      if (gradientNorm > 5) {
        const clip = 5 / gradientNorm;
        for (let i = 0; i < gradient.length; i += 1) gradient[i] *= clip;
      }
      step += 1;
      const correction1 = 1 - beta1 ** step, correction2 = 1 - beta2 ** step;
      for (let i = 0; i < parameterCount; i += 1) {
        firstMoment[i] = beta1 * firstMoment[i] + (1 - beta1) * gradient[i];
        secondMoment[i] = beta2 * secondMoment[i] + (1 - beta2) * gradient[i] ** 2;
        const rate = i === rawCoefficientIndex ? learningRate * 5 : learningRate;
        parameters[i] -= rate * (firstMoment[i] / correction1) /
          (Math.sqrt(secondMoment[i] / correction2) + epsilon);
      }
      parameters[rawCoefficientIndex] = Math.max(-12, Math.min(12, parameters[rawCoefficientIndex]));

      if (epoch === 1 || epoch % 10 === 0 || epoch === epochs) {
        const score = lossFor(validationRows);
        if (Number.isFinite(score) && score < bestScore) {
          bestScore = score;
          bestLoss = objective;
          bestParameters = parameters.slice();
          bestParameter = coefficient();
        }
        onProgress(epoch, epochs, { dataLoss, pdeLoss, boundaryLoss, parameter: currentCoefficient });
        if (epoch % 10 === 0 && epoch < epochs) await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }

    parameters.set(bestParameters);
    const bestResiduals = validationRows.map(([x, time, target]) => evaluate(x, time).value - target);
    const validationRmse = Math.sqrt(bestResiduals.reduce((sum, value) => sum + value * value, 0) / bestResiduals.length);
    const field = [];
    for (let ti = 0; ti <= 16; ti += 1) {
      const time = minTime + timeScale * ti / 16;
      for (let xi = 0; xi <= 32; xi += 1) {
        const x = -1 + 2 * xi / 32;
        field.push({ x, t: time, u: evaluate(x, time).value });
      }
    }
    const reportedParameter = problem === 'wave' ? Math.sqrt(bestParameter) : bestParameter;
    return {
      problem, field, trainingCount: trainRows.length, validationCount: validationRows.length,
      validationSplit: splitUsed,
      metrics: { parameter: reportedParameter, validationRmse, trainingLoss: bestLoss, referenceParameter },
      training: trainRows.slice(0, 1200).map(([x, t, u]) => ({ x, t, u })),
      validation: validationRows.slice(0, 1200).map(([x, t, u]) => ({ x, t, u }))
    };
  }

  window.UAPinn = { builtinData, fitInversePinn };
})();
