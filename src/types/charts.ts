import { ServerRegion, ServiceType, MetricSample } from '../types';

// 时间序列数据点
export interface TimeSeriesData {
  timestamp: number;
  time: string;
  value: number;
  label?: string;
}

// 图表维度类型
export type ChartDimension = 'server' | 'region' | 'serviceType';

// 图表指标类型
export type ChartMetric = keyof Omit<MetricSample, 'timestamp'>;

// Recharts 数据点格式
export interface ChartDataPoint {
  timestamp: number;
  time: string; // 格式化的时间字符串
  [key: string]: number | string; // 动态指标值
}

// 按服务器聚合的数据
export interface ServerChartData {
  serverId: string;
  serverName: string;
  data: ChartDataPoint[];
}

// 按区域聚合的数据
export interface RegionChartData {
  region: ServerRegion;
  regionName: string;
  data: ChartDataPoint[];
}

// 按服务类型聚合的数据
export interface ServiceTypeChartData {
  serviceType: ServiceType;
  serviceTypeName: string;
  data: ChartDataPoint[];
}

// 时间范围配置
export interface TimeRange {
  start: number;
  end: number;
  duration: number; // 分钟数
}

// 图表配置
export interface ChartConfig {
  dimension: ChartDimension;
  metrics: ChartMetric[];
  timeRange: TimeRange;
  selectedItems: string[]; // 选中的服务器ID、区域或服务类型
  isPlaying: boolean;
  playbackSpeed: number; // 播放速度（毫秒）
}

// 饼图数据格式
export interface PieChartData {
  name: string;
  value: number;
  color: string;
  percentage: number;
  [key: string]: string | number; // 添加索引签名以兼容recharts
}

// 服务器分布数据
export interface ServerDistribution {
  byRegion: PieChartData[];
  byServiceType: PieChartData[];
  byStatus: PieChartData[];
}

// 图表颜色配置
export const CHART_COLORS = {
  cpu: '#3b82f6',      // blue-500
  memory: '#10b981',   // emerald-500
  disk: '#f59e0b',     // amber-500
  networkIn: '#8b5cf6', // violet-500
  networkOut: '#ef4444', // red-500
  load1m: '#06b6d4',   // cyan-500
} as const;

// 区域颜色配置
export const REGION_COLORS = {
  [ServerRegion.US_EAST]: '#3b82f6',
  [ServerRegion.AP_NORTH]: '#10b981',
  [ServerRegion.EU_WEST]: '#f59e0b',
} as const;

// 服务类型颜色配置
export const SERVICE_TYPE_COLORS = {
  [ServiceType.WEB]: '#8b5cf6',
  [ServiceType.DATABASE]: '#ef4444',
  [ServiceType.CACHE]: '#06b6d4',
} as const;

// 状态颜色配置
export const STATUS_COLORS = {
  online: '#10b981',
  offline: '#ef4444',
  maintenance: '#f59e0b',
} as const;
