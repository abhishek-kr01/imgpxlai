const ApiError = require('../utils/ApiError');

const TIMEOUT_MS = 45000;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function assertValidPng(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 8 || !buf.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new ApiError(502, 'CLEARBACKDROP_INVALID_PNG', 'Provider did not return a valid PNG image');
  }
}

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

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
      throw new ApiError(502, 'SOURCE_IMAGE_FETCH_FAILED', 'Failed to fetch source image');
    }
    const imgBuf = Buffer.from(await imgRes.arrayBuffer());
    const form = new FormData();
    form.append('image_file', new Blob([imgBuf], { type: 'image/png' }), 'image.png');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey,
      },
      body: form,
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (response.status === 401 || response.status === 403) {
      throw new ApiError(502, 'CLEARBACKDROP_AUTH_FAILED', 'ClearBackdrop authentication failed');
    }
    if (response.status === 429) {
      throw new ApiError(429, 'CLEARBACKDROP_RATE_LIMIT', 'ClearBackdrop rate limit exceeded');
    }
    if (!response.ok) {
      throw new ApiError(502, 'CLEARBACKDROP_FAILED', `ClearBackdrop returned status ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    let outBuffer;
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (!data.result_url) {
        throw new ApiError(502, 'CLEARBACKDROP_INVALID_RESPONSE', 'Missing result_url from ClearBackdrop');
      }
      const imgRes = await fetch(data.result_url);
      if (!imgRes.ok) {
        throw new ApiError(502, 'CLEARBACKDROP_DOWNLOAD_FAILED', 'Failed to download processed image');
      }
      outBuffer = Buffer.from(await imgRes.arrayBuffer());
    } else {
      outBuffer = Buffer.from(await response.arrayBuffer());
    }

    assertValidPng(outBuffer);
    return outBuffer;
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') {
      throw new ApiError(504, 'CLEARBACKDROP_TIMEOUT', 'ClearBackdrop request timed out');
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(502, 'CLEARBACKDROP_NETWORK_ERROR', 'Failed to reach ClearBackdrop API');
  }
}

module.exports = { removeBackgroundWithClearBackdrop };
