import React from 'react';
import { Task, TaskStatus, Server } from '../../types';

interface TaskDetailModalProps {
  task: Task | null;
  server: Server | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TaskDetailModal({ task, server, isOpen, onClose }: TaskDetailModalProps) {
  if (!isOpen || !task) return null;

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.QUEUED:
        return 'text-yellow-500';
      case TaskStatus.RUNNING:
        return 'text-blue-500';
      case TaskStatus.COMPLETED:
        return 'text-green-500';
      case TaskStatus.FAILED:
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusText = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.QUEUED:
        return '排队中';
      case TaskStatus.RUNNING:
        return '运行中';
      case TaskStatus.COMPLETED:
        return '已完成';
      case TaskStatus.FAILED:
        return '失败';
      default:
        return '未知';
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-secondary-bg rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-border-color">
          <h2 className="text-xl font-semibold text-text-primary">任务详情</h2>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-text-primary transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6 space-y-4">
          {/* 基本信息 */}
          <div>
            <h3 className="text-lg font-medium text-text-primary mb-2">{task.name}</h3>
            <p className="text-text-secondary">{task.description}</p>
          </div>

          {/* 状态信息 */}
          <div className="flex items-center space-x-2">
            <span className="text-text-secondary">状态:</span>
            <span className={`font-medium ${getStatusColor(task.status)}`}>
              {getStatusText(task.status)}
            </span>
          </div>

          {/* 进度条 */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-text-secondary">进度</span>
              <span className="text-text-primary font-medium">{task.progress}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  task.status === TaskStatus.COMPLETED
                    ? 'bg-green-500'
                    : task.status === TaskStatus.FAILED
                    ? 'bg-red-500'
                    : task.status === TaskStatus.RUNNING
                    ? 'bg-blue-500'
                    : 'bg-yellow-500'
                }`}
                style={{ width: `${task.progress}%` }}
              />
            </div>
          </div>

          {/* 目标服务器 */}
          {server && (
            <div>
              <span className="text-text-secondary">目标服务器:</span>
              <div className="mt-1 p-3 bg-primary-bg rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-text-primary">{server.name}</div>
                    <div className="text-sm text-text-secondary">{server.ipAddress}</div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    server.status === 'online' ? 'bg-green-500/20 text-green-500' :
                    server.status === 'offline' ? 'bg-red-500/20 text-red-500' :
                    'bg-yellow-500/20 text-yellow-500'
                  }`}>
                    {server.status === 'online' ? '在线' :
                     server.status === 'offline' ? '离线' : '维护中'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 时间信息 */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-text-secondary">创建时间:</span>
              <span className="text-text-primary">{formatDate(task.createdAt)}</span>
            </div>
            {task.startedAt && (
              <div className="flex justify-between">
                <span className="text-text-secondary">开始时间:</span>
                <span className="text-text-primary">{formatDate(task.startedAt)}</span>
              </div>
            )}
            {task.completedAt && (
              <div className="flex justify-between">
                <span className="text-text-secondary">完成时间:</span>
                <span className="text-text-primary">{formatDate(task.completedAt)}</span>
              </div>
            )}
            {task.updatedAt && (
              <div className="flex justify-between">
                <span className="text-text-secondary">更新时间:</span>
                <span className="text-text-primary">{formatDate(task.updatedAt)}</span>
              </div>
            )}
          </div>

          {/* 错误信息 */}
          {task.errorMessage && (
            <div>
              <span className="text-text-secondary">错误信息:</span>
              <div className="mt-1 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-red-500 text-sm">{task.errorMessage}</p>
              </div>
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex justify-end p-6 border-t border-border-color">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-accent-blue text-white rounded-lg hover:bg-accent-blue/90 transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
