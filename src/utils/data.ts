import {
  Server,
  ServerRegion,
  ServiceType,
  ServerTag,
  MetricSample,
  ServerMetrics,
  Task,
  TaskStatus,
  Alert,
  AlertSeverity,
  SystemStats,
  DataManager,
  MetricThresholds,
  RandomWalkConfig
} from '../types';

// 默认指标阈值配置
const DEFAULT_THRESHOLDS: MetricThresholds = {
  cpu: { warning: 70, critical: 90 },
  memory: { warning: 80, critical: 95 },
  disk: { warning: 85, critical: 95 },
  networkIn: { warning: 100, critical: 200 },
  networkOut: { warning: 100, critical: 200 },
  load1m: { warning: 2.0, critical: 4.0 }
};

// 随机游走配置
const METRIC_CONFIGS: Record<keyof Omit<MetricSample, 'timestamp'>, RandomWalkConfig> = {
  cpu: {
    volatility: 0.15,
    trendStrength: 0.1,
    meanReversion: 0.2,
    bounds: { min: 5, max: 95 }
  },
  memory: {
    volatility: 0.1,
    trendStrength: 0.05,
    meanReversion: 0.15,
    bounds: { min: 20, max: 90 }
  },
  disk: {
    volatility: 0.05,
    trendStrength: 0.02,
    meanReversion: 0.1,
    bounds: { min: 30, max: 85 }
  },
  networkIn: {
    volatility: 0.3,
    trendStrength: 0.2,
    meanReversion: 0.25,
    bounds: { min: 0, max: 300 }
  },
  networkOut: {
    volatility: 0.3,
    trendStrength: 0.2,
    meanReversion: 0.25,
    bounds: { min: 0, max: 250 }
  },
  load1m: {
    volatility: 0.2,
    trendStrength: 0.15,
    meanReversion: 0.3,
    bounds: { min: 0.1, max: 8.0 }
  }
};

// 随机游走状态
interface RandomWalkState {
  value: number;
  trend: number;
  target: number;
}

// 生成随机IP地址
function generateRandomIP(): string {
  const segments = [];
  segments.push(Math.floor(Math.random() * 223) + 1); // 1-223
  for (let i = 0; i < 3; i++) {
    segments.push(Math.floor(Math.random() * 256)); // 0-255
  }
  return segments.join('.');
}

// 生成服务器标签
function generateServerTags(region: ServerRegion, serviceType: ServiceType): ServerTag[] {
  const baseTags: ServerTag[] = [
    { key: 'region', value: region },
    { key: 'service', value: serviceType },
    { key: 'environment', value: Math.random() > 0.7 ? 'production' : 'staging' },
    { key: 'team', value: ['backend', 'frontend', 'devops', 'data'][Math.floor(Math.random() * 4)] }
  ];

  // 根据服务类型添加特定标签
  switch (serviceType) {
    case ServiceType.WEB:
      baseTags.push({ key: 'framework', value: ['react', 'vue', 'angular', 'express'][Math.floor(Math.random() * 4)] });
      break;
    case ServiceType.DATABASE:
      baseTags.push({ key: 'engine', value: ['mysql', 'postgresql', 'mongodb', 'redis'][Math.floor(Math.random() * 4)] });
      break;
    case ServiceType.CACHE:
      baseTags.push({ key: 'type', value: ['redis', 'memcached', 'elasticsearch'][Math.floor(Math.random() * 3)] });
      break;
  }

  return baseTags;
}

// 生成12台服务器
function generateServers(): Server[] {
  const servers: Server[] = [];
  const regions = Object.values(ServerRegion);
  const services = Object.values(ServiceType);
  
  let serverIndex = 1;
  
  // 每个区域每种服务类型生成1台服务器 (3×3=9台)
  for (const region of regions) {
    for (const serviceType of services) {
      const server: Server = {
        id: `server-${serverIndex.toString().padStart(2, '0')}`,
        name: `${region}-${serviceType}-${serverIndex.toString().padStart(2, '0')}`,
        region,
        serviceType,
        ipAddress: generateRandomIP(),
        tags: generateServerTags(region, serviceType),
        status: Math.random() > 0.1 ? 'online' : (Math.random() > 0.5 ? 'maintenance' : 'offline'),
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000) // 过去一年内随机时间
      };
      servers.push(server);
      serverIndex++;
    }
  }
  
  // 额外生成3台服务器以达到12台
  const extraConfigs = [
    { region: ServerRegion.US_EAST, serviceType: ServiceType.WEB },
    { region: ServerRegion.AP_NORTH, serviceType: ServiceType.DATABASE },
    { region: ServerRegion.EU_WEST, serviceType: ServiceType.CACHE }
  ];
  
  for (const config of extraConfigs) {
    const server: Server = {
      id: `server-${serverIndex.toString().padStart(2, '0')}`,
      name: `${config.region}-${config.serviceType}-${serverIndex.toString().padStart(2, '0')}`,
      region: config.region,
      serviceType: config.serviceType,
      ipAddress: generateRandomIP(),
      tags: generateServerTags(config.region, config.serviceType),
      status: Math.random() > 0.05 ? 'online' : 'maintenance',
      createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    };
    servers.push(server);
    serverIndex++;
  }
  
  return servers;
}

// 随机游走算法
function randomWalk(state: RandomWalkState, config: RandomWalkConfig): number {
  const { volatility, trendStrength, meanReversion, bounds } = config;
  
  // 计算均值回归力
  const midpoint = (bounds.min + bounds.max) / 2;
  const meanReversionForce = (midpoint - state.value) * meanReversion;
  
  // 更新趋势
  state.trend += (Math.random() - 0.5) * trendStrength * 2;
  state.trend *= 0.95; // 趋势衰减
  
  // 计算新值
  const randomShock = (Math.random() - 0.5) * volatility * (bounds.max - bounds.min);
  let newValue = state.value + state.trend + meanReversionForce + randomShock;
  
  // 边界约束
  newValue = Math.max(bounds.min, Math.min(bounds.max, newValue));
  
  state.value = newValue;
  return newValue;
}

// 生成初始指标样本
function generateInitialMetrics(serverId: string): ServerMetrics {
  const now = Date.now();
  const samples: MetricSample[] = [];
  
  // 初始化随机游走状态
  const states: Record<keyof Omit<MetricSample, 'timestamp'>, RandomWalkState> = {
    cpu: { value: 30 + Math.random() * 40, trend: 0, target: 50 },
    memory: { value: 40 + Math.random() * 30, trend: 0, target: 55 },
    disk: { value: 50 + Math.random() * 20, trend: 0, target: 60 },
    networkIn: { value: 10 + Math.random() * 50, trend: 0, target: 35 },
    networkOut: { value: 8 + Math.random() * 40, trend: 0, target: 24 },
    load1m: { value: 0.5 + Math.random() * 2, trend: 0, target: 1.5 }
  };
  
  // 生成15分钟历史数据 (900个样本点)
  for (let i = 900; i > 0; i--) {
    const timestamp = now - (i * 1000); // 每秒一个样本
    
    const sample: MetricSample = {
      timestamp,
      cpu: randomWalk(states.cpu, METRIC_CONFIGS.cpu),
      memory: randomWalk(states.memory, METRIC_CONFIGS.memory),
      disk: randomWalk(states.disk, METRIC_CONFIGS.disk),
      networkIn: randomWalk(states.networkIn, METRIC_CONFIGS.networkIn),
      networkOut: randomWalk(states.networkOut, METRIC_CONFIGS.networkOut),
      load1m: randomWalk(states.load1m, METRIC_CONFIGS.load1m)
    };
    
    samples.push(sample);
  }
  
  return {
    serverId,
    samples,
    lastUpdated: now
  };
}

// 生成随机任务
function generateRandomTasks(servers: Server[]): Task[] {
  const tasks: Task[] = [];
  const taskTypes = [
    'System Update', 'Database Backup', 'Log Rotation', 'Security Scan',
    'Performance Optimization', 'Cache Cleanup', 'SSL Certificate Renewal',
    'Disk Cleanup', 'Memory Optimization', 'Network Configuration'
  ];
  
  const taskCount = 8 + Math.floor(Math.random() * 12); // 8-20个任务
  
  for (let i = 0; i < taskCount; i++) {
    const server = servers[Math.floor(Math.random() * servers.length)];
    const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
    const createdAt = new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000); // 过去24小时内
    
    let status = TaskStatus.QUEUED;
    let progress = 0;
    let startedAt: Date | undefined;
    let completedAt: Date | undefined;
    let errorMessage: string | undefined;
    
    const statusRand = Math.random();
    if (statusRand < 0.3) {
      status = TaskStatus.COMPLETED;
      progress = 100;
      startedAt = new Date(createdAt.getTime() + Math.random() * 60 * 60 * 1000);
      completedAt = new Date(startedAt.getTime() + Math.random() * 120 * 60 * 1000);
    } else if (statusRand < 0.5) {
      status = TaskStatus.RUNNING;
      progress = 10 + Math.floor(Math.random() * 80);
      startedAt = new Date(createdAt.getTime() + Math.random() * 60 * 60 * 1000);
    } else if (statusRand < 0.6) {
      status = TaskStatus.FAILED;
      progress = Math.floor(Math.random() * 90);
      startedAt = new Date(createdAt.getTime() + Math.random() * 60 * 60 * 1000);
      errorMessage = ['Connection timeout', 'Permission denied', 'Disk full', 'Service unavailable'][Math.floor(Math.random() * 4)];
    }
    
    const task: Task = {
      id: `task-${(i + 1).toString().padStart(3, '0')}`,
      name: `${taskType} - ${server.name}`,
      description: `Execute ${taskType.toLowerCase()} on ${server.name} (${server.ipAddress})`,
      status,
      progress,
      serverId: server.id,
      createdAt,
      updatedAt: completedAt || startedAt || createdAt,
      startedAt,
      completedAt,
      errorMessage
    };
    
    tasks.push(task);
  }
  
  return tasks.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

// 生成随机告警
function generateRandomAlerts(servers: Server[]): Alert[] {
  const alerts: Alert[] = [];
  const alertTemplates = [
    { title: 'High CPU Usage', description: 'CPU usage exceeded threshold', metric: 'cpu' as const },
    { title: 'Memory Warning', description: 'Memory usage is high', metric: 'memory' as const },
    { title: 'Disk Space Low', description: 'Disk usage approaching limit', metric: 'disk' as const },
    { title: 'Network Anomaly', description: 'Unusual network traffic detected', metric: 'networkIn' as const },
    { title: 'High Load Average', description: 'System load is elevated', metric: 'load1m' as const },
    { title: 'Service Unavailable', description: 'Service health check failed', metric: undefined },
    { title: 'Connection Timeout', description: 'Database connection timeout', metric: undefined }
  ];
  
  const alertCount = 5 + Math.floor(Math.random() * 15); // 5-20个告警
  
  for (let i = 0; i < alertCount; i++) {
    const server = servers[Math.floor(Math.random() * servers.length)];
    const template = alertTemplates[Math.floor(Math.random() * alertTemplates.length)];
    const timestamp = new Date(Date.now() - Math.random() * 48 * 60 * 60 * 1000); // 过去48小时内
    
    const severityRand = Math.random();
    let severity: AlertSeverity;
    if (severityRand < 0.1) severity = AlertSeverity.CRITICAL;
    else if (severityRand < 0.3) severity = AlertSeverity.ERROR;
    else if (severityRand < 0.6) severity = AlertSeverity.WARNING;
    else severity = AlertSeverity.INFO;
    
    const acknowledged = Math.random() < 0.4; // 40%的告警已确认
    
    const alert: Alert = {
      id: `alert-${(i + 1).toString().padStart(3, '0')}`,
      timestamp,
      source: server.name,
      severity,
      title: template.title,
      description: `${template.description} on ${server.name}`,
      serverId: server.id,
      metric: template.metric,
      value: template.metric ? Math.random() * 100 : undefined,
      threshold: template.metric ? DEFAULT_THRESHOLDS[template.metric].warning : undefined,
      acknowledged,
      acknowledgedBy: acknowledged ? ['admin', 'operator', 'system'][Math.floor(Math.random() * 3)] : undefined,
      acknowledgedAt: acknowledged ? new Date(timestamp.getTime() + Math.random() * 24 * 60 * 60 * 1000) : undefined
    };
    
    alerts.push(alert);
  }
  
  return alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
}

// 数据管理器实现
export class MockDataManager implements DataManager {
  private servers: Server[];
  private metrics: Map<string, ServerMetrics>;
  private metricStates: Map<string, Record<keyof Omit<MetricSample, 'timestamp'>, RandomWalkState>>;
  private tasks: Task[];
  private alerts: Alert[];
  private updateCallbacks: Array<(type: 'metrics' | 'tasks' | 'alerts', data: any) => void>;
  private lastTickTime: number;
  private tickInterval: number;

  constructor() {
    this.servers = generateServers();
    this.metrics = new Map();
    this.metricStates = new Map();
    this.tasks = generateRandomTasks(this.servers);
    this.alerts = generateRandomAlerts(this.servers);
    this.updateCallbacks = [];
    this.lastTickTime = Date.now();
    this.tickInterval = 1000 + Math.random() * 1000; // 1-2秒随机间隔
    
    // 初始化服务器指标和状态
    this.servers.forEach(server => {
      const serverMetrics = generateInitialMetrics(server.id);
      this.metrics.set(server.id, serverMetrics);
      
      // 初始化随机游走状态
      const lastSample = serverMetrics.samples[serverMetrics.samples.length - 1];
      this.metricStates.set(server.id, {
        cpu: { value: lastSample.cpu, trend: 0, target: lastSample.cpu },
        memory: { value: lastSample.memory, trend: 0, target: lastSample.memory },
        disk: { value: lastSample.disk, trend: 0, target: lastSample.disk },
        networkIn: { value: lastSample.networkIn, trend: 0, target: lastSample.networkIn },
        networkOut: { value: lastSample.networkOut, trend: 0, target: lastSample.networkOut },
        load1m: { value: lastSample.load1m, trend: 0, target: lastSample.load1m }
      });
    });
  }

  // 服务器相关方法
  getServers(): Server[] {
    return [...this.servers];
  }

  getServerById(id: string): Server | undefined {
    return this.servers.find(server => server.id === id);
  }

  getServersByRegion(region: ServerRegion): Server[] {
    return this.servers.filter(server => server.region === region);
  }

  getServersByServiceType(serviceType: ServiceType): Server[] {
    return this.servers.filter(server => server.serviceType === serviceType);
  }

  // 指标相关方法
  getServerMetrics(serverId: string): ServerMetrics | undefined {
    return this.metrics.get(serverId);
  }

  getAllMetrics(): ServerMetrics[] {
    return Array.from(this.metrics.values());
  }

  getLatestMetrics(serverId: string): MetricSample | undefined {
    const serverMetrics = this.metrics.get(serverId);
    if (!serverMetrics || serverMetrics.samples.length === 0) return undefined;
    return serverMetrics.samples[serverMetrics.samples.length - 1];
  }

  // 任务相关方法
  getTasks(): Task[] {
    return [...this.tasks];
  }

  getTaskById(id: string): Task | undefined {
    return this.tasks.find(task => task.id === id);
  }

  getTasksByStatus(status: TaskStatus): Task[] {
    return this.tasks.filter(task => task.status === status);
  }

  getTasksByServerId(serverId: string): Task[] {
    return this.tasks.filter(task => task.serverId === serverId);
  }

  // 告警相关方法
  getAlerts(): Alert[] {
    return [...this.alerts];
  }

  getAlertById(id: string): Alert | undefined {
    return this.alerts.find(alert => alert.id === id);
  }

  getAlertsBySeverity(severity: AlertSeverity): Alert[] {
    return this.alerts.filter(alert => alert.severity === severity);
  }

  getAlertsByServerId(serverId: string): Alert[] {
    return this.alerts.filter(alert => alert.serverId === serverId);
  }

  getUnacknowledgedAlerts(): Alert[] {
    return this.alerts.filter(alert => !alert.acknowledged);
  }

  // 统计相关方法
  getSystemStats(): SystemStats {
    const onlineServers = this.servers.filter(s => s.status === 'online').length;
    const offlineServers = this.servers.filter(s => s.status === 'offline').length;
    const maintenanceServers = this.servers.filter(s => s.status === 'maintenance').length;
    
    const runningTasks = this.tasks.filter(t => t.status === TaskStatus.RUNNING).length;
    const completedTasks = this.tasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    const failedTasks = this.tasks.filter(t => t.status === TaskStatus.FAILED).length;
    
    const criticalAlerts = this.alerts.filter(a => a.severity === AlertSeverity.CRITICAL).length;
    const warningAlerts = this.alerts.filter(a => a.severity === AlertSeverity.WARNING).length;
    const infoAlerts = this.alerts.filter(a => a.severity === AlertSeverity.INFO).length;
    
    return {
      totalServers: this.servers.length,
      onlineServers,
      offlineServers,
      maintenanceServers,
      totalTasks: this.tasks.length,
      runningTasks,
      completedTasks,
      failedTasks,
      totalAlerts: this.alerts.length,
      criticalAlerts,
      warningAlerts,
      infoAlerts
    };
  }

  // 实时更新方法
  tick(): void {
    const now = Date.now();
    
    // 检查是否到了更新时间
    if (now - this.lastTickTime < this.tickInterval) {
      return;
    }
    
    this.lastTickTime = now;
    this.tickInterval = 1000 + Math.random() * 1000; // 重新随机化间隔
    
    // 更新指标数据
    this.updateMetrics(now);
    
    // 更新任务状态
    this.updateTasks(now);
    
    // 生成新告警
    this.generateNewAlerts(now);
    
    // 通知监听器
    this.notifyCallbacks('metrics', this.getAllMetrics());
  }

  private updateMetrics(timestamp: number): void {
    this.servers.forEach(server => {
      const serverMetrics = this.metrics.get(server.id);
      const states = this.metricStates.get(server.id);
      
      if (!serverMetrics || !states) return;
      
      // 生成新的指标样本
      const newSample: MetricSample = {
        timestamp,
        cpu: randomWalk(states.cpu, METRIC_CONFIGS.cpu),
        memory: randomWalk(states.memory, METRIC_CONFIGS.memory),
        disk: randomWalk(states.disk, METRIC_CONFIGS.disk),
        networkIn: randomWalk(states.networkIn, METRIC_CONFIGS.networkIn),
        networkOut: randomWalk(states.networkOut, METRIC_CONFIGS.networkOut),
        load1m: randomWalk(states.load1m, METRIC_CONFIGS.load1m)
      };
      
      // 添加新样本并保持滑动窗口
      serverMetrics.samples.push(newSample);
      if (serverMetrics.samples.length > 900) { // 保持15分钟历史
        serverMetrics.samples.shift();
      }
      
      serverMetrics.lastUpdated = timestamp;
      
      // 检查是否需要生成告警
      this.checkMetricAlerts(server, newSample);
    });
  }

  private updateTasks(timestamp: number): void {
    this.tasks.forEach(task => {
      if (task.status === TaskStatus.RUNNING) {
        // 随机更新进度
        if (Math.random() < 0.3) { // 30%概率更新
          task.progress = Math.min(100, task.progress + Math.floor(Math.random() * 10) + 1);
          task.updatedAt = new Date(timestamp);
          
          // 检查是否完成
          if (task.progress >= 100) {
            task.status = Math.random() < 0.9 ? TaskStatus.COMPLETED : TaskStatus.FAILED;
            task.completedAt = new Date(timestamp);
            if (task.status === TaskStatus.FAILED) {
              task.errorMessage = ['Unexpected error', 'Timeout', 'Resource unavailable'][Math.floor(Math.random() * 3)];
            }
          }
        }
      } else if (task.status === TaskStatus.QUEUED) {
        // 随机开始任务
        if (Math.random() < 0.1) { // 10%概率开始
          task.status = TaskStatus.RUNNING;
          task.startedAt = new Date(timestamp);
          task.updatedAt = new Date(timestamp);
          task.progress = Math.floor(Math.random() * 20) + 5; // 5-25%初始进度
        }
      }
    });
  }

  private generateNewAlerts(timestamp: number): void {
    // 随机生成新告警
    if (Math.random() < 0.05) { // 5%概率生成新告警
      const server = this.servers[Math.floor(Math.random() * this.servers.length)];
      const alertTypes = [
        { title: 'Service Health Check Failed', description: 'Service is not responding', severity: AlertSeverity.ERROR },
        { title: 'Unusual Activity Detected', description: 'Abnormal system behavior', severity: AlertSeverity.WARNING },
        { title: 'Maintenance Window', description: 'Scheduled maintenance starting', severity: AlertSeverity.INFO }
      ];
      
      const alertType = alertTypes[Math.floor(Math.random() * alertTypes.length)];
      
      const newAlert: Alert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date(timestamp),
        source: server.name,
        severity: alertType.severity,
        title: alertType.title,
        description: `${alertType.description} on ${server.name}`,
        serverId: server.id,
        acknowledged: false
      };
      
      this.alerts.unshift(newAlert); // 添加到开头（最新的）
      
      // 保持告警数量在合理范围内
      if (this.alerts.length > 50) {
        this.alerts = this.alerts.slice(0, 50);
      }
      
      this.notifyCallbacks('alerts', [newAlert]);
    }
  }

  private checkMetricAlerts(server: Server, sample: MetricSample): void {
    const metrics: Array<keyof Omit<MetricSample, 'timestamp'>> = ['cpu', 'memory', 'disk', 'networkIn', 'networkOut', 'load1m'];
    
    metrics.forEach(metric => {
      const value = sample[metric];
      const thresholds = DEFAULT_THRESHOLDS[metric];
      
      if (value > thresholds.critical) {
        this.createMetricAlert(server, metric, value, thresholds.critical, AlertSeverity.CRITICAL, sample.timestamp);
      } else if (value > thresholds.warning) {
        this.createMetricAlert(server, metric, value, thresholds.warning, AlertSeverity.WARNING, sample.timestamp);
      }
    });
  }

  private createMetricAlert(server: Server, metric: keyof Omit<MetricSample, 'timestamp'>, value: number, threshold: number, severity: AlertSeverity, timestamp: number): void {
    // 避免重复告警（检查最近5分钟内是否有相同告警）
    const recentAlerts = this.alerts.filter(alert => 
      alert.serverId === server.id &&
      alert.metric === metric &&
      alert.severity === severity &&
      (timestamp - alert.timestamp.getTime()) < 5 * 60 * 1000
    );
    
    if (recentAlerts.length > 0) return;
    
    const metricNames = {
      cpu: 'CPU Usage',
      memory: 'Memory Usage',
      disk: 'Disk Usage',
      networkIn: 'Network In',
      networkOut: 'Network Out',
      load1m: 'Load Average'
    };
    
    const alert: Alert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(timestamp),
      source: server.name,
      severity,
      title: `High ${metricNames[metric]}`,
      description: `${metricNames[metric]} exceeded ${severity} threshold on ${server.name}`,
      serverId: server.id,
      metric,
      value,
      threshold,
      acknowledged: false
    };
    
    this.alerts.unshift(alert);
    this.notifyCallbacks('alerts', [alert]);
  }

  // 事件监听方法
  onDataUpdate(callback: (type: 'metrics' | 'tasks' | 'alerts', data: any) => void): void {
    this.updateCallbacks.push(callback);
  }

  offDataUpdate(callback: (type: 'metrics' | 'tasks' | 'alerts', data: any) => void): void {
    const index = this.updateCallbacks.indexOf(callback);
    if (index > -1) {
      this.updateCallbacks.splice(index, 1);
    }
  }

  private notifyCallbacks(type: 'metrics' | 'tasks' | 'alerts', data: any): void {
    this.updateCallbacks.forEach(callback => {
      try {
        callback(type, data);
      } catch (error) {
        console.error('Error in data update callback:', error);
      }
    });
  }
}

// 创建全局数据管理器实例
export const dataManager = new MockDataManager();

// 启动自动更新
let tickInterval: number;

export function startDataUpdates(): void {
  if (tickInterval) return;
  
  tickInterval = window.setInterval(() => {
    dataManager.tick();
  }, 100); // 每100ms检查一次是否需要更新
}

export function stopDataUpdates(): void {
  if (tickInterval) {
    clearInterval(tickInterval);
    tickInterval = 0;
  }
}

// 导出工具函数
export { DEFAULT_THRESHOLDS, METRIC_CONFIGS };
