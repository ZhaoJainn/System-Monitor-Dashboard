import React, { useState, useEffect } from 'react';
import { useApp } from '../../contexts/AppContext';

export default function TopBar() {
  const {
    isDataRunning,
    isRefreshing,
    theme,
    searchQuery,
    filteredServers,
    toggleDataUpdates,
    refreshData,
    toggleTheme,
    setSearchQuery
  } = useApp();

  const [searchInput, setSearchInput] = useState(searchQuery);

  // 防抖搜索
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, setSearchQuery]);

  return (
    <div className="h-16 bg-secondary-bg border-b border-border-color flex items-center justify-between px-6 topbar-container">
      {/* 左侧：Logo和状态 */}
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-accent-blue rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-text-primary">系统监控</h1>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isDataRunning ? 'bg-success-green animate-pulse' : 'bg-text-secondary'}`}></div>
              <span className="text-xs text-text-secondary">
                {isDataRunning ? '实时更新' : '已暂停'} • {filteredServers.length} 台服务器
              </span>
            </div>
          </div>
        </div>

        {/* 数据控制按钮 */}
        <div className="flex items-center space-x-2">
          <button
            onClick={toggleDataUpdates}
            className={`p-2 rounded-lg transition-all duration-200 ${
              isDataRunning 
                ? 'bg-warning-yellow/20 text-warning-yellow hover:bg-warning-yellow/30' 
                : 'bg-success-green/20 text-success-green hover:bg-success-green/30'
            }`}
            title={isDataRunning ? '暂停数据更新' : '启动数据更新'}
          >
            {isDataRunning ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
              </svg>
            )}
          </button>

          <button
            onClick={refreshData}
            disabled={isRefreshing}
            className="p-2 rounded-lg bg-accent-blue/20 text-accent-blue hover:bg-accent-blue/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="刷新数据"
          >
            <svg 
              className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* 中间：搜索框 */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-4 w-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-primary-bg border border-border-color rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-blue/50 focus:border-accent-blue transition-all duration-200"
            placeholder="搜索服务器名称、区域或标签..."
          />
          {searchInput && (
            <button
              onClick={() => setSearchInput('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-secondary hover:text-text-primary"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
        {searchQuery && (
          <div className="absolute mt-1 text-xs text-text-secondary">
            找到 {filteredServers.length} 个匹配结果
          </div>
        )}
      </div>

      {/* 右侧：主题切换和用户区域 */}
      <div className="flex items-center space-x-4">
        {/* 主题切换 */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-border-color/50 hover:bg-border-color transition-all duration-200"
          title={`切换到${theme === 'dark' ? '浅色' : '深色'}主题`}
        >
          {theme === 'dark' ? (
            <svg className="w-4 h-4 text-warning-yellow" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-accent-blue" fill="currentColor" viewBox="0 0 20 20">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
        </button>

        {/* 通知按钮 */}
        <button className="p-2 rounded-lg bg-border-color/50 hover:bg-border-color transition-all duration-200 relative">
          <svg className="w-4 h-4 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-error-red rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">3</span>
          </div>
        </button>

        {/* 用户头像 */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-accent-blue to-success-green rounded-full flex items-center justify-center">
            <span className="text-sm font-semibold text-white">管</span>
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-medium text-text-primary">管理员</div>
            <div className="text-xs text-text-secondary">在线</div>
          </div>
        </div>
      </div>
    </div>
  );
}
