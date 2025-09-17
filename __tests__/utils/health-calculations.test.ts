import { describe, it, expect } from 'vitest'
import { 
  calculateMetricHealth, 
  calculateNetworkHealth, 
  calculateOverallHealth, 
  calculateLoadBalance 
} from '../../src/utils/health-calculations'
import { HealthStatus, LoadBalanceStatus, Server, MetricSample } from '../../src/types'

describe('Health Calculations', () => {
  describe('calculateMetricHealth', () => {
    it('应该返回 HEALTHY 当值低于警告阈值', () => {
      const result = calculateMetricHealth(50, 70, 90)
      expect(result).toBe(HealthStatus.HEALTHY)
    })

    it('应该返回 WARNING 当值在警告和临界阈值之间', () => {
      const result = calculateMetricHealth(80, 70, 90)
      expect(result).toBe(HealthStatus.WARNING)
    })

    it('应该返回 CRITICAL 当值达到或超过临界阈值', () => {
      const result = calculateMetricHealth(95, 70, 90)
      expect(result).toBe(HealthStatus.CRITICAL)
    })

    it('应该返回 CRITICAL 当值等于临界阈值', () => {
      const result = calculateMetricHealth(90, 70, 90)
      expect(result).toBe(HealthStatus.CRITICAL)
    })
  })

  describe('calculateNetworkHealth', () => {
    it('应该基于较大的网络值计算健康状态', () => {
      const result = calculateNetworkHealth(150, 80, 100, 200)
      expect(result).toBe(HealthStatus.WARNING)
    })

    it('应该返回 CRITICAL 当任一网络值超过临界阈值', () => {
      const result = calculateNetworkHealth(250, 50, 100, 200)
      expect(result).toBe(HealthStatus.CRITICAL)
    })

    it('应该返回 HEALTHY 当两个网络值都低于警告阈值', () => {
      const result = calculateNetworkHealth(50, 30, 100, 200)
      expect(result).toBe(HealthStatus.HEALTHY)
    })
  })

  describe('calculateOverallHealth (calcHealthStatus)', () => {
    const createMockHealth = (statuses: HealthStatus[]) => ({
      status: HealthStatus.HEALTHY,
      loadBalanceStatus: LoadBalanceStatus.BALANCED,
      cpu: { current: 0, average: 0, status: statuses[0] },
      memory: { current: 0, average: 0, status: statuses[1] },
      disk: { current: 0, average: 0, status: statuses[2] },
      network: { 
        inCurrent: 0, outCurrent: 0, inAverage: 0, outAverage: 0, 
        status: statuses[3] 
      },
      load: { current: 0, average: 0, status: statuses[4] },
      lastUpdated: Date.now()
    })

    it('应该返回 HEALTHY 当所有指标都健康', () => {
      const health = createMockHealth([
        HealthStatus.HEALTHY, HealthStatus.HEALTHY, HealthStatus.HEALTHY,
        HealthStatus.HEALTHY, HealthStatus.HEALTHY
      ])
      const result = calculateOverallHealth(health)
      expect(result).toBe(HealthStatus.HEALTHY)
    })

    it('应该返回 WARNING 当任一指标为 WARNING', () => {
      const health = createMockHealth([
        HealthStatus.HEALTHY, HealthStatus.WARNING, HealthStatus.HEALTHY,
        HealthStatus.HEALTHY, HealthStatus.HEALTHY
      ])
      const result = calculateOverallHealth(health)
      expect(result).toBe(HealthStatus.WARNING)
    })

    it('应该返回 CRITICAL 当任一指标为 CRITICAL', () => {
      const health = createMockHealth([
        HealthStatus.HEALTHY, HealthStatus.HEALTHY, HealthStatus.CRITICAL,
        HealthStatus.HEALTHY, HealthStatus.HEALTHY
      ])
      const result = calculateOverallHealth(health)
      expect(result).toBe(HealthStatus.CRITICAL)
    })

    it('应该返回 CRITICAL 当同时有 WARNING 和 CRITICAL 指标', () => {
      const health = createMockHealth([
        HealthStatus.WARNING, HealthStatus.CRITICAL, HealthStatus.HEALTHY,
        HealthStatus.WARNING, HealthStatus.HEALTHY
      ])
      const result = calculateOverallHealth(health)
      expect(result).toBe(HealthStatus.CRITICAL)
    })
  })

  describe('calculateLoadBalance (calcLbSkew)', () => {
    const createMockServer = (status: 'online' | 'offline' | 'maintenance'): Server => ({
      id: 'server-1',
      name: 'Test Server',
      region: 'us-east' as any,
      serviceType: 'web' as any,
      ipAddress: '192.168.1.1',
      tags: [],
      status,
      createdAt: new Date()
    })

    const createMockMetric = (cpu: number): MetricSample => ({
      timestamp: Date.now(),
      cpu,
      memory: 50,
      disk: 50,
      networkIn: 10,
      networkOut: 10,
      load1m: 1.0
    })

    it('应该返回 BALANCED 当服务器列表为空', () => {
      const servers: Server[] = []
      const metrics: MetricSample[] = []
      const result = calculateLoadBalance(servers, metrics)
      expect(result).toBe(LoadBalanceStatus.BALANCED)
    })

    it('应该返回 BALANCED 当只有一台在线服务器', () => {
      const servers = [
        createMockServer('online'),
        createMockServer('offline')
      ]
      const metrics = [
        createMockMetric(50),
        createMockMetric(60)
      ]
      const result = calculateLoadBalance(servers, metrics)
      expect(result).toBe(LoadBalanceStatus.BALANCED)
    })

    it('应该返回 BALANCED 当服务器负载均衡', () => {
      const servers = [
        createMockServer('online'),
        createMockServer('online'),
        createMockServer('online')
      ]
      const metrics = [
        createMockMetric(50),
        createMockMetric(55),
        createMockMetric(45)
      ]
      const result = calculateLoadBalance(servers, metrics)
      expect(result).toBe(LoadBalanceStatus.BALANCED)
    })

    it('应该返回 UNBALANCED 当服务器负载不均衡', () => {
      const servers = [
        createMockServer('online'),
        createMockServer('online'),
        createMockServer('online')
      ]
      const metrics = [
        createMockMetric(20),
        createMockMetric(80),
        createMockMetric(30)
      ]
      const result = calculateLoadBalance(servers, metrics)
      expect(result).toBe(LoadBalanceStatus.UNBALANCED)
    })

    it('应该只考虑在线服务器的负载', () => {
      const servers = [
        createMockServer('online'),
        createMockServer('offline'),
        createMockServer('maintenance'),
        createMockServer('online')
      ]
      const metrics = [
        createMockMetric(20),
        createMockMetric(90),  // 离线服务器，应该被忽略
        createMockMetric(95),  // 维护服务器，应该被忽略
        createMockMetric(25)
      ]
      const result = calculateLoadBalance(servers, metrics)
      expect(result).toBe(LoadBalanceStatus.BALANCED)
    })

    it('应该返回 BALANCED 当没有在线服务器的指标', () => {
      const servers = [
        createMockServer('offline'),
        createMockServer('maintenance')
      ]
      const metrics = [
        createMockMetric(50),
        createMockMetric(60)
      ]
      const result = calculateLoadBalance(servers, metrics)
      expect(result).toBe(LoadBalanceStatus.BALANCED)
    })
  })
})
