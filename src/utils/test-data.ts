// 测试数据生成系统的简单脚本
import { dataManager, startDataUpdates, stopDataUpdates } from './data';
import { TaskStatus, AlertSeverity } from '../types';

// 测试函数
export function testDataSystem() {
  console.log('=== 数据系统测试 ===');
  
  // 测试服务器数据
  const servers = dataManager.getServers();
  console.log(`生成了 ${servers.length} 台服务器:`);
  servers.forEach(server => {
    console.log(`- ${server.name} (${server.region}, ${server.serviceType}, ${server.status})`);
  });
  
  // 测试指标数据
  console.log('\n=== 指标数据测试 ===');
  const firstServer = servers[0];
  const metrics = dataManager.getServerMetrics(firstServer.id);
  if (metrics) {
    console.log(`服务器 ${firstServer.name} 有 ${metrics.samples.length} 个历史样本`);
    const latestMetrics = dataManager.getLatestMetrics(firstServer.id);
    if (latestMetrics) {
      console.log('最新指标:', {
        cpu: `${latestMetrics.cpu.toFixed(1)}%`,
        memory: `${latestMetrics.memory.toFixed(1)}%`,
        disk: `${latestMetrics.disk.toFixed(1)}%`,
        networkIn: `${latestMetrics.networkIn.toFixed(1)} MB/s`,
        networkOut: `${latestMetrics.networkOut.toFixed(1)} MB/s`,
        load1m: latestMetrics.load1m.toFixed(2)
      });
    }
  }
  
  // 测试任务数据
  console.log('\n=== 任务数据测试 ===');
  const tasks = dataManager.getTasks();
  console.log(`生成了 ${tasks.length} 个任务:`);
  const tasksByStatus = {
    queued: dataManager.getTasksByStatus(TaskStatus.QUEUED).length,
    running: dataManager.getTasksByStatus(TaskStatus.RUNNING).length,
    completed: dataManager.getTasksByStatus(TaskStatus.COMPLETED).length,
    failed: dataManager.getTasksByStatus(TaskStatus.FAILED).length
  };
  console.log('任务状态分布:', tasksByStatus);
  
  // 测试告警数据
  console.log('\n=== 告警数据测试 ===');
  const alerts = dataManager.getAlerts();
  console.log(`生成了 ${alerts.length} 个告警:`);
  const alertsBySeverity = {
    critical: dataManager.getAlertsBySeverity(AlertSeverity.CRITICAL).length,
    error: dataManager.getAlertsBySeverity(AlertSeverity.ERROR).length,
    warning: dataManager.getAlertsBySeverity(AlertSeverity.WARNING).length,
    info: dataManager.getAlertsBySeverity(AlertSeverity.INFO).length
  };
  console.log('告警严重级别分布:', alertsBySeverity);
  console.log('未确认告警数量:', dataManager.getUnacknowledgedAlerts().length);
  
  // 测试系统统计
  console.log('\n=== 系统统计测试 ===');
  const stats = dataManager.getSystemStats();
  console.log('系统统计:', stats);
  
  // 测试实时更新
  console.log('\n=== 实时更新测试 ===');
  console.log('开始实时更新...');
  
  let updateCount = 0;
  const callback = (type: 'metrics' | 'tasks' | 'alerts', data: any) => {
    updateCount++;
    console.log(`更新 #${updateCount}: ${type} 数据已更新`);
    
    if (type === 'metrics') {
      const latestMetrics = dataManager.getLatestMetrics(firstServer.id);
      if (latestMetrics) {
        console.log(`  ${firstServer.name} CPU: ${latestMetrics.cpu.toFixed(1)}%`);
      }
    }
    
    // 测试5次更新后停止
    if (updateCount >= 5) {
      console.log('测试完成，停止实时更新');
      dataManager.offDataUpdate(callback);
      stopDataUpdates();
    }
  };
  
  dataManager.onDataUpdate(callback);
  startDataUpdates();
  
  // 手动触发几次tick来测试
  setTimeout(() => {
    console.log('手动触发 tick...');
    dataManager.tick();
  }, 1000);
  
  setTimeout(() => {
    console.log('再次手动触发 tick...');
    dataManager.tick();
  }, 2000);
}

// 复杂度分析函数
export function analyzeComplexity() {
  console.log('\n=== 复杂度分析 ===');
  
  const servers = dataManager.getServers();
  const serverCount = servers.length;
  const samplesPerServer = 900; // 15分钟 × 60秒
  const metricsPerSample = 6; // cpu, memory, disk, networkIn, networkOut, load1m
  
  console.log('数据结构复杂度分析:');
  console.log(`- 服务器数量: ${serverCount}`);
  console.log(`- 每服务器历史样本: ${samplesPerServer}`);
  console.log(`- 每样本指标数: ${metricsPerSample}`);
  console.log(`- 总数据点: ${serverCount * samplesPerServer * metricsPerSample} 个`);
  
  console.log('\n时间复杂度:');
  console.log('- 初始化: O(n×m) - n个服务器，m个历史样本');
  console.log('- tick更新: O(n) - 线性更新所有服务器');
  console.log('- 查询操作: O(1) 到 O(n) - 取决于查询类型');
  
  console.log('\n空间复杂度:');
  console.log('- 指标存储: O(n×m) - 所有服务器的历史数据');
  console.log('- 任务存储: O(t) - t个任务');
  console.log('- 告警存储: O(a) - a个告警');
  
  // 计算内存使用估算
  const bytesPerSample = 8 * metricsPerSample + 8; // 每个数字8字节 + 时间戳
  const totalSampleBytes = serverCount * samplesPerServer * bytesPerSample;
  const estimatedMB = totalSampleBytes / (1024 * 1024);
  
  console.log(`\n估算内存使用: ${estimatedMB.toFixed(2)} MB (仅指标数据)`);
  
  console.log('\n性能特点:');
  console.log('- 随机游走算法确保数据连续性和真实性');
  console.log('- 滑动窗口机制防止内存泄漏');
  console.log('- 事件驱动更新机制支持实时响应');
  console.log('- 智能告警避免重复通知');
}
