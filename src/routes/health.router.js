import { Router } from 'express';
import healthController from '../controllers/health.controller.js';

const router = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Comprueba la disponibilidad de la API
 *     description: Devuelve el estado de la API, el entorno, el uptime en segundos, la fecha actual y si hay conexión con la base. No expone datos sensibles.
 *     responses:
 *       200:
 *         description: La API está funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/HealthResponse'
 */
router.get('/', healthController.getHealth);

export default router;
