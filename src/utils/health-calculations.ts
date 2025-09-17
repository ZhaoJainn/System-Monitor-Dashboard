import { HealthStatus, LoadBalanceStatus, SystemHealth, Server, MetricSample } from '../types';

// 计算单个指标的健康状态
export const calculateMetricHealth = (
  value: number,
  warningThreshold: number,
  criticalThreshold: number
): HealthStatus => {
  if (value >= criticalThreshold) {
    return HealthStatus.CRITICAL;
  } else if (value >= warningThreshold) {
    return HealthStatus.WARNING;
  } else {
    return HealthStatus.HEALTHY;
  }
};

// 计算网络指标的健康状态
export const calculateNetworkHealth = (
  inValue: number,
  outValue: number,
  warningThreshold: number,
  criticalThreshold: number
): HealthStatus => {
  const maxValue = Math.max(inValue, outValue);
  return calculateMetricHealth(maxValue, warningThreshold, criticalThreshold);
};

// 计算系统整体健康状态 (calcHealthStatus)
export const calculateOverallHealth = (health: SystemHealth): HealthStatus => {
  const statuses = [
    health.cpu.status,
    health.memory.status,
    health.disk.status,
    health.network.status,
    health.load.status,
  ];

  if (statuses.some(status => status === HealthStatus.CRITICAL)) {
    return HealthStatus.CRITICAL;
  } else if (statuses.some(status => status === HealthStatus.WARNING)) {
    return HealthStatus.WARNING;
  } else {
    return HealthStatus.HEALTHY;
  }
};

// 计算负载均衡状态 (calcLbSkew)
export const calculateLoadBalance = (servers: Server[], metrics: MetricSample[]): LoadBalanceStatus => {
  if (servers.length === 0) return LoadBalanceStatus.BALANCED;

  const onlineServers = servers.filter(s => s.status === 'online');
  if (onlineServers.length <= 1) return LoadBalanceStatus.BALANCED;

  const cpuValues = metrics
    .filter((_, index) => servers[index]?.status === 'online')
    .map(m => m.cpu);

  if (cpuValues.length === 0) return LoadBalanceStatus.BALANCED;

  const avgCpu = cpuValues.reduce((sum, val) => sum + val, 0) / cpuValues.length;
  const maxDeviation = Math.max(...cpuValues.map(val => Math.abs(val - avgCpu)));

  // 如果最大偏差超过平均值的30%，则认为负载不均衡
  return maxDeviation > avgCpu * 0.3 ? LoadBalanceStatus.UNBALANCED : LoadBalanceStatus.BALANCED;
};

// 新增：按照指定规则计算系统健康度 (cpu > 85% 或 mem > 90% 或 load1m > 5 判为不健康)
export const calculateSystemHealthByRules = (metrics: MetricSample[]): HealthStatus => {
  if (metrics.length === 0) return HealthStatus.HEALTHY;
  
  const latest = metrics[metrics.length - 1];
  
  // 按照规则：cpu > 85% 或 mem > 90% 或 load1m > 5 判为不健康
  if (latest.cpu > 85 || latest.memory > 90 || latest.load1m > 5) {
    return HealthStatus.CRITICAL;
  }
  
  // 次要警告阈值
  if (latest.cpu > 75 || latest.memory > 80 || latest.load1m > 3) {
    return HealthStatus.WARNING;
  }
  
  return HealthStatus.HEALTHY;
};

// 新增：基于网络流量的负载均衡计算（最大值/最小值比值 > 3 视为"倾斜"）
export const calculateNetworkLoadBalance = (servers: Server[], metrics: MetricSample[]): LoadBalanceStatus => {
  if (servers.length === 0) return LoadBalanceStatus.BALANCED;

  const onlineServers = servers.filter(s => s.status === 'online');
  if (onlineServers.length <= 1) return LoadBalanceStatus.BALANCED;

  // 获取在线服务器的网络流量数据
  const networkValues = metrics
    .filter((_, index) => servers[index]?.status === 'online')
    .map(m => Math.max(m.networkIn, m.networkOut))
    .filter(val => val > 0); // 过滤掉0值

  if (networkValues.length === 0) return LoadBalanceStatus.BALANCED;

  const max = Math.max(...networkValues);
  const min = Math.min(...networkValues);
  
  // 如果最大值/最小值比值 > 3 视为"倾斜"
  return max / min > 3 ? LoadBalanceStatus.UNBALANCED : LoadBalanceStatus.BALANCED;
};

// 新增：计算服务器聚合指标
export const calculateServerAggregatedMetrics = (servers: Server[], metrics: MetricSample[]) => {
  if (servers.length === 0 || metrics.length === 0) {
    return {
      cpu: { current: 0, average: 0, status: HealthStatus.HEALTHY },
      memory: { current: 0, average: 0, status: HealthStatus.HEALTHY },
      disk: { current: 0, average: 0, status: HealthStatus.HEALTHY },
      network: { inCurrent: 0, outCurrent: 0, inAverage: 0, outAverage: 0, status: HealthStatus.HEALTHY },
      load: { current: 0, average: 0, status: HealthStatus.HEALTHY },
    };
  }

  const onlineServers = servers.filter(s => s.status === 'online');
  const onlineMetrics = metrics.filter((_, index) => servers[index]?.status === 'online');

  if (onlineMetrics.length === 0) {
    return {
      cpu: { current: 0, average: 0, status: HealthStatus.HEALTHY },
      memory: { current: 0, average: 0, status: HealthStatus.HEALTHY },
      disk: { current: 0, average: 0, status: HealthStatus.HEALTHY },
      network: { inCurrent: 0, outCurrent: 0, inAverage: 0, outAverage: 0, status: HealthStatus.HEALTHY },
      load: { current: 0, average: 0, status: HealthStatus.HEALTHY },
    };
  }

  // 计算当前值（最新数据）
  const latestMetrics = onlineMetrics.map(m => m);
  const currentCpu = latestMetrics.reduce((sum, m) => sum + m.cpu, 0) / latestMetrics.length;
  const currentMemory = latestMetrics.reduce((sum, m) => sum + m.memory, 0) / latestMetrics.length;
  const currentDisk = latestMetrics.reduce((sum, m) => sum + m.disk, 0) / latestMetrics.length;
  const currentNetworkIn = latestMetrics.reduce((sum, m) => sum + m.networkIn, 0) / latestMetrics.length;
  const currentNetworkOut = latestMetrics.reduce((sum, m) => sum + m.networkOut, 0) / latestMetrics.length;
  const currentLoad = latestMetrics.reduce((sum, m) => sum + m.load1m, 0) / latestMetrics.length;

  // 计算平均值（所有历史数据）
  const allCpuValues = onlineMetrics.flatMap(m => [m.cpu]);
  const allMemoryValues = onlineMetrics.flatMap(m => [m.memory]);
  const allDiskValues = onlineMetrics.flatMap(m => [m.disk]);
  const allNetworkInValues = onlineMetrics.flatMap(m => [m.networkIn]);
  const allNetworkOutValues = onlineMetrics.flatMap(m => [m.networkOut]);
  const allLoadValues = onlineMetrics.flatMap(m => [m.load1m]);

  const avgCpu = allCpuValues.reduce((sum, val) => sum + val, 0) / allCpuValues.length;
  const avgMemory = allMemoryValues.reduce((sum, val) => sum + val, 0) / allMemoryValues.length;
  const avgDisk = allDiskValues.reduce((sum, val) => sum + val, 0) / allDiskValues.length;
  const avgNetworkIn = allNetworkInValues.reduce((sum, val) => sum + val, 0) / allNetworkInValues.length;
  const avgNetworkOut = allNetworkOutValues.reduce((sum, val) => sum + val, 0) / allNetworkOutValues.length;
  const avgLoad = allLoadValues.reduce((sum, val) => sum + val, 0) / allLoadValues.length;

  return {
    cpu: { current: currentCpu, average: avgCpu, status: calculateMetricHealth(currentCpu, 75, 85) },
    memory: { current: currentMemory, average: avgMemory, status: calculateMetricHealth(currentMemory, 80, 90) },
    disk: { current: currentDisk, average: avgDisk, status: calculateMetricHealth(currentDisk, 80, 90) },
    network: { 
      inCurrent: currentNetworkIn, 
      outCurrent: currentNetworkOut, 
      inAverage: avgNetworkIn, 
      outAverage: avgNetworkOut, 
      status: calculateNetworkHealth(currentNetworkIn, currentNetworkOut, 80, 90) 
    },
    load: { current: currentLoad, average: avgLoad, status: calculateMetricHealth(currentLoad, 3, 5) },
  };
};
