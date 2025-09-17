#!/bin/bash

# 系统监控仪表板一键启动脚本
# System Monitor Dashboard One-Click Startup Script

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# 项目信息
PROJECT_NAME="System Monitor Dashboard"
DEV_PORT=5173
PREVIEW_PORT=4173

# 打印带颜色的信息
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 显示横幅
show_banner() {
    echo -e "${CYAN}"
    echo "=========================================="
    echo "    $PROJECT_NAME"
    echo "    One-Click Startup Script"
    echo "=========================================="
    echo -e "${NC}"
}

# 检查 Node.js 版本
check_node_version() {
    print_info "检查 Node.js 版本..."
    
    if ! command -v node &> /dev/null; then
        print_error "Node.js 未安装！请先安装 Node.js 16+ 版本。"
        echo "下载地址: https://nodejs.org/"
        exit 1
    fi
    
    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 16 ]; then
        print_error "Node.js 版本过低！当前版本: $(node --version)，需要 16+ 版本。"
        exit 1
    fi
    
    print_success "Node.js 版本检查通过: $(node --version)"
}

# 检查 npm 是否可用
check_npm() {
    print_info "检查 npm..."
    
    if ! command -v npm &> /dev/null; then
        print_error "npm 未安装！请重新安装 Node.js。"
        exit 1
    fi
    
    print_success "npm 可用: $(npm --version)"
}

# 安装依赖
install_dependencies() {
    print_info "检查项目依赖..."
    
    if [ ! -d "node_modules" ]; then
        print_info "node_modules 目录不存在，正在安装依赖..."
        npm install
        
        if [ $? -eq 0 ]; then
            print_success "依赖安装完成！"
        else
            print_error "依赖安装失败！"
            exit 1
        fi
    else
        print_success "依赖已安装，跳过安装步骤。"
    fi
}

# 启动开发服务器
start_dev_server() {
    print_info "启动开发服务器..."
    echo ""
    
    # 显示访问信息
    echo -e "${GREEN}==========================================${NC}"
    echo -e "${GREEN}  开发服务器启动成功！${NC}"
    echo -e "${GREEN}==========================================${NC}"
    echo ""
    echo -e "${CYAN}访问地址:${NC} http://localhost:$DEV_PORT"
    echo ""
    echo -e "${YELLOW}快捷键:${NC}"
    echo "  Ctrl + C    : 停止服务器"
    echo "  Ctrl + S    : 保存文件（自动重载）"
    echo "  F5          : 浏览器刷新"
    echo ""
    echo -e "${BLUE}Vite 内置快捷键:${NC}"
    echo "  r           : 重启服务器"
    echo "  u           : 显示服务器 URL"
    echo "  o           : 在浏览器中打开"
    echo "  c           : 清除控制台"
    echo "  q           : 退出"
    echo ""
    echo -e "${YELLOW}提示:${NC} 服务器启动后，会自动在浏览器中打开项目页面。"
    echo ""
    
    # 启动开发服务器
    npm run dev
}

# 显示帮助信息
show_help() {
    echo "系统监控仪表板一键启动脚本"
    echo ""
    echo "用法: ./run.sh [选项]"
    echo ""
    echo "选项:"
    echo "  -h, --help     显示帮助信息"
    echo "  -i, --install  仅安装依赖"
    echo "  -b, --build    构建生产版本"
    echo "  -p, --preview  预览生产版本"
    echo "  -t, --test     运行测试"
    echo "  -c, --clean    清理并重新安装"
    echo ""
    echo "示例:"
    echo "  ./run.sh              # 启动开发服务器"
    echo "  ./run.sh --build      # 构建生产版本"
    echo "  ./run.sh --preview    # 预览生产版本"
    echo "  ./run.sh --test       # 运行测试"
    echo "  ./run.sh --clean      # 清理并重新安装依赖"
}

# 清理依赖
clean_dependencies() {
    print_info "清理依赖..."
    
    if [ -d "node_modules" ]; then
        rm -rf node_modules
        print_success "node_modules 目录已删除"
    fi
    
    if [ -f "package-lock.json" ]; then
        rm -f package-lock.json
        print_success "package-lock.json 已删除"
    fi
    
    print_info "重新安装依赖..."
    npm install
    
    if [ $? -eq 0 ]; then
        print_success "依赖重新安装完成！"
    else
        print_error "依赖安装失败！"
        exit 1
    fi
}

# 构建生产版本
build_project() {
    print_info "构建生产版本..."
    npm run build
    
    if [ $? -eq 0 ]; then
        print_success "构建完成！输出目录: dist/"
    else
        print_error "构建失败！"
        exit 1
    fi
}

# 预览生产版本
preview_project() {
    print_info "预览生产版本..."
    
    if [ ! -d "dist" ]; then
        print_warning "dist 目录不存在，正在构建..."
        build_project
    fi
    
    echo ""
    echo -e "${GREEN}==========================================${NC}"
    echo -e "${GREEN}  生产版本预览服务器启动成功！${NC}"
    echo -e "${GREEN}==========================================${NC}"
    echo ""
    echo -e "${CYAN}访问地址:${NC} http://localhost:$PREVIEW_PORT"
    echo ""
    
    npm run preview
}

# 运行测试
run_tests() {
    print_info "运行测试..."
    npm run test:run
    
    if [ $? -eq 0 ]; then
        print_success "测试运行完成！"
    else
        print_error "测试运行失败！"
        exit 1
    fi
}

# 主函数
main() {
    # 解析命令行参数
    case "$1" in
        -h|--help)
            show_help
            exit 0
            ;;
        -i|--install)
            show_banner
            check_node_version
            check_npm
            install_dependencies
            print_success "依赖安装完成！"
            exit 0
            ;;
        -b|--build)
            show_banner
            check_node_version
            check_npm
            install_dependencies
            build_project
            exit 0
            ;;
        -p|--preview)
            show_banner
            check_node_version
            check_npm
            preview_project
            exit 0
            ;;
        -t|--test)
            show_banner
            check_node_version
            check_npm
            install_dependencies
            run_tests
            exit 0
            ;;
        -c|--clean)
            show_banner
            check_node_version
            check_npm
            clean_dependencies
            print_success "清理和重新安装完成！"
            exit 0
            ;;
        "")
            # 默认启动开发服务器
            show_banner
            check_node_version
            check_npm
            install_dependencies
            start_dev_server
            ;;
        *)
            print_error "未知选项: $1"
            echo ""
            show_help
            exit 1
            ;;
    esac
}

# 捕获 Ctrl+C 信号
trap 'print_warning "正在停止服务器..."; exit 0' INT

# 运行主函数
main "$@"
