import { useState } from 'react';
import TopBar from './TopBar'
import Sidebar from './Sidebar'
import HealthPanel from '../dashboard/HealthPanel'
import SystemStatus from '../dashboard/SystemStatus'
import Visualization from '../dashboard/Visualization'
import PerformanceTestRunner from '../performance/PerformanceTestRunner'

export default function MainLayout() {
  const [activePage, setActivePage] = useState<'overview' | 'performance'>('overview');

  return (
    <div className="h-screen flex flex-col">
      {/* 顶部控制台 - 固定60px */}
      <TopBar />
      
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧边栏 - 固定300px */}
        <Sidebar onPageChange={setActivePage} />
        
        {/* 右侧主内容区域 */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {activePage === 'overview' ? (
            <>
              {/* 右上系统状态区 - 30% */}
              <div className="h-[30%] border-b border-border-color overflow-hidden">
                <SystemStatus />
              </div>
              
              {/* 右侧主可视化区 - 70% */}
              <div className="h-[70%] overflow-hidden">
                <Visualization />
              </div>
            </>
          ) : (
            <>
              {/* 性能测试区域 - 100% */}
              <div className="h-full">
                <PerformanceTestRunner />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
