const axios = require('axios');
const { getWeather } = require('../../src/services/weatherService');
const { WeatherRecord } = require('../../src/models');

jest.mock('axios');
jest.mock('../../src/models', () => ({
  WeatherRecord: { findOne: jest.fn(), create: jest.fn() },
}));

const MOCK_WEATHER_API_RESPONSE = {
  data: {
    main: { temp: 28.5, feels_like: 31.2, humidity: 72 },
    weather: [{ description: 'few clouds' }],
    wind: { speed: 3.1 },
  },
};

describe('weatherService.getWeather', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.OPENWEATHER_API_KEY = 'test-key';
  });

  test('returns cached weather and skips API when record exists in DB', async () => {
    WeatherRecord.findOne.mockResolvedValue({
      temperature: '28.50',
      feels_like: '31.20',
      humidity: 72,
      description: 'few clouds',
      wind_speed: '3.10',
    });

    const result = await getWeather(1, 18.5204, 73.8567, '2020-10-15');

    expect(result.source).toBe('cache');
    expect(result.temperature).toBe(28.5);
    expect(result.humidity).toBe(72);
    expect(axios.get).not.toHaveBeenCalled();
  });

  test('calls weather API and saves to DB on cache miss', async () => {
    WeatherRecord.findOne.mockResolvedValue(null);
    axios.get.mockResolvedValue(MOCK_WEATHER_API_RESPONSE);
    WeatherRecord.create.mockResolvedValue({});

    const result = await getWeather(1, 18.5204, 73.8567, '2020-10-15');

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(axios.get).toHaveBeenCalledWith(
      'https://api.openweathermap.org/data/2.5/weather',
      expect.objectContaining({ params: expect.objectContaining({ lat: 18.5204, lon: 73.8567 }) })
    );
    expect(WeatherRecord.create).toHaveBeenCalledWith(
      expect.objectContaining({ pincode_id: 1, for_date: '2020-10-15', temperature: 28.5 })
    );
    expect(result.source).toBe('api');
    expect(result.description).toBe('few clouds');
  });

  test('throws error when OPENWEATHER_API_KEY is missing on cache miss', async () => {
    WeatherRecord.findOne.mockResolvedValue(null);
    delete process.env.OPENWEATHER_API_KEY;

    await expect(getWeather(1, 18.5204, 73.8567, '2020-10-15')).rejects.toThrow(
      'OPENWEATHER_API_KEY is not configured'
    );
  });
});
