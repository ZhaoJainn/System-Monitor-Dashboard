import React, { useState, useCallback } from 'react';
import { VirtualScrollList } from './VirtualScrollList';
import { Alert, AlertSeverity, Server } from '../../types';
import { dataManager } from '../../utils/data';

interface AlertListProps {
  containerHeight: number;
  maxItems?: number;
  className?: string;
}

export function AlertList({ containerHeight, maxItems = 20, className = '' }: AlertListProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // 获取告警数据
  React.useEffect(() => {
    const loadAlerts = () => {
      const alertData = dataManager.getAlerts();
      // 只取最近的 N 条告警
      const recentAlerts = alertData.slice(0, maxItems);
      setAlerts(recentAlerts);
    };

    loadAlerts();

    // 监听数据更新
    const handleDataUpdate = (type: 'metrics' | 'tasks' | 'alerts') => {
      if (type === 'alerts') {
        loadAlerts();
      }
    };

    dataManager.onDataUpdate(handleDataUpdate);

    return () => {
      dataManager.offDataUpdate(handleDataUpdate);
    };
  }, [maxItems]);

  // 获取严重级别颜色
  const getSeverityColor = useCallback((severity: AlertSeverity) => {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return 'text-red-500 bg-red-500/10 border-red-500/20';
      case AlertSeverity.ERROR:
        return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case AlertSeverity.WARNING:
        return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case AlertSeverity.INFO:
        return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      default:
        return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  }, []);

  // 获取严重级别文本
  const getSeverityText = useCallback((severity: AlertSeverity) => {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return '严重';
      case AlertSeverity.ERROR:
        return '错误';
      case AlertSeverity.WARNING:
        return '警告';
      case AlertSeverity.INFO:
        return '信息';
      default:
        return '未知';
    }
  }, []);

  // 获取严重级别图标
  const getSeverityIcon = useCallback((severity: AlertSeverity) => {
    switch (severity) {
      case AlertSeverity.CRITICAL:
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case AlertSeverity.ERROR:
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case AlertSeverity.WARNING:
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        );
      case AlertSeverity.INFO:
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
      default:
        return (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        );
    }
  }, []);

  // 处理告警确认
  const handleAcknowledgeAlert = useCallback((alertId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // 在实际应用中，这里会调用 API 来确认告警
    // 由于是模拟数据，我们直接更新本地状态
    setAlerts(prevAlerts => 
      prevAlerts.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledged: true, acknowledgedAt: new Date(), acknowledgedBy: 'current_user' }
          : alert
      )
    );
  }, []);

  // 渲染告警项
  const renderAlertItem = useCallback((alert: Alert, index: number) => {
    const serverName = alert.serverId 
      ? dataManager.getServerById(alert.serverId)?.name || '未知服务器'
      : alert.source;

    return (
      <div
        key={alert.id}
        className={`p-4 border-b border-border-color hover:bg-primary-bg/50 transition-colors cursor-pointer ${
          alert.acknowledged ? 'opacity-60' : ''
        }`}
      >
        {/* 告警标题和严重级别 */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-text-primary truncate flex-1 mr-2">
            {alert.title}
          </h3>
          <div className="flex items-center space-x-2">
            <span className={`px-2 py-1 rounded text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
              {getSeverityText(alert.severity)}
            </span>
            {!alert.acknowledged && (
              <button
                onClick={(e) => handleAcknowledgeAlert(alert.id, e)}
                className="p-1 rounded hover:bg-primary-bg transition-colors"
                title="确认告警"
              >
                <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* 告警描述 */}
        <p className="text-sm text-text-secondary mb-3 line-clamp-2">
          {alert.description}
        </p>

        {/* 来源和时间 */}
        <div className="flex items-center justify-between text-xs text-text-secondary">
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center">
              {getSeverityIcon(alert.severity)}
              <span className="ml-1">{serverName}</span>
            </span>
            {alert.metric && alert.value && alert.threshold && (
              <span className="inline-flex items-center">
                <span className="mr-1">{alert.metric}:</span>
                <span className="font-medium">{alert.value.toFixed(1)}</span>
                <span className="mx-1">/</span>
                <span>{alert.threshold}</span>
              </span>
            )}
          </div>
          <span>
            {new Intl.DateTimeFormat('zh-CN', {
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit'
            }).format(alert.timestamp)}
          </span>
        </div>

        {/* 确认状态 */}
        {alert.acknowledged && alert.acknowledgedBy && (
          <div className="mt-2 text-xs text-green-500 flex items-center">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            已由 {alert.acknowledgedBy} 确认
            {alert.acknowledgedAt && (
              <span className="ml-1">
                ({new Intl.DateTimeFormat('zh-CN', {
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                }).format(alert.acknowledgedAt)})
              </span>
            )}
          </div>
        )}
      </div>
    );
  }, [getSeverityColor, getSeverityText, getSeverityIcon, handleAcknowledgeAlert]);

  // 空态渲染
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full text-text-secondary">
      <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <p className="text-lg mb-2">暂无告警</p>
      <p className="text-sm">系统运行正常，没有新的告警</p>
    </div>
  );

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* 头部 */}
      <div className="p-4 border-b border-border-color">
        <h2 className="text-lg font-semibold text-text-primary flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016zM12 9v2m0 4h.01" />
          </svg>
          告警列表
          <span className="ml-2 text-sm text-text-secondary">({alerts.length})</span>
        </h2>
      </div>

      {/* 告警列表 */}
      <div className="flex-1">
        {alerts.length === 0 ? (
          renderEmptyState()
        ) : (
          <VirtualScrollList
            items={alerts}
            itemHeight={140} // 每个告警项的高度
            renderItem={renderAlertItem}
            containerHeight={containerHeight - 64} // 减去头部高度
            className="h-full"
          />
        )}
      </div>
    </div>
  );
}
