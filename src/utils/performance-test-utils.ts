import { PerformanceMonitor } from './performance-utils';
import { DataCacheManager } from './performance-utils';
import { sampleData } from './performance-utils';
import { MetricSample } from '../types';

// 测试数据生成器
export class TestDataGenerator {
  static generateMetricSamples(
    count: number,
    startTime: number = Date.now() - 60 * 60 * 1000,
    interval: number = 1000
  ): MetricSample[] {
    const samples: MetricSample[] = [];
    
    for (let i = 0; i < count; i++) {
      const timestamp = startTime + (i * interval);
      samples.push({
        timestamp,
        cpu: Math.random() * 100,
        memory: Math.random() * 100,
        disk: Math.random() * 100,
        networkIn: Math.random() * 1000,
        networkOut: Math.random() * 1000,
        load1m: Math.random() * 10
      });
    }
    
    return samples;
  }

  static generateLargeDataset(size: number): MetricSample[] {
    return this.generateMetricSamples(size);
  }

  static generateTimeSeriesData(size: number): any[] {
    const data = [];
    const now = Date.now();
    
    for (let i = 0; i < size; i++) {
      data.push({
        timestamp: now - (size - i) * 1000,
        time: new Date(now - (size - i) * 1000).toLocaleTimeString(),
        cpu: Math.random() * 100,
        memory: Math.random() * 100,
        disk: Math.random() * 100,
        networkIn: Math.random() * 1000,
        networkOut: Math.random() * 1000,
        load1m: Math.random() * 10
      });
    }
    
    return data;
  }
}

// 性能测试套件
export class PerformanceTestSuite {
  private results: any[] = [];
  private performanceMonitor: PerformanceMonitor;

  constructor() {
    this.performanceMonitor = new PerformanceMonitor();
  }

  // 测试数据采样性能
  async testDataSampling(): Promise<any> {
    console.log('开始数据采样性能测试...');
    
    const testSizes = [100, 1000, 10000, 50000];
    const results: any = {};

    for (const size of testSizes) {
      const data = TestDataGenerator.generateLargeDataset(size);
      
      const startTimer = this.performanceMonitor.startTimer();
      const sampled = sampleData(data, {
        maxDataPoints: 500,
        samplingMethod: 'lttb'
      });
      const processingTime = startTimer();

      results[size] = {
        originalSize: size,
        sampledSize: sampled.length,
        processingTime,
        reductionRatio: ((size - sampled.length) / size * 100).toFixed(2) + '%'
      };

      console.log(`数据采样测试 - 原始大小: ${size}, 采样后: ${sampled.length}, 耗时: ${processingTime.toFixed(2)}ms`);
    }

    this.results.push({
      test: 'dataSampling',
      results,
      timestamp: Date.now()
    });

    return results;
  }

  // 测试缓存性能
  async testCachePerformance(): Promise<any> {
    console.log('开始缓存性能测试...');
    
    const cache = new DataCacheManager(1000, 5 * 60 * 1000);
    const testData = TestDataGenerator.generateLargeDataset(1000);
    
    // 测试写入性能
    const writeStart = this.performanceMonitor.startTimer();
    for (let i = 0; i < 1000; i++) {
      cache.set(`key_${i}`, testData.slice(0, i % 100 + 1));
    }
    const writeTime = writeStart();

    // 测试读取性能
    const readStart = this.performanceMonitor.startTimer();
    for (let i = 0; i < 1000; i++) {
      cache.get(`key_${i}`);
    }
    const readTime = readStart();

    // 测试缓存命中率
    let hits = 0;
    let misses = 0;
    for (let i = 0; i < 1000; i++) {
      const result = cache.get(`key_${i % 100}`); // 只测试前100个key
      if (result) {
        hits++;
      } else {
        misses++;
      }
    }

    const results = {
      writeOperations: 1000,
      writeTime,
      readOperations: 1000,
      readTime,
      cacheHits: hits,
      cacheMisses: misses,
      hitRate: ((hits / (hits + misses)) * 100).toFixed(2) + '%',
      cacheSize: cache.size()
    };

    console.log(`缓存性能测试 - 写入: ${writeTime.toFixed(2)}ms, 读取: ${readTime.toFixed(2)}ms, 命中率: ${results.hitRate}`);

    this.results.push({
      test: 'cachePerformance',
      results,
      timestamp: Date.now()
    });

    return results;
  }

  // 测试内存使用
  async testMemoryUsage(): Promise<any> {
    console.log('开始内存使用测试...');
    
    const initialMemory = this.performanceMonitor.measureMemoryUsage();
    const dataSets: any[] = [];

    // 创建大量数据
    for (let i = 0; i < 10; i++) {
      dataSets.push(TestDataGenerator.generateLargeDataset(10000));
    }

    const peakMemory = this.performanceMonitor.measureMemoryUsage();

    // 清理数据
    dataSets.length = 0;
    
    // 强制垃圾回收（如果可用）
    if (typeof (globalThis as any).gc === 'function') {
      (globalThis as any).gc();
    }

    const finalMemory = this.performanceMonitor.measureMemoryUsage();

    const results = {
      initialMemoryMB: initialMemory.toFixed(2),
      peakMemoryMB: peakMemory.toFixed(2),
      finalMemoryMB: finalMemory.toFixed(2),
      memoryIncreaseMB: (peakMemory - initialMemory).toFixed(2),
      memoryReleasedMB: (peakMemory - finalMemory).toFixed(2)
    };

    console.log(`内存使用测试 - 初始: ${initialMemory.toFixed(2)}MB, 峰值: ${peakMemory.toFixed(2)}MB, 最终: ${finalMemory.toFixed(2)}MB`);

    this.results.push({
      test: 'memoryUsage',
      results,
      timestamp: Date.now()
    });

    return results;
  }

  // 测试渲染性能
  async testRenderPerformance(): Promise<any> {
    console.log('开始渲染性能测试...');
    
    const dataSizes = [100, 500, 1000, 2000];
    const results: any = {};

    for (const size of dataSizes) {
      const data = TestDataGenerator.generateTimeSeriesData(size);
      
      // 模拟渲染时间
      const startTimer = this.performanceMonitor.startTimer();
      
      // 模拟React渲染过程
      const virtualDOM = this.simulateRender(data);
      const processingTime = startTimer();

      results[size] = {
        dataSize: size,
        renderTime: processingTime,
        virtualDOMNodes: virtualDOM.length
      };

      console.log(`渲染性能测试 - 数据大小: ${size}, 耗时: ${processingTime.toFixed(2)}ms`);
    }

    this.results.push({
      test: 'renderPerformance',
      results,
      timestamp: Date.now()
    });

    return results;
  }

  // 模拟渲染过程
  private simulateRender(data: any[]): any[] {
    const virtualDOM: any[] = [];
    
    // 模拟创建虚拟DOM节点
    data.forEach((item, index) => {
      virtualDOM.push({
        type: 'div',
        props: {
          key: index,
          className: 'data-point',
          style: {
            left: `${index * 2}px`,
            top: `${100 - item.cpu}%`
          }
        },
        children: [
          {
            type: 'span',
            props: { className: 'value' },
            children: item.cpu.toFixed(2)
          }
        ]
      });
    });

    return virtualDOM;
  }

  // 运行所有测试
  async runAllTests(): Promise<any> {
    console.log('开始运行所有性能测试...');
    
    const startTime = Date.now();
    
    await this.testDataSampling();
    await this.testCachePerformance();
    await this.testMemoryUsage();
    await this.testRenderPerformance();
    
    const totalTime = Date.now() - startTime;

    const summary = {
      totalTestTime: totalTime,
      testsRun: this.results.length,
      results: this.results
    };

    console.log(`所有测试完成，总耗时: ${totalTime}ms`);
    
    return summary;
  }

  // 生成测试报告
  generateReport(): string {
    let report = '# 性能测试报告\n\n';
    report += `生成时间: ${new Date().toLocaleString()}\n\n`;

    this.results.forEach(testResult => {
      report += `## ${testResult.test}\n\n`;
      
      switch (testResult.test) {
        case 'dataSampling':
          report += '| 数据大小 | 采样后大小 | 处理时间 | 压缩比率 |\n';
          report += '|---------|-----------|----------|----------|\n';
          Object.entries(testResult.results).forEach(([size, result]: [string, any]) => {
            report += `| ${size} | ${result.sampledSize} | ${result.processingTime.toFixed(2)}ms | ${result.reductionRatio} |\n`;
          });
          break;
          
        case 'cachePerformance':
          const r = testResult.results;
          report += `| 指标 | 值 |\n`;
          report += `|------|-----|\n`;
          report += `| 写入操作数 | ${r.writeOperations} |\n`;
          report += `| 写入时间 | ${r.writeTime.toFixed(2)}ms |\n`;
          report += `| 读取操作数 | ${r.readOperations} |\n`;
          report += `| 读取时间 | ${r.readTime.toFixed(2)}ms |\n`;
          report += `| 缓存命中数 | ${r.cacheHits} |\n`;
          report += `| 缓存未命中数 | ${r.cacheMisses} |\n`;
          report += `| 命中率 | ${r.hitRate} |\n`;
          break;
          
        case 'memoryUsage':
          const m = testResult.results;
          report += `| 指标 | 值 (MB) |\n`;
          report += `|------|----------|\n`;
          report += `| 初始内存 | ${m.initialMemoryMB} |\n`;
          report += `| 峰值内存 | ${m.peakMemoryMB} |\n`;
          report += `| 最终内存 | ${m.finalMemoryMB} |\n`;
          report += `| 内存增长 | ${m.memoryIncreaseMB} |\n`;
          report += `| 内存释放 | ${m.memoryReleasedMB} |\n`;
          break;
          
        case 'renderPerformance':
          report += '| 数据大小 | 渲染时间 | 虚拟DOM节点数 |\n';
          report += '|---------|----------|-------------|\n';
          Object.entries(testResult.results).forEach(([size, result]: [string, any]) => {
            report += `| ${size} | ${result.renderTime.toFixed(2)}ms | ${result.virtualDOMNodes} |\n`;
          });
          break;
      }
      
      report += '\n';
    });

    return report;
  }

  // 获取测试结果
  getResults(): any[] {
    return this.results;
  }

  // 清空测试结果
  clearResults(): void {
    this.results = [];
  }
}

// 性能基准测试
export class PerformanceBenchmark {
  private static thresholds = {
    dataSampling: {
      small: { maxTime: 10, maxSize: 100 },
      medium: { maxTime: 50, maxSize: 1000 },
      large: { maxTime: 200, maxSize: 10000 }
    },
    cache: {
      readTime: 1,
      writeTime: 5,
      hitRate: 0.8
    },
    memory: {
      maxIncrease: 50 // MB
    },
    render: {
      small: { maxTime: 16 }, // 60fps
      medium: { maxTime: 32 },
      large: { maxTime: 64 }
    }
  };

  static evaluateResults(results: any[]): any {
    const evaluation: any = {
      passed: 0,
      failed: 0,
      details: []
    };

    results.forEach(testResult => {
      const testEvaluation = this.evaluateTest(testResult);
      evaluation.details.push(testEvaluation);
      
      if (testEvaluation.passed) {
        evaluation.passed++;
      } else {
        evaluation.failed++;
      }
    });

    return evaluation;
  }

  private static evaluateTest(testResult: any): any {
    const evaluation: any = {
      test: testResult.test,
      passed: true,
      issues: []
    };

    switch (testResult.test) {
      case 'dataSampling':
        Object.entries(testResult.results).forEach(([size, result]: [string, any]) => {
          const sizeNum = parseInt(size);
          let threshold;
          
          if (sizeNum <= 100) threshold = this.thresholds.dataSampling.small;
          else if (sizeNum <= 1000) threshold = this.thresholds.dataSampling.medium;
          else threshold = this.thresholds.dataSampling.large;
          
          if (result.processingTime > threshold.maxTime) {
            evaluation.passed = false;
            evaluation.issues.push(`数据采样处理时间超限: ${size} 数据点耗时 ${result.processingTime.toFixed(2)}ms > ${threshold.maxTime}ms`);
          }
        });
        break;
        
      case 'cachePerformance':
        const r = testResult.results;
        if (r.readTime > this.thresholds.cache.readTime) {
          evaluation.passed = false;
          evaluation.issues.push(`缓存读取时间超限: ${r.readTime.toFixed(2)}ms > ${this.thresholds.cache.readTime}ms`);
        }
        if (r.writeTime > this.thresholds.cache.writeTime) {
          evaluation.passed = false;
          evaluation.issues.push(`缓存写入时间超限: ${r.writeTime.toFixed(2)}ms > ${this.thresholds.cache.writeTime}ms`);
        }
        if (parseFloat(r.hitRate) < this.thresholds.cache.hitRate * 100) {
          evaluation.passed = false;
          evaluation.issues.push(`缓存命中率过低: ${r.hitRate} < ${this.thresholds.cache.hitRate * 100}%`);
        }
        break;
        
      case 'memoryUsage':
        const m = testResult.results;
        if (parseFloat(m.memoryIncreaseMB) > this.thresholds.memory.maxIncrease) {
          evaluation.passed = false;
          evaluation.issues.push(`内存增长超限: ${m.memoryIncreaseMB}MB > ${this.thresholds.memory.maxIncrease}MB`);
        }
        break;
        
      case 'renderPerformance':
        Object.entries(testResult.results).forEach(([size, result]: [string, any]) => {
          const sizeNum = parseInt(size);
          let threshold;
          
          if (sizeNum <= 100) threshold = this.thresholds.render.small;
          else if (sizeNum <= 500) threshold = this.thresholds.render.medium;
          else threshold = this.thresholds.render.large;
          
          if (result.renderTime > threshold.maxTime) {
            evaluation.passed = false;
            evaluation.issues.push(`渲染时间超限: ${size} 数据点耗时 ${result.renderTime.toFixed(2)}ms > ${threshold.maxTime}ms`);
          }
        });
        break;
    }

    return evaluation;
  }
}
