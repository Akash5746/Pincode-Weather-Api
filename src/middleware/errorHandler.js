const axios = require('axios');

function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message);

  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    if (status === 404) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Pincode not recognised by the geocoding API. Please verify the pincode.',
      });
    }
    if (status === 401) {
      return res.status(502).json({
        error: 'Bad Gateway',
        message: 'Invalid API key. Please set a valid OPENWEATHER_API_KEY in .env.',
      });
    }
    return res.status(502).json({
      error: 'Bad Gateway',
      message: 'Failed to fetch data from the upstream weather/geocoding API.',
      details: err.response?.data?.message || err.message,
    });
  }

  return res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred.',
  });
}

module.exports = errorHandler;
