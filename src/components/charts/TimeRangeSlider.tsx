import React, { useState, useEffect, useCallback } from 'react';
import {
  TimeRange,
  ChartConfig
} from '../../types/charts';

interface TimeRangeSliderProps {
  config: ChartConfig;
  onConfigChange: (config: ChartConfig) => void;
  minDuration: number; // 最小持续时间（分钟）
  maxDuration: number; // 最大持续时间（分钟）
}

const TimeRangeSlider: React.FC<TimeRangeSliderProps> = ({
  config,
  onConfigChange,
  minDuration = 5,
  maxDuration = 15
}) => {
  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const [duration, setDuration] = useState<number>(config.timeRange.duration);
  const [isPlaying, setIsPlaying] = useState<boolean>(config.isPlaying);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(config.playbackSpeed);

  // 更新时间范围
  const updateTimeRange = useCallback((newDuration: number, newEndTime?: number) => {
    const endTime = newEndTime || currentTime;
    const newTimeRange: TimeRange = {
      start: endTime - (newDuration * 60 * 1000),
      end: endTime,
      duration: newDuration
    };

    const newConfig = {
      ...config,
      timeRange: newTimeRange
    };
    onConfigChange(newConfig);
  }, [config, currentTime, onConfigChange]);

  // 处理持续时间变化
  const handleDurationChange = (newDuration: number) => {
    setDuration(newDuration);
    updateTimeRange(newDuration);
  };

  // 处理时间滑块变化
  const handleTimeChange = (newEndTime: number) => {
    setCurrentTime(newEndTime);
    updateTimeRange(duration, newEndTime);
  };

  // 播放/暂停
  const togglePlayback = () => {
    const newIsPlaying = !isPlaying;
    setIsPlaying(newIsPlaying);
    const newConfig = {
      ...config,
      isPlaying: newIsPlaying
    };
    onConfigChange(newConfig);
  };

  // 调整播放速度
  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    const newConfig = {
      ...config,
      playbackSpeed: speed
    };
    onConfigChange(newConfig);
  };

  // 跳转到最新时间
  const goToLatest = () => {
    const latestTime = Date.now();
    setCurrentTime(latestTime);
    updateTimeRange(duration, latestTime);
  };

  // 播放逻辑
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime(prevTime => {
        const newTime = prevTime + playbackSpeed;
        const maxTime = Date.now();
        
        if (newTime >= maxTime) {
          setIsPlaying(false);
          const newConfig = { ...config, isPlaying: false };
          onConfigChange(newConfig);
          return maxTime;
        }
        
        updateTimeRange(duration, newTime);
        return newTime;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, duration, updateTimeRange, config, onConfigChange]);

  // 计算时间范围
  const maxTime = Date.now();
  const minTime = maxTime - (maxDuration * 60 * 1000);
  const currentMinTime = currentTime - (duration * 60 * 1000);

  // 格式化时间显示
  const formatTimeDisplay = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // 速度选项
  const speedOptions = [
    { label: '0.5x', value: 500 },
    { label: '1x', value: 1000 },
    { label: '2x', value: 2000 },
    { label: '5x', value: 5000 }
  ];

  return (
    <div className="bg-secondary-bg rounded-lg border border-border-color p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">时间范围控制</h3>
        
        {/* 时间显示 */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm text-text-secondary">
            开始时间: {formatTimeDisplay(currentMinTime)}
          </div>
          <div className="text-sm font-medium text-text-primary">
            持续时间: {duration} 分钟
          </div>
          <div className="text-sm text-text-secondary">
            结束时间: {formatTimeDisplay(currentTime)}
          </div>
        </div>

        {/* 时间滑块 */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-text-secondary">时间轴</span>
            <button
              onClick={goToLatest}
              className="text-xs bg-accent-blue text-white px-2 py-1 rounded hover:bg-accent-blue/80 transition-colors"
            >
              跳转到最新
            </button>
          </div>
          <input
            type="range"
            min={minTime}
            max={maxTime}
            value={currentTime}
            onChange={(e) => handleTimeChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #e5e7eb 0%, #e5e7eb ${
                ((currentTime - minTime) / (maxTime - minTime)) * 100
              }%, #3b82f6 ${((currentTime - minTime) / (maxTime - minTime)) * 100}%, #3b82f6 100%)`
            }}
          />
          <div className="flex justify-between text-xs text-text-secondary mt-1">
            <span>{formatTimeDisplay(minTime)}</span>
            <span>{formatTimeDisplay(maxTime)}</span>
          </div>
        </div>

        {/* 持续时间选择 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-text-secondary mb-2">
            时间窗口大小
          </label>
          <div className="flex flex-wrap gap-2">
            {[minDuration, 10, maxDuration].map((dur) => (
              <button
                key={dur}
                onClick={() => handleDurationChange(dur)}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  duration === dur
                    ? 'bg-accent-blue text-white'
                    : 'bg-gray-100 text-text-secondary hover:text-text-primary hover:bg-gray-200'
                }`}
              >
                {dur} 分钟
              </button>
            ))}
          </div>
        </div>

        {/* 播放控制 */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* 播放/暂停按钮 */}
            <button
              onClick={togglePlayback}
              className={`flex items-center justify-center w-10 h-10 rounded-full transition-colors ${
                isPlaying
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-accent-blue hover:bg-accent-blue/80 text-white'
              }`}
            >
              {isPlaying ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
              )}
            </button>

            {/* 速度选择 */}
            <div className="flex items-center space-x-2">
              <span className="text-sm text-text-secondary">播放速度:</span>
              <div className="flex space-x-1">
                {speedOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleSpeedChange(option.value)}
                    className={`px-2 py-1 text-xs rounded transition-colors ${
                      playbackSpeed === option.value
                        ? 'bg-accent-blue text-white'
                        : 'bg-gray-100 text-text-secondary hover:text-text-primary hover:bg-gray-200'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 状态指示器 */}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
            }`} />
            <span className="text-sm text-text-secondary">
              {isPlaying ? '播放中' : '已暂停'}
            </span>
          </div>
        </div>
      </div>

      {/* 时间轴可视化 */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="text-xs text-text-secondary mb-2">时间轴概览</div>
        <div className="relative h-8 bg-gray-200 rounded overflow-hidden">
          {/* 总时间范围 */}
          <div className="absolute inset-0 bg-gray-300"></div>
          
          {/* 当前选择的时间窗口 */}
          <div 
            className="absolute bg-accent-blue/30 border border-accent-blue h-full"
            style={{
              left: `${((currentMinTime - minTime) / (maxTime - minTime)) * 100}%`,
              width: `${((currentTime - currentMinTime) / (maxTime - minTime)) * 100}%`
            }}
          ></div>
          
          {/* 当前时间指示器 */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-red-500"
            style={{
              left: `${((currentTime - minTime) / (maxTime - minTime)) * 100}%`
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default TimeRangeSlider;
