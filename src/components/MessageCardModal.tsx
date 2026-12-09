import { formatDateTime } from '../lib/time'
import type { InboxMessage } from '../types'
import { Modal } from './Modal'
import { OrnamentGlyph } from './ornaments'

interface MessageCardModalProps {
  message: InboxMessage | null
  timezone: string
  onClose: () => void
}

export function MessageCardModal({ message, timezone, onClose }: MessageCardModalProps) {
  return (
    <Modal
      open={message !== null}
      onClose={onClose}
      labelledBy="message-card-title"
      panelClassName="paper"
    >
      {message && (
        <div className="px-6 py-8 sm:px-9">
          <div className="flex flex-col items-center">
            <svg viewBox="-16 -16 32 32" className="h-14 w-14" aria-hidden="true">
              <OrnamentGlyph type={message.ornamentType} />
            </svg>
            <p className="mt-4 text-[10px] tracking-[0.35em] text-wine-600/60">A WISH FROM</p>
            <h2
              id="message-card-title"
              className="mt-1.5 font-serif text-xl text-pine-950"
            >
              {message.isAnonymous ? '一位匿名的朋友' : message.senderName}
            </h2>
            <p className="mt-1 text-[11px] text-pine-900/40">
              {formatDateTime(message.createdAt, timezone)}
            </p>
          </div>

          <div className="my-5 h-px w-full bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />

          <p className="whitespace-pre-wrap break-words font-serif text-[16px] leading-8 text-pine-950/90">
            {message.content}
          </p>

          <div className="mt-7 flex items-center justify-center gap-2 text-[11px] text-pine-900/40">
            <span className="h-1 w-1 rounded-full bg-gold-500/70" />
            {message.isRead ? '已拆开' : '刚刚拆开'}
            <span className="h-1 w-1 rounded-full bg-gold-500/70" />
          </div>
        </div>
      )}
    </Modal>
  )
}
