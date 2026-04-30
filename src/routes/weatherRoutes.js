const express = require('express');
const { getWeatherInfo } = require('../controllers/weatherController');

const router = express.Router();

/**
 * @swagger
 * /api/weather:
 *   get:
 *     summary: Get weather info for a pincode on a specific date
 *     description: |
 *       Returns weather information for a given Indian pincode and date.
 *       **Caching strategy:**
 *       - Pincode → lat/long is cached in DB (geocoding API called only once per pincode)
 *       - Weather per (pincode, date) is cached in DB (weather API called only once per combination)
 *     tags:
 *       - Weather
 *     parameters:
 *       - in: query
 *         name: pincode
 *         required: true
 *         schema:
 *           type: string
 *           example: "411014"
 *         description: Indian pincode (5 or 6 digits)
 *       - in: query
 *         name: for_date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           example: "2020-10-15"
 *         description: Date for weather info (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Weather information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 pincode:
 *                   type: string
 *                   example: "411014"
 *                 for_date:
 *                   type: string
 *                   example: "2020-10-15"
 *                 location:
 *                   type: object
 *                   properties:
 *                     city:
 *                       type: string
 *                       example: "Pune"
 *                     latitude:
 *                       type: number
 *                       example: 18.5204
 *                     longitude:
 *                       type: number
 *                       example: 73.8567
 *                 weather:
 *                   type: object
 *                   properties:
 *                     temperature:
 *                       type: number
 *                       example: 28.5
 *                     feels_like:
 *                       type: number
 *                       example: 31.2
 *                     humidity:
 *                       type: integer
 *                       example: 72
 *                     description:
 *                       type: string
 *                       example: "few clouds"
 *                     wind_speed:
 *                       type: number
 *                       example: 3.1
 *                 source:
 *                   type: string
 *                   enum: [cache, api]
 *                   example: "api"
 *                 note:
 *                   type: string
 *       400:
 *         description: Bad request — missing or invalid parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Pincode not found in geocoding API
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       502:
 *         description: Upstream API error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 * components:
 *   schemas:
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *         message:
 *           type: string
 */
router.get('/weather', getWeatherInfo);

module.exports = router;
