import { ApiError, toApiError } from '../lib/errors'
import { getSupabase } from '../lib/supabase'
import type {
  Inbox,
  SpecialLetter,
  SubmitInput,
  SubmitResult,
  TreeHome,
} from '../types'
import type { TreeApi } from './types'

async function callRpc<T>(name: string, params: Record<string, unknown> = {}): Promise<T> {
  const supabase = getSupabase()
  const { data, error } = await supabase.rpc(name, params)
  if (error) throw toApiError(error)
  return data as unknown as T
}

export const realApi: TreeApi = {
  loadHome(token: string): Promise<TreeHome> {
    return callRpc<TreeHome>('tree_home', { p_token: token })
  },

  submitMessage(token: string, input: SubmitInput): Promise<SubmitResult> {
    return callRpc<SubmitResult>('submit_message', {
      p_token: token,
      p_sender_name: input.senderName,
      p_content: input.content,
      p_ornament: input.ornamentType,
      p_is_anonymous: input.isAnonymous,
    })
  },

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await getSupabase().auth.signInWithPassword({ email, password })
    if (error) {
      throw new ApiError('unauthorized', '邮箱或密码不正确，请重试。')
    }
  },

  async signOut(): Promise<void> {
    await getSupabase().auth.signOut()
  },

  async hasSession(): Promise<boolean> {
    const { data } = await getSupabase().auth.getSession()
    return Boolean(data.session)
  },

  loadInbox(): Promise<Inbox> {
    return callRpc<Inbox>('recipient_inbox')
  },

  async markRead(messageId: string): Promise<void> {
    await callRpc<boolean>('recipient_mark_read', { p_message_id: messageId })
  },

  loadSpecialLetter(): Promise<SpecialLetter> {
    return callRpc<SpecialLetter>('recipient_special_letter')
  },
}
