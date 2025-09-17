import { useState, useEffect, useRef } from 'react';
import { TaskList } from '../common/TaskList';
import { AlertList } from '../common/AlertList';

interface SidebarProps {
  onPageChange?: (page: 'overview' | 'performance') => void;
}

export default function Sidebar({ onPageChange }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<'navigation' | 'tasks' | 'alerts'>('navigation');
  const [containerHeight, setContainerHeight] = useState(600);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // 计算容器高度
  useEffect(() => {
    const updateHeight = () => {
      if (sidebarRef.current) {
        const rect = sidebarRef.current.getBoundingClientRect();
        const headerHeight = sidebarRef.current.querySelector('.border-b')?.clientHeight || 80;
        setContainerHeight(rect.height - headerHeight);
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    
    return () => {
      window.removeEventListener('resize', updateHeight);
    };
  }, []);
  
  const menuItems = [
    { name: '总览', icon: '📊', active: true, page: 'overview' as const },
    { name: 'CPU 监控', icon: '💻', page: 'overview' as const },
    { name: '内存监控', icon: '🧠', page: 'overview' as const },
    { name: '磁盘监控', icon: '💾', page: 'overview' as const },
    { name: '网络监控', icon: '🌐', page: 'overview' as const },
    { name: '进程管理', icon: '⚙️', page: 'overview' as const },
    { name: '日志查看', icon: '📋', page: 'overview' as const },
    { name: '告警设置', icon: '🚨', page: 'overview' as const },
    { name: '性能测试', icon: '⚡', page: 'performance' as const },
  ];

  return (
    <aside ref={sidebarRef} className="w-80 bg-secondary-bg border-r border-border-color flex flex-col">
      {/* Logo 区域和标签切换 */}
      <div className="p-4 border-b border-border-color">
        {/* Logo */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-accent-blue rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">SM</span>
          </div>
          <span className="text-text-primary font-semibold">System Monitor</span>
        </div>
        
        {/* 标签切换 */}
        <div className="flex space-x-1 bg-primary-bg rounded-lg p-1">
          <button
            onClick={() => setActiveTab('navigation')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'navigation'
                ? 'bg-accent-blue text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            导航
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'tasks'
                ? 'bg-accent-blue text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            任务
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'alerts'
                ? 'bg-accent-blue text-white shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            告警
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'navigation' && (
          <nav className="p-4 h-full flex flex-col">
            <ul className="space-y-2 flex-1">
              {menuItems.map((item) => (
                <li key={item.name}>
                  <button
                    onClick={() => {
                      if (item.page === 'performance' && onPageChange) {
                        onPageChange('performance');
                      } else if (item.page === 'overview' && onPageChange) {
                        onPageChange('overview');
                      }
                    }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                      item.active
                        ? 'bg-accent-blue/10 text-accent-blue border-l-2 border-accent-blue'
                        : 'text-text-secondary hover:text-text-primary hover:bg-secondary-bg/50'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span className="font-medium">{item.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            
            {/* 底部信息 */}
            <div className="pt-4 border-t border-border-color">
              <div className="text-center">
                <div className="text-xs text-text-secondary mb-1">系统版本</div>
                <div className="text-sm text-text-primary font-medium">v1.0.0</div>
              </div>
            </div>
          </nav>
        )}
        
        {activeTab === 'tasks' && (
          <TaskList containerHeight={containerHeight} />
        )}
        
        {activeTab === 'alerts' && (
          <AlertList containerHeight={containerHeight} maxItems={15} />
        )}
      </div>
    </aside>
  );
}
