-- =============================================================
-- 0002_api.sql
-- 属于你的圣诞树 · 受限 RPC 接口
--
-- 依赖 0001_init.sql，请按顺序执行。
-- 所有 SECURITY DEFINER 函数都设置了 search_path = ''，
-- 并显式使用 schema 名称，避免搜索路径劫持。
--
-- 前端可调用（public schema）：
--   tree_home(token)                 朋友读取公开树信息 + 挂饰位置
--   submit_message(...)              朋友提交祝福
--   recipient_inbox()                收件人读取收件箱（未解锁时无正文）
--   recipient_mark_read(message_id)  收件人标记已读
--   recipient_special_letter()       收件人读取树顶信件（未解锁时报错）
--
-- 仅管理员（SQL Editor / postgres）可调用：
--   private.create_invitation(tree_id, max_uses, expires_at)  生成邀请 token
--   private.set_special_letter(tree_id, content)              写入树顶信件
-- =============================================================

-- -------------------------------------------------------------
-- 工具函数
-- -------------------------------------------------------------
create or replace function private.hash_token(p_token text)
returns text
language sql
immutable
set search_path = ''
as $$
  select pg_catalog.encode(
    pg_catalog.sha256(pg_catalog.convert_to(p_token, 'utf8')),
    'hex'
  );
$$;

create or replace function private.assert_admin()
returns void
language plpgsql
set search_path = ''
as $$
begin
  -- SQL Editor / 迁移脚本以 postgres 身份运行；API 请求的 session_user 为 authenticator
  if session_user not in ('postgres', 'supabase_admin') then
    raise exception 'unauthorized';
  end if;
end;
$$;

-- -------------------------------------------------------------
-- 邀请校验
-- -------------------------------------------------------------
create or replace function private.require_invitation(
  p_token text,
  p_for_submit boolean default false
)
returns private.invitations
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv private.invitations;
begin
  if p_token is null or char_length(p_token) < 16 then
    raise exception 'invalid_invitation';
  end if;

  select *
    into v_inv
    from private.invitations
   where token_hash = private.hash_token(p_token)
     and is_active = true
   limit 1;

  if not found then
    raise exception 'invalid_invitation';
  end if;

  if v_inv.expires_at is not null and v_inv.expires_at <= now() then
    raise exception 'invitation_expired';
  end if;

  if p_for_submit and v_inv.use_count >= v_inv.max_uses then
    raise exception 'max_uses_reached';
  end if;

  return v_inv;
end;
$$;

-- -------------------------------------------------------------
-- 朋友：读取公开树信息
-- 只返回挂饰类型与槽位，绝不返回留言正文或昵称。
-- -------------------------------------------------------------
create or replace function public.tree_home(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv private.invitations;
  v_tree private.trees;
  v_ornaments jsonb;
  v_count integer;
  v_special boolean;
begin
  v_inv := private.require_invitation(p_token, false);

  select * into v_tree from private.trees where id = v_inv.tree_id;
  if not found then
    raise exception 'invalid_invitation';
  end if;

  select
    coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'type', m.ornament_type,
          'slot', (m.ornament_position ->> 'slot')::integer
        )
        order by (m.ornament_position ->> 'slot')::integer
      ),
      '[]'::jsonb
    ),
    count(*)
    into v_ornaments, v_count
    from private.messages m
   where m.tree_id = v_tree.id
     and m.is_special = false;

  select exists (
    select 1
      from private.messages s
     where s.tree_id = v_tree.id
       and s.is_special
  )
  into v_special;

  return jsonb_build_object(
    'recipientName', v_tree.recipient_name,
    'title', v_tree.title,
    'description', v_tree.description,
    'subtitle', v_tree.subtitle,
    'unlockAt', v_tree.unlock_at,
    'timezone', v_tree.timezone,
    'serverNow', now(),
    'messageCount', v_count,
    'maxMessages', v_tree.max_messages,
    'isUnlocked', now() >= v_tree.unlock_at,
    'hasSpecialLetter', v_special,
    'ornaments', v_ornaments
  );
end;
$$;

-- -------------------------------------------------------------
-- 朋友：提交祝福
-- 服务端负责：邀请校验、字符长度、容量、去重、频率限制、槽位分配。
-- -------------------------------------------------------------
create or replace function public.submit_message(
  p_token text,
  p_sender_name text,
  p_content text,
  p_ornament text,
  p_is_anonymous boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_inv private.invitations;
  v_tree private.trees;
  v_name text;
  v_content text;
  v_slot integer;
  v_id uuid;
  v_count integer;
  v_recent integer;
  v_attempt integer := 0;
begin
  v_inv := private.require_invitation(p_token, true);

  select * into v_tree from private.trees where id = v_inv.tree_id;
  if not found then
    raise exception 'invalid_invitation';
  end if;

  v_content := btrim(coalesce(p_content, ''));
  if char_length(v_content) = 0 or char_length(v_content) > 1000 then
    raise exception 'invalid_content';
  end if;

  if coalesce(p_is_anonymous, false) then
    v_name := null;
  else
    v_name := regexp_replace(btrim(coalesce(p_sender_name, '')), '\s+', ' ', 'g');
    if char_length(v_name) = 0 or char_length(v_name) > 30 then
      raise exception 'invalid_content';
    end if;
  end if;

  if p_ornament is null or p_ornament not in (
    'star', 'red_ball', 'bell', 'stocking', 'gift', 'bow',
    'heart', 'snowflake', 'gingerbread', 'candy_cane', 'snowman', 'santa_hat'
  ) then
    raise exception 'invalid_content';
  end if;

  select count(*)
    into v_count
    from private.messages
   where tree_id = v_tree.id
     and is_special = false;

  if v_count >= v_tree.max_messages then
    raise exception 'tree_full';
  end if;

  -- 5 分钟内重复内容视为重复提交
  select count(*)
    into v_recent
    from private.messages
   where tree_id = v_tree.id
     and invitation_id = v_inv.id
     and content = v_content
     and sender_name is not distinct from v_name
     and created_at > now() - interval '5 minutes';

  if v_recent > 0 then
    raise exception 'duplicate_submission';
  end if;

  -- 同一邀请 10 分钟内最多 12 条，防止脚本刷屏
  select count(*)
    into v_recent
    from private.messages
   where tree_id = v_tree.id
     and invitation_id = v_inv.id
     and created_at > now() - interval '10 minutes';

  if v_recent >= 12 then
    raise exception 'rate_limited';
  end if;

  -- 槽位分配：取当前最大槽位 + 1，并发冲突时最多重试 3 次
  loop
    v_attempt := v_attempt + 1;

    select coalesce(max((ornament_position ->> 'slot')::integer) + 1, 0)
      into v_slot
      from private.messages
     where tree_id = v_tree.id
       and is_special = false;

    begin
      insert into private.messages (
        tree_id,
        invitation_id,
        sender_name,
        content,
        ornament_type,
        ornament_position,
        is_anonymous
      )
      values (
        v_tree.id,
        v_inv.id,
        v_name,
        v_content,
        p_ornament,
        jsonb_build_object('slot', v_slot),
        coalesce(p_is_anonymous, false)
      )
      returning id into v_id;

      exit;
    exception
      when unique_violation then
        if v_attempt >= 3 then
          raise;
        end if;
    end;
  end loop;

  update private.invitations
     set use_count = use_count + 1
   where id = v_inv.id;

  return jsonb_build_object('id', v_id, 'slot', v_slot);
end;
$$;

-- -------------------------------------------------------------
-- 收件人：身份校验
-- 必须已登录，且 auth.uid() 与 trees.owner_id 一致。
-- -------------------------------------------------------------
create or replace function private.require_owner_tree()
returns private.trees
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tree private.trees;
begin
  if auth.uid() is null then
    raise exception 'unauthorized';
  end if;

  select *
    into v_tree
    from private.trees
   where owner_id = auth.uid()
   limit 1;

  if not found then
    raise exception 'unauthorized';
  end if;

  return v_tree;
end;
$$;

-- -------------------------------------------------------------
-- 收件人：读取收件箱
-- 未解锁时 locked = true，正文与昵称返回 null，且在服务端完成裁剪。
-- -------------------------------------------------------------
create or replace function public.recipient_inbox()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tree private.trees;
  v_unlocked boolean;
  v_messages jsonb;
  v_special_exists boolean;
  v_special_read boolean;
begin
  v_tree := private.require_owner_tree();
  v_unlocked := now() >= v_tree.unlock_at;

  select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'ornamentType', m.ornament_type,
          'slot', (m.ornament_position ->> 'slot')::integer,
          'isRead', m.is_read,
          'createdAt', m.created_at,
          'senderName', case when v_unlocked then m.sender_name else null end,
          'content', case when v_unlocked then m.content else null end,
          'isAnonymous', m.is_anonymous
        )
        order by m.created_at desc
      ),
      '[]'::jsonb
    )
    into v_messages
    from private.messages m
   where m.tree_id = v_tree.id
     and m.is_special = false;

  select exists (
    select 1
      from private.messages s
     where s.tree_id = v_tree.id
       and s.is_special
  )
  into v_special_exists;

  select coalesce(bool_or(s.is_read), false)
    into v_special_read
    from private.messages s
   where s.tree_id = v_tree.id
     and s.is_special;

  return jsonb_build_object(
    'locked', not v_unlocked,
    'unlockAt', v_tree.unlock_at,
    'serverNow', now(),
    'recipientName', v_tree.recipient_name,
    'title', v_tree.title,
    'timezone', v_tree.timezone,
    'messages', v_messages,
    'special', case
      when v_special_exists
        then jsonb_build_object('exists', true, 'isRead', v_special_read)
      else null
    end
  );
end;
$$;

-- -------------------------------------------------------------
-- 收件人：标记已读
-- -------------------------------------------------------------
create or replace function public.recipient_mark_read(p_message_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tree private.trees;
begin
  v_tree := private.require_owner_tree();

  if now() < v_tree.unlock_at then
    raise exception 'locked';
  end if;

  update private.messages
     set is_read = true
   where id = p_message_id
     and tree_id = v_tree.id
     and is_special = false;

  return found;
end;
$$;

-- -------------------------------------------------------------
-- 收件人：读取树顶信件
-- -------------------------------------------------------------
create or replace function public.recipient_special_letter()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_tree private.trees;
  v_message private.messages;
begin
  v_tree := private.require_owner_tree();

  if now() < v_tree.unlock_at then
    raise exception 'locked';
  end if;

  select *
    into v_message
    from private.messages
   where tree_id = v_tree.id
     and is_special;

  if not found then
    raise exception 'not_found';
  end if;

  update private.messages
     set is_read = true
   where id = v_message.id;

  return jsonb_build_object(
    'id', v_message.id,
    'content', v_message.content,
    'createdAt', v_message.created_at
  );
end;
$$;

-- -------------------------------------------------------------
-- 管理员：生成邀请 token（原始 token 只返回一次）
-- 在 SQL Editor 中执行，例如：
--   select private.create_invitation(
--     (select id from private.trees order by created_at limit 1),
--     55,
--     null
--   );
-- -------------------------------------------------------------
create or replace function private.create_invitation(
  p_tree_id uuid,
  p_max_uses integer default 55,
  p_expires_at timestamptz default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token text;
begin
  perform private.assert_admin();

  if not exists (select 1 from private.trees where id = p_tree_id) then
    raise exception 'tree_not_found';
  end if;

  if p_max_uses is null or p_max_uses < 1 or p_max_uses > 1000 then
    raise exception 'invalid_content';
  end if;

  -- 两段 UUID 去掉连字符 = 64 位十六进制 ≈ 244 bit 熵
  v_token := replace(gen_random_uuid()::text, '-', '')
          || replace(gen_random_uuid()::text, '-', '');

  insert into private.invitations (tree_id, token_hash, max_uses, expires_at, label)
  values (p_tree_id, private.hash_token(v_token), p_max_uses, p_expires_at, 'shared-invite');

  return v_token;
end;
$$;

-- -------------------------------------------------------------
-- 管理员：写入 / 更新树顶特殊信件
-- 在 SQL Editor 中执行，例如：
--   select private.set_special_letter(
--     (select id from private.trees order by created_at limit 1),
--     '亲爱的，见字如面……'
--   );
-- -------------------------------------------------------------
create or replace function private.set_special_letter(
  p_tree_id uuid,
  p_content text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_content text;
  v_id uuid;
begin
  perform private.assert_admin();

  if not exists (select 1 from private.trees where id = p_tree_id) then
    raise exception 'tree_not_found';
  end if;

  v_content := btrim(coalesce(p_content, ''));
  if char_length(v_content) = 0 or char_length(v_content) > 1000 then
    raise exception 'invalid_content';
  end if;

  select id
    into v_id
    from private.messages
   where tree_id = p_tree_id
     and is_special;

  if found then
    update private.messages
       set content = v_content,
           is_read = false
     where id = v_id;
  else
    insert into private.messages (
      tree_id,
      sender_name,
      content,
      ornament_type,
      ornament_position,
      is_anonymous,
      is_special
    )
    values (
      p_tree_id,
      null,
      v_content,
      'star',
      '{"slot": -1}'::jsonb,
      false,
      true
    )
    returning id into v_id;
  end if;

  return v_id;
end;
$$;

-- =============================================================
-- 权限：只开放必要接口
-- =============================================================
revoke all on function private.hash_token(text) from public, anon, authenticated;
revoke all on function private.assert_admin() from public, anon, authenticated;
revoke all on function private.require_invitation(text, boolean) from public, anon, authenticated;
revoke all on function private.require_owner_tree() from public, anon, authenticated;
revoke all on function private.create_invitation(uuid, integer, timestamptz) from public, anon, authenticated;
revoke all on function private.set_special_letter(uuid, text) from public, anon, authenticated;

revoke all on function public.tree_home(text) from public;
revoke all on function public.submit_message(text, text, text, text, boolean) from public;
revoke all on function public.recipient_inbox() from public;
revoke all on function public.recipient_mark_read(uuid) from public;
revoke all on function public.recipient_special_letter() from public;

grant execute on function public.tree_home(text) to anon, authenticated;
grant execute on function public.submit_message(text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.recipient_inbox() to authenticated;
grant execute on function public.recipient_mark_read(uuid) to authenticated;
grant execute on function public.recipient_special_letter() to authenticated;

-- 明确收回 anon 访问收件人接口的能力（防止未来默认权限变化）
revoke execute on function public.recipient_inbox() from anon;
revoke execute on function public.recipient_mark_read(uuid) from anon;
revoke execute on function public.recipient_special_letter() from anon;

-- 让 PostgREST 立即刷新 schema 缓存，避免刚建好的 RPC 短时间 404
notify pgrst, 'reload schema';
