import { useState, useRef, useCallback } from 'react'

export type BoothPhase =
  | { status: 'idle' }
  | { status: 'countdown'; shotIndex: number; secondsLeft: number }
  | { status: 'flash'; shotIndex: number }
  | { status: 'ready' }   // all shots taken, waiting for result page

export const COUNTDOWN_FROM = 3
const INTER_SHOT_DELAY_MS = 1200

export interface UsePhotoboothReturn {
  phase: BoothPhase
  captures: string[]   // base64 data URLs of the shots
  start: (videoEl: HTMLVideoElement, totalShots: number, mirrored?: boolean) => void
  reset: () => void
}

function sleep(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms))
}

function captureFrame(videoEl: HTMLVideoElement, mirrored: boolean): string {
  const canvas = document.createElement('canvas')
  const w = videoEl.videoWidth
  const h = videoEl.videoHeight
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  // Mirror horizontally to match the flipped preview (scaleX(-1) on the <video>)
  if (mirrored) {
    ctx.translate(w, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(videoEl, 0, 0)
  return canvas.toDataURL('image/png')
}

export function usePhotobooth(): UsePhotoboothReturn {
  const [phase, setPhase] = useState<BoothPhase>({ status: 'idle' })
  const [captures, setCaptures] = useState<string[]>([])
  const abortRef = useRef(false)

  const reset = useCallback(() => {
    abortRef.current = true
    setPhase({ status: 'idle' })
    setCaptures([])
    setTimeout(() => { abortRef.current = false }, 50)
  }, [])

  const start = useCallback(async (videoEl: HTMLVideoElement, totalShots: number, mirrored = true) => {
    abortRef.current = false
    const shots: string[] = []
    setCaptures([])

    for (let i = 0; i < totalShots; i++) {
      if (abortRef.current) return

      // Countdown
      for (let s = COUNTDOWN_FROM; s >= 1; s--) {
        if (abortRef.current) return
        setPhase({ status: 'countdown', shotIndex: i, secondsLeft: s })
        await sleep(1000)
      }

      if (abortRef.current) return

      // Flash + capture
      setPhase({ status: 'flash', shotIndex: i })
      const dataUrl = captureFrame(videoEl, mirrored)
      shots.push(dataUrl)
      setCaptures(prev => [...prev, dataUrl])
      await sleep(400)

      if (i < totalShots - 1) {
        setPhase({ status: 'idle' })
        await sleep(INTER_SHOT_DELAY_MS)
      }
    }

    if (abortRef.current) return

    // All shots done — hand off to result page
    setPhase({ status: 'ready' })
  }, [])

  return { phase, captures, start, reset }
}
