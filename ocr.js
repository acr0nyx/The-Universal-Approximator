(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const canvas = $('#ocr-canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const output = $('#ocr-output');
  const status = $('#ocr-status');
  let drawing = false;
  let handwritingRecognizer = null;
  let handwritingRecognizerPromise = null;

  function translate(key, values = {}) {
    const message = window.uaTranslate ? window.uaTranslate(key) : key;
    return message.replace(/\{(\w+)\}/g, (_match, name) => String(values[name] ?? ''));
  }

  function setStatus(message) {
    delete status.dataset.i18n;
    status.textContent = message;
  }

  function clearCanvas() {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    output.textContent = '—';
  }

  function thresholdFor(gray) {
    const histogram = new Uint32Array(256);
    let sum = 0;
    for (const value of gray) {
      histogram[value] += 1;
      sum += value;
    }
    let backgroundWeight = 0, backgroundSum = 0, bestVariance = -1, threshold = 160;
    for (let value = 0; value < 256; value += 1) {
      backgroundWeight += histogram[value];
      if (!backgroundWeight) continue;
      const foregroundWeight = gray.length - backgroundWeight;
      if (!foregroundWeight) break;
      backgroundSum += value * histogram[value];
      const backgroundMean = backgroundSum / backgroundWeight;
      const foregroundMean = (sum - backgroundSum) / foregroundWeight;
      const variance = backgroundWeight * foregroundWeight * (backgroundMean - foregroundMean) ** 2;
      if (variance > bestVariance) {
        bestVariance = variance;
        threshold = value;
      }
    }
    return Math.max(50, Math.min(220, threshold));
  }

  function denoise(gray, width, height) {
    const filtered = new Uint8Array(gray.length);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const neighborhood = [];
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const px = Math.max(0, Math.min(width - 1, x + dx));
            const py = Math.max(0, Math.min(height - 1, y + dy));
            neighborhood.push(gray[py * width + px]);
          }
        }
        neighborhood.sort((a, b) => a - b);
        filtered[y * width + x] = neighborhood[4];
      }
    }
    return filtered;
  }

  function prepareImage() {
    const { width, height } = canvas;
    const { data } = context.getImageData(0, 0, width, height);
    const gray = new Uint8Array(width * height);
    const corners = [
      0,
      width - 1,
      (height - 1) * width,
      height * width - 1
    ];
    let cornerTone = 0;
    for (let i = 0, pixel = 0; i < data.length; i += 4, pixel += 1) {
      gray[pixel] = Math.round(data[i] * .299 + data[i + 1] * .587 + data[i + 2] * .114);
    }
    const filteredGray = denoise(gray, width, height);
    corners.forEach((index) => { cornerTone += filteredGray[index]; });
    const threshold = thresholdFor(filteredGray);
    const lightBackground = cornerTone / corners.length >= 128;
    let left = width, top = height, right = -1, bottom = -1;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const value = filteredGray[y * width + x];
        if (lightBackground ? value < threshold : value > threshold) {
          left = Math.min(left, x); top = Math.min(top, y);
          right = Math.max(right, x); bottom = Math.max(bottom, y);
        }
      }
    }
    if (right < left || bottom < top) throw new Error(translate('ocrNoText'));

    const cropWidth = right - left + 1, cropHeight = bottom - top + 1;
    const scale = Math.min(4, 180 / cropHeight);
    const padding = Math.max(20, Math.round(cropHeight * .2 * scale));
    const prepared = document.createElement('canvas');
    prepared.width = Math.ceil(cropWidth * scale) + padding * 2;
    prepared.height = Math.ceil(cropHeight * scale) + padding * 2;
    const preparedContext = prepared.getContext('2d', { willReadFrequently: true });
    preparedContext.fillStyle = '#fff';
    preparedContext.fillRect(0, 0, prepared.width, prepared.height);
    const scaledWidth = Math.ceil(cropWidth * scale), scaledHeight = Math.ceil(cropHeight * scale);
    preparedContext.drawImage(canvas, left, top, cropWidth, cropHeight, padding, padding, scaledWidth, scaledHeight);

    const image = preparedContext.getImageData(padding, padding, scaledWidth, scaledHeight);
    for (let i = 0; i < image.data.length; i += 4) {
      const value = filteredGray[(top + Math.min(cropHeight - 1, Math.floor((i / 4 / scaledWidth) / scale))) * width +
        left + Math.min(cropWidth - 1, Math.floor((i / 4) % scaledWidth / scale))];
      const ink = lightBackground ? value < threshold : value > threshold;
      const outputValue = ink ? 0 : 255;
      image.data[i] = outputValue;
      image.data[i + 1] = outputValue;
      image.data[i + 2] = outputValue;
      image.data[i + 3] = 255;
    }
    preparedContext.putImageData(image, padding, padding);
    return prepared;
  }

  async function getHandwritingRecognizer() {
    if (handwritingRecognizer) return handwritingRecognizer;
    if (!handwritingRecognizerPromise) {
      handwritingRecognizerPromise = (async () => {
        const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
        env.allowLocalModels = false;
        env.useBrowserCache = true;
        handwritingRecognizer = await pipeline('image-to-text', 'Xenova/trocr-small-handwritten', { quantized: true });
        return handwritingRecognizer;
      })().catch((error) => {
        handwritingRecognizerPromise = null;
        throw new Error(`${translate('ocrHandwritingUnavailable')} ${error.message}`);
      });
    }
    return handwritingRecognizerPromise;
  }

  function cleanNumberText(text) {
    const cleaned = text.normalize('NFKC')
      .replace(/[−–—]/g, '-')
      .replace(/[Oo]/g, '0')
      .replace(/[Il|]/g, '1')
      .replace(/[^0-9.,+\-/%:()\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\s*([.,:])\s*/g, '$1');
    if (!/\d/.test(cleaned)) throw new Error(translate('ocrNoText'));
    return cleaned;
  }

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    const point = pointerPosition(event);
    context.beginPath();
    context.moveTo(point.x, point.y);
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = 13;
    context.strokeStyle = '#172b42';
    context.lineTo(point.x + .1, point.y + .1);
    context.stroke();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drawing) return;
    const point = pointerPosition(event);
    context.lineTo(point.x, point.y);
    context.stroke();
  });
  canvas.addEventListener('pointerup', () => { drawing = false; });
  canvas.addEventListener('pointercancel', () => { drawing = false; });
  $('#ocr-clear').addEventListener('click', clearCanvas);

  $('#ocr-file').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setStatus(translate('ocrFileTooLarge'));
      event.target.value = '';
      return;
    }
    let url = '';
    try {
      const image = new Image();
      url = URL.createObjectURL(file);
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error(translate('ocrImageUnreadable')));
        image.src = url;
      });
      if (image.naturalWidth * image.naturalHeight > 20000000) throw new Error(translate('ocrImageTooLarge'));
      clearCanvas();
      const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight, 1);
      const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
      context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      setStatus(translate('ocrImageLoaded'));
    } catch (error) {
      setStatus(error.message);
    } finally {
      if (url) URL.revokeObjectURL(url);
      event.target.value = '';
    }
  });

  $('#ocr-read').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const prepared = prepareImage();
      const numberMode = $('#ocr-mode').value === 'numbers';
      setStatus(translate('ocrLoadingHandwriting'));
      const recognizer = await getHandwritingRecognizer();
      const result = await recognizer(prepared.toDataURL('image/png'), {
        max_new_tokens: numberMode ? Math.min(64, Math.max(12, Math.ceil(prepared.width / 28))) : 128,
        num_beams: 4
      });
      const generatedText = result[0].generated_text.trim();
      const text = numberMode ? cleanNumberText(generatedText) : generatedText;
      if (!text) throw new Error(translate('ocrNoText'));
      output.textContent = text;
      setStatus(translate(numberMode ? 'ocrNumbersDone' : 'ocrHandwritingDone'));
    } catch (error) {
      setStatus(error.message);
    } finally {
      button.disabled = false;
    }
  });

  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
})();
