# 属于你的圣诞树 · Christmas Tree

一棵只为一个人点亮的私人圣诞树。朋友们通过私人邀请链接挂上祝福，收件人在圣诞节当天登录，逐一拆开每一封信。

> 本项目仅用于私人赠礼，不面向公众开放注册或推广。

## 当前状态

| 模块 | 状态 |
| --- | --- |
| 圣诞树 SVG / 12 种挂饰 / 雪花星光 / 移动端布局 | ✅ 已完成并线上验证 |
| 朋友四步留言流程 + 挂饰落树动画 | ✅ 已完成，真实数据库联调通过 |
| Demo 演示模式（无数据库可预览） | ✅ 已完成并本地验证 |
| Supabase 表结构 / RLS / 受限 RPC / 邀请 token | ✅ 已执行并验证 |
| 收件人登录、定时解锁、已读、导出、树顶信件 | ✅ 真实数据库联调通过；登录页已线上验证 |
| GitHub Actions + Pages 部署 | ✅ 已部署并通过线上验证 |
| 背景音乐 | ⬜ 仅保留替换入口（默认关闭） |
| 微信内置浏览器实机测试 | ⬜ 未进行（README 中如实说明） |

完整进度与已知问题见 [PROGRESS.md](./PROGRESS.md)。

## 线上地址

| 用途 | 地址 |
| --- | --- |
| 网站首页 / 朋友邀请入口 | <https://yestrar123.github.io/christmas-tree/> |
| 朋友邀请链接格式 | `https://yestrar123.github.io/christmas-tree/#/i/<邀请 TOKEN>` |
| 收件人登录 | <https://yestrar123.github.io/christmas-tree/#/recipient> |
| GitHub 仓库 | <https://github.com/yestrar123/christmas-tree> |

## 技术栈

React 18 · TypeScript · Vite 5 · Tailwind CSS 3 · Supabase JS SDK · Supabase PostgreSQL / Auth · GitHub Pages · GitHub Actions · pnpm

## 快速开始（本地）

```bash
cd christmas-tree
pnpm install
pnpm dev
```

- 未配置 Supabase 时，开发环境自动进入 **Demo 模式**：
  - 首页演示入口：`http://localhost:5173/`
  - 演示圣诞树：`http://localhost:5173/#/i/demo-christmas-tree-2026`
  - 演示收件人：`http://localhost:5173/#/recipient`，账号 `demo@example.com` / `demo1234`
  - 底部黄色提示条可切换「预览解锁效果」。
- Demo 数据只存在内存 / 当前标签页，刷新后重置，**不会写入真实数据库**。

连接真实数据库：复制 `.env.example` 为 `.env.local`，填入 Supabase 的 Project URL 与 anon public key，然后重启 `pnpm dev`。详细步骤见 [SETUP.md](./SETUP.md)。

> 注意：本机 Node 26 自带的 npm 存在兼容问题（`minipass-flush` 加载失败），本项目统一使用 pnpm。GitHub Actions 中同样使用 pnpm。

## 常用命令

```bash
pnpm dev          # 本地开发（无配置时自动 Demo）
pnpm build        # 类型检查 + 生产构建（GitHub Pages 子路径）
pnpm preview      # 预览构建产物
pnpm lint         # ESLint
pnpm typecheck    # TypeScript 类型检查
pnpm test         # Vitest 单元 / 组件测试
pnpm verify       # lint + typecheck + test + build
```

## 页面与路由

使用 Hash 路由，兼容 GitHub Pages：

| 地址 | 说明 |
| --- | --- |
| `#/` | 无邀请时的说明页 / Demo 入口 |
| `#/i/<token>` | 朋友邀请入口（token 只放在 URL Fragment，不会发送给静态服务器） |
| `#/recipient` | 收件人登录 |
| `#/inbox` | 收件人收件箱（需登录） |

## 项目结构

```
src/
  components/     圣诞树、挂饰、雪花、弹窗、编辑器等
  pages/          首页 / 收件人登录 / 收件箱
  hooks/          倒计时、减少动态效果
  lib/            环境、路由、校验、时间、布局、导出、Demo 数据
  services/       真实 Supabase 接口 / Demo 接口 / 统一入口
  styles/         Tailwind 与全局样式
  types/          共享类型与 12 种挂饰定义
supabase/migrations/
  0001_init.sql   表 / 索引 / 约束 / RLS
  0002_api.sql    受限 RPC、邀请与特殊信件管理函数
tests/            Vitest 测试
.github/workflows/deploy.yml
```

## 安全与隐私要点

- 业务表放在不公开的 `private` schema，前端只能调用 `public` 下经过授权的 RPC。
- 邀请 token 使用安全随机数生成，数据库只保存 SHA-256 哈希；无有效 token 无法读取或提交。
- 圣诞节前，任何面向朋友的接口都不会返回留言正文或昵称；收件人接口在服务端裁剪正文。
- 解锁判断使用数据库服务器时间 `now()`，修改手机 / 浏览器时间无效。
- 完整留言只有同时满足「已登录 + 为树绑定的收件人 + 服务器时间已解锁」才返回。
- 所有用户输入按纯文本渲染，不执行 HTML；服务端再次校验长度与格式。
- 前端仅包含 Project URL 与 anon / publishable key，**不包含任何 secret key**。

如实说明：项目管理员（Supabase 项目所有者）可以在 Dashboard 直接查看数据库内容，因此这不是端到端加密系统；邀请链接属于「持有即可访问」的机制。详见 [SECURITY.md](./SECURITY.md)。

## 部署

见 [SETUP.md](./SETUP.md) 的「GitHub 部署」章节，包含仓库创建、Actions 变量、Pages 开启与访问地址说明。

## 未完成 / 未验证

- 微信内置浏览器、iPhone Safari、Android Chrome 未做真机测试；已在桌面 Chromium 无头环境按 390×844 移动视口验证线上布局。
- 正式邀请 token 的有效提交路径由收件人 / 项目发起人手动验证；自动化联调使用的是临时测试 token，测试数据已清理。
- 中国大陆网络访问 GitHub Pages 可能较慢：本机实测 IPv4 下载 438KB JS 曾出现长时间卡顿，IPv6 正常；建议在目标网络与真机上实测。
- 背景音乐未提供授权音频文件。
