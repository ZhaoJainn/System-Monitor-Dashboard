import { 
  ServerRegion, 
  ServiceType, 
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
  TimeRange, 
  PieChartData, 
  ServerDistribution,
  CHART_COLORS,
  REGION_COLORS,
  SERVICE_TYPE_COLORS,
  STATUS_COLORS
} from '../types/charts';

// 格式化时间戳为可读字符串
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });
}

// 过滤时间范围内的数据
export function filterDataByTimeRange(
  samples: MetricSample[], 
  timeRange: TimeRange
): MetricSample[] {
  return samples.filter(sample => 
    sample.timestamp >= timeRange.start && sample.timestamp <= timeRange.end
  );
}

// 转换单个指标样本为图表数据点
export function transformMetricSampleToChartData(
  sample: MetricSample, 
  metrics: ChartMetric[]
): ChartDataPoint {
  const dataPoint: ChartDataPoint = {
    timestamp: sample.timestamp,
    time: formatTimestamp(sample.timestamp),
  };

  metrics.forEach(metric => {
    dataPoint[metric] = sample[metric];
  });

  return dataPoint;
}

// 按服务器聚合数据
export function aggregateDataByServer(
  servers: Server[],
  allMetrics: ServerMetrics[],
  metrics: ChartMetric[],
  timeRange: TimeRange,
  selectedServerIds: string[] = []
): ServerChartData[] {
  const targetServers = selectedServerIds.length > 0 
    ? servers.filter(s => selectedServerIds.includes(s.id))
    : servers;

  return targetServers.map(server => {
    const serverMetrics = allMetrics.find(m => m.serverId === server.id);
    if (!serverMetrics) {
      return {
        serverId: server.id,
        serverName: server.name,
        data: []
      };
    }

    const filteredSamples = filterDataByTimeRange(serverMetrics.samples, timeRange);
    const data = filteredSamples.map(sample => 
      transformMetricSampleToChartData(sample, metrics)
    );

    return {
      serverId: server.id,
      serverName: server.name,
      data
    };
  }).filter(chartData => chartData.data.length > 0);
}

// 按区域聚合数据
export function aggregateDataByRegion(
  servers: Server[],
  allMetrics: ServerMetrics[],
  metrics: ChartMetric[],
  timeRange: TimeRange,
  selectedRegions: ServerRegion[] = []
): RegionChartData[] {
  const targetRegions = selectedRegions.length > 0 ? selectedRegions : Object.values(ServerRegion);

  return targetRegions.map(region => {
    const regionServers = servers.filter(s => s.region === region);
    const regionMetrics = allMetrics.filter(m => 
      regionServers.some(s => s.id === m.serverId)
    );

    if (regionMetrics.length === 0) {
      return {
        region,
        regionName: getRegionDisplayName(region),
        data: []
      };
    }

    // 聚合区域内所有服务器的数据（取平均值）
    const aggregatedData: ChartDataPoint[] = [];
    const maxSamples = Math.max(...regionMetrics.map(m => m.samples.length));
    
    for (let i = 0; i < maxSamples; i++) {
      const samplesAtTimeIndex = regionMetrics
        .map(m => m.samples[i])
        .filter(s => s && s.timestamp >= timeRange.start && s.timestamp <= timeRange.end);

      if (samplesAtTimeIndex.length > 0) {
        const avgSample: MetricSample = {
          timestamp: samplesAtTimeIndex[0].timestamp,
          cpu: samplesAtTimeIndex.reduce((sum, s) => sum + s.cpu, 0) / samplesAtTimeIndex.length,
          memory: samplesAtTimeIndex.reduce((sum, s) => sum + s.memory, 0) / samplesAtTimeIndex.length,
          disk: samplesAtTimeIndex.reduce((sum, s) => sum + s.disk, 0) / samplesAtTimeIndex.length,
          networkIn: samplesAtTimeIndex.reduce((sum, s) => sum + s.networkIn, 0) / samplesAtTimeIndex.length,
          networkOut: samplesAtTimeIndex.reduce((sum, s) => sum + s.networkOut, 0) / samplesAtTimeIndex.length,
          load1m: samplesAtTimeIndex.reduce((sum, s) => sum + s.load1m, 0) / samplesAtTimeIndex.length,
        };

        aggregatedData.push(transformMetricSampleToChartData(avgSample, metrics));
      }
    }

    return {
      region,
      regionName: getRegionDisplayName(region),
      data: aggregatedData
    };
  }).filter(chartData => chartData.data.length > 0);
}

// 按服务类型聚合数据
export function aggregateDataByServiceType(
  servers: Server[],
  allMetrics: ServerMetrics[],
  metrics: ChartMetric[],
  timeRange: TimeRange,
  selectedServiceTypes: ServiceType[] = []
): ServiceTypeChartData[] {
  const targetServiceTypes = selectedServiceTypes.length > 0 
    ? selectedServiceTypes 
    : Object.values(ServiceType);

  return targetServiceTypes.map(serviceType => {
    const serviceTypeServers = servers.filter(s => s.serviceType === serviceType);
    const serviceTypeMetrics = allMetrics.filter(m => 
      serviceTypeServers.some(s => s.id === m.serverId)
    );

    if (serviceTypeMetrics.length === 0) {
      return {
        serviceType,
        serviceTypeName: getServiceTypeDisplayName(serviceType),
        data: []
      };
    }

    // 聚合同类型所有服务器的数据（取平均值）
    const aggregatedData: ChartDataPoint[] = [];
    const maxSamples = Math.max(...serviceTypeMetrics.map(m => m.samples.length));
    
    for (let i = 0; i < maxSamples; i++) {
      const samplesAtTimeIndex = serviceTypeMetrics
        .map(m => m.samples[i])
        .filter(s => s && s.timestamp >= timeRange.start && s.timestamp <= timeRange.end);

      if (samplesAtTimeIndex.length > 0) {
        const avgSample: MetricSample = {
          timestamp: samplesAtTimeIndex[0].timestamp,
          cpu: samplesAtTimeIndex.reduce((sum, s) => sum + s.cpu, 0) / samplesAtTimeIndex.length,
          memory: samplesAtTimeIndex.reduce((sum, s) => sum + s.memory, 0) / samplesAtTimeIndex.length,
          disk: samplesAtTimeIndex.reduce((sum, s) => sum + s.disk, 0) / samplesAtTimeIndex.length,
          networkIn: samplesAtTimeIndex.reduce((sum, s) => sum + s.networkIn, 0) / samplesAtTimeIndex.length,
          networkOut: samplesAtTimeIndex.reduce((sum, s) => sum + s.networkOut, 0) / samplesAtTimeIndex.length,
          load1m: samplesAtTimeIndex.reduce((sum, s) => sum + s.load1m, 0) / samplesAtTimeIndex.length,
        };

        aggregatedData.push(transformMetricSampleToChartData(avgSample, metrics));
      }
    }

    return {
      serviceType,
      serviceTypeName: getServiceTypeDisplayName(serviceType),
      data: aggregatedData
    };
  }).filter(chartData => chartData.data.length > 0);
}

// 生成服务器分布数据
export function generateServerDistribution(servers: Server[]): ServerDistribution {
  // 按区域分布
  const regionCount = servers.reduce((acc, server) => {
    acc[server.region] = (acc[server.region] || 0) + 1;
    return acc;
  }, {} as Record<ServerRegion, number>);

  const byRegion = Object.entries(regionCount).map(([region, count]) => ({
    name: getRegionDisplayName(region as ServerRegion),
    value: count,
    color: REGION_COLORS[region as ServerRegion],
    percentage: (count / servers.length) * 100
  }));

  // 按服务类型分布
  const serviceTypeCount = servers.reduce((acc, server) => {
    acc[server.serviceType] = (acc[server.serviceType] || 0) + 1;
    return acc;
  }, {} as Record<ServiceType, number>);

  const byServiceType = Object.entries(serviceTypeCount).map(([serviceType, count]) => ({
    name: getServiceTypeDisplayName(serviceType as ServiceType),
    value: count,
    color: SERVICE_TYPE_COLORS[serviceType as ServiceType],
    percentage: (count / servers.length) * 100
  }));

  // 按状态分布
  const statusCount = servers.reduce((acc, server) => {
    acc[server.status] = (acc[server.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const byStatus = Object.entries(statusCount).map(([status, count]) => ({
    name: getStatusDisplayName(status),
    value: count,
    color: STATUS_COLORS[status as keyof typeof STATUS_COLORS],
    percentage: (count / servers.length) * 100
  }));

  return {
    byRegion,
    byServiceType,
    byStatus
  };
}

// 获取区域显示名称
function getRegionDisplayName(region: ServerRegion): string {
  const displayNames = {
    [ServerRegion.US_EAST]: '美国东部',
    [ServerRegion.AP_NORTH]: '亚太北部',
    [ServerRegion.EU_WEST]: '欧洲西部'
  };
  return displayNames[region];
}

// 获取服务类型显示名称
function getServiceTypeDisplayName(serviceType: ServiceType): string {
  const displayNames = {
    [ServiceType.WEB]: 'Web服务',
    [ServiceType.DATABASE]: '数据库',
    [ServiceType.CACHE]: '缓存服务'
  };
  return displayNames[serviceType];
}

// 获取状态显示名称
function getStatusDisplayName(status: string): string {
  const displayNames = {
    online: '在线',
    offline: '离线',
    maintenance: '维护中'
  };
  return displayNames[status as keyof typeof displayNames] || status;
}

// 创建时间范围
export function createTimeRange(endTimestamp: number, durationMinutes: number): TimeRange {
  const startTimestamp = endTimestamp - (durationMinutes * 60 * 1000);
  return {
    start: startTimestamp,
    end: endTimestamp,
    duration: durationMinutes
  };
}

// 获取指标单位
export function getMetricUnit(metric: ChartMetric): string {
  const units = {
    cpu: '%',
    memory: '%',
    disk: '%',
    networkIn: 'MB/s',
    networkOut: 'MB/s',
    load1m: ''
  };
  return units[metric];
}

// 获取指标显示名称
export function getMetricDisplayName(metric: ChartMetric): string {
  const displayNames = {
    cpu: 'CPU使用率',
    memory: '内存使用率',
    disk: '磁盘使用率',
    networkIn: '网络入流量',
    networkOut: '网络出流量',
    load1m: '系统负载'
  };
  return displayNames[metric];
}
