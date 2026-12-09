# 项目进度

最后更新：2026-12-09

## 总览

| 阶段 | 状态 | 说明 |
| --- | --- | --- |
| 1. 环境检查 | ✅ | Node 26.1.0 / pnpm 11.0.9 / Git 2.54；本机 npm 在 Node 26 下损坏，已改用 pnpm |
| 2. 计划与进度文件 | ✅ | 本文件 |
| 3. 工程初始化 | ✅ | Vite + React 18 + TS + Tailwind 3；类型检查、lint、构建通过 |
| 4. 圣诞树视觉与移动端交互 | ✅ | 原创 SVG 四层树、12 种挂饰、飘雪/星光/灯串、55 个稳定槽位 |
| 5. 本地 Demo 模式 | ✅ | 内存数据、演示账号、解锁预览、明确标识 |
| 6. Supabase 数据库与权限 | ✅ 代码完成 / ⏳ 待执行 | `0001_init.sql`、`0002_api.sql` 已写好，需在 Dashboard 运行 |
| 7. 收件人登录 / 解锁 / 特殊信件 | ✅ 前端与 SQL 完成 | 真实库留言 / 解锁接口已联调；收件人登录页面待用户实测 |
| 8. 测试与安全 | ✅ 本阶段完成 | 两轮真实接口联调 + 28 项本地测试；临时测试数据待清理 |
| 9. GitHub Actions | ✅ 工作流完成 | 首次运行待推送仓库 |
| 10. 中文文档 | ✅ | README / SETUP / SECURITY / 本文件 |

## 已完成内容

### 视觉与交互

- 深绿 / 暖金 / 米白 / 酒红配色，系统字体（不依赖外部 CDN / 字体 / 图片）。
- 原创 SVG 圣诞树：4 层树冠、雪边、金色灯串、37 颗微光、3 个礼物盒、树顶星星。
- 12 种挂饰全部手绘 SVG：星星、圣诞球、铃铛、圣诞袜、礼物盒、蝴蝶结、爱心、雪花、姜饼人、拐杖糖、小雪人、圣诞帽。
- 飘雪 Canvas（DPR 适配、页面隐藏暂停、低性能手机减少数量）、背景星光、闪烁灯光。
- 挂饰位置由服务端槽位决定，前端按固定网格映射；刷新不随机，55 个槽位互不重叠。
- 挂饰摆动、悬停 / 触摸反馈、新挂饰落入动画、键盘可操作。
- 支持 `prefers-reduced-motion`：全局关闭动画。
- 移动端优先：底部弹层、安全区、无横向滚动、44px 级触控区域、Hash 路由适配子路径。

### 留言流程

- 四步：选挂饰 → 昵称/匿名 → 写祝福（实时字数，上限 1000）→ 预览。
- 成功以数据库返回为准；Demo 中也走统一 `submitMessage` 接口。
- 防重复提交（前端 pending + 服务端 5 分钟去重）、限流、容量上限、输入校验。
- 提交成功后文案：「你的祝福已经悄悄挂在圣诞树上啦，圣诞节见。」
- 圣诞前点击挂饰只显示：「这份祝福还没有到开启时间。」

### 收件人

- Supabase Auth 邮箱密码登录（不开放注册）。
- 未解锁：显示倒计时与树，正文 / 昵称由服务端裁剪为 `null`。
- 解锁后：点击挂饰打开贺卡、标记已读、未读计数、全部留言列表、JSON/CSV 导出。
- 树顶星星：独立信件弹窗、星光动画、已读状态。
- 圣诞节当天显示庆祝弹窗 + 金色粒子。

### 数据库与安全

- `private` schema + 3 张表 + 约束 / 索引 / 触发器；RLS 开启且无 policy。
- 邀请 token：244 bit 随机、仅存 SHA-256、可停用 / 过期 / 限次。
- 5 个受控 RPC + 2 个管理员函数，`SECURITY DEFINER` + `search_path = ''` + 最小执行权限。
- 解锁判断使用数据库服务器时间。
- 前端只使用 publishable / anon key；`.env.example`、`.gitignore` 已就绪。

### 工程与文档

- `pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm build` 均可运行。
- GitHub Actions：pnpm 安装、lint、typecheck、test、build、Pages 部署。
- README / SETUP / SECURITY / PROGRESS 全中文。
- 背景音乐：开关组件与 `VITE_MUSIC_URL` 接入点，默认无音频。

## 真实数据库初始化（2026-12-09）

用户已在 Supabase SQL Editor 执行完成：

- `0001_init.sql`：Success. No rows returned
- `0002_api.sql`：Success. No rows returned
- `private.trees` 返回 1 行：默认昵称、`owner_id` 待绑定、默认解锁时间、`max_messages=55`。
  - 正式树的真实 ID、昵称与收件人 UID 只保存在数据库和用户本地，不写入公开仓库。
- 无效邀请测试：`ERROR: P0001: invalid_invitation`，由 `private.require_invitation` 正确抛出，符合预期。

匿名接口验证（publishable key，2026-12-09）：

| 验证项 | 结果 |
| --- | --- |
| `tree_home` 无效 token | ✅ HTTP 400 `invalid_invitation` |
| `submit_message` 无效 token | ✅ HTTP 400 `invalid_invitation` |
| 匿名调用 `recipient_inbox` | ✅ HTTP 401 `permission denied for function` |
| 匿名调用 `recipient_special_letter` | ✅ HTTP 401 权限拒绝 |
| 匿名调用 `recipient_mark_read` | ✅ HTTP 401 权限拒绝 |
| 通过 REST 直读 `public.trees` / `public.messages` | ✅ HTTP 404（表位于 private schema） |
| 本地站点连接真实库（无效邀请） | ✅ 显示真实接口错误，未进入 Demo 模式 |

真实接口联调（2026-12-09，仅使用两棵临时测试树）：

- 第一轮 31 项通过；7 项失败均定位为测试数据问题，不是应用缺陷：
  - 已解锁树 token 复制时少 1 位（63 位，正常 64 位）；
  - 随后 `create_invitation` 的 `tree_not_found` 是测试树 UUID 字符顺序写错，无需修改 RLS 或函数；
  - 「重复提交」在树已满时被 `tree_full` 先拦截，属于校验顺序，需在有空间的树复测。
- 第二轮 16 / 16 项通过：已解锁树 `isUnlocked=true`；提交 slot=0；有空间时重复提交返回 `duplicate_submission`；匿名提交 slot=1；持久化；解锁后朋友接口仍不含正文/昵称；填充至 5 条后 `tree_full`；槽位 0..4；两棵树数据隔离。
- 页面级（真实未解锁树）：5 个挂饰、倒计时、0 空位；点击只显示「这份祝福还没有到开启时间。」；DOM 无正文与 HTML 片段。
- 页面级（真实已解锁树）：显示「圣诞快乐」、不再倒计时、5 个挂饰；点击挂饰显示「这份祝福由收件人亲自打开」；弹窗仍无正文/昵称。
- 新增单元测试：留言组件将 HTML 作为纯文本渲染（`tests/security.test.tsx`），共 8 个文件 / 28 项测试通过。
- 正式树已绑定收件人账号（UID、昵称、邮箱不在公开仓库记录），解锁时间未改动。

测试数据清理（2026-12-09，用户执行）：

- 已删除两棵临时测试树及关联的 10 条测试留言、3 条测试邀请；清理后验证 `test_trees_left / test_messages_left / test_invitations_left` 均为 0。
- 两个测试 token 经真实接口复验均返回 `invalid_invitation`。
- 正式树、收件人绑定、正式邀请记录、树顶信件与解锁时间均保留，未做任何修改。
- 正式树中已有正式留言与正式邀请，数量不在公开仓库记录。

## 部署准备（2026-12-09）

- GitHub CLI 已由用户安装并完成浏览器授权；本会话通过完整路径 `C:\Program Files\GitHub CLI\gh.exe` 调用，账号 `yestrar123`，具备 `repo`、`workflow` 权限。仓库 `yestrar123/christmas-tree` 尚不存在。
- **按用户要求，在确认测试数据清理成功前，不创建仓库、不推送、不部署。**
- 隐私脱敏与扫描：
  - 已从 `PROGRESS.md` 移除真实昵称、收件人 UID、正式树与测试树 UUID。
  - 项目源码、配置、测试、文档中未发现真实昵称、私人邮箱、账号 UID、邀请 token、信件正文或测试 token。
  - `.env.local` 仅含 Supabase URL 与 publishable key，已被 `.gitignore` 忽略。
  - `dist/` 中仅含公开 Supabase 配置；`sb_secret_` 字样来自 Supabase SDK 内部的密钥类型判断，不是密钥。
  - 本会话的测试脚本与截图位于系统临时目录，不在项目内，也不会进入仓库。
- 本轮修复：
  - `vite preview` 现在与生产构建一致使用 `/christmas-tree/` 子路径（`isPreview`）。
  - 修复 Supabase PostgREST 返回普通对象错误时未正确映射为中文提示的问题（无效邀请现在显示「邀请链接无效，或已被更换」）。
- 生产构建预览验证：子路径资源 200、首页 / 无效邀请 / 收件人登录正常、无 Demo 入口、三张页面刷新后均正常。
- 测试数据清理 SQL 已提供；两个测试 token 在清理执行前仍然有效。

## 线上部署（2026-12-09）

- GitHub 仓库：<https://github.com/yestrar123/christmas-tree>（Public）
- GitHub Pages：<https://yestrar123.github.io/christmas-tree/>
- 仓库 Variables：`VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`（均为公开客户端配置）
- 首次部署 run `48253793588`：build 23s、deploy 9s，成功。
- 线上验证：
  - 首页、无效邀请页、收件人登录页均正常渲染；无 Demo 横幅、无测试解锁入口。
  - 线上 JS / CSS 返回 200，SHA-256 与本地生产构建完全一致。
  - 线上 bundle 已注入 Supabase URL 与 publishable key，未包含 Demo 开关。
  - 无效邀请显示「邀请链接无效，或已被更换」；Supabase RPC 返回 400 属于预期。
  - 移动端 390×844 截图检查通过；页面刷新正常（无效邀请首次约 6s、刷新约 3s，受大陆网络到 Pages 的下载速度影响）。
- GitHub Actions 提示部分 action 的 Node 20 弃用警告（被强制使用 Node 24），不影响构建与部署。
- 未使用任何付费服务；正式树、收件人账号、正式邀请、树顶信件与解锁时间均未改动。

## 当前测试结果（本机，2026-12-09）

| 命令 | 结果 |
| --- | --- |
| `pnpm run lint` | ✅ 0 error（1 个 warning 已修复） |
| `pnpm run typecheck` | ✅ 通过 |
| `pnpm run test` | ✅ 9 个文件 / 31 项测试通过（含 HTML 转义与错误映射回归） |
| `pnpm run build` | ✅ 构建成功（约 437 KB JS，128 KB gzip） |

浏览器验证：Edge 158 headless，移动视口 390×844，完成以下流程并截图检查：

1. 首页（Demo）：树、数量、倒计时、CTA、底部演示条；
2. 写祝福四步 → 提交成功 → 返回首页；
3. 收件人登录 → 未解锁收件箱；
4. 预览解锁 → 已解锁收件箱与留言列表；
5. 打开留言贺卡、树顶特殊信件。

## 未完成 / 待联调

1. **在你的 Supabase 项目执行迁移 SQL**（`0001_init.sql`、`0002_api.sql`）。
2. 真实库联调：
   - 生成邀请 token 并验证 `tree_home`；
   - 真实提交一条测试留言（建议使用单独的测试项目或测试树，避免污染正式树）；
   - 验证未解锁时 `recipient_inbox` 正文为 `null`、特殊信件返回 `locked`；
   - 验证非 owner 账号无法读取；
   - 验证 `anon` 无法调用收件人 RPC。
3. 部署到 GitHub Pages 并验证子路径资源加载。
4. 真机兼容性：微信内置浏览器、iPhone Safari、Android Chrome。
5. 可选：配置授权背景音乐。
6. 可选：自定义域名、访问统计（不建议引入追踪）。

## 下一阶段任务

- 等用户执行 SQL 后，使用 publishable key 对真实项目做接口级验证（见 SECURITY.md 第 6 节）。
- 根据真实接口返回调整字段映射（如 Supabase 返回的时间格式）。
- 推送仓库 → 观察 Actions → 打开 Pages 地址回归。
- 生成正式邀请链接与树顶信件，交由用户发送。
