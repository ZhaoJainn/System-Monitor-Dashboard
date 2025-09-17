import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { dataManager } from '../../utils/data';
import TimeSeriesChart from '../charts/TimeSeriesChart';
import DistributionPieChart from '../charts/DistributionPieChart';
import TimeRangeSlider from '../charts/TimeRangeSlider';
import {
  ChartDimension,
  ChartMetric,
  ChartConfig,
  TimeRange,
  ServerChartData,
  RegionChartData,
  ServiceTypeChartData
} from '../../types/charts';
import {
  aggregateDataByServer,
  aggregateDataByRegion,
  aggregateDataByServiceType,
  generateServerDistribution,
  createTimeRange
} from '../../utils/chart-utils';
import { DataCacheManager, DataSamplingOptions, PerformanceMonitor, throttle } from '../../utils/performance-utils';

export default function Visualization() {
  // 状态管理
  const [servers, setServers] = useState<any[]>([]);
  const [allMetrics, setAllMetrics] = useState<any[]>([]);
  const [chartData, setChartData] = useState<ServerChartData[] | RegionChartData[] | ServiceTypeChartData[]>([]);
  const [distribution, setDistribution] = useState<any>(null);
  const [config, setConfig] = useState<ChartConfig>({
    dimension: 'server',
    metrics: ['cpu', 'memory'],
    timeRange: createTimeRange(Date.now(), 10),
    selectedItems: [],
    isPlaying: false,
    playbackSpeed: 1000
  });

  // 性能优化工具
  const performanceMonitor = useMemo(() => new PerformanceMonitor(), []);
  const cacheManager = useMemo(() => new DataCacheManager(100, 3 * 60 * 1000), []);
  const samplingOptions: DataSamplingOptions = useMemo(() => ({
    maxDataPoints: 1000,
    samplingMethod: 'lttb'
  }), []);

  // 可用的指标
  const availableMetrics: ChartMetric[] = useMemo(() => 
    ['cpu', 'memory', 'disk', 'networkIn', 'networkOut', 'load1m'], 
  []);

  // 初始化数据
  useEffect(() => {
    const endTimer = performanceMonitor.startTimer();
    
    const initialServers = dataManager.getServers();
    const initialMetrics = dataManager.getAllMetrics();
    const initialDistribution = generateServerDistribution(initialServers);
    
    setServers(initialServers);
    setAllMetrics(initialMetrics);
    setDistribution(initialDistribution);
    
    // 默认选择前3台服务器
    const selectedServerIds = initialServers.slice(0, 3).map(s => s.id);
    setConfig(prev => ({
      ...prev,
      selectedItems: selectedServerIds
    }));

    performanceMonitor.updateRenderTime(endTimer());
  }, [performanceMonitor]);

  // 更新图表数据 - 使用性能优化
  useEffect(() => {
    if (servers.length === 0 || allMetrics.length === 0) return;

    const endTimer = performanceMonitor.startTimer();
    
    // 检查缓存
    const cacheKey = `chartData_${JSON.stringify({
      dimension: config.dimension,
      metrics: config.metrics,
      timeRange: config.timeRange,
      selectedItems: config.selectedItems
    })}`;
    
    const cached = cacheManager.get<ServerChartData[] | RegionChartData[] | ServiceTypeChartData[]>(cacheKey);
    if (cached) {
      setChartData(cached);
      performanceMonitor.updateDataProcessingTime(endTimer());
      return;
    }

    let newData: ServerChartData[] | RegionChartData[] | ServiceTypeChartData[] = [];

    switch (config.dimension) {
      case 'server':
        newData = aggregateDataByServer(
          servers,
          allMetrics,
          config.metrics,
          config.timeRange,
          config.selectedItems
        );
        break;
      case 'region':
        newData = aggregateDataByRegion(
          servers,
          allMetrics,
          config.metrics,
          config.timeRange,
          config.selectedItems as any
        );
        break;
      case 'serviceType':
        newData = aggregateDataByServiceType(
          servers,
          allMetrics,
          config.metrics,
          config.timeRange,
          config.selectedItems as any
        );
        break;
    }

    setChartData(newData);
    cacheManager.set(cacheKey, newData);
    performanceMonitor.updateDataProcessingTime(endTimer());
  }, [servers, allMetrics, config.dimension, config.metrics, config.timeRange, config.selectedItems, cacheManager, performanceMonitor]);

  // 监听数据更新 - 使用节流优化
  useEffect(() => {
    const throttledUpdate = throttle((type: 'metrics' | 'tasks' | 'alerts', data: any) => {
      if (type === 'metrics') {
        const endTimer = performanceMonitor.startTimer();
        
        const updatedMetrics = dataManager.getAllMetrics();
        setAllMetrics(updatedMetrics);
        
        // 如果正在播放，更新时间范围
        if (config.isPlaying) {
          const newTimeRange = createTimeRange(Date.now(), config.timeRange.duration);
          setConfig(prev => ({
            ...prev,
            timeRange: newTimeRange
          }));
        }
        
        // 清除相关缓存
        cacheManager.clear();
        
        performanceMonitor.updateChartUpdateTime(endTimer());
      }
    }, 1000); // 1秒节流

    const handleDataUpdate = (type: 'metrics' | 'tasks' | 'alerts', data: any) => {
      throttledUpdate(type, data);
    };

    dataManager.onDataUpdate(handleDataUpdate);
    return () => dataManager.offDataUpdate(handleDataUpdate);
  }, [config.isPlaying, config.timeRange.duration, cacheManager, performanceMonitor]);

  // 处理配置变化 - 使用useCallback优化
  const handleConfigChange = useCallback((newConfig: ChartConfig) => {
    const endTimer = performanceMonitor.startTimer();
    setConfig(newConfig);
    performanceMonitor.updateRenderTime(endTimer());
  }, [performanceMonitor]);

  return (
    <div className="h-full p-4 md:p-6 overflow-auto">
      <div className="space-y-4 md:space-y-6">
        {/* 时间范围控制 */}
        <TimeRangeSlider
          config={config}
          onConfigChange={handleConfigChange}
          minDuration={5}
          maxDuration={15}
        />

        {/* 主要图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* 时序图表 - 占据1/2宽度 */}
          <div className="lg:col-span-1 min-h-0">
            <TimeSeriesChart
              data={chartData}
              config={config}
              onConfigChange={handleConfigChange}
              servers={servers}
              availableMetrics={availableMetrics}
            />
          </div>

          {/* 分布饼图 - 占据1/2宽度 */}
          <div className="lg:col-span-1 min-h-0">
            {distribution && (
              <DistributionPieChart distribution={distribution} />
            )}
          </div>
        </div>

        {/* 实时活动日志 */}
        <div className="bg-secondary-bg rounded-lg border border-border-color p-4 md:p-6">
          <h3 className="text-base md:text-lg font-semibold text-text-primary mb-3 md:mb-4">实时活动</h3>
          <div className="space-y-2 h-32 md:h-48 overflow-y-auto">
            <ActivityLogItem 
              type="success" 
              message="图表系统已启动" 
              timestamp={Date.now()} 
            />
            <ActivityLogItem 
              type="info" 
              message="数据更新完成" 
              timestamp={Date.now() - 3000} 
            />
            <ActivityLogItem 
              type="warning" 
              message="监控系统运行正常" 
              timestamp={Date.now() - 6000} 
            />
            <ActivityLogItem 
              type="success" 
              message="所有服务器连接正常" 
              timestamp={Date.now() - 9000} 
            />
            <ActivityLogItem 
              type="info" 
              message="性能指标收集完成" 
              timestamp={Date.now() - 12000} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// 活动日志项组件 - 使用React.memo优化
const ActivityLogItem = React.memo(({ 
  type, 
  message, 
  timestamp 
}: { 
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
  timestamp: number;
}) => {
  const getColorClass = (type: string) => {
    switch (type) {
      case 'success': return 'bg-success-green';
      case 'info': return 'bg-accent-blue';
      case 'warning': return 'bg-warning-yellow';
      case 'error': return 'bg-error-red';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="flex items-center space-x-2 text-sm">
      <div className={`w-2 h-2 rounded-full ${getColorClass(type)}`}></div>
      <span className="text-text-secondary">{new Date(timestamp).toLocaleTimeString('zh-CN')}</span>
      <span className="text-text-primary">{message}</span>
    </div>
  );
});

ActivityLogItem.displayName = 'ActivityLogItem';
