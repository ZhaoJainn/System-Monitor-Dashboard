import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { 
  TimeSeriesData, 
  ChartConfig, 
  ServerChartData, 
  RegionChartData, 
  ServiceTypeChartData,
  ChartMetric 
} from '../../types/charts';

interface TimeSeriesChartProps {
  data: ServerChartData[] | RegionChartData[] | ServiceTypeChartData[];
  config: ChartConfig;
  onConfigChange: (config: ChartConfig) => void;
  servers: any[];
  availableMetrics: ChartMetric[];
  width?: number;
  height?: number;
  showGrid?: boolean;
}

const TimeSeriesChart = ({ 
  data, 
  config: _config,
  onConfigChange: _onConfigChange,
  servers: _servers,
  availableMetrics: _availableMetrics,
  width = 800, 
  height = 400, 
  showGrid = true 
}: TimeSeriesChartProps) => {
  // 将复杂数据结构转换为简单的时间序列数据
  const transformData = (): TimeSeriesData[] => {
    if (!data || data.length === 0) return [];
    
    // 取第一个数据系列的数据点
    const firstSeries = data[0];
    if ('data' in firstSeries && firstSeries.data) {
      let label = 'Unknown';
      
      // 根据数据类型确定标签
      if ('serverId' in firstSeries) {
        label = firstSeries.serverId;
      } else if ('region' in firstSeries) {
        label = firstSeries.region;
      } else if ('serviceType' in firstSeries) {
        label = firstSeries.serviceType;
      }
      
      return firstSeries.data.map(point => ({
        timestamp: point.timestamp,
        time: point.time,
        value: typeof point.cpu === 'number' ? point.cpu : 0, // 默认使用CPU指标
        label
      }));
    }
    
    return [];
  };

  const chartData = transformData();

  return (
    <div className="bg-secondary-bg border border-border-color p-6 rounded-lg">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-text-primary mb-4">时序图表</h3>
      </div>
      <ResponsiveContainer width={width} height={height}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />}
          <XAxis dataKey="time" stroke="var(--text-secondary)" />
          <YAxis stroke="var(--text-secondary)" />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'var(--secondary-bg)',
              borderColor: 'var(--border-color)',
              color: 'var(--text-primary)'
            }}
            itemStyle={{ color: 'var(--text-primary)' }}
          />
          <Legend wrapperStyle={{ color: 'var(--text-primary)' }} />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="#8884d8" 
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TimeSeriesChart;
