# 老街风物采集平台

一个用于采集和展示老街历史风物（老手艺、老店铺、老建筑）的平台。

## 技术栈

- **前端**: Vue 3 + Vite + Vue Router
- **后端**: Node.js + Express + SQLite3
- **图表**: Chart.js + vue-chartjs

## 功能特性

### 角色说明
- **采集员**: 通过手机端提交风物信息（照片+描述+位置）
- **管理员**: PC端审核风物，查看数据看板
- **公共用户**: 查看已通过审核的风物展示墙

### 页面说明
- `/login` - 登录页面
- `/register` - 注册页面
- `/` - 公共展示墙（无需登录）
- `/mobile/collect` - 手机端采集表单
- `/mobile/my` - 手机端我的风物列表
- `/admin/dashboard` - PC端数据看板
- `/admin/entries` - PC端风物管理列表

## 启动命令

### 后端启动
```bash
cd backend
npm install
node server.js
```
后端服务运行在 http://localhost:3000

### 前端启动
```bash
cd frontend
npm install
npm run dev
```
前端服务运行在 http://localhost:5173

## 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 采集员 | collector1 | 123456 |
| 管理员 | admin1 | 123456 |

## 测试流程

1. **采集员提交风物**
   - 使用 collector1/123456 登录
   - 进入"采集"页面提交风物信息

2. **管理员审核风物**
   - 使用 admin1/123456 登录
   - 进入"风物列表"查看待审核风物
   - 点击"查看详情"进行审核

3. **查看展示墙**
   - 访问首页或 http://localhost:5173
   - 查看已通过审核的风物

## API 接口

- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `GET /api/auth/profile` - 获取用户信息
- `POST /api/entries` - 提交风物
- `GET /api/entries/my` - 我的风物列表
- `GET /api/admin` - 管理端风物列表
- `POST /api/admin/:id/review` - 审核风物
- `GET /api/stats/dashboard` - 数据看板
- `GET /api/stats/public` - 公共展示数据

## 数据库

- SQLite3 数据库
- Base64 格式存储照片
- 数据库文件: `backend/database/heritage.db`
- 首次启动自动初始化表结构和测试账号
