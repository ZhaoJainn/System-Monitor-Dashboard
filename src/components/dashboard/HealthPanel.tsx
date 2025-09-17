import { useState, useEffect, useCallback } from 'react';
import { dataManager } from '../../utils/data';
import { SystemHealth, HealthStatus, LoadBalanceStatus, MetricSample } from '../../types';
import { useApp } from '../../contexts/AppContext';
import { 
  calculateMetricHealth, 
  calculateNetworkHealth, 
  calculateOverallHealth, 
  calculateLoadBalance 
} from '../../utils/health-calculations';

// 健康状态对应的颜色类
const HEALTH_STATUS_COLORS = {
  [HealthStatus.HEALTHY]: 'text-success-green',
  [HealthStatus.WARNING]: 'text-warning-yellow',
  [HealthStatus.CRITICAL]: 'text-error-red',
};

// 健康状态对应的背景色类
const HEALTH_STATUS_BG_COLORS = {
  [HealthStatus.HEALTHY]: 'bg-success-green',
  [HealthStatus.WARNING]: 'bg-warning-yellow',
  [HealthStatus.CRITICAL]: 'bg-error-red',
};

// 负载均衡状态对应的颜色类
const LOAD_BALANCE_COLORS = {
  [LoadBalanceStatus.BALANCED]: 'text-success-green',
  [LoadBalanceStatus.UNBALANCED]: 'text-warning-yellow',
};

// 聚合系统健康数据
const aggregateSystemHealth = (): SystemHealth => {
  const servers = dataManager.getServers();
  const allMetrics = dataManager.getAllMetrics();
  
  // 获取最新的指标数据
  const latestMetrics: MetricSample[] = servers.map(server => {
    const metrics = dataManager.getLatestMetrics(server.id);
    return metrics || {
      timestamp: Date.now(),
      cpu: 0,
      memory: 0,
      disk: 0,
      networkIn: 0,
      networkOut: 0,
      load1m: 0,
    };
  });

  // 计算各指标的平均值
  const onlineServers = servers.filter(s => s.status === 'online');
  const onlineMetrics = latestMetrics.filter((_, index) => servers[index]?.status === 'online');
  
  const avgCpu = onlineMetrics.length > 0 
    ? onlineMetrics.reduce((sum, m) => sum + m.cpu, 0) / onlineMetrics.length 
    : 0;
  const avgMemory = onlineMetrics.length > 0 
    ? onlineMetrics.reduce((sum, m) => sum + m.memory, 0) / onlineMetrics.length 
    : 0;
  const avgDisk = onlineMetrics.length > 0 
    ? onlineMetrics.reduce((sum, m) => sum + m.disk, 0) / onlineMetrics.length 
    : 0;
  const avgNetworkIn = onlineMetrics.length > 0 
    ? onlineMetrics.reduce((sum, m) => sum + m.networkIn, 0) / onlineMetrics.length 
    : 0;
  const avgNetworkOut = onlineMetrics.length > 0 
    ? onlineMetrics.reduce((sum, m) => sum + m.networkOut, 0) / onlineMetrics.length 
    : 0;
  const avgLoad = onlineMetrics.length > 0 
    ? onlineMetrics.reduce((sum, m) => sum + m.load1m, 0) / onlineMetrics.length 
    : 0;

  // 获取当前值（使用所有服务器的最新数据）
  const currentCpu = latestMetrics.reduce((sum, m) => sum + m.cpu, 0) / latestMetrics.length;
  const currentMemory = latestMetrics.reduce((sum, m) => sum + m.memory, 0) / latestMetrics.length;
  const currentDisk = latestMetrics.reduce((sum, m) => sum + m.disk, 0) / latestMetrics.length;
  const currentNetworkIn = latestMetrics.reduce((sum, m) => sum + m.networkIn, 0) / latestMetrics.length;
  const currentNetworkOut = latestMetrics.reduce((sum, m) => sum + m.networkOut, 0) / latestMetrics.length;
  const currentLoad = latestMetrics.reduce((sum, m) => sum + m.load1m, 0) / latestMetrics.length;

  // 计算各指标的健康状态
  const cpuHealth = calculateMetricHealth(currentCpu, 70, 90);
  const memoryHealth = calculateMetricHealth(currentMemory, 80, 95);
  const diskHealth = calculateMetricHealth(currentDisk, 85, 95);
  const networkHealth = calculateNetworkHealth(currentNetworkIn, currentNetworkOut, 100, 200);
  const loadHealth = calculateMetricHealth(currentLoad, 2.0, 4.0);

  const health: SystemHealth = {
    status: HealthStatus.HEALTHY, // 暂时设置，后面会重新计算
    loadBalanceStatus: calculateLoadBalance(servers, latestMetrics),
    cpu: {
      current: currentCpu,
      average: avgCpu,
      status: cpuHealth,
    },
    memory: {
      current: currentMemory,
      average: avgMemory,
      status: memoryHealth,
    },
    disk: {
      current: currentDisk,
      average: avgDisk,
      status: diskHealth,
    },
    network: {
      inCurrent: currentNetworkIn,
      outCurrent: currentNetworkOut,
      inAverage: avgNetworkIn,
      outAverage: avgNetworkOut,
      status: networkHealth,
    },
    load: {
      current: currentLoad,
      average: avgLoad,
      status: loadHealth,
    },
    lastUpdated: Date.now(),
  };

  // 计算整体健康状态
  health.status = calculateOverallHealth(health);

  return health;
};

// 格式化数值显示
const formatValue = (value: number, unit: string, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}${unit}`;
};

export default function HealthPanel() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const { isDataRunning } = useApp();

  // 更新健康数据
  const updateHealthData = useCallback(() => {
    const newHealth = aggregateSystemHealth();
    setHealth(newHealth);
    setLastUpdate(new Date());
  }, []);

  // 初始化数据和定时器
  useEffect(() => {
    updateHealthData();

    // 设置定时器，每1-2秒更新一次
    const interval = setInterval(() => {
      if (isDataRunning) {
        updateHealthData();
      }
    }, 1500); // 1.5秒间隔

    // 监听数据更新事件
    const handleDataUpdate = (type: 'metrics' | 'tasks' | 'alerts') => {
      if (type === 'metrics' && isDataRunning) {
        updateHealthData();
      }
    };

    dataManager.onDataUpdate(handleDataUpdate);

    return () => {
      clearInterval(interval);
      dataManager.offDataUpdate(handleDataUpdate);
    };
  }, [updateHealthData, isDataRunning]);

  if (!health) {
    return (
      <div className="bg-secondary-bg rounded-lg border border-border-color p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-text-secondary">加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-secondary-bg rounded-lg border border-border-color p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-text-primary" role="heading" aria-level={2}>系统健康面板</h2>
        <div className="flex items-center space-x-4">
          {/* 健康状态指示灯 */}
          <div className="flex items-center space-x-2">
            <div className={`w-4 h-4 rounded-full ${HEALTH_STATUS_BG_COLORS[health.status]}`}></div>
            <span className={`text-sm font-medium ${HEALTH_STATUS_COLORS[health.status]}`}>
              {health.status === HealthStatus.HEALTHY && '健康'}
              {health.status === HealthStatus.WARNING && '警告'}
              {health.status === HealthStatus.CRITICAL && '严重'}
            </span>
          </div>
          
          {/* 负载均衡状态 */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-text-secondary">负载均衡:</span>
            <span className={`text-sm font-medium ${LOAD_BALANCE_COLORS[health.loadBalanceStatus]}`}>
              {health.loadBalanceStatus === LoadBalanceStatus.BALANCED && '均衡'}
              {health.loadBalanceStatus === LoadBalanceStatus.UNBALANCED && '倾斜'}
            </span>
          </div>
          
          {/* 最后更新时间 */}
          <span className="text-xs text-text-secondary">
            更新: {lastUpdate.toLocaleTimeString()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* CPU 指标 */}
        <div className="bg-primary-bg rounded-lg p-4 border border-border-color">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-text-primary">CPU 使用率</h3>
            <div className={`w-3 h-3 rounded-full ${HEALTH_STATUS_BG_COLORS[health.cpu.status]}`}></div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">当前:</span>
              <span className={HEALTH_STATUS_COLORS[health.cpu.status]}>
                {formatValue(health.cpu.current, '%')}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">平均:</span>
              <span className="text-text-primary">
                {formatValue(health.cpu.average, '%')}
              </span>
            </div>
          </div>
        </div>

        {/* 内存指标 */}
        <div className="bg-primary-bg rounded-lg p-4 border border-border-color">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-text-primary">内存使用率</h3>
            <div className={`w-3 h-3 rounded-full ${HEALTH_STATUS_BG_COLORS[health.memory.status]}`}></div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">当前:</span>
              <span className={HEALTH_STATUS_COLORS[health.memory.status]}>
                {formatValue(health.memory.current, '%')}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">平均:</span>
              <span className="text-text-primary">
                {formatValue(health.memory.average, '%')}
              </span>
            </div>
          </div>
        </div>

        {/* 磁盘指标 */}
        <div className="bg-primary-bg rounded-lg p-4 border border-border-color">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-text-primary">磁盘使用率</h3>
            <div className={`w-3 h-3 rounded-full ${HEALTH_STATUS_BG_COLORS[health.disk.status]}`}></div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">当前:</span>
              <span className={HEALTH_STATUS_COLORS[health.disk.status]}>
                {formatValue(health.disk.current, '%')}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">平均:</span>
              <span className="text-text-primary">
                {formatValue(health.disk.average, '%')}
              </span>
            </div>
          </div>
        </div>

        {/* 网络指标 */}
        <div className="bg-primary-bg rounded-lg p-4 border border-border-color">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-text-primary">网络 I/O</h3>
            <div className={`w-3 h-3 rounded-full ${HEALTH_STATUS_BG_COLORS[health.network.status]}`}></div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">入站:</span>
              <span className={HEALTH_STATUS_COLORS[health.network.status]}>
                {formatValue(health.network.inCurrent, ' MB/s')}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">出站:</span>
              <span className={HEALTH_STATUS_COLORS[health.network.status]}>
                {formatValue(health.network.outCurrent, ' MB/s')}
              </span>
            </div>
          </div>
        </div>

        {/* 负载指标 */}
        <div className="bg-primary-bg rounded-lg p-4 border border-border-color">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-text-primary">平均负载</h3>
            <div className={`w-3 h-3 rounded-full ${HEALTH_STATUS_BG_COLORS[health.load.status]}`}></div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">当前:</span>
              <span className={HEALTH_STATUS_COLORS[health.load.status]}>
                {formatValue(health.load.current, '', 2)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">平均:</span>
              <span className="text-text-primary">
                {formatValue(health.load.average, '', 2)}
              </span>
            </div>
          </div>
        </div>

        {/* 系统概览 */}
        <div className="bg-primary-bg rounded-lg p-4 border border-border-color">
          <h3 className="text-sm font-medium text-text-primary mb-2">系统概览</h3>
          <div className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">在线服务器:</span>
              <span className="text-success-green">
                {dataManager.getSystemStats().onlineServers}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">运行任务:</span>
              <span className="text-accent-blue">
                {dataManager.getSystemStats().runningTasks}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">活跃告警:</span>
              <span className="text-warning-yellow">
                {dataManager.getSystemStats().criticalAlerts + dataManager.getSystemStats().warningAlerts}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
