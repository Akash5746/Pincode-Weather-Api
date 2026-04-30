# Weather Info API

REST API that returns weather information for a given **Indian pincode** and **date**, with intelligent DB caching to minimise external API calls.

## Features
- Single endpoint: `GET /api/weather?pincode=411014&for_date=2020-10-15`
- Caches pincode → lat/long in SQLite (geocoding API called only once per pincode)
- Caches weather per (pincode, date) in SQLite (weather API called only once per combination)
- Swagger UI for browser-based testing
- Full Jest test suite (unit + integration)

## Tech Stack
| Layer | Technology |
|---|---|
| Runtime | Node.js 20 |
| Framework | Express.js |
| Database | SQLite (via Sequelize ORM) |
| API Docs | Swagger UI |
| Testing | Jest + Supertest |

## Setup

### 1. Clone & Install
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env and add your OpenWeatherMap API key
```
Get a free key at https://openweathermap.org/api

### 3. Run
```bash
npm run dev        # Development (with auto-reload)
npm start          # Production
```

### 4. Test
```bash
npm test                  # All tests with coverage
npm run test:unit         # Unit tests only
npm run test:integration  # Integration tests only
```

## API

### `GET /api/weather`

| Parameter | Type | Required | Example |
|---|---|---|---|
| `pincode` | string | ✅ | `411014` |
| `for_date` | string (YYYY-MM-DD) | ✅ | `2020-10-15` |

**Success Response (200):**
```json
{
  "pincode": "411014",
  "for_date": "2020-10-15",
  "location": {
    "city": "Pune",
    "latitude": 18.5204,
    "longitude": 73.8567
  },
  "weather": {
    "temperature": 28.5,
    "feels_like": 31.2,
    "humidity": 72,
    "description": "few clouds",
    "wind_speed": 3.1
  },
  "source": "api",
  "note": "Weather data fetched from OpenWeatherMap API."
}
```
`source` will be `"cache"` on subsequent calls for the same pincode+date.

**Error Responses:**

| Status | Reason |
|---|---|
| `400` | Missing or invalid `pincode` / `for_date` |
| `404` | Pincode not found in geocoding API |
| `502` | Upstream API failure |
| `500` | Internal server error |

## Swagger UI
Visit `http://localhost:3000/api-docs` to test the API interactively.

## Caching Strategy

```
Request (pincode, date)
       │
  DB: pincodes table ──── HIT ──▶ use cached lat/long
       │ MISS
  Geocoding API ──────────────▶ save lat/long to DB
       │
  DB: weather_records ─── HIT ──▶ return cached weather
       │ MISS
  Weather API ────────────────▶ save weather to DB
       │
  JSON Response
```

> **Note on historical dates:** OpenWeatherMap's free tier only provides current weather data. For historical dates (e.g. `2020-10-15`), the API fetches current weather and caches it against the requested date. Upgrade to One Call API 3.0 for true historical data.

## Project Structure
```
WeatherInfo/
├── src/
│   ├── config/       # DB + Swagger config
│   ├── models/       # Sequelize models (Pincode, WeatherRecord)
│   ├── services/     # geocodingService, weatherService (caching logic)
│   ├── controllers/  # Input validation + orchestration
│   ├── routes/       # Express routes + Swagger JSDoc
│   └── middleware/   # Error handler
├── tests/
│   ├── unit/         # Service-level tests (mocked DB + axios)
│   └── integration/  # Full API tests (in-memory SQLite, mocked axios)
├── .env.example
└── server.js
```
