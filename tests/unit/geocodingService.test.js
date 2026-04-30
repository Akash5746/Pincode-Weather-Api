const axios = require('axios');
const { getCoordinates } = require('../../src/services/geocodingService');
const { Pincode } = require('../../src/models');

jest.mock('axios');
jest.mock('../../src/models', () => ({
  Pincode: { findOne: jest.fn(), create: jest.fn() },
}));

const MOCK_PINCODE = '411014';
const MOCK_API_DATA = { lat: 18.5204, lon: 73.8567, name: 'Pune' };

describe('geocodingService.getCoordinates', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.OPENWEATHER_API_KEY = 'test-key';
  });

  test('returns cached data and skips API when pincode exists in DB', async () => {
    Pincode.findOne.mockResolvedValue({
      id: 1,
      pincode: MOCK_PINCODE,
      latitude: '18.5204000',
      longitude: '73.8567000',
      city: 'Pune',
      country: 'IN',
    });

    const result = await getCoordinates(MOCK_PINCODE);

    expect(result.source).toBe('cache');
    expect(result.latitude).toBe(18.5204);
    expect(result.longitude).toBe(73.8567);
    expect(axios.get).not.toHaveBeenCalled();
  });

  test('calls geocoding API and saves to DB on cache miss', async () => {
    Pincode.findOne.mockResolvedValue(null);
    axios.get.mockResolvedValue({ data: MOCK_API_DATA });
    Pincode.create.mockResolvedValue({ id: 2, ...MOCK_API_DATA });

    const result = await getCoordinates(MOCK_PINCODE);

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(axios.get).toHaveBeenCalledWith(
      'http://api.openweathermap.org/geo/1.0/zip',
      expect.objectContaining({ params: { zip: '411014,IN', appid: 'test-key' } })
    );
    expect(Pincode.create).toHaveBeenCalledWith(
      expect.objectContaining({ pincode: MOCK_PINCODE, latitude: 18.5204, longitude: 73.8567 })
    );
    expect(result.source).toBe('api');
  });

  test('throws error when OPENWEATHER_API_KEY is missing on cache miss', async () => {
    Pincode.findOne.mockResolvedValue(null);
    delete process.env.OPENWEATHER_API_KEY;

    await expect(getCoordinates(MOCK_PINCODE)).rejects.toThrow(
      'OPENWEATHER_API_KEY is not configured'
    );
    expect(axios.get).not.toHaveBeenCalled();
  });
});
