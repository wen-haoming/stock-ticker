# 📈 港股行情资讯看板 (HKStockTicker)

事件驱动的港股分析工具，帮助投资者理清"为什么涨跌"。

![Preview](docs/preview.png)

## ✨ 核心功能

- 📊 **K线蜡烛图** - D3.js 可视化，支持缩放平移
- 📰 **新闻热点标记** - K线图上叠加新闻热点，点击查看详情
- 🔍 **智能筛选** - 按影响类型筛选（财报、政策、大股东、沽空等）
- 🤖 **AI 解读** - 选择日期区间，AI 分析涨跌原因
- 📈 **趋势预测** - 基于新闻事件 + 技术指标预测未来走势
- 🔎 **相似事件** - 查找历史上相似新闻模式及后续走势

## 🛠 技术栈

- **前端**: React 18 + Vite + TypeScript + Ant Design + D3.js
- **后端**: Nitro + SQLite + Drizzle ORM
- **AI**: MiniMax API (code plan)

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/wen-haoming/hk-stock-ticker.git
cd hk-stock-ticker
```

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
# 启动前端 (Vite)
npm run dev

# 启动后端 (Nitro) - 另一个终端
npm run dev:server
```

打开 http://localhost:5173

### 4. 初始化数据

首次运行需要初始化港股数据：

```bash
curl http://localhost:3000/api/stocks/seed
```

## 📁 项目结构

```
hk-stock-ticker/
├── server/                    # Nitro 后端服务
│   ├── routes/               # API 路由
│   │   └── stocks/          # 股票相关 API
│   ├── db/                   # 数据库 (SQLite + Drizzle)
│   └── utils/                # 工具函数
│       └── fetchers/         # 数据抓取
├── src/                      # React 前端
│   ├── components/          # UI 组件
│   ├── stores/              # Zustand 状态管理
│   ├── services/             # API 调用
│   └── App.tsx              # 主页面
├── nitro.config.ts           # Nitro 配置
├── vite.config.ts            # Vite 配置
└── package.json
```

## 🔧 配置

### 环境变量

创建 `.env` 文件：

```env
# MiniMax AI (可选，用于AI分析功能)
MINIMAX_API_KEY=your_api_key

# 端口配置
PORT=3000
```

## 📝 开发计划

- [x] 项目初始化
- [x] 港股数据抓取
- [ ] K线图组件 (D3.js)
- [ ] 新闻面板
- [ ] AI 分析功能
- [ ] 趋势预测

## 📄 许可证

MIT

---

Inspired by [PokieTicker](https://github.com/owengetinfo-design/PokieTicker)
