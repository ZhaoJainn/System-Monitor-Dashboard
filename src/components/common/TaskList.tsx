import React, { useState, useCallback, useMemo } from 'react';
import { VirtualScrollList } from './VirtualScrollList';
import { TaskDetailModal } from './TaskDetailModal';
import { Task, TaskStatus, Server } from '../../types';
import { dataManager } from '../../utils/data';

interface TaskListProps {
  containerHeight: number;
  className?: string;
}

export function TaskList({ containerHeight, className = '' }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedServer, setSelectedServer] = useState<Server | null>(null);

  // 获取任务数据
  React.useEffect(() => {
    const loadTasks = () => {
      const taskData = dataManager.getTasks();
      setTasks(taskData);
    };

    loadTasks();

    // 监听数据更新
    const handleDataUpdate = (type: 'metrics' | 'tasks' | 'alerts') => {
      if (type === 'tasks') {
        loadTasks();
      }
    };

    dataManager.onDataUpdate(handleDataUpdate);

    return () => {
      dataManager.offDataUpdate(handleDataUpdate);
    };
  }, []);

  // 处理任务点击
  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task);
    
    // 获取关联的服务器信息
    if (task.serverId) {
      const server = dataManager.getServerById(task.serverId);
      setSelectedServer(server || null);
    } else {
      setSelectedServer(null);
    }
    
    setIsModalOpen(true);
  }, []);

  // 关闭模态框
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedTask(null);
    setSelectedServer(null);
  }, []);

  // 获取状态颜色
  const getStatusColor = useCallback((status: TaskStatus) => {
    switch (status) {
      case TaskStatus.QUEUED:
        return 'text-yellow-500 bg-yellow-500/10';
      case TaskStatus.RUNNING:
        return 'text-blue-500 bg-blue-500/10';
      case TaskStatus.COMPLETED:
        return 'text-green-500 bg-green-500/10';
      case TaskStatus.FAILED:
        return 'text-red-500 bg-red-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
    }
  }, []);

  // 获取状态文本
  const getStatusText = useCallback((status: TaskStatus) => {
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
  }, []);

  // 获取进度条颜色
  const getProgressBarColor = useCallback((status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETED:
        return 'bg-green-500';
      case TaskStatus.FAILED:
        return 'bg-red-500';
      case TaskStatus.RUNNING:
        return 'bg-blue-500';
      case TaskStatus.QUEUED:
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  }, []);

  // 渲染任务项
  const renderTaskItem = useCallback((task: Task, index: number) => {
    const serverName = task.serverId 
      ? dataManager.getServerById(task.serverId)?.name || '未知服务器'
      : '无目标服务器';

    return (
      <div
        key={task.id}
        className="p-4 border-b border-border-color hover:bg-primary-bg/50 transition-colors cursor-pointer"
        onClick={() => handleTaskClick(task)}
      >
        {/* 任务名称和状态 */}
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-medium text-text-primary truncate flex-1 mr-2">
            {task.name}
          </h3>
          <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
            {getStatusText(task.status)}
          </span>
        </div>

        {/* 目标集群 */}
        <div className="text-sm text-text-secondary mb-3">
          <span className="inline-flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            {serverName}
          </span>
        </div>

        {/* 进度条 */}
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-text-secondary">进度</span>
            <span className="text-xs text-text-primary font-medium">{task.progress}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all duration-300 ${getProgressBarColor(task.status)}`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>

        {/* 创建时间 */}
        <div className="text-xs text-text-secondary mt-2">
          创建时间: {new Intl.DateTimeFormat('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          }).format(task.createdAt)}
        </div>
      </div>
    );
  }, [getStatusColor, getStatusText, getProgressBarColor, handleTaskClick]);

  // 空态渲染
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full text-text-secondary">
      <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <p className="text-lg mb-2">暂无任务</p>
      <p className="text-sm">当前没有正在执行的任务</p>
    </div>
  );

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* 头部 */}
      <div className="p-4 border-b border-border-color">
        <h2 className="text-lg font-semibold text-text-primary flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
          任务列表
          <span className="ml-2 text-sm text-text-secondary">({tasks.length})</span>
        </h2>
      </div>

      {/* 任务列表 */}
      <div className="flex-1">
        {tasks.length === 0 ? (
          renderEmptyState()
        ) : (
          <VirtualScrollList
            items={tasks}
            itemHeight={120} // 每个任务项的高度
            renderItem={renderTaskItem}
            containerHeight={containerHeight - 64} // 减去头部高度
            className="h-full"
          />
        )}
      </div>

      {/* 任务详情模态框 */}
      <TaskDetailModal
        task={selectedTask}
        server={selectedServer}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
