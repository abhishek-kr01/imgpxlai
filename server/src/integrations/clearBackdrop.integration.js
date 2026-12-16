const ApiError = require('../utils/ApiError');

const TIMEOUT_MS = 45000;
const MAX_RETRIES = 2;

async function removeBackgroundWithClearBackdrop(imageUrl) {
  const apiUrl = process.env.CLEARBACKDROP_API_URL;
  const apiKey = process.env.CLEARBACKDROP_API_KEY;

  if (!apiUrl || !apiKey) {
    throw new ApiError(
      503,
      'CLEARBACKDROP_NOT_CONFIGURED',
      'ClearBackdrop API credentials are not configured'
    );
  }

  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': apiKey,
        },
        body: JSON.stringify({ image_url: imageUrl }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.status >= 500 && attempt < MAX_RETRIES) {
        lastError = new ApiError(502, 'CLEARBACKDROP_SERVER_ERROR', 'ClearBackdrop temporary error');
        continue;
      }

      if (!response.ok) {
        throw new ApiError(502, 'CLEARBACKDROP_FAILED', `ClearBackdrop returned status ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (!data.result_url) {
          throw new ApiError(502, 'CLEARBACKDROP_INVALID_RESPONSE', 'Missing result_url from ClearBackdrop');
        }
        const imgRes = await fetch(data.result_url);
        if (!imgRes.ok) {
          throw new ApiError(502, 'CLEARBACKDROP_DOWNLOAD_FAILED', 'Failed to download processed image');
        }
        return Buffer.from(await imgRes.arrayBuffer());
      }

      return Buffer.from(await response.arrayBuffer());
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        lastError = new ApiError(504, 'CLEARBACKDROP_TIMEOUT', 'ClearBackdrop request timed out');
      } else if (err instanceof ApiError) {
        lastError = err;
      } else {
        lastError = new ApiError(502, 'CLEARBACKDROP_NETWORK_ERROR', 'Failed to reach ClearBackdrop API');
      }
      if (attempt >= MAX_RETRIES) {
        throw lastError;
      }
    }
  }

  throw lastError;
}

module.exports = { removeBackgroundWithClearBackdrop };
