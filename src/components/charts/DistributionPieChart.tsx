import React, { useState } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Legend, 
  Tooltip as RechartsTooltip 
} from 'recharts';
import {
  PieChartData,
  ServerDistribution
} from '../../types/charts';

interface DistributionPieChartProps {
  distribution: ServerDistribution;
}

const DistributionPieChart: React.FC<DistributionPieChartProps> = ({
  distribution
}) => {
  const [activeTab, setActiveTab] = useState<'region' | 'serviceType' | 'status'>('region');

  // 标签选项
  const tabOptions = [
    { key: 'region' as const, label: '按区域分布' },
    { key: 'serviceType' as const, label: '按服务类型分布' },
    { key: 'status' as const, label: '按状态分布' }
  ];

  // 获取当前数据
  const getCurrentData = (): PieChartData[] => {
    switch (activeTab) {
      case 'region':
        return distribution.byRegion;
      case 'serviceType':
        return distribution.byServiceType;
      case 'status':
        return distribution.byStatus;
      default:
        return [];
    }
  };

  // 自定义工具提示
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="text-sm font-medium text-gray-900 mb-1">{data.name}</p>
          <p className="text-sm text-gray-600">
            数量: {data.value}
          </p>
          <p className="text-sm text-gray-600">
            占比: {data.percentage.toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  // 自定义图例
  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
    index: _index
  }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null; // 小于5%不显示标签

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const currentData = getCurrentData();

  return (
    <div className="bg-secondary-bg rounded-lg border border-border-color p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">服务器分布</h3>
        
        {/* 标签页 */}
        <div className="flex space-x-1 mb-4">
          {tabOptions.map(option => (
            <button
              key={option.key}
              onClick={() => setActiveTab(option.key)}
              className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === option.key
                  ? 'bg-accent-blue text-white'
                  : 'text-text-secondary hover:text-text-primary hover:bg-gray-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* 图表 */}
      <div className="h-[400px]">
        {currentData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={currentData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {currentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RechartsTooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-text-secondary">
            <p>暂无分布数据</p>
          </div>
        )}
      </div>

      {/* 统计摘要 */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
        {currentData.map((item, index) => (
          <div key={index} className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div 
                  className="w-3 h-3 rounded-full mr-2" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm font-medium text-text-primary">
                  {item.name}
                </span>
              </div>
              <span className="text-sm font-bold text-text-primary">
                {item.value}
              </span>
            </div>
            <div className="mt-1">
              <span className="text-xs text-text-secondary">
                {item.percentage.toFixed(1)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DistributionPieChart;
