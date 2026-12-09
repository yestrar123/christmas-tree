# 安全与隐私说明

本文件说明项目实际实施的防护、信任边界，以及**无法防护**的情况。请勿把它当作「绝对安全」的承诺。

## 1. 信任边界

| 角色 | 能做什么 | 不能做什么 |
| --- | --- | --- |
| 朋友（持邀请链接） | 读取挂饰数量/类型/位置、提交自己的祝福 | 读取任何留言正文、昵称；删除/修改他人留言；提前解锁 |
| 收件人（Supabase Auth 登录） | 解锁后读取全部留言、标记已读、读取树顶信件、导出 | 在解锁前读取正文；访问其他树 |
| 项目管理员（Supabase 所有者） | 通过 Dashboard / SQL Editor 查看和修改一切数据 | —（这是最高权限，见第 4 节） |
| 前端匿名密钥 | 调用被授权的 RPC | 直接访问 `private` schema；调用收件人接口 |

## 2. 已实施的防护

### 2.1 数据层

- 业务表全部位于 `private` schema，未加入 Supabase 对外暴露的 schema 列表；对 `anon`、`authenticated`、`service_role` 均撤销了 schema 使用权限。
- 三张表启用 Row Level Security，且没有任何 policy：即使将来被意外暴露，默认也是拒绝。
- 表级约束：昵称 1–30 字、正文 1–1000 字、挂饰类型白名单、每棵树唯一树顶信件、同一棵树槽位唯一。
- 所有函数使用 `SECURITY DEFINER` + `set search_path = ''`，所有对象显式限定 schema，避免搜索路径劫持。
- 函数执行权限逐条收窄：
  - `tree_home`、`submit_message`：`anon` + `authenticated`
  - `recipient_inbox`、`recipient_mark_read`、`recipient_special_letter`：仅 `authenticated`
  - 管理函数 `create_invitation`、`set_special_letter`：仅 `postgres` / `supabase_admin`（SQL Editor）

### 2.2 邀请机制

- Token 由两段 UUID 拼接，约 244 bit 熵，使用安全随机数生成。
- 数据库只保存 `sha256(token)`，不保存原文；原始 token 只在生成时返回一次。
- 支持停用、过期、使用次数上限；`submit_message` 在服务端检查。
- 同一邀请 10 分钟内最多 12 条提交；5 分钟内相同内容 + 相同昵称视为重复提交。
- 每棵树最多 55 个挂饰，写满后返回 `tree_full`。
- 邀请链接放在 URL Fragment（`#/i/<token>`），不会出现在静态服务器访问日志中；但它仍会出现在浏览器历史、聊天记录中。

### 2.3 解锁前的内容保护

- `tree_home` 只返回挂饰 id / 类型 / 槽位，以及留言数量，不返回正文、昵称、留言时间。
- `recipient_inbox` 在数据库服务器时间未到 `unlock_at` 时：
  - `locked = true`
  - 每条留言的 `senderName`、`content` 在 SQL 中直接置为 `null`
  - 不返回树顶信件内容
- `recipient_mark_read`、`recipient_special_letter` 在解锁前直接抛出 `locked`。
- 解锁判断只使用数据库 `now()`，前端倒计时仅用于展示；修改手机时间、浏览器时间、前端代码无效。
- 收件人读取必须同时满足：`auth.uid()` 非空、与 `trees.owner_id` 一致、`now() >= unlock_at`。三者缺一不可。

### 2.4 输入与输出

- 昵称与正文经过 `btrim` / 空白压缩 / 长度校验；服务端与前端各校验一次。
- 前端使用 React 文本节点渲染，`whitespace-pre-wrap` 展示换行，不执行 HTML；因此 `<script>`、`<img onerror>` 等只会显示为文字。
- 不使用 `dangerouslySetInnerHTML`。
- 不使用 `localStorage` 保存真实留言；Demo 数据只在内存。

### 2.5 密钥

- 前端只包含 `VITE_SUPABASE_URL` 与 `VITE_SUPABASE_ANON_KEY`（publishable / anon public key），二者按设计就是公开的。
- 项目不包含、也不需要：数据库密码、`service_role` / secret key、收件人密码、原始邀请 token、真实信件、DeepSeek API Key。
- `.env*`、`node_modules`、`dist`、音频文件已在 `.gitignore` 中排除。
- 构建产物可通过 `grep -r "sb_secret\|service_role\|postgresql://" dist/` 自查。

## 3. 接口权限矩阵

| RPC | anon | authenticated | 解锁前返回正文 | 解锁后返回正文 |
| --- | --- | --- | --- | --- |
| `tree_home(token)` | ✅ | ✅ | ❌ | ❌（朋友始终看不到） |
| `submit_message(...)` | ✅ | ✅ | — | — |
| `recipient_inbox()` | ❌ | ✅（且为 owner） | ❌ | ✅ |
| `recipient_mark_read(id)` | ❌ | ✅（且为 owner） | 报错 | ✅ |
| `recipient_special_letter()` | ❌ | ✅（且为 owner） | 报错 | ✅ |

无 token、token 错误、已停用、已过期、超过使用次数，都会在服务端拒绝；前端展示的「邀请无效」不是唯一的防护。

## 4. 已知限制（必须如实了解）

1. **不是端到端加密。** Supabase 项目所有者（你）可以在 Dashboard / SQL Editor 直接读取所有留言，包括解锁前。任何拥有数据库密码或 service key 的人同样可以。
2. **邀请链接是 bearer token。** 任何拿到链接的人都可以提交祝福；链接可能被转发、截图、出现在聊天记录或浏览器历史中。本项目不验证朋友真实身份。
3. **没有按 IP 的限流。** 匿名 RPC 无法可靠获得访客 IP；当前限流基于邀请 + 时间窗口，不能完全阻止分布式刷屏。必要时可停用邀请并重新生成。
4. **publishable / anon key 是公开的。** 攻击者可以看到可调用的接口并尝试滥用；安全依赖 RLS、schema 隔离、函数权限与服务端校验，而不是隐藏 key。
5. **没有安全响应头 / CSP。** GitHub Pages 静态托管无法自定义响应头；页面未引入第三方脚本，风险相对可控，但不能声称具备完整 CSP 防护。
6. **没有审计日志。** Supabase 免费套餐的日志保留有限，无法追溯每条提交的来源。
7. **客户端可见性。** 收件人登录后的浏览器、微信缓存、截图、通知预览都可能泄露内容；设备被他人使用时无法防护。
8. **管理员可绕过前端解锁。** 数据库管理员直接查表不受 `unlock_at` 限制；解锁机制保护的是应用接口，而不是数据库所有者。

## 5. 密钥泄露 / 邀请泄露时的处置

- **邀请链接泄露**：立即执行
  ```sql
  update private.invitations set is_active = false where tree_id = '<TREE_ID>';
  ```
  然后重新生成链接，只发给信任的人。
- **误把秘密提交到 Git**：立刻在 Supabase 重置数据库密码 / 轮换 API keys；在 GitHub 上删除仓库或使用 `git filter-repo` 清理历史；仅删除文件不够。
- **收件人账号泄露**：在 Authentication → Users 重置密码；检查留言是否有异常删除。
- **publishable key 被滥用**：在 Supabase Project Settings → API 轮换密钥，更新 GitHub Actions 变量并重新部署。

## 6. 本项目已验证 / 未验证

已验证（本地 2026-12-09）：

- 邀请 token 格式与路由解析；
- Demo 模式下未解锁时收件箱正文为 `null`、特殊信件接口拒绝；
- 23+4 项单元 / 组件测试通过（数量、校验、时间、导出、页面交互）；
- 移动视口 390×844 下的完整留言与收件人流程截图。

未验证：

- 迁移 SQL 尚未在真实 Supabase 执行，真实 RPC 的端到端行为待联调；
- 微信内置浏览器、iOS Safari、Android Chrome 真机；
- 高并发提交下的槽位冲突重试（逻辑已实现，未压测）；
- GitHub Pages 实际部署（工作流未运行过）。
