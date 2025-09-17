// 服务器区域枚举
export enum ServerRegion {
  US_EAST = 'us-east',
  AP_NORTH = 'ap-north',
  EU_WEST = 'eu-west'
}

// 服务类型枚举
export enum ServiceType {
  WEB = 'web',
  DATABASE = 'db',
  CACHE = 'cache'
}

// 任务状态枚举
export enum TaskStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

// 告警严重级别枚举
export enum AlertSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

// 服务器标签接口
export interface ServerTag {
  key: string;
  value: string;
}

// 服务器基本信息接口
export interface Server {
  id: string;
  name: string;
  region: ServerRegion;
  serviceType: ServiceType;
  ipAddress: string;
  tags: ServerTag[];
  status: 'online' | 'offline' | 'maintenance';
  createdAt: Date;
}

// 单个指标样本接口
export interface MetricSample {
  timestamp: number;
  cpu: number;        // CPU使用率 (0-100%)
  memory: number;     // 内存使用率 (0-100%)
  disk: number;       // 磁盘使用率 (0-100%)
  networkIn: number;  // 网络入流量 (MB/s)
  networkOut: number; // 网络出流量 (MB/s)
  load1m: number;     // 1分钟负载平均值
}

// 服务器指标历史接口
export interface ServerMetrics {
  serverId: string;
  samples: MetricSample[];
  lastUpdated: number;
}

// 任务接口
export interface Task {
  id: string;
  name: string;
  description: string;
  status: TaskStatus;
  progress: number;    // 0-100%
  serverId?: string;   // 关联的服务器ID
  createdAt: Date;
  updatedAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  errorMessage?: string;
}

// 告警接口
export interface Alert {
  id: string;
  timestamp: Date;
  source: string;      // 告警来源（服务器名称或系统组件）
  severity: AlertSeverity;
  title: string;
  description: string;
  serverId?: string;   // 关联的服务器ID
  metric?: keyof Omit<MetricSample, 'timestamp'>; // 相关指标
  value?: number;      // 触发告警的指标值
  threshold?: number;  // 告警阈值
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
}

// 系统统计信息接口
export interface SystemStats {
  totalServers: number;
  onlineServers: number;
  offlineServers: number;
  maintenanceServers: number;
  totalTasks: number;
  runningTasks: number;
  completedTasks: number;
  failedTasks: number;
  totalAlerts: number;
  criticalAlerts: number;
  warningAlerts: number;
  infoAlerts: number;
}

// 数据管理器接口
export interface DataManager {
  // 服务器相关
  getServers(): Server[];
  getServerById(id: string): Server | undefined;
  getServersByRegion(region: ServerRegion): Server[];
  getServersByServiceType(serviceType: ServiceType): Server[];
  
  // 指标相关
  getServerMetrics(serverId: string): ServerMetrics | undefined;
  getAllMetrics(): ServerMetrics[];
  getLatestMetrics(serverId: string): MetricSample | undefined;
  
  // 任务相关
  getTasks(): Task[];
  getTaskById(id: string): Task | undefined;
  getTasksByStatus(status: TaskStatus): Task[];
  getTasksByServerId(serverId: string): Task[];
  
  // 告警相关
  getAlerts(): Alert[];
  getAlertById(id: string): Alert | undefined;
  getAlertsBySeverity(severity: AlertSeverity): Alert[];
  getAlertsByServerId(serverId: string): Alert[];
  getUnacknowledgedAlerts(): Alert[];
  
  // 统计相关
  getSystemStats(): SystemStats;
  
  // 实时更新
  tick(): void;
  
  // 事件监听
  onDataUpdate(callback: (type: 'metrics' | 'tasks' | 'alerts', data: any) => void): void;
  offDataUpdate(callback: (type: 'metrics' | 'tasks' | 'alerts', data: any) => void): void;
}

// 指标阈值配置接口
export interface MetricThresholds {
  cpu: {
    warning: number;
    critical: number;
  };
  memory: {
    warning: number;
    critical: number;
  };
  disk: {
    warning: number;
    critical: number;
  };
  networkIn: {
    warning: number;
    critical: number;
  };
  networkOut: {
    warning: number;
    critical: number;
  };
  load1m: {
    warning: number;
    critical: number;
  };
}

// 健康状态枚举
export enum HealthStatus {
  HEALTHY = 'healthy',     // 绿色
  WARNING = 'warning',     // 黄色
  CRITICAL = 'critical'    // 红色
}

// 负载均衡状态枚举
export enum LoadBalanceStatus {
  BALANCED = 'balanced',   // 均衡
  UNBALANCED = 'unbalanced' // 倾斜
}

// 系统健康聚合数据接口
export interface SystemHealth {
  status: HealthStatus;
  loadBalanceStatus: LoadBalanceStatus;
  cpu: {
    current: number;
    average: number;
    status: HealthStatus;
  };
  memory: {
    current: number;
    average: number;
    status: HealthStatus;
  };
  disk: {
    current: number;
    average: number;
    status: HealthStatus;
  };
  network: {
    inCurrent: number;
    outCurrent: number;
    inAverage: number;
    outAverage: number;
    status: HealthStatus;
  };
  load: {
    current: number;
    average: number;
    status: HealthStatus;
  };
  lastUpdated: number;
}

// 随机游走配置接口
export interface RandomWalkConfig {
  volatility: number;    // 波动性 (0-1)
  trendStrength: number; // 趋势强度 (0-1)
  meanReversion: number; // 均值回归强度 (0-1)
  bounds: {
    min: number;
    max: number;
  };
}
