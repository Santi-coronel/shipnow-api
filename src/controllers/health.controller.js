import healthService from '../services/health.service.js';

class HealthController {
  getHealth(req, res, next) {
    try {
      res.json({ status: 'success', ...healthService.getStatus() });
    } catch (error) {
      next(error);
    }
  }
}

export default new HealthController();
