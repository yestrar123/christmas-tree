import { useEffect, useRef, useState } from 'react'
import { env } from '../lib/env'
import { IconMusic, IconMusicOff } from './Icons'

export function MusicToggle() {
  const [playing, setPlaying] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const available = Boolean(env.musicUrl)

  useEffect(() => {
    const audio = audioRef.current
    return () => {
      audio?.pause()
    }
  }, [])

  const toggle = async () => {
    const audio = audioRef.current
    if (!audio || !available) return
    try {
      if (playing) {
        audio.pause()
        setPlaying(false)
      } else {
        await audio.play()
        setPlaying(true)
      }
    } catch {
      setPlaying(false)
    }
  }

  return (
    <>
      {available && <audio ref={audioRef} src={env.musicUrl} loop preload="none" />}
      <button
        type="button"
        onClick={toggle}
        disabled={!available}
        aria-pressed={playing}
        aria-label={available ? '背景音乐开关' : '背景音乐未配置'}
        title={available ? '背景音乐' : '背景音乐未配置'}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-100/15 text-cream-100/60 transition hover:border-gold-400/50 hover:text-gold-300 disabled:cursor-not-allowed disabled:opacity-35"
      >
        {playing ? <IconMusic className="h-4 w-4" /> : <IconMusicOff className="h-4 w-4" />}
      </button>
    </>
  )
}
