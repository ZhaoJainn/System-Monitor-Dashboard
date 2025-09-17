import React, { useState, useEffect } from 'react';
import { dataManager } from '../../utils/data';
import { 
  calculateServerAggregatedMetrics, 
  calculateSystemHealthByRules, 
  calculateNetworkLoadBalance 
} from '../../utils/health-calculations';
import { HealthStatus, LoadBalanceStatus } from '../../types';

export default function SystemStatus() {
  const [aggregatedMetrics, setAggregatedMetrics] = useState<any>(null);
  const [systemHealth, setSystemHealth] = useState<HealthStatus>(HealthStatus.HEALTHY);
  const [loadBalanceStatus, setLoadBalanceStatus] = useState<LoadBalanceStatus>(LoadBalanceStatus.BALANCED);
  const [servers, setServers] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any[]>([]);

  useEffect(() => {
    const updateSystemStatus = () => {
      const currentServers = dataManager.getServers();
      const allMetrics = dataManager.getAllMetrics();
      
      setServers(currentServers);
      setMetrics(allMetrics);

      if (currentServers.length > 0 && allMetrics.length > 0) {
        // 计算聚合指标
        const latestMetrics = allMetrics.map(serverMetrics => 
          serverMetrics.samples[serverMetrics.samples.length - 1]
        ).filter(Boolean);
        
        const aggregated = calculateServerAggregatedMetrics(currentServers, latestMetrics);
        setAggregatedMetrics(aggregated);

        // 计算系统健康度
        const health = calculateSystemHealthByRules(latestMetrics);
        setSystemHealth(health);

        // 计算负载均衡状态
        const loadBalance = calculateNetworkLoadBalance(currentServers, latestMetrics);
        setLoadBalanceStatus(loadBalance);
      }
    };

    // 初始更新
    updateSystemStatus();

    // 监听数据更新
    const handleDataUpdate = (type: 'metrics' | 'tasks' | 'alerts', data: any) => {
      if (type === 'metrics') {
        updateSystemStatus();
      }
    };

    dataManager.onDataUpdate(handleDataUpdate);
    return () => dataManager.offDataUpdate(handleDataUpdate);
  }, []);

  // 获取健康状态颜色
  const getHealthColor = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.HEALTHY:
        return 'text-success-green';
      case HealthStatus.WARNING:
        return 'text-warning-yellow';
      case HealthStatus.CRITICAL:
        return 'text-error-red';
      default:
        return 'text-accent-blue';
    }
  };

  // 获取健康状态显示文本
  const getHealthText = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.HEALTHY:
        return '健康';
      case HealthStatus.WARNING:
        return '警告';
      case HealthStatus.CRITICAL:
        return '严重';
      default:
        return '正常';
    }
  };

  // 获取负载均衡状态显示文本
  const getLoadBalanceText = (status: LoadBalanceStatus) => {
    switch (status) {
      case LoadBalanceStatus.BALANCED:
        return '流量分配均衡';
      case LoadBalanceStatus.UNBALANCED:
        return '流量分配倾斜比超阈值';
      default:
        return '流量分配正常';
    }
  };

  // 获取负载均衡状态颜色
  const getLoadBalanceColor = (status: LoadBalanceStatus) => {
    switch (status) {
      case LoadBalanceStatus.BALANCED:
        return 'text-success-green';
      case LoadBalanceStatus.UNBALANCED:
        return 'text-error-red';
      default:
        return 'text-accent-blue';
    }
  };

  if (!aggregatedMetrics) {
    return (
      <div className="h-full p-4 md:p-6 overflow-auto">
        <div className="flex items-center justify-center h-full">
          <div className="text-text-secondary">加载中...</div>
        </div>
      </div>
    );
  }

  // 构建系统状态数据
  const systemStats = [
    { 
      name: 'CPU 使用率', 
      value: `${aggregatedMetrics.cpu.current.toFixed(1)}% (平均: ${aggregatedMetrics.cpu.average.toFixed(1)}%)`, 
      status: aggregatedMetrics.cpu.status,
      color: getHealthColor(aggregatedMetrics.cpu.status)
    },
    { 
      name: '内存使用', 
      value: `${aggregatedMetrics.memory.current.toFixed(1)}% (平均: ${aggregatedMetrics.memory.average.toFixed(1)}%)`, 
      status: aggregatedMetrics.memory.status,
      color: getHealthColor(aggregatedMetrics.memory.status)
    },
    { 
      name: '磁盘使用', 
      value: `${aggregatedMetrics.disk.current.toFixed(1)}% (平均: ${aggregatedMetrics.disk.average.toFixed(1)}%)`, 
      status: aggregatedMetrics.disk.status,
      color: getHealthColor(aggregatedMetrics.disk.status)
    },
    { 
      name: '网络 I/O', 
      value: `↑ ${aggregatedMetrics.network.inCurrent.toFixed(1)} MB/s ↓ ${aggregatedMetrics.network.outCurrent.toFixed(1)} MB/s`, 
      status: aggregatedMetrics.network.status,
      color: getHealthColor(aggregatedMetrics.network.status)
    },
    { 
      name: '平均负载', 
      value: `${aggregatedMetrics.load.current.toFixed(2)} (平均: ${aggregatedMetrics.load.average.toFixed(2)})`, 
      status: aggregatedMetrics.load.status,
      color: getHealthColor(aggregatedMetrics.load.status)
    },
  ];

  // 负载均衡摘要
  const loadBalanceStats = [
    { 
      name: '负载均衡状态', 
      value: getLoadBalanceText(loadBalanceStatus), 
      color: getLoadBalanceColor(loadBalanceStatus)
    },
    { 
      name: '服务健康度', 
      value: getHealthText(systemHealth), 
      color: getHealthColor(systemHealth)
    },
    { 
      name: '在线服务器', 
      value: `${servers.filter(s => s.status === 'online').length} / ${servers.length}`, 
      color: 'text-accent-blue'
    },
    { 
      name: '健康度规则', 
      value: 'cpu > 85% 或 mem > 90% 或 load1m > 5', 
      color: 'text-text-secondary'
    },
  ];

  return (
    <div className="h-full p-4 md:p-6 overflow-auto">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6 h-full min-h-0">
        {/* 服务器核心指标聚合 */}
        <div className="bg-secondary-bg rounded-lg border border-border-color p-4 md:p-6 overflow-auto">
          <h2 className="text-base md:text-lg font-semibold text-text-primary mb-3 md:mb-4">服务器核心指标聚合</h2>
          <div className="space-y-3 md:space-y-4">
            {systemStats.map((stat, index) => (
              <div key={index} className="flex items-center justify-between min-w-0">
                <span className="text-text-secondary text-sm md:text-base truncate">{stat.name}</span>
                <span className={`font-medium ${stat.color} text-sm md:text-base ml-2 flex-shrink-0`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 负载均衡状态摘要 */}
        <div className="bg-secondary-bg rounded-lg border border-border-color p-4 md:p-6 overflow-auto">
          <h2 className="text-base md:text-lg font-semibold text-text-primary mb-3 md:mb-4">负载均衡状态摘要</h2>
          <div className="space-y-3 md:space-y-4">
            {loadBalanceStats.map((stat, index) => (
              <div key={index} className="flex items-center justify-between min-w-0">
                <span className="text-text-secondary text-sm md:text-base truncate">{stat.name}</span>
                <span className={`font-medium ${stat.color} text-sm md:text-base ml-2 flex-shrink-0`}>{stat.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
