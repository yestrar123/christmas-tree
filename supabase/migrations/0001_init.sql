-- =============================================================
-- 0001_init.sql
-- 属于你的圣诞树 · 数据表 / 索引 / 约束 / RLS
--
-- 执行方式：Supabase Dashboard → SQL Editor → 粘贴本文件 → Run
-- 可重复执行，不会清空已有数据。
--
-- 设计要点：
-- 1. 所有业务表放在 private schema，不通过 REST API 暴露；
-- 2. 前端只能通过 0002_api.sql 中的受限 RPC 读取/写入；
-- 3. 时间为 timestamptz，解锁判断以数据库服务器时间为准。
-- =============================================================

create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon;
revoke all on schema private from authenticated;
revoke all on schema private from service_role;

-- -------------------------------------------------------------
-- trees：圣诞树配置
-- -------------------------------------------------------------
create table if not exists private.trees (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete set null,
  recipient_name text not null
    check (char_length(btrim(recipient_name)) between 1 and 30),
  title text not null default '属于你的圣诞树'
    check (char_length(title) between 1 and 60),
  description text not null default '每一颗挂饰，都藏着一份温柔的祝福。'
    check (char_length(description) between 1 and 200),
  subtitle text not null default '把想说的话挂在树上，等到圣诞节，再慢慢拆开。'
    check (char_length(subtitle) between 1 and 200),
  unlock_at timestamptz not null default timestamptz '2026-12-25 00:00:00+08',
  timezone text not null default 'Asia/Shanghai',
  max_messages integer not null default 55
    check (max_messages between 1 and 55),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists trees_owner_idx
  on private.trees (owner_id)
  where owner_id is not null;

-- -------------------------------------------------------------
-- invitations：私人邀请（只保存 token 的 SHA-256 哈希）
-- -------------------------------------------------------------
create table if not exists private.invitations (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references private.trees (id) on delete cascade,
  token_hash text not null unique,
  label text,
  is_active boolean not null default true,
  max_uses integer not null default 55 check (max_uses between 1 and 1000),
  use_count integer not null default 0 check (use_count >= 0),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists invitations_tree_idx
  on private.invitations (tree_id);

-- -------------------------------------------------------------
-- messages：普通留言 + 树顶特殊信件
-- -------------------------------------------------------------
create table if not exists private.messages (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references private.trees (id) on delete cascade,
  invitation_id uuid references private.invitations (id) on delete set null,
  sender_name text,
  content text not null check (char_length(content) between 1 and 1000),
  ornament_type text not null check (
    ornament_type in (
      'star', 'red_ball', 'bell', 'stocking', 'gift', 'bow',
      'heart', 'snowflake', 'gingerbread', 'candy_cane', 'snowman', 'santa_hat'
    )
  ),
  ornament_position jsonb not null default '{}'::jsonb,
  is_anonymous boolean not null default false,
  is_special boolean not null default false,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  constraint messages_sender_check check (
    is_special
    or (is_anonymous and sender_name is null)
    or (
      not is_anonymous
      and sender_name is not null
      and char_length(btrim(sender_name)) between 1 and 30
    )
  )
);

create index if not exists messages_tree_created_idx
  on private.messages (tree_id, created_at desc);

-- 每棵树只允许一封树顶信件
create unique index if not exists messages_special_idx
  on private.messages (tree_id)
  where is_special;

-- 同一棵树内每个挂饰槽位唯一，防止并发生成重复位置
create unique index if not exists messages_slot_idx
  on private.messages (tree_id, ((ornament_position ->> 'slot')::integer))
  where (not is_special and ornament_position ? 'slot');

-- -------------------------------------------------------------
-- updated_at 自动维护
-- -------------------------------------------------------------
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trees_touch on private.trees;
create trigger trees_touch
  before update on private.trees
  for each row execute function private.touch_updated_at();

-- -------------------------------------------------------------
-- RLS：私有 schema 不授权给 API 角色；
-- 即便将来意外暴露，也没有任何 policy，默认拒绝。
-- -------------------------------------------------------------
alter table private.trees enable row level security;
alter table private.invitations enable row level security;
alter table private.messages enable row level security;

-- -------------------------------------------------------------
-- 默认圣诞树（之后在 SETUP.md 中绑定收件人账号）
-- -------------------------------------------------------------
insert into private.trees (recipient_name, title, description, subtitle)
select
  '亲爱的',
  '属于你的圣诞树',
  '每一颗挂饰，都藏着一份温柔的祝福。',
  '把想说的话挂在树上，等到圣诞节，再慢慢拆开。'
where not exists (select 1 from private.trees);
