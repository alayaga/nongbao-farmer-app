# nongbao-farmer-app

农宝助农系统农户端，基于 uni-app（Vue 3），支持 H5 与微信小程序。

## 项目背景

为农户提供农业知识、补贴政策、专家信息与 AI 农技问答，是课设加分项中的移动端入口。

## 技术栈

- uni-app、Vue 3 Composition API、Pinia
- 本地收藏与浏览历史（按用户持久化）

## 环境依赖

- HBuilderX 3+（推荐）或 uni-app CLI
- 已启动的 `nongbao-backend`

## 启动

1. HBuilderX 导入本项目
2. 运行 → 运行到浏览器 / 微信开发者工具

或使用 CLI（需已配置 uni 环境）：

```bash
npm install
npm run dev:h5
```

## 后端地址

- 默认尝试 `localhost:8085`，并探测局域网地址
- **我的 → 设置** 可手动修改服务器地址

## 功能

- 首页：轮播、快捷入口、推荐内容
- 知识专区 / 政策专区 / 专家列表与详情
- AI 农技问答、我的对话记录
- 收藏、浏览历史、登录注册

## 测试账号

| 手机号 | 密码 |
|--------|------|
| 13800138000 | 123456 |

## 目录说明

```
pages/        页面
api/          接口封装
utils/        请求、导航、收藏等
components/   公共组件
static/       静态资源
config/       默认后端地址
```

## 关联项目

- 后端：`nongbao-backend`
- 管理端：`nongbao-admin-web`
