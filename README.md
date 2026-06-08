# 企业碳排放核算与报告可视化系统

企业碳排放核算、因子管理、数据汇总、图表报表和减排目标跟踪的全栈可视化平台。

## 技术栈

- **后端**: FastAPI + SQLAlchemy + PostgreSQL
- **前端**: React 18 + Ant Design 5 + AntV G2Plot
- **构建工具**: Vite

## 项目结构

```
.
├── backend/                # FastAPI 后端
│   ├── app/
│   │   ├── routers/        # API 路由模块
│   │   ├── __init__.py
│   │   ├── main.py         # 应用入口
│   │   ├── config.py       # 配置
│   │   ├── database.py     # 数据库连接
│   │   ├── models.py       # ORM 模型
│   │   └── schemas.py      # Pydantic 模型
│   ├── seed_data.py        # 初始化数据脚本
│   ├── .env.example
│   └── requirements.txt
└── frontend/               # React 前端
    ├── src/
    │   ├── pages/          # 页面组件
    │   ├── services/       # API 服务
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 功能模块

1. **数据看板** - 年度总览、核心指标、趋势图表
2. **排放源分类** - 范围1/2/3三级分类树形管理
3. **排放源管理** - 煤炭、电力、天然气等排放源维护
4. **因子库管理** - IPCC 等标准排放因子库
5. **碳排放核算** - 在线计算器 + 核算记录管理
6. **图表报表** - 6 种 AntV 可视化图表
7. **减排目标跟踪** - 目标进度仪表盘、完成率计算

## 快速开始

### 1. 启动 PostgreSQL 数据库

确保本地 PostgreSQL 服务已启动，创建数据库：

```sql
CREATE DATABASE carbon_accounting;
```

### 2. 配置后端环境变量

```bash
cd backend
copy .env.example .env
# 编辑 .env 修改数据库连接信息
```

### 3. 安装后端依赖并启动

```bash
cd backend
pip install -r requirements.txt
python seed_data.py          # 初始化示例数据
uvicorn app.main:app --reload  # 启动后端服务 http://localhost:8000
```

API 文档: http://localhost:8000/docs

### 4. 安装前端依赖并启动

```bash
cd frontend
npm install
npm run dev                 # 启动前端服务 http://localhost:5173
```

## API 接口一览

| 模块 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 分类 | GET/POST | /api/categories | 分类列表/新增 |
| 分类 | GET/PUT/DELETE | /api/categories/{id} | 分类详情/更新/删除 |
| 分类 | GET | /api/categories/tree | 分类树形结构 |
| 排放源 | GET/POST | /api/sources | 排放源列表/新增 |
| 排放源 | GET/PUT/DELETE | /api/sources/{id} | 排放源详情/更新/删除 |
| 因子 | GET/POST | /api/factors | 因子列表/新增 |
| 因子 | GET/PUT/DELETE | /api/factors/{id} | 因子详情/更新/删除 |
| 排放数据 | GET/POST | /api/emissions | 排放列表/新增 |
| 排放数据 | GET | /api/emissions/summary | 排放汇总统计 |
| 排放数据 | POST | /api/emissions/calculate | 在线计算排放量 |
| 目标 | GET/POST | /api/targets | 目标列表/新增 |
| 目标 | GET | /api/targets/{id}/progress | 目标完成进度 |
