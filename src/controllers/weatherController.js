const { getCoordinates } = require('../services/geocodingService');
const { getWeather } = require('../services/weatherService');

async function getWeatherInfo(req, res, next) {
  try {
    const { pincode, for_date } = req.query;

    if (!pincode || !for_date) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Both "pincode" and "for_date" query parameters are required.',
      });
    }
    if (!/^\d{5,6}$/.test(pincode)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: '"pincode" must be a 5 or 6 digit number.',
      });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(for_date)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: '"for_date" must be in YYYY-MM-DD format.',
      });
    }

    const location = await getCoordinates(pincode);

    const weather = await getWeather(
      location.id,
      location.latitude,
      location.longitude,
      for_date
    );

    return res.status(200).json({
      pincode,
      for_date,
      location: {
        city: location.city,
        latitude: location.latitude,
        longitude: location.longitude,
      },
      weather: {
        temperature: weather.temperature,
        feels_like: weather.feels_like,
        humidity: weather.humidity,
        description: weather.description,
        wind_speed: weather.wind_speed,
      },
      source: weather.source,
      note:
        weather.source === 'cache'
          ? 'Weather data served from database cache.'
          : 'Weather data fetched from OpenWeatherMap API (free tier: current weather).',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getWeatherInfo };
