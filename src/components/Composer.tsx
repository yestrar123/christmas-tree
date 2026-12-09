import { useEffect, useState } from 'react'
import { toApiError } from '../lib/errors'
import { charCount, LIMITS, normalizeContent, normalizeName, validateDraft } from '../lib/validation'
import { api } from '../services/api'
import {
  ORNAMENT_LABELS,
  ORNAMENT_TYPES,
  type OrnamentType,
  type SubmitResult,
} from '../types'
import { IconArrowLeft, IconArrowRight, IconCheck } from './Icons'
import { Modal } from './Modal'
import { OrnamentGlyph } from './ornaments'

type Step = 'ornament' | 'details' | 'content' | 'preview' | 'success'

const STEP_ORDER: Step[] = ['ornament', 'details', 'content', 'preview']

interface ComposerProps {
  open: boolean
  token: string
  recipientName: string
  onClose: () => void
  onSubmitted: (result: SubmitResult, ornamentType: OrnamentType) => void
}

export function Composer({ open, token, recipientName, onClose, onSubmitted }: ComposerProps) {
  const [step, setStep] = useState<Step>('ornament')
  const [ornament, setOrnament] = useState<OrnamentType>('red_ball')
  const [senderName, setSenderName] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [content, setContent] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) return
    if (step === 'success') {
      setStep('ornament')
      setSenderName('')
      setAnonymous(false)
      setContent('')
      setError(null)
    }
  }, [open, step])

  const stepIndex = Math.max(0, STEP_ORDER.indexOf(step))
  const remaining = Math.max(0, LIMITS.CONTENT - charCount(content))

  const handleClose = () => {
    if (pending) return
    onClose()
  }

  const goBack = () => {
    setError(null)
    const index = STEP_ORDER.indexOf(step)
    if (index > 0) setStep(STEP_ORDER[index - 1])
  }

  const handleSubmit = async () => {
    if (pending) return
    const issue = validateDraft({ senderName, content, isAnonymous: anonymous })
    if (issue) {
      setError(issue)
      return
    }

    setPending(true)
    setError(null)
    try {
      const result = await api.submitMessage(token, {
        senderName: normalizeName(senderName),
        content: normalizeContent(content),
        ornamentType: ornament,
        isAnonymous: anonymous,
      })
      setStep('success')
      onSubmitted(result, ornament)
    } catch (err) {
      setError(toApiError(err).message)
    } finally {
      setPending(false)
    }
  }

  const goNext = () => {
    setError(null)

    if (step === 'ornament') {
      setStep('details')
      return
    }

    if (step === 'details') {
      if (!anonymous) {
        const name = normalizeName(senderName)
        if (!name) {
          setError('请留下你的名字或昵称')
          return
        }
        if (charCount(name) > LIMITS.NAME) {
          setError(`昵称最多 ${LIMITS.NAME} 个字符`)
          return
        }
      }
      setStep('content')
      return
    }

    if (step === 'content') {
      const issue = validateDraft({ senderName, content, isAnonymous: anonymous })
      if (issue) {
        setError(issue)
        return
      }
      setStep('preview')
      return
    }

    if (step === 'preview') {
      void handleSubmit()
    }
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      labelledBy="composer-title"
      hideClose={pending}
      panelClassName="paper text-pine-950"
    >
      <div className="px-6 pb-2 pt-6 sm:px-8">
        <p className="text-[10px] tracking-[0.4em] text-wine-600/60">A WISH FOR YOU</p>
        <h2 id="composer-title" className="mt-2 font-serif text-xl text-pine-950">
          写下一份祝福
        </h2>

        {step !== 'success' && (
          <>
            <div className="mt-4 flex gap-1.5" aria-hidden="true">
              {STEP_ORDER.map((item, index) => (
                <span
                  key={item}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    index <= stepIndex ? 'bg-gold-500' : 'bg-pine-900/10'
                  }`}
                />
              ))}
            </div>
            <p className="mt-2 text-[11px] text-pine-900/45">
              第 {stepIndex + 1} 步，共 4 步
            </p>
          </>
        )}
      </div>

      <div className="px-6 pb-7 pt-4 sm:px-8">
        {step === 'ornament' && (
          <div className="animate-rise">
            <p className="text-sm leading-6 text-pine-900/70">
              先挑一颗喜欢的挂饰，它会替你把祝福挂到树上。
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {ORNAMENT_TYPES.map((type) => {
                const selected = ornament === type
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrnament(type)}
                    aria-pressed={selected}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-3 transition ${
                      selected
                        ? 'border-gold-500 bg-white/80 shadow-[0_10px_24px_-14px_rgba(169,134,28,0.6)]'
                        : 'border-pine-900/10 bg-white/40 hover:border-gold-500/50'
                    }`}
                  >
                    <svg viewBox="-16 -16 32 32" className="h-10 w-10" aria-hidden="true">
                      <OrnamentGlyph type={type} />
                    </svg>
                    <span className="text-[11px] text-pine-900/65">{ORNAMENT_LABELS[type]}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {step === 'details' && (
          <div className="animate-rise">
            <label className="field-label" htmlFor="sender-name">
              你的名字或昵称
            </label>
            <input
              id="sender-name"
              type="text"
              value={senderName}
              onChange={(event) => setSenderName(event.target.value)}
              placeholder={anonymous ? '已选择匿名留言' : '例如：小满'}
              disabled={anonymous}
              autoComplete="nickname"
              className="field-input disabled:opacity-40"
            />

            <div className="mt-4 flex items-center justify-between rounded-xl border border-pine-900/10 bg-white/40 px-4 py-3">
              <div>
                <p className="text-sm text-pine-950">匿名留言</p>
                <p className="mt-0.5 text-[11px] text-pine-900/45">不让收件人看到你的昵称</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={anonymous}
                aria-label="匿名留言"
                onClick={() => setAnonymous((value) => !value)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  anonymous ? 'bg-pine-700' : 'bg-pine-900/15'
                }`}
              >
                <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    anonymous ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>
        )}

        {step === 'content' && (
          <div className="animate-rise">
            <label className="field-label" htmlFor="wish-content">
              圣诞祝福
            </label>
            <textarea
              id="wish-content"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={7}
              placeholder="写下想对她说的话，圣诞节那天她才会看到……"
              className="field-input resize-none leading-7"
            />
            <div className="mt-2 flex items-center justify-between text-[11px]">
              <span className={remaining < 50 ? 'text-wine-500' : 'text-pine-900/40'}>
                还可以写 {remaining} 字
              </span>
              <span className="tabular-nums text-pine-900/35">
                {charCount(content)} / {LIMITS.CONTENT}
              </span>
            </div>
          </div>
        )}

        {step === 'preview' && (
          <div className="animate-rise">
            <p className="mb-3 text-center text-[10px] tracking-[0.35em] text-wine-600/55">
              礼物预览
            </p>
            <div className="rounded-2xl border border-gold-500/30 bg-white/60 p-5 shadow-[0_18px_40px_-28px_rgba(70,22,32,0.35)]">
              <div className="flex justify-center">
                <svg viewBox="-16 -16 32 32" className="h-12 w-12" aria-hidden="true">
                  <OrnamentGlyph type={ornament} />
                </svg>
              </div>
              <p className="mt-3 text-center text-[10px] tracking-[0.3em] text-wine-600/70">
                写给 {recipientName}
              </p>
              <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-7 text-pine-950">
                {normalizeContent(content)}
              </p>
              <p className="mt-4 text-right text-xs text-pine-900/50">
                —— {anonymous ? '一位匿名的朋友' : normalizeName(senderName)}
              </p>
              <p className="mt-1 text-right text-[10px] text-pine-900/35">2026 年圣诞</p>
            </div>
            <p className="mt-3 text-center text-[11px] text-pine-900/40">
              提交后祝福会立即挂上树，但内容要到圣诞节才能打开。
            </p>
          </div>
        )}

        {step === 'success' && (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="relative h-24 w-24 animate-flyIn">
              <svg viewBox="-16 -16 32 32" className="h-full w-full" aria-hidden="true">
                <OrnamentGlyph type={ornament} />
              </svg>
              <span className="absolute inset-0 rounded-full border border-gold-500/40 animate-pulseRing" />
            </div>
            <h3 className="mt-6 font-serif text-xl text-pine-950">祝福已经挂上啦</h3>
            <p className="mt-2 max-w-[16rem] text-sm leading-6 text-pine-900/60">
              你的祝福已经悄悄挂在圣诞树上啦，圣诞节见。
            </p>
            <button type="button" onClick={handleClose} className="btn-paper-primary mt-7">
              <IconCheck className="h-4 w-4" />
              回到圣诞树
            </button>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-wine-500/20 bg-wine-500/[0.06] px-4 py-3 text-sm leading-6 text-wine-600"
          >
            {error}
          </p>
        )}

        {step !== 'success' && (
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={stepIndex === 0 || pending}
              className="btn-paper-ghost"
            >
              <IconArrowLeft className="h-4 w-4" />
              上一步
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={pending}
              className="btn-paper-primary"
            >
              {pending ? '正在挂上祝福…' : step === 'preview' ? '确认提交' : '下一步'}
              {!pending && <IconArrowRight className="h-4 w-4" />}
            </button>
          </div>
        )}
      </div>
    </Modal>
  )
}
