import React, { useState } from 'react';
import { PerformanceTestSuite, PerformanceBenchmark } from '../../utils/performance-test-utils';

const PerformanceTestRunner: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [report, setReport] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [currentTest, setCurrentTest] = useState('');

  const testSuite = new PerformanceTestSuite();

  const runTests = async () => {
    setIsRunning(true);
    setProgress(0);
    setResults(null);
    setEvaluation(null);
    setReport('');

    try {
      // 运行数据采样测试
      setCurrentTest('数据采样性能测试');
      setProgress(25);
      await testSuite.testDataSampling();

      // 运行缓存性能测试
      setCurrentTest('缓存性能测试');
      setProgress(50);
      await testSuite.testCachePerformance();

      // 运行内存使用测试
      setCurrentTest('内存使用测试');
      setProgress(75);
      await testSuite.testMemoryUsage();

      // 运行渲染性能测试
      setCurrentTest('渲染性能测试');
      setProgress(90);
      await testSuite.testRenderPerformance();

      // 获取结果和生成报告
      const testResults = testSuite.getResults();
      const testEvaluation = PerformanceBenchmark.evaluateResults(testResults);
      const testReport = testSuite.generateReport();

      setResults(testResults);
      setEvaluation(testEvaluation);
      setReport(testReport);
      setProgress(100);

      console.log('性能测试完成');
      console.log('测试结果:', testResults);
      console.log('评估结果:', testEvaluation);

    } catch (error) {
      console.error('性能测试失败:', error);
    } finally {
      setIsRunning(false);
      setCurrentTest('');
    }
  };

  const downloadReport = () => {
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-test-report-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatTestResult = (result: any) => {
    switch (result.test) {
      case 'dataSampling':
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">数据大小</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">采样后大小</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">处理时间</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">压缩比率</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Object.entries(result.results).map(([size, data]: [string, any]) => (
                  <tr key={size}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{size}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{data.sampledSize}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{data.processingTime.toFixed(2)}ms</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{data.reductionRatio}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'cachePerformance':
        const r = result.results;
        return (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">写入性能</h4>
              <p className="text-sm text-gray-600">操作数: {r.writeOperations}</p>
              <p className="text-sm text-gray-600">耗时: {r.writeTime.toFixed(2)}ms</p>
              <p className="text-sm text-gray-600">平均: {(r.writeTime / r.writeOperations).toFixed(3)}ms/操作</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">读取性能</h4>
              <p className="text-sm text-gray-600">操作数: {r.readOperations}</p>
              <p className="text-sm text-gray-600">耗时: {r.readTime.toFixed(2)}ms</p>
              <p className="text-sm text-gray-600">平均: {(r.readTime / r.readOperations).toFixed(3)}ms/操作</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">缓存统计</h4>
              <p className="text-sm text-gray-600">命中数: {r.cacheHits}</p>
              <p className="text-sm text-gray-600">未命中数: {r.cacheMisses}</p>
              <p className="text-sm text-gray-600">命中率: {r.hitRate}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-2">缓存状态</h4>
              <p className="text-sm text-gray-600">当前大小: {r.cacheSize} 项</p>
              <p className="text-sm text-gray-600">内存使用: 正常</p>
            </div>
          </div>
        );

      case 'memoryUsage':
        const m = result.results;
        return (
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-700 mb-2">内存使用情况</h4>
              <p className="text-sm text-blue-600">初始: {m.initialMemoryMB} MB</p>
              <p className="text-sm text-blue-600">峰值: {m.peakMemoryMB} MB</p>
              <p className="text-sm text-blue-600">最终: {m.finalMemoryMB} MB</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-700 mb-2">内存变化</h4>
              <p className="text-sm text-green-600">增长: {m.memoryIncreaseMB} MB</p>
              <p className="text-sm text-green-600">释放: {m.memoryReleasedMB} MB</p>
              <p className="text-sm text-green-600">状态: 正常</p>
            </div>
          </div>
        );

      case 'renderPerformance':
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">数据大小</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">渲染时间</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">虚拟DOM节点数</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">性能评级</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Object.entries(result.results).map(([size, data]: [string, any]) => {
                  const fps = 1000 / data.renderTime;
                  let rating = '优秀';
                  let ratingColor = 'text-green-600';
                  
                  if (fps < 30) {
                    rating = '需优化';
                    ratingColor = 'text-red-600';
                  } else if (fps < 60) {
                    rating = '良好';
                    ratingColor = 'text-yellow-600';
                  }
                  
                  return (
                    <tr key={size}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{size}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{data.renderTime.toFixed(2)}ms</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{data.virtualDOMNodes}</td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${ratingColor}`}>{rating} ({fps.toFixed(1)} FPS)</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );

      default:
        return <div className="text-gray-500">未知测试类型</div>;
    }
  };

  return (
    <div className="bg-secondary-bg rounded-lg border border-border-color p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-text-primary mb-2">图表性能测试</h2>
        <p className="text-text-secondary">
          运行性能测试以验证图表组件的优化效果。测试包括数据采样、缓存性能、内存使用和渲染性能。
        </p>
      </div>

      {/* 控制面板 */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={runTests}
            disabled={isRunning}
            className={`px-6 py-2 rounded-md font-medium text-white ${
              isRunning
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-accent-blue hover:bg-accent-blue/80'
            }`}
          >
            {isRunning ? '测试运行中...' : '运行性能测试'}
          </button>

          {report && (
            <button
              onClick={downloadReport}
              className="px-4 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700"
            >
              下载测试报告
            </button>
          )}
        </div>

        {isRunning && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">当前测试: {currentTest}</span>
              <span className="text-text-secondary">进度: {progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-accent-blue h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 测试结果 */}
      {results && (
        <div className="space-y-6">
          {/* 评估摘要 */}
          {evaluation && (
            <div className={`p-4 rounded-lg border ${
              evaluation.failed === 0
                ? 'bg-green-50 border-green-200'
                : 'bg-yellow-50 border-yellow-200'
            }`}>
              <h3 className="text-lg font-semibold mb-2">
                测试评估结果
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-green-600 font-medium">通过: {evaluation.passed}</span>
                </div>
                <div>
                  <span className={`${evaluation.failed > 0 ? 'text-red-600' : 'text-green-600'} font-medium`}>
                    失败: {evaluation.failed}
                  </span>
                </div>
              </div>
              {evaluation.failed > 0 && (
                <div className="mt-3">
                  <h4 className="font-medium text-red-600 mb-1">问题详情:</h4>
                  <ul className="text-sm text-red-600 space-y-1">
                    {evaluation.details
                      .filter((detail: any) => !detail.passed)
                      .map((detail: any, index: number) => (
                        <li key={index}>• {detail.issues[0]}</li>
                      ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* 详细测试结果 */}
          <div className="space-y-6">
            {results.map((result: any, index: number) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-text-primary mb-4">
                  {result.test === 'dataSampling' && '数据采样性能测试'}
                  {result.test === 'cachePerformance' && '缓存性能测试'}
                  {result.test === 'memoryUsage' && '内存使用测试'}
                  {result.test === 'renderPerformance' && '渲染性能测试'}
                </h3>
                {formatTestResult(result)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 无结果时的提示 */}
      {!results && !isRunning && (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-text-secondary mb-4">点击"运行性能测试"按钮开始测试图表性能</p>
          <p className="text-sm text-text-secondary">
            测试将评估数据采样、缓存、内存使用和渲染性能等方面的优化效果
          </p>
        </div>
      )}
    </div>
  );
};

export default PerformanceTestRunner;
