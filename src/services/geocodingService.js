const axios = require('axios');
const { Pincode } = require('../models');

async function getCoordinates(pincode, country = 'IN') {
  const cached = await Pincode.findOne({ where: { pincode } });
  if (cached) {
    return {
      id: cached.id,
      latitude: parseFloat(cached.latitude),
      longitude: parseFloat(cached.longitude),
      city: cached.city,
      country: cached.country,
      source: 'cache',
    };
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) throw new Error('OPENWEATHER_API_KEY is not configured');

  const response = await axios.get('http://api.openweathermap.org/geo/1.0/zip', {
    params: { zip: `${pincode},${country}`, appid: apiKey },
  });

  const { lat, lon, name } = response.data;

  const record = await Pincode.create({
    pincode,
    latitude: lat,
    longitude: lon,
    city: name || null,
    country,
  });

  return {
    id: record.id,
    latitude: lat,
    longitude: lon,
    city: name || null,
    country,
    source: 'api',
  };
}

module.exports = { getCoordinates };
