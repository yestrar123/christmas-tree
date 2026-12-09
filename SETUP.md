# 部署与管理教程

本教程从零开始，按顺序完成后即可得到一个可分享的私人圣诞树网站。

- 项目目录：`D:\CCitem\christmas-tree`
- Supabase 项目：`oxovqorrgwyscvntqiwh`（`https://oxovqorrgwyscvntqiwh.supabase.co`）
- 默认解锁时间：**2026-12-25 00:00:00 北京时间**（`2026-12-24T16:00:00Z`）
- 默认时区：`Asia/Shanghai`

> 所有涉及数据库的操作都在 Supabase Dashboard → **SQL Editor** 中完成。
> 本教程中的 `<TREE_ID>`、`<TOKEN>`、`<USERNAME>` 需要替换成你自己的值。

---

## 1. 执行数据库迁移

打开你的项目：

<https://supabase.com/dashboard/project/oxovqorrgwyscvntqiwh/sql/new>

**先执行 `supabase/migrations/0001_init.sql`，再执行 `0002_api.sql`**（顺序不能反）。

1. 用记事本或 VS Code 打开 `D:\CCitem\christmas-tree\supabase\migrations\0001_init.sql`。
2. 全选复制，粘贴到 SQL Editor，点击 **Run**。
3. 确认没有红色报错。
4. 用同样方式执行 `0002_api.sql`。

执行后会创建：

- `private.trees`、`private.invitations`、`private.messages` 三张表（不对外暴露）
- 一封默认圣诞树配置（昵称占位「亲爱的」）
- 受限 RPC：`tree_home`、`submit_message`、`recipient_inbox`、`recipient_mark_read`、`recipient_special_letter`
- 管理员函数：`private.create_invitation`、`private.set_special_letter`

验证：

```sql
select id, recipient_name, owner_id, unlock_at from private.trees;
```

应能看到一行数据，`owner_id` 目前为空。

> 如果几秒后前端仍提示接口不存在，在 SQL Editor 执行 `notify pgrst, 'reload schema';`，等待 5–10 秒再刷新。

---

## 2. 关闭公开注册

Supabase Dashboard：

1. 左侧 **Authentication** → **Providers** → **Email**。
2. 关闭 **Allow new users to sign up**（不同版本的界面文案可能略有差异）。
3. 保存。

这样只有你手动创建的用户才能登录，陌生人无法注册账号。

---

## 3. 创建收件人账号并绑定圣诞树

### 3.1 创建账号

1. **Authentication** → **Users** → **Add user** → **Create new user**。
2. 填写女朋友的邮箱和密码。
3. **务必勾选 Auto Confirm User**（否则首次登录会因邮箱未确认而失败）。
4. 创建完成后，复制该用户的 **UID**（形如 `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`）。

密码只保存在她和你手里，不要写进代码或仓库；忘记可在 Users 页面重置。

### 3.2 绑定圣诞树

在 SQL Editor 执行（把邮箱换成她的）：

```sql
update private.trees
set owner_id = (
  select id from auth.users where email = 'her-email@example.com'
)
where id = (select id from private.trees order by created_at limit 1)
returning id, owner_id;
```

或者直接用 UID：

```sql
update private.trees
set owner_id = '<USER_UID>'
where id = (select id from private.trees order by created_at limit 1);
```

请记下返回的 `id`，这就是你的 `<TREE_ID>`，后续都会用到。查询：

```sql
select id, recipient_name, owner_id, unlock_at, timezone, max_messages
from private.trees;
```

### 3.3 设置昵称与文案

```sql
update private.trees
set recipient_name = '她的昵称',
    title = '属于你的圣诞树',
    description = '每一颗挂饰，都藏着一份温柔的祝福。',
    subtitle = '把想说的话挂在树上，等到圣诞节，再慢慢拆开。'
where id = '<TREE_ID>';
```

> 昵称、文案、解锁时间都存放在数据库里，不会写进公开代码仓库。

---

## 4. 生成私人邀请链接

本项目使用一个共享邀请链接，发给少量朋友即可。

在 SQL Editor 执行：

```sql
select private.create_invitation(
  '<TREE_ID>'::uuid,
  55,      -- 最多可提交的留言数，建议 55
  null     -- 过期时间；如 '2026-12-26 00:00:00+08'::timestamptz，null 表示不过期
) as invite_token;
```

结果会返回一个 64 位十六进制字符串，**只显示这一次**。数据库只保存它的 SHA-256 哈希，无法反查。

邀请链接格式：

```text
https://<USERNAME>.github.io/christmas-tree/#/i/<TOKEN>
```

本地测试时：

```text
http://localhost:5173/#/i/<TOKEN>
```

请把完整链接（包括 `#/i/` 后面的部分）发给朋友。

### 更换 / 失效邀请

让当前所有邀请失效：

```sql
update private.invitations
set is_active = false
where tree_id = '<TREE_ID>';
```

然后重新执行第 4 步生成新链接。也可以给某条邀请设置过期时间：

```sql
update private.invitations
set expires_at = now()
where tree_id = '<TREE_ID>' and is_active;
```

查询邀请状态（不会暴露 token）：

```sql
select id, is_active, use_count, max_uses, expires_at, created_at
from private.invitations
where tree_id = '<TREE_ID>'
order by created_at desc;
```

---

## 5. 写入树顶特殊信件

树顶金色星星可以绑定一封只属于她的信。内容保存在数据库，不会进入前端代码。

```sql
select private.set_special_letter(
  '<TREE_ID>'::uuid,
  $letter$
亲爱的：

见字如面。
这棵树上的每一颗挂饰，都是大家想对你说的话；
树顶这颗星星，是我留给你的位置。

圣诞节快乐。
$letter$
);
```

说明：

- `$letter$ ... $letter$` 是 PostgreSQL 的美元引号，可以原样保留换行、引号和标点，不需要转义。
- 正文最多 1000 字。
- 再次执行会覆盖旧内容，并把已读状态重置为未读。
- 朋友无法读取或占用这封信。

---

## 6. 本地连接真实数据库

1. 在项目目录复制环境变量文件：

   ```bash
   cd /d D:\CCitem\christmas-tree
   copy .env.example .env.local
   ```

2. 编辑 `.env.local`：

   ```env
   VITE_SUPABASE_URL=https://oxovqorrgwyscvntqiwh.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxxxxx
   ```

   - `anon public key` / `publishable key` 是公开客户端密钥，可以进入前端构建产物。
   - **绝对不要**把 `service_role` / `secret key` / 数据库密码写进任何 `VITE_` 变量。

3. 启动：

   ```bash
   pnpm install
   pnpm dev
   ```

4. 访问 `http://localhost:5173/#/i/<TOKEN>` 验证真实接口。

> `.env.local` 已被 `.gitignore` 忽略，不会提交。

---

## 7. 修改解锁时间

默认是 2026-12-25 00:00:00（北京时间）。调整时务必带时区：

```sql
update private.trees
set unlock_at = timestamptz '2026-12-25 00:00:00+08',
    timezone = 'Asia/Shanghai'
where id = '<TREE_ID>';
```

解锁判断由数据库 `now()` 完成。修改手机或浏览器时间、修改前端代码都不能提前解锁；收件人即使登录，在解锁前也拿不到正文。

> 修改后刷新页面即可看到新的倒计时。不要为了测试而提前解锁正式圣诞树；测试请使用 Demo 模式或单独的测试项目。

---

## 8. 上传到 GitHub 并部署

### 8.1 关于 GitHub 权限

Claude Code 无法登录你的 GitHub 账号，本机也未安装 GitHub CLI。以下操作需要你本人完成，或先安装并登录 `gh` 后明确授权我操作：

```powershell
winget install --id GitHub.cli
gh auth login
```

### 8.2 创建仓库

1. 打开 <https://github.com/new>。
2. 仓库名：`christmas-tree`。
3. 可见性：**Public**（GitHub 免费账号只有公开仓库可使用 Pages；私有仓库的 Pages 需要 GitHub Pro）。
4. 不要勾选自动生成 README。
5. 创建后复制仓库地址。

> 公开仓库中只会有源码与占位配置；真实昵称、邀请 token、信件和留言都在 Supabase 数据库里。

### 8.3 推送代码

在项目目录执行：

```bash
cd /d D:\CCitem\christmas-tree
git init
git add .
git commit -m "feat: private christmas tree"
git branch -M main
git remote add origin https://github.com/<USERNAME>/christmas-tree.git
git push -u origin main
```

推送前可检查 `git status`，确认 `.env.local`、`node_modules`、`dist` 未进入提交。

### 8.4 配置 GitHub Actions 变量

仓库页面 → **Settings** → **Secrets and variables** → **Actions** → **Variables** → **New repository variable**：

| 名称 | 值 |
| --- | --- |
| `VITE_SUPABASE_URL` | `https://oxovqorrgwyscvntqiwh.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | 你的 publishable / anon public key |
| `VITE_BASE` | 可留空；仓库名不是 `christmas-tree` 时填 `/你的仓库名/` |
| `VITE_MUSIC_URL` | 可选，背景音乐地址 |

这两个 Supabase 值本来就是公开客户端配置，放在 Variables 即可。**不要**添加 service_role key。

### 8.5 开启 GitHub Pages

1. 仓库 → **Settings** → **Pages**。
2. **Build and deployment** → **Source** 选择 **GitHub Actions**。
3. 回到仓库 → **Actions**，等待 `Deploy to GitHub Pages` 运行完成（约 1–3 分钟）。
4. 部署成功后访问：

   ```text
   https://<USERNAME>.github.io/christmas-tree/
   ```

工作流会依次执行：安装依赖 → lint → typecheck → 测试 → 构建 → 上传产物 → 部署。任何一步失败都会阻止发布，可在 Actions 页面查看日志。

---

## 9. 发送邀请链接

给朋友发送：

```text
https://<USERNAME>.github.io/christmas-tree/#/i/<TOKEN>
```

注意事项：

- 链接是「持有即可访问」，不要发到公开群组、朋友圈或社交平台。
- 微信中转发时，确保 `#/i/` 之后的内容完整；如被截断，请让对方从你复制原文。
- 朋友无需注册，只需挑挂饰、写昵称（或匿名）、写祝福。
- 每人提交后不会立即显示内容，圣诞节前只能看到树上多了一颗挂饰。
- 如链接泄露，按第 4 节停用并重新生成。

---

## 10. 日常管理

### 查看收到多少条留言

```sql
select count(*) as total
from private.messages
where tree_id = '<TREE_ID>' and not is_special;
```

按挂饰统计：

```sql
select ornament_type, count(*)
from private.messages
where tree_id = '<TREE_ID>' and not is_special
group by ornament_type
order by count(*) desc;
```

### 查看留言列表（仅管理员，禁用于公开分享）

```sql
select id, sender_name, is_anonymous, left(content, 40) as preview,
       created_at, is_read
from private.messages
where tree_id = '<TREE_ID>' and not is_special
order by created_at desc;
```

### 删除恶意 / 测试留言

```sql
delete from private.messages
where id = '<MESSAGE_ID>';
```

挂饰会从树上消失；其他挂饰的槽位保持不变，新留言会使用下一个可用槽位。

### 修改收件人密码

Supabase → Authentication → Users → 对应用户 → 重置密码。

### 收件人无法登录

- 确认账号已 **Auto Confirm**；
- 确认输入的邮箱与创建时一致；
- 确认 `private.trees.owner_id` 与该用户的 UID 一致；
- 如仍失败，在 Users 页面重新设置密码。

---

## 11. 备份与恢复

### 推荐：Supabase 自动备份

Dashboard → **Database** → **Backups**。可用性取决于套餐；免费项目通常不提供长期自动备份，重要内容请手动导出。

### 手动导出全部留言（推荐）

```sql
select jsonb_pretty(
  jsonb_agg(to_jsonb(m) order by m.created_at)
)
from private.messages m
where m.tree_id = '<TREE_ID>';
```

把结果复制保存到本地文件（例如 `messages-backup-2026-12-26.json`），并放在不会误删的位置。

### 使用 pg_dump（需要数据库密码）

Supabase → Project Settings → Database → Connection string 获取连接信息（不要在仓库中保存密码）：

```bash
pg_dump "postgresql://postgres:<PASSWORD>@db.oxovqorrgwyscvntqiwh.supabase.co:5432/postgres" \
  --schema=private \
  --data-only \
  -f christmas-tree-backup.sql
```

### 恢复

1. 如果是误删 / 故障，优先使用 Dashboard 的 Backups 恢复。
2. 如果只有 JSON 备份，可按原始字段重新插入（注意保留 `id`、`created_at`、`is_read`）：

```sql
insert into private.messages
  (id, tree_id, sender_name, content, ornament_type, ornament_position,
   is_anonymous, is_special, is_read, created_at)
values
  ('<ID>', '<TREE_ID>', '小满', '祝福内容', 'heart', '{"slot": 0}'::jsonb,
   false, false, true, '2026-12-10T12:00:00+08:00');
```

如果槽位冲突（`messages_slot_idx` 唯一约束），先恢复其余字段，再调整 `ornament_position` 中的 slot 值。

### 备份邀请配置

```sql
select tree_id, token_hash, is_active, max_uses, use_count, expires_at, created_at
from private.invitations
where tree_id = '<TREE_ID>';
```

`token_hash` 只能用于恢复校验记录；原始链接无法从哈希还原。备份时应另外保存你手里的邀请链接。

---

## 12. 隐私边界（请如实了解）

- 圣诞节前，朋友端和收件人端的接口都不会返回正文或昵称。
- 但 **Supabase 项目管理员（也就是你）可以在 Dashboard 或 SQL Editor 里直接看到所有留言**。本项目不是端到端加密，无法阻止数据库管理员查看。
- 邀请链接可以转发，属于「持有链接即可提交」的机制，不代表验证了朋友的真实身份。
- 浏览器、微信缓存、截图、设备被他人使用等情况无法由本项目防护。

---

## 13. 常见问题

**Q：为什么 `https://xxx.supabase.co/rest/v1/` 返回 401「Secret API key required」？**
这是 Supabase 新版密钥机制下根 OpenAPI 接口的限制，不影响数据接口。本项目只调用 `/rest/v1/rpc/...`。

**Q：页面提示「邀请链接无效」？**
Token 不完整、已被停用、已过期，或复制时漏掉了字符。重新生成并完整复制链接。

**Q：收件人登录后显示「请先登录收件人账号」？**
`owner_id` 没绑定或绑定错用户。按第 3.2 节重新绑定。

**Q：部署后页面空白或资源 404？**
确认 Pages Source 是 GitHub Actions，并确认仓库名与 `VITE_BASE` 一致。默认按 `/christmas-tree/` 构建。

**Q：微信里打不开或很慢？**
Supabase 与 GitHub Pages 在部分网络环境下可能较慢或被限制。可考虑 Cloudflare Pages / Vercel 托管前端，并为 Supabase 配置自定义域名（需自行评估，本项目未验证）。

**Q：可以提前解锁测试吗？**
请使用 Demo 模式的「预览解锁效果」，不要修改正式树的 `unlock_at`，也不要在正式库插入测试留言。
