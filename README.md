# 流程管理系统

## 技术栈
- Vue 2.7 + TypeScript
- Element UI 2.15
- Webpack 5
- MockJS

## 项目结构
```
src/
├── api/                          # API 请求封装
│   ├── modules/                  # 按模块划分的 API
│   │   └── activity.ts           # 活动管理库 API
│   └── mock/                     # Mock 数据定义
│       ├── index.ts              # Mock 入口
│       └── activity.ts           # 活动管理库 Mock 数据
├── layouts/                      # 布局组件
│   └── MainLayout.vue            # 主布局（顶部导航 + 内容区）
├── router/                       # 路由配置
│   └── index.ts                  # 路由定义
├── styles/                       # 全局样式
│   └── global.scss               # 全局样式文件
├── types/                        # TypeScript 类型定义
│   └── activity.ts               # 活动管理库类型接口
├── utils/                        # 工具函数
│   └── request.ts                # Axios 请求封装
├── views/                        # 页面组件
│   └── activity/                 # 活动管理库模块
│       ├── ActivityManagement.vue # 活动管理库主页面
│       └── components/           # 活动管理库子组件
│           ├── DepartmentTree.vue # 左侧部门树
│           └── ActivityTable.vue  # 活动列表表格
├── App.vue                       # 根组件
├── main.ts                       # 入口文件
└── shims-vue.d.ts                # Vue 类型声明
```

## 功能模块
- [x] 活动管理库
- [ ] 任务管理
- [ ] 工作台
- [ ] 基础设置管理

## 启动命令
```bash
npm run dev        # 启动开发服务器（启用 Mock）
npm run dev:real   # 启动开发服务器（真实 API）
npm run build      # 构建生产版本
```
