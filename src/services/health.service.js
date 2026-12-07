import mongoose from 'mongoose';
import config from '../config/index.js';

class HealthService {
  getStatus() {
    return {
      message: 'ShipNow API funcionando correctamente',
      environment: config.nodeEnv,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    };
  }
}

export default new HealthService();
