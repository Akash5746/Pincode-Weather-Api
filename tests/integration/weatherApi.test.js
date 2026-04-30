const request = require('supertest');
const axios = require('axios');

jest.mock('axios');

const app = require('../../src/app');
const { sequelize, Pincode, WeatherRecord } = require('../../src/models');

const GEO_RESPONSE = { data: { lat: 18.5204, lon: 73.8567, name: 'Pune' } };
const WEATHER_RESPONSE = {
  data: {
    main: { temp: 28.5, feels_like: 31.2, humidity: 72 },
    weather: [{ description: 'few clouds' }],
    wind: { speed: 3.1 },
  },
};

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

afterEach(async () => {
  await WeatherRecord.destroy({ where: {}, truncate: true });
  await Pincode.destroy({ where: {}, truncate: true });
  jest.clearAllMocks();
});

describe('GET /api/weather — Validation', () => {
  test('400 when pincode is missing', async () => {
    const res = await request(app).get('/api/weather?for_date=2020-10-15');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Bad Request');
  });

  test('400 when for_date is missing', async () => {
    const res = await request(app).get('/api/weather?pincode=411014');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Bad Request');
  });

  test('400 when pincode is non-numeric', async () => {
    const res = await request(app).get('/api/weather?pincode=ABCDE&for_date=2020-10-15');
    expect(res.status).toBe(400);
  });

  test('400 when date format is invalid (DD-MM-YYYY)', async () => {
    const res = await request(app).get('/api/weather?pincode=411014&for_date=15-10-2020');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/weather — Caching', () => {
  test('first request calls both geocoding and weather APIs (source: api)', async () => {
    axios.get
      .mockResolvedValueOnce(GEO_RESPONSE)
      .mockResolvedValueOnce(WEATHER_RESPONSE);

    const res = await request(app).get('/api/weather?pincode=411014&for_date=2020-10-15');

    expect(res.status).toBe(200);
    expect(res.body.source).toBe('api');
    expect(res.body.pincode).toBe('411014');
    expect(res.body.for_date).toBe('2020-10-15');
    expect(res.body.weather.temperature).toBe(28.5);
    expect(res.body.location.city).toBe('Pune');
    expect(axios.get).toHaveBeenCalledTimes(2);
  });

  test('second request for same pincode+date returns from cache (source: cache, 0 API calls)', async () => {
    axios.get
      .mockResolvedValueOnce(GEO_RESPONSE)
      .mockResolvedValueOnce(WEATHER_RESPONSE);
    await request(app).get('/api/weather?pincode=411014&for_date=2020-10-15');
    jest.clearAllMocks();

    const res = await request(app).get('/api/weather?pincode=411014&for_date=2020-10-15');

    expect(res.status).toBe(200);
    expect(res.body.source).toBe('cache');
    expect(axios.get).not.toHaveBeenCalled();
  });

  test('same pincode, different date only calls weather API (geocoding skipped)', async () => {
    axios.get
      .mockResolvedValueOnce(GEO_RESPONSE)
      .mockResolvedValueOnce(WEATHER_RESPONSE);
    await request(app).get('/api/weather?pincode=411014&for_date=2020-10-15');
    jest.clearAllMocks();

    axios.get.mockResolvedValueOnce(WEATHER_RESPONSE);
    const res = await request(app).get('/api/weather?pincode=411014&for_date=2020-10-16');

    expect(res.status).toBe(200);
    expect(res.body.source).toBe('api');
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});

describe('GET /api/weather — Error Handling', () => {
  test('404 when geocoding API returns 404 (unknown pincode)', async () => {
    const notFoundErr = new Error('Not Found');
    notFoundErr.isAxiosError = true;
    notFoundErr.response = { status: 404, data: { message: 'not found' } };
    jest.spyOn(axios, 'isAxiosError').mockReturnValue(true);
    axios.get.mockRejectedValueOnce(notFoundErr);

    const res = await request(app).get('/api/weather?pincode=999999&for_date=2020-10-15');
    expect(res.status).toBe(404);
  });
});

describe('GET /health', () => {
  test('returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
