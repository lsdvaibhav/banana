import { logger } from '../utils/logger';
import cron from 'node-cron';
import mongoose from 'mongoose';

interface SystemMetrics {
  timestamp: Date;
  memory: NodeJS.MemoryUsage;
  uptime: number;
  cpu: number;
  activeConnections: number;
  dbConnections: number;
  responseTime: number;
  errorRate: number;
  orderVolume: number;
  subscriptionCount: number;
}

interface AlertConfig {
  memoryThreshold: number; // MB
  cpuThreshold: number; // percentage
  errorRateThreshold: number; // percentage
  responseTimeThreshold: number; // ms
}

class MonitoringService {
  private metrics: SystemMetrics[] = [];
  private isMonitoring = false;
  private alertConfig: AlertConfig = {
    memoryThreshold: 512, // 512MB
    cpuThreshold: 80, // 80%
    errorRateThreshold: 5, // 5%
    responseTimeThreshold: 1000 // 1 second
  };

  constructor() {
    this.startPeriodicCollection();
  }

  startMonitoring(): void {
    this.isMonitoring = true;
    logger.info('Monitoring service started');
    
    // Collect metrics every minute
    cron.schedule('* * * * *', () => {
      this.collectMetrics();
    });

    // Generate reports every hour
    cron.schedule('0 * * * *', () => {
      this.generateHourlyReport();
    });

    // Clean old metrics daily
    cron.schedule('0 0 * * *', () => {
      this.cleanOldMetrics();
    });

    // Health check every 5 minutes
    cron.schedule('*/5 * * * *', () => {
      this.performHealthCheck();
    });
  }

  stopMonitoring(): void {
    this.isMonitoring = false;
    logger.info('Monitoring service stopped');
  }

  private async collectMetrics(): Promise<void> {
    try {
      const memory = process.memoryUsage();
      const uptime = process.uptime();
      
      // Get database connection info
      const dbState = mongoose.connection.readyState;
      const dbConnections = mongoose.connections.length;

      // Get basic system metrics
      const metrics: SystemMetrics = {
        timestamp: new Date(),
        memory,
        uptime,
        cpu: await this.getCpuUsage(),
        activeConnections: this.getActiveConnections(),
        dbConnections,
        responseTime: await this.getAverageResponseTime(),
        errorRate: this.getErrorRate(),
        orderVolume: await this.getOrderVolume(),
        subscriptionCount: await this.getActiveSubscriptions()
      };

      this.metrics.push(metrics);
      
      // Keep only last 1440 metrics (24 hours if collected every minute)
      if (this.metrics.length > 1440) {
        this.metrics = this.metrics.slice(-1440);
      }

      // Check for alerts
      this.checkAlerts(metrics);

    } catch (error) {
      logger.error(`Error collecting metrics: ${error}`);
    }
  }

  private async getCpuUsage(): Promise<number> {
    // Simple CPU usage estimation
    const start = process.cpuUsage();
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const usage = process.cpuUsage(start);
        const totalUsage = (usage.user + usage.system) / 1000000; // Convert to seconds
        const cpuPercent = (totalUsage / 0.1) * 100; // 100ms sample period
        resolve(Math.min(100, Math.max(0, cpuPercent)));
      }, 100);
    });
  }

  private getActiveConnections(): number {
    // This would be implemented based on your connection tracking
    // For now, return a placeholder
    return mongoose.connections.filter(conn => conn.readyState === 1).length;
  }

  private async getAverageResponseTime(): Promise<number> {
    // This would be calculated from request tracking middleware
    // For now, return a placeholder
    return Math.random() * 500 + 100;
  }

  private getErrorRate(): number {
    // This would be calculated from error tracking
    // For now, return a placeholder
    return Math.random() * 2;
  }

  private async getOrderVolume(): Promise<number> {
    try {
      const Order = require('../models/Order').default;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const count = await Order.countDocuments({
        createdAt: { $gte: today }
      });
      
      return count;
    } catch (error) {
      logger.error(`Error getting order volume: ${error}`);
      return 0;
    }
  }

  private async getActiveSubscriptions(): Promise<number> {
    try {
      const Subscription = require('../models/Subscription').default;
      const count = await Subscription.countDocuments({
        status: 'active'
      });
      
      return count;
    } catch (error) {
      logger.error(`Error getting subscription count: ${error}`);
      return 0;
    }
  }

  private checkAlerts(metrics: SystemMetrics): void {
    const alerts = [];

    // Memory alert
    const memoryUsageMB = metrics.memory.heapUsed / 1024 / 1024;
    if (memoryUsageMB > this.alertConfig.memoryThreshold) {
      alerts.push(`High memory usage: ${memoryUsageMB.toFixed(2)}MB`);
    }

    // CPU alert
    if (metrics.cpu > this.alertConfig.cpuThreshold) {
      alerts.push(`High CPU usage: ${metrics.cpu.toFixed(2)}%`);
    }

    // Error rate alert
    if (metrics.errorRate > this.alertConfig.errorRateThreshold) {
      alerts.push(`High error rate: ${metrics.errorRate.toFixed(2)}%`);
    }

    // Response time alert
    if (metrics.responseTime > this.alertConfig.responseTimeThreshold) {
      alerts.push(`High response time: ${metrics.responseTime.toFixed(2)}ms`);
    }

    // Log alerts
    if (alerts.length > 0) {
      logger.warn(`System alerts: ${alerts.join(', ')}`);
      this.sendAlertNotification(alerts);
    }
  }

  private sendAlertNotification(alerts: string[]): void {
    // Implement alert notification logic (email, Slack, etc.)
    logger.warn(`Alerts triggered: ${alerts.join(', ')}`);
  }

  private generateHourlyReport(): void {
    if (this.metrics.length === 0) return;

    const lastHourMetrics = this.metrics.slice(-60); // Last 60 minutes
    
    const avgMemory = lastHourMetrics.reduce((sum, m) => sum + m.memory.heapUsed, 0) / lastHourMetrics.length;
    const avgCpu = lastHourMetrics.reduce((sum, m) => sum + m.cpu, 0) / lastHourMetrics.length;
    const avgResponseTime = lastHourMetrics.reduce((sum, m) => sum + m.responseTime, 0) / lastHourMetrics.length;
    const maxErrorRate = Math.max(...lastHourMetrics.map(m => m.errorRate));

    const report = {
      timestamp: new Date(),
      period: '1 hour',
      averageMemoryUsage: Math.round(avgMemory / 1024 / 1024), // MB
      averageCpuUsage: Math.round(avgCpu * 100) / 100,
      averageResponseTime: Math.round(avgResponseTime),
      maxErrorRate: Math.round(maxErrorRate * 100) / 100,
      totalOrders: lastHourMetrics[lastHourMetrics.length - 1]?.orderVolume || 0,
      activeSubscriptions: lastHourMetrics[lastHourMetrics.length - 1]?.subscriptionCount || 0
    };

    logger.info(`Hourly report: ${JSON.stringify(report)}`);
  }

  private cleanOldMetrics(): void {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    this.metrics = this.metrics.filter(m => m.timestamp > oneDayAgo);
    logger.info(`Cleaned old metrics, ${this.metrics.length} metrics remaining`);
  }

  private async performHealthCheck(): Promise<void> {
    const health = {
      timestamp: new Date(),
      status: 'healthy',
      services: {
        database: 'unknown',
        memory: 'unknown',
        cpu: 'unknown'
      }
    };

    try {
      // Database health
      const dbState = mongoose.connection.readyState;
      health.services.database = dbState === 1 ? 'healthy' : 'unhealthy';

      // Memory health
      const memoryUsage = process.memoryUsage().heapUsed / 1024 / 1024;
      health.services.memory = memoryUsage < this.alertConfig.memoryThreshold ? 'healthy' : 'warning';

      // CPU health (simple check)
      const cpuUsage = await this.getCpuUsage();
      health.services.cpu = cpuUsage < this.alertConfig.cpuThreshold ? 'healthy' : 'warning';

      // Overall health
      const unhealthyServices = Object.values(health.services).filter(status => status === 'unhealthy');
      const warningServices = Object.values(health.services).filter(status => status === 'warning');

      if (unhealthyServices.length > 0) {
        health.status = 'unhealthy';
      } else if (warningServices.length > 0) {
        health.status = 'warning';
      }

      logger.info(`Health check: ${JSON.stringify(health)}`);

    } catch (error) {
      logger.error(`Health check failed: ${error}`);
      health.status = 'unhealthy';
    }
  }

  private startPeriodicCollection(): void {
    // Start collecting metrics immediately
    if (this.isMonitoring) {
      this.collectMetrics();
    }
  }

  // Public methods for retrieving metrics
  getCurrentMetrics(): SystemMetrics | null {
    return this.metrics.length > 0 ? this.metrics[this.metrics.length - 1] : null;
  }

  getMetricsHistory(hours: number = 1): SystemMetrics[] {
    const hoursAgo = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.metrics.filter(m => m.timestamp > hoursAgo);
  }

  getDashboardStats() {
    const current = this.getCurrentMetrics();
    if (!current) return null;

    return {
      memoryUsage: Math.round(current.memory.heapUsed / 1024 / 1024),
      cpuUsage: Math.round(current.cpu * 100) / 100,
      uptime: Math.round(current.uptime),
      responseTime: Math.round(current.responseTime),
      errorRate: Math.round(current.errorRate * 100) / 100,
      activeConnections: current.activeConnections,
      ordersToday: current.orderVolume,
      activeSubscriptions: current.subscriptionCount
    };
  }
}

export const monitoringService = new MonitoringService(); 