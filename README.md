# 流程管理系统

## 技术栈
- Vue 2.7 + TypeScript
- Element UI 2.15
- Webpack 5
- MockJS

## 环境文件
```
.env.example          # 变量说明
.env.development      # 本地（local）
.env.test             # 测试（pre.01.casc）
.env.production       # 生产（10.17.66.210）
```

## 项目结构
```
src/
├── api/                          # API 请求封装
│   ├── modules/                  # 按模块划分的 API
│   │   ├── activity.ts           # 活动管理库 API
│   │   ├── task.ts               # 任务管理 API
│   │   └── workbench.ts          # 工作台 API
│   └── mock/                     # Mock 数据定义
│       ├── index.ts              # Mock 入口
│       ├── activity.ts           # 活动管理库 Mock 数据
│       ├── task.ts               # 任务管理 Mock 数据
│       └── workbench.ts          # 工作台 Mock 数据
├── layouts/                      # 布局组件
│   └── MainLayout.vue            # 主布局（顶部导航 + 内容区）
├── router/                       # 路由配置
│   └── index.ts                  # 路由定义（含活动新增/编辑）
├── styles/                       # 全局样式
│   └── global.scss               # 全局样式文件
├── types/                        # TypeScript 类型定义
│   ├── activity.ts               # 活动管理库类型接口
│   ├── activityForm.ts           # 活动表单类型接口
│   ├── task.ts                   # 任务管理类型接口
│   └── workbench.ts              # 工作台类型接口
├── utils/                        # 工具函数
│   ├── request.ts                # Axios 请求封装
│   └── collectWorkflowConditions.ts # 收集工作流已设置条件
├── views/                        # 页面组件
│   └── activity/                 # 活动管理库模块
│       ├── ActivityManagement.vue # 活动管理库主页面
│       ├── ActivityForm.vue       # 活动新增/编辑表单页（提交审批在表单页）
│       └── components/           # 活动管理库子组件
│           ├── CategoryTree.vue   # 左侧分类树（部门/专业/领域 tab 切换）
│           ├── ActivityTable.vue  # 活动列表表格（含复选框）
│           ├── WorkflowBlock.vue  # 工作流程区块容器
│           ├── WorkflowTable.vue  # 工作流程树形表格
│           └── ConditionDialog.vue # 流程条件设置弹窗
│   ├── task/                     # 任务管理模块
│   │   ├── TaskManagement.vue    # 任务管理主页面
│   │   └── components/           # 任务管理子组件
│   │       ├── TaskList.vue      # 左侧已发布活动列表
│   │       ├── TaskWorkflowTable.vue # 右侧工作流程明细表
│   │       └── TaskConditionDialog.vue # 流程条件选择弹窗
│   └── workbench/                # 工作台模块
│       ├── WorkbenchPage.vue     # 工作台主页面（Tab 切换）
│       └── components/           # 工作台子组件
│           ├── ProcessViewTable.vue  # 流程视图表格
│           └── TaskListViewTable.vue # 列表视图表格
├── App.vue                       # 根组件
├── main.ts                       # 入口文件
└── shims-vue.d.ts                # Vue 类型声明
```

## 功能模块
- [x] 活动管理库
- [x] 任务管理
- [x] 工作台
- [ ] 基础设置管理

## 启动命令
```bash
# 本地
npm run dev          # Mock 数据
npm run dev:real     # 联调本地后端（8081）

# 本地连接测试环境 API
npm run dev:test

# 打包
npm run build:test   # 测试环境 -> app-process-test/
npm run build:prod   # 生产环境 -> app-process/
```

## 环境配置

| 环境 | `APP_ENV` | 命令 | API 基址 | 产物目录 |
|------|-----------|------|----------|----------|
| 本地 | `local` | `npm run dev` | `/api`（Mock） | - |
| 本地联调 | `local` | `npm run dev:real` | `/api` → `localhost:8081` | - |
| 测试 | `test` | `npm run dev:test` / `build:test` | `http://pre.01.casc/api` | `app-process-test/` |
| 生产 | `production` | `npm run build:prod` | `http://10.17.66.210/api` | `app-process/` |

环境文件（可提交，本地覆盖用 `*.local`，已 gitignore）：

| 文件 | 说明 |
|------|------|
| [.env.development](.env.development) | 本地默认 |
| [.env.test](.env.test) | 测试环境 |
| [.env.production](.env.production) | 生产环境 |
| [.env.example](.env.example) | 变量说明模板 |

配置优先级（高 → 低）：`webpack --env` 参数 > 进程环境变量 > `.env.*.local` > `.env.test` / `.env.production` / `.env.development` > `webpack.config.js` 内置默认值。

打包后前端直连对应 API 基址，跨域需网关或后端配置 CORS；若前后端同域部署，可将 `API_BASE_URL` 改为 `/api` 并由 Nginx 反向代理。

## 后端项目
后端项目位于 `../process-manage-backend/`，详见 [后端 README](../process-manage-backend/README.md)

- **技术栈**：Java 8 + Spring Boot 2.7 + MyBatis-Plus + MySQL 8.0
- **启动端口**：8081
- **前后端联调**：先启动后端，再使用 `npm run dev:real` 启动前端（webpack 会将 `/api` 代理到 `http://localhost:8081`）
- **工作流条件**：已有库需执行后端 `migration_v3_workflow_condition.sql`；活动保存/详情接口会读写步骤上的 `condition` 字段
