import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { dataManager, startDataUpdates, stopDataUpdates } from '../utils/data';
import { Server } from '../types';

// 主题类型
export type Theme = 'dark' | 'light';

// 应用状态接口
interface AppState {
  // 数据控制
  isDataRunning: boolean;
  isRefreshing: boolean;
  
  // 主题
  theme: Theme;
  
  // 搜索和过滤
  searchQuery: string;
  filteredServers: Server[];
  
  // 方法
  toggleDataUpdates: () => void;
  refreshData: () => void;
  toggleTheme: () => void;
  setSearchQuery: (query: string) => void;
}

// 创建Context
const AppContext = createContext<AppState | undefined>(undefined);

// Provider组件
interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [isDataRunning, setIsDataRunning] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [theme, setTheme] = useState<Theme>('dark');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredServers, setFilteredServers] = useState<Server[]>([]);

  // 初始化主题
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
      applyTheme(savedTheme);
    } else {
      // 检测系统主题
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const systemTheme = prefersDark ? 'dark' : 'light';
      setTheme(systemTheme);
      applyTheme(systemTheme);
    }
  }, []);

  // 初始化数据更新
  useEffect(() => {
    if (isDataRunning) {
      startDataUpdates();
    } else {
      stopDataUpdates();
    }
    
    return () => {
      stopDataUpdates();
    };
  }, [isDataRunning]);

  // 初始化服务器列表
  useEffect(() => {
    const servers = dataManager.getServers();
    setFilteredServers(servers);
  }, []);

  // 搜索过滤逻辑
  useEffect(() => {
    const servers = dataManager.getServers();
    
    if (!searchQuery.trim()) {
      setFilteredServers(servers);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = servers.filter(server => {
      // 按服务器名称搜索
      if (server.name.toLowerCase().includes(query)) {
        return true;
      }
      
      // 按区域搜索
      if (server.region.toLowerCase().includes(query)) {
        return true;
      }
      
      // 按服务类型搜索
      if (server.serviceType.toLowerCase().includes(query)) {
        return true;
      }
      
      // 按标签搜索
      return server.tags.some(tag => 
        tag.key.toLowerCase().includes(query) || 
        tag.value.toLowerCase().includes(query)
      );
    });
    
    setFilteredServers(filtered);
  }, [searchQuery]);

  // 应用主题
  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    
    if (newTheme === 'light') {
      // 浅色主题变量
      root.style.setProperty('--primary-bg', '#f8fafc');
      root.style.setProperty('--secondary-bg', '#ffffff');
      root.style.setProperty('--accent-blue', '#0066cc');
      root.style.setProperty('--success-green', '#059669');
      root.style.setProperty('--warning-yellow', '#d97706');
      root.style.setProperty('--error-red', '#dc2626');
      root.style.setProperty('--text-primary', '#1f2937');
      root.style.setProperty('--text-secondary', '#6b7280');
      root.style.setProperty('--border-color', '#e5e7eb');
    } else {
      // 深色主题变量（默认）
      root.style.setProperty('--primary-bg', '#0a0e27');
      root.style.setProperty('--secondary-bg', '#1a1d3e');
      root.style.setProperty('--accent-blue', '#00d4ff');
      root.style.setProperty('--success-green', '#00ff88');
      root.style.setProperty('--warning-yellow', '#ffb800');
      root.style.setProperty('--error-red', '#ff4757');
      root.style.setProperty('--text-primary', '#e6eef9');
      root.style.setProperty('--text-secondary', '#9aa5b1');
      root.style.setProperty('--border-color', '#2a2f55');
    }
  };

  // 切换数据更新状态
  const toggleDataUpdates = () => {
    setIsDataRunning(prev => !prev);
  };

  // 刷新数据
  const refreshData = async () => {
    setIsRefreshing(true);
    
    try {
      // 停止当前数据更新
      stopDataUpdates();
      
      // 模拟刷新延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 重新获取服务器列表
      const servers = dataManager.getServers();
      setFilteredServers(servers);
      
      // 如果数据更新是开启状态，重新启动
      if (isDataRunning) {
        startDataUpdates();
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  // 切换主题
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    applyTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  // 设置搜索查询（带防抖）
  const setSearchQueryDebounced = (query: string) => {
    setSearchQuery(query);
  };

  const contextValue: AppState = {
    isDataRunning,
    isRefreshing,
    theme,
    searchQuery,
    filteredServers,
    toggleDataUpdates,
    refreshData,
    toggleTheme,
    setSearchQuery: setSearchQueryDebounced,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

// Hook for using the context
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
