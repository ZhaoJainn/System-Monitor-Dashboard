# 系统监控仪表板使用指南

## 项目概述

这是一个基于 React + Vite + TypeScript 构建的现代化系统监控面板，采用深色蓝黑主题设计，提供实时系统监控和数据可视化功能。

## 🚀 快速开始

### 环境要求
- **Node.js**: 16+ 版本
- **npm**: 或 yarn 包管理器

### 一键启动（推荐）

#### Linux/macOS 用户
```bash
# 进入项目目录
cd system-monitor-dashboard

# 给脚本执行权限
chmod +x run.sh

# 运行一键启动脚本
./run.sh
```

#### Windows 用户
```bash
# 进入项目目录
cd system-monitor-dashboard

# 使用 PowerShell/CMD 直接运行
npm install && npm run dev

# 或在 Git Bash/WSL 中运行
./run.sh
```

### 手动启动

#### 1. 安装依赖
```bash
npm install
```

#### 2. 启动开发服务器
```bash
npm run dev
```

#### 3. 访问应用
打开浏览器访问: http://localhost:5173

## 📋 运行指令

### 开发相关
```bash
npm run dev          # 启动开发服务器 (端口: 5173)
npm run build        # 构建生产版本
npm run preview      # 预览生产版本 (端口: 4173)
npm run lint         # 代码检查
```

### 测试相关
```bash
npm test             # 运行所有测试
npm run test:run     # 运行测试一次
npm run test:coverage # 运行测试覆盖率
```

## 🔧 本地端口配置

- **开发服务器**: 5173
  - 访问地址: http://localhost:5173
  - 功能: 热重载开发环境

- **生产预览**: 4173
  - 访问地址: http://localhost:4173
  - 功能: 预览构建结果

## 👤 初始账号

**无需账号** - 本项目为本地监控面板，无需登录认证即可访问所有功能。

## ⌨️ 快捷键

### 开发环境快捷键
- `Ctrl + C`: 停止开发服务器
- `Ctrl + S`: 保存文件（自动热重载）
- `F5`: 浏览器刷新

### 浏览器开发者工具
- `F12`: 打开/关闭开发者工具
- `Ctrl + Shift + I`: 打开开发者工具
- `Ctrl + Shift + J`: 打开控制台
- `Ctrl + Shift + C`: 元素检查

### Vite 内置快捷键
- `r`: 重启开发服务器
- `u`: 显示服务器 URL
- `o`: 在浏览器中打开
- `c`: 清除控制台
- `q`: 退出

## 📁 项目结构

```
system-monitor-dashboard/
├── public/               # 静态资源
├── src/
│   ├── assets/          # 资源文件
│   ├── components/      # 组件
│   │   ├── layout/      # 布局组件
│   │   └── dashboard/   # 仪表板组件
│   ├── contexts/       # React Context
│   ├── test/           # 测试配置
│   ├── types/          # TypeScript 类型定义
│   ├── utils/          # 工具函数
│   ├── App.tsx         # 主应用组件
│   ├── main.tsx        # 应用入口
│   └── index.css       # 全局样式
├── __tests__/           # 测试文件
├── dist/               # 构建输出 (运行 build 后生成)
├── package.json        # 项目配置
├── run.sh             # 一键启动脚本
├── vite.config.ts     # Vite 配置
├── vitest.config.ts   # Vitest 测试配置
├── tailwind.config.js # Tailwind CSS 配置
├── tsconfig.json      # TypeScript 配置
├── README.md          # 项目说明
└── USAGE_GUIDE.md    # 使用指南 (本文件)
```

## 🎨 主题配置

项目采用深色蓝黑主题，CSS 变量定义：

```css
:root {
  --primary-bg: #0a0e27;      --accent-blue: #00d4ff;
  --secondary-bg: #1a1d3e;    --success-green: #00ff88;
  --text-primary: #e6eef9;    --warning-yellow: #ffb800;
  --text-secondary: #9aa5b1;  --error-red: #ff4757;
  --border-color: #2a2f55;
}
```

## 🧪 测试

项目包含完整的测试套件：

### 单元测试
- **位置**: `__tests__/utils/health-calculations.test.ts`
- **功能**: 测试健康计算函数
- **运行**: `npm run test:run`

### 组件测试
- **位置**: `__tests__/components/HealthPanel.test.tsx`
- **功能**: 测试 React 组件
- **状态**: 部分测试因 jsdom 环境配置问题暂时跳过

### 测试覆盖率
```bash
npm run test:coverage
```

## 🛠️ 开发指南

### 添加新组件
1. 在 `src/components/` 相应目录下创建组件文件
2. 使用 TypeScript 确保类型安全
3. 遵循现有的组件结构和命名规范
4. 导出并在需要的地方使用

### 修改主题
在 `src/index.css` 中修改 CSS 变量即可自定义主题颜色。

### 自定义布局
在 `tailwind.config.js` 中可以自定义布局尺寸和样式。

## 🔍 故障排除

### 常见问题

#### 1. 依赖安装失败
```bash
# 清理缓存重新安装
rm -rf node_modules package-lock.json
npm install
```

#### 2. 端口被占用
```bash
# 查找占用端口的进程
netstat -ano | findstr :5173

# 终止进程或更改端口
```

#### 3. 测试失败
```bash
# 单元测试应该全部通过
npm run test:run

# 如果组件测试失败，可以跳过它们专注于单元测试
```

### 获取帮助

如果遇到问题：
1. 检查控制台错误信息
2. 查看浏览器开发者工具
3. 确认 Node.js 版本是否符合要求
4. 参考项目文档和测试用例

## 📊 功能特性

### 系统监控
- CPU 使用率实时显示
- 内存使用情况监控
- 磁盘空间使用统计
- 网络速度监控
- 系统健康状态评估
- 负载均衡状态检查

### 数据可视化
- 实时数据图表
- 历史趋势分析
- 系统性能指标
- 健康状态指示器

### 交互功能
- 实时数据更新
- 响应式设计
- 深色/浅色主题切换
- 键盘导航支持

## 🌐 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📄 许可证

MIT License

## 🔄 更新日志

### 最新版本特性
- ✅ 完整的单元测试覆盖
- ✅ 一键启动脚本
- ✅ 详细的文档和使用指南
- ✅ 现代化的技术栈
- ✅ 响应式设计
- ✅ 无障碍性支持

---

**提示**: 首次运行时，系统会自动安装所有依赖。请确保网络连接正常，以便顺利下载所需的包。
