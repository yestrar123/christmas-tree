import type { Inbox, SpecialLetter, SubmitInput, SubmitResult, TreeHome } from '../types'

export interface TreeApi {
  loadHome(token: string): Promise<TreeHome>
  submitMessage(token: string, input: SubmitInput): Promise<SubmitResult>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  hasSession(): Promise<boolean>
  loadInbox(): Promise<Inbox>
  markRead(messageId: string): Promise<void>
  loadSpecialLetter(): Promise<SpecialLetter>
}
