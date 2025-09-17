# 系统监控 Web 面板 (System Monitor Dashboard)

基于 React + Vite + TypeScript 构建的现代化系统监控面板，采用深色蓝黑主题设计。

## 技术栈

- **前端框架**: React 18
- **构建工具**: Vite
- **编程语言**: TypeScript
- **样式框架**: Tailwind CSS
- **开发工具**: ESLint

## 主题配置

项目采用深色蓝黑主题，CSS 变量定义如下：

```css
:root {
  --primary-bg: #0a0e27;
  --secondary-bg: #1a1d3e;
  --accent-blue: #00d4ff;
  --success-green: #00ff88;
  --warning-yellow: #ffb800;
  --error-red: #ff4757;
  --text-primary: #e6eef9;
  --text-secondary: #9aa5b1;
  --border-color: #2a2f55;
}
```

## 布局结构

### 整体布局
- **顶部控制台**: 固定高度 60px，包含系统标题和状态指示器
- **左侧边栏**: 固定宽度 300px，包含导航菜单和系统信息
- **右侧主区域**: 
  - 上部分 30%: 系统状态监控
  - 下部分 70%: 数据可视化

### 组件结构
```
src/
├── components/
│   ├── layout/           # 布局组件
│   │   ├── Header.tsx    # 顶部控制台
│   │   ├── Sidebar.tsx   # 左侧边栏
│   │   └── MainLayout.tsx # 主布局
│   └── dashboard/       # 仪表板组件
│       ├── SystemStatus.tsx # 系统状态
│       └── Visualization.tsx # 数据可视化
```

## 功能特性

### 1. 系统状态监控
- CPU 使用率实时显示
- 内存使用情况监控
- 磁盘空间使用统计
- 网络速度监控
- 系统温度检测
- 系统运行时间统计

### 2. 进程管理
- 实时进程列表
- CPU 和内存使用率排序
- 进程详细信息显示

### 3. 数据可视化
- CPU 使用率趋势图表
- 内存使用趋势图表
- 系统性能指标进度条
- 实时活动日志

### 4. 导航功能
- 多功能导航菜单
- 状态指示器
- 系统版本信息

## 快速开始

### 环境要求
- Node.js 16+
- npm 或 yarn

### 安装依赖
```bash
npm install
```

### 运行指令

#### 开发模式
```bash
npm run dev
```
- **本地端口**: 5173
- **访问地址**: http://localhost:5173
- **功能**: 热重载开发环境

#### 生产构建
```bash
npm run build
```
- **输出目录**: `dist/`
- **功能**: 构建生产环境版本

#### 预览构建结果
```bash
npm run preview
```
- **本地端口**: 4173
- **访问地址**: http://localhost:4173
- **功能**: 预览生产构建结果

#### 运行测试
```bash
npm test              # 运行所有测试
npm run test:run      # 运行测试一次
npm run test:coverage # 运行测试覆盖率
```

#### 代码检查
```bash
npm run lint
```

### 初始账号
**无需账号** - 本项目为本地监控面板，无需登录认证即可访问所有功能。

### 快捷键

#### 开发环境快捷键
- `Ctrl + C`: 停止开发服务器
- `Ctrl + S`: 保存文件（自动热重载）
- `F5`: 浏览器刷新

#### 浏览器开发者工具
- `F12`: 打开/关闭开发者工具
- `Ctrl + Shift + I`: 打开开发者工具
- `Ctrl + Shift + J`: 打开控制台
- `Ctrl + Shift + C`: 元素检查

#### Vite 内置快捷键
- `r`: 重启开发服务器
- `u`: 显示服务器 URL
- `o`: 在浏览器中打开
- `c`: 清除控制台
- `q`: 退出

### 一键启动脚本

#### 使用 run.sh 脚本
```bash
# 给脚本执行权限（Linux/macOS）
chmod +x run.sh

# 运行脚本
./run.sh
```

#### Windows 用户
```bash
# 在 Git Bash 或 WSL 中运行
./run.sh

# 或直接使用 PowerShell/CMD
npm install && npm run dev
```

#### run.sh 脚本功能
- 自动检查 Node.js 版本
- 安装项目依赖
- 启动开发服务器
- 显示访问地址和快捷键提示
- 错误处理和友好提示

## 开发指南

## 项目结构

```
system-monitor-dashboard/
├── public/               # 静态资源
├── src/
│   ├── assets/          # 资源文件
│   ├── components/      # 组件
│   │   ├── layout/      # 布局组件
│   │   └── dashboard/   # 仪表板组件
│   ├── hooks/           # 自定义 Hooks
│   ├── types/           # TypeScript 类型定义
│   ├── utils/           # 工具函数
│   ├── App.tsx          # 主应用组件
│   ├── main.tsx         # 应用入口
│   └── index.css        # 全局样式
├── package.json         # 项目配置
├── tailwind.config.js   # Tailwind 配置
├── tsconfig.json        # TypeScript 配置
├── vite.config.ts       # Vite 配置
└── README.md           # 项目说明
```

## 自定义配置

### 主题颜色
在 `src/index.css` 中修改 CSS 变量即可自定义主题颜色。

### 布局尺寸
在 `tailwind.config.js` 中可以自定义布局尺寸：

```javascript
theme: {
  extend: {
    height: {
      'header': '60px',
      'sidebar': '300px',
    },
  },
}
```

### 组件扩展
- 在 `src/components/` 目录下添加新组件
- 遵循现有的组件结构和命名规范
- 使用 TypeScript 确保类型安全

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 许可证

MIT License

## 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 更新日志

### v1.0.0
- 初始版本发布
- 基础布局结构
- 系统监控功能
- 数据可视化组件
- 深色主题支持
