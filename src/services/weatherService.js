const axios = require('axios');
const { WeatherRecord } = require('../models');

async function getWeather(pincodeId, latitude, longitude, forDate) {
  const cached = await WeatherRecord.findOne({
    where: { pincode_id: pincodeId, for_date: forDate },
  });

  if (cached) {
    return {
      temperature: parseFloat(cached.temperature),
      feels_like: parseFloat(cached.feels_like),
      humidity: cached.humidity,
      description: cached.description,
      wind_speed: parseFloat(cached.wind_speed),
      source: 'cache',
    };
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) throw new Error('OPENWEATHER_API_KEY is not configured');

  const response = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
    params: { lat: latitude, lon: longitude, appid: apiKey, units: 'metric' },
  });

  const data = response.data;
  const weatherData = {
    temperature: data.main.temp,
    feels_like: data.main.feels_like,
    humidity: data.main.humidity,
    description: data.weather[0]?.description || '',
    wind_speed: data.wind?.speed || 0,
  };

  await WeatherRecord.create({
    pincode_id: pincodeId,
    for_date: forDate,
    ...weatherData,
    raw_response: data,
  });

  return { ...weatherData, source: 'api' };
}

module.exports = { getWeather };
