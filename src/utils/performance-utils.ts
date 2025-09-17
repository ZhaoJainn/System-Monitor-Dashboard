import { 
  MetricSample, 
  Server, 
  ServerMetrics 
} from '../types';
import { 
  ChartDimension, 
  ChartMetric, 
  ChartDataPoint, 
  ServerChartData, 
  RegionChartData, 
  ServiceTypeChartData, 
  TimeRange 
} from '../types/charts';

// 数据采样接口
export interface DataSamplingOptions {
  maxDataPoints: number;
  samplingMethod: 'average' | 'min-max' | 'first-last' | 'lttb';
}

// 性能监控接口
export interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  dataProcessingTime: number;
  chartUpdateTime: number;
}

// 缓存接口
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  size: number;
}

// 数据采样函数
export function sampleData(
  data: MetricSample[], 
  options: DataSamplingOptions
): MetricSample[] {
  if (data.length <= options.maxDataPoints) {
    return data;
  }

  switch (options.samplingMethod) {
    case 'average':
      return averageSampling(data, options.maxDataPoints);
    case 'min-max':
      return minMaxSampling(data, options.maxDataPoints);
    case 'first-last':
      return firstLastSampling(data, options.maxDataPoints);
    case 'lttb':
      return lttbSampling(data, options.maxDataPoints);
    default:
      return averageSampling(data, options.maxDataPoints);
  }
}

// 平均采样
function averageSampling(data: MetricSample[], maxPoints: number): MetricSample[] {
  const bucketSize = Math.ceil(data.length / maxPoints);
  const sampled: MetricSample[] = [];

  for (let i = 0; i < data.length; i += bucketSize) {
    const bucket = data.slice(i, i + bucketSize);
    const avgSample = calculateAverageSample(bucket);
    sampled.push(avgSample);
  }

  return sampled;
}

// 最小-最大采样
function minMaxSampling(data: MetricSample[], maxPoints: number): MetricSample[] {
  const bucketSize = Math.ceil(data.length / maxPoints);
  const sampled: MetricSample[] = [];

  for (let i = 0; i < data.length; i += bucketSize) {
    const bucket = data.slice(i, i + bucketSize);
    if (bucket.length > 0) {
      // 添加最小值点
      const minSample = bucket.reduce((min, current) => 
        current.cpu < min.cpu ? current : min
      );
      sampled.push(minSample);
      
      // 添加最大值点
      const maxSample = bucket.reduce((max, current) => 
        current.cpu > max.cpu ? current : max
      );
      if (minSample !== maxSample) {
        sampled.push(maxSample);
      }
    }
  }

  return sampled.slice(0, maxPoints);
}

// 首尾采样
function firstLastSampling(data: MetricSample[], maxPoints: number): MetricSample[] {
  const step = Math.floor(data.length / (maxPoints - 1));
  const sampled: MetricSample[] = [];

  for (let i = 0; i < data.length; i += step) {
    sampled.push(data[i]);
    if (sampled.length >= maxPoints) break;
  }

  // 确保包含最后一个点
  if (sampled[sampled.length - 1] !== data[data.length - 1]) {
    sampled[sampled.length - 1] = data[data.length - 1];
  }

  return sampled;
}

// LTTB (Largest-Triangle-Three-Buckets) 采样
function lttbSampling(data: MetricSample[], maxPoints: number): MetricSample[] {
  if (data.length <= maxPoints) return data;

  const sampled: MetricSample[] = [];
  const bucketSize = (data.length - 2) / (maxPoints - 2);
  
  // 始终包含第一个点
  sampled.push(data[0]);
  
  let a = 0;
  let nextA = 0;

  for (let i = 0; i < maxPoints - 2; i++) {
    const avgRangeStart = Math.floor((i + 0) * bucketSize) + 1;
    const avgRangeEnd = Math.floor((i + 1) * bucketSize) + 1;
    const avgRangeLength = avgRangeEnd - avgRangeStart;

    let avgX = 0;
    let avgY = 0;

    for (let j = avgRangeStart; j < avgRangeEnd; j++) {
      avgX += data[j].timestamp;
      avgY += data[j].cpu;
    }

    avgX /= avgRangeLength;
    avgY /= avgRangeLength;

    const rangeOffs = Math.floor((i + 0) * bucketSize) + 1;
    const rangeTo = Math.floor((i + 1) * bucketSize) + 1;

    let maxArea = -1;
    let nextA = a;

    for (let j = rangeOffs; j < rangeTo; j++) {
      const area = Math.abs(
        (data[a].timestamp - avgX) * (data[j].cpu - data[a].cpu) -
        (data[a].timestamp - data[j].timestamp) * (avgY - data[a].cpu)
      ) * 0.5;

      if (area > maxArea) {
        maxArea = area;
        nextA = j;
      }
    }

    sampled.push(data[nextA]);
    a = nextA;
  }

  // 始终包含最后一个点
  sampled.push(data[data.length - 1]);

  return sampled;
}

// 计算平均样本
function calculateAverageSample(bucket: MetricSample[]): MetricSample {
  const sum = bucket.reduce((acc, sample) => ({
    timestamp: acc.timestamp + sample.timestamp,
    cpu: acc.cpu + sample.cpu,
    memory: acc.memory + sample.memory,
    disk: acc.disk + sample.disk,
    networkIn: acc.networkIn + sample.networkIn,
    networkOut: acc.networkOut + sample.networkOut,
    load1m: acc.load1m + sample.load1m
  }), {
    timestamp: 0,
    cpu: 0,
    memory: 0,
    disk: 0,
    networkIn: 0,
    networkOut: 0,
    load1m: 0
  });

  const count = bucket.length;
  return {
    timestamp: sum.timestamp / count,
    cpu: sum.cpu / count,
    memory: sum.memory / count,
    disk: sum.disk / count,
    networkIn: sum.networkIn / count,
    networkOut: sum.networkOut / count,
    load1m: sum.load1m / count
  };
}

// 数据缓存管理器
export class DataCacheManager {
  private cache = new Map<string, CacheEntry<any>>();
  private maxSize: number;
  private ttl: number;

  constructor(maxSize: number = 100, ttl: number = 5 * 60 * 1000) {
    this.maxSize = maxSize;
    this.ttl = ttl;
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() - entry.timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  set<T>(key: string, data: T, size: number = 1): void {
    if (this.cache.size >= this.maxSize) {
      this.evictLRU();
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      size
    });
  }

  private evictLRU(): void {
    let oldestKey = '';
    let oldestTime = Date.now();

    this.cache.forEach((entry, key) => {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldestKey = key;
      }
    });

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  clear(): void {
    this.cache.clear();
  }

  size(): number {
    return this.cache.size;
  }
}

// 优化的数据聚合函数
export function optimizedAggregateDataByServer(
  servers: Server[],
  allMetrics: ServerMetrics[],
  metrics: ChartMetric[],
  timeRange: TimeRange,
  selectedServerIds: string[] = [],
  cache: DataCacheManager,
  samplingOptions: DataSamplingOptions
): ServerChartData[] {
  const cacheKey = `server_${JSON.stringify({ metrics, timeRange, selectedServerIds })}`;
  const cached = cache.get<ServerChartData[]>(cacheKey);
  
  if (cached) {
    return cached;
  }

  const targetServers = selectedServerIds.length > 0 
    ? servers.filter(s => selectedServerIds.includes(s.id))
    : servers;

  const result = targetServers.map(server => {
    const serverMetrics = allMetrics.find(m => m.serverId === server.id);
    if (!serverMetrics) {
      return {
        serverId: server.id,
        serverName: server.name,
        data: []
      };
    }

    // 过滤时间范围
    const filteredSamples = serverMetrics.samples.filter(sample => 
      sample.timestamp >= timeRange.start && sample.timestamp <= timeRange.end
    );

    // 数据采样
    const sampledData = sampleData(filteredSamples, samplingOptions);
    
    const data = sampledData.map(sample => ({
      timestamp: sample.timestamp,
      time: new Date(sample.timestamp).toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
      }),
      ...metrics.reduce((acc, metric) => ({
        ...acc,
        [metric]: sample[metric]
      }), {} as Record<ChartMetric, number>)
    }));

    return {
      serverId: server.id,
      serverName: server.name,
      data
    };
  }).filter(chartData => chartData.data.length > 0);

  cache.set(cacheKey, result);
  return result;
}

// 性能监控工具
export class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    renderTime: 0,
    memoryUsage: 0,
    dataProcessingTime: 0,
    chartUpdateTime: 0
  };

  startTimer(): () => number {
    const start = performance.now();
    return () => performance.now() - start;
  }

  measureMemoryUsage(): number {
    if (performance && (performance as any).memory) {
      return (performance as any).memory.usedJSHeapSize / (1024 * 1024); // MB
    }
    return 0;
  }

  updateRenderTime(time: number): void {
    this.metrics.renderTime = time;
  }

  updateDataProcessingTime(time: number): void {
    this.metrics.dataProcessingTime = time;
  }

  updateChartUpdateTime(time: number): void {
    this.metrics.chartUpdateTime = time;
  }

  getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  reset(): void {
    this.metrics = {
      renderTime: 0,
      memoryUsage: 0,
      dataProcessingTime: 0,
      chartUpdateTime: 0
    };
  }
}

// 防抖动函数
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// 节流函数
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// 数据压缩工具
export function compressChartData(data: ChartDataPoint[]): ChartDataPoint[] {
  if (data.length <= 2) return data;

  const compressed: ChartDataPoint[] = [data[0]];
  
  for (let i = 1; i < data.length - 1; i++) {
    const prev = data[i - 1];
    const current = data[i];
    const next = data[i + 1];

    // 检查是否为关键点（变化显著的点）
    const isKeyPoint = Object.keys(current)
      .filter(key => key !== 'timestamp' && key !== 'time')
      .some(key => {
        const currentValue = (current as any)[key];
        const prevValue = (prev as any)[key];
        const nextValue = (next as any)[key];
        
        const change1 = Math.abs(currentValue - prevValue);
        const change2 = Math.abs(nextValue - currentValue);
        
        return change1 > 1 || change2 > 1; // 阈值可调整
      });

    if (isKeyPoint) {
      compressed.push(current);
    }
  }

  compressed.push(data[data.length - 1]);
  return compressed;
}
