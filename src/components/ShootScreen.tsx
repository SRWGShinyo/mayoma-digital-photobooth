import { forwardRef, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { type PhotoCount } from './Controls'
import { type BoothPhase } from '../hooks/usePhotobooth'
import { getSlotAspect } from '../compositor'

interface ShootScreenProps {
  phase: BoothPhase
  photoCount: PhotoCount
  isFlash: boolean
  mirrored: boolean
  onBack: () => void
  onStart: () => void
}

interface Size { w: number; h: number }

/**
 * Where to draw the video and the crop guide so the guide shows EXACTLY what
 * ends up in the final picture.
 *
 * The final picture is the largest centred crop of the camera frame that has
 * the photo slot's aspect ratio (see compositor.ts). We:
 *   1. compute that crop in camera pixels,
 *   2. scale the video so the whole crop fits on screen (and the video still
 *      covers the screen when it can). On a portrait phone this shrinks the
 *      video a little instead of letting the crop run off the screen edges.
 */
function getGuideGeometry(video: Size, screen: Size, slotAspect: number) {
  const videoAspect = video.w / video.h
  const crop: Size = videoAspect >= slotAspect
    ? { w: video.h * slotAspect, h: video.h }
    : { w: video.w, h: video.w / slotAspect }

  const cover = Math.max(screen.w / video.w, screen.h / video.h)
  const fit   = Math.min(screen.w / crop.w,  screen.h / crop.h)
  const scale = Math.min(cover, fit)

  return {
    videoStyle: {
      width:  video.w * scale,
      height: video.h * scale,
      left:   (screen.w - video.w * scale) / 2,
      top:    (screen.h - video.h * scale) / 2,
    },
    guideStyle: { width: crop.w * scale, height: crop.h * scale },
  }
}

/**
 * ShootScreen — full-screen camera feed with auto-start countdown.
 * The <video> element is forwarded from App via CameraPreview ref.
 */
const ShootScreen = forwardRef<HTMLVideoElement, ShootScreenProps>(
  ({ phase, photoCount, isFlash, mirrored, onBack, onStart }, ref) => {

    // We need our own handle on the <video> and the container to measure them,
    // while still forwarding the ref to App (which uses it to take the photos).
    const rootRef = useRef<HTMLDivElement>(null)
    const videoEl = useRef<HTMLVideoElement | null>(null)
    const setVideoRef = useCallback((el: HTMLVideoElement | null) => {
      videoEl.current = el
      if (typeof ref === 'function') ref(el)
      else if (ref) (ref as React.MutableRefObject<HTMLVideoElement | null>).current = el
    }, [ref])

    const [videoSize, setVideoSize]   = useState<Size | null>(null)
    const [screenSize, setScreenSize] = useState<Size | null>(null)

    // Camera resolution — known once metadata loads, and again if the phone rotates
    useEffect(() => {
      const v = videoEl.current
      if (!v) return
      const read = () => {
        if (v.videoWidth > 0 && v.videoHeight > 0) {
          setVideoSize({ w: v.videoWidth, h: v.videoHeight })
        }
      }
      read()
      v.addEventListener('loadedmetadata', read)
      v.addEventListener('resize', read)
      return () => {
        v.removeEventListener('loadedmetadata', read)
        v.removeEventListener('resize', read)
      }
    }, [])

    // Screen size — real size of the container (handles phone browser bars and rotation)
    useEffect(() => {
      const root = rootRef.current
      if (!root) return
      const read = () => setScreenSize({ w: root.clientWidth, h: root.clientHeight })
      read()
      const ro = new ResizeObserver(read)
      ro.observe(root)
      return () => ro.disconnect()
    }, [])

    const geometry = videoSize && screenSize
      ? getGuideGeometry(videoSize, screenSize, getSlotAspect(photoCount))
      : null
    const videoStyle: CSSProperties | undefined = geometry
      ? { ...geometry.videoStyle, position: 'absolute', objectFit: 'fill' }
      : undefined

    // "Get ready…" is only for the very first photo. Once the countdown has begun,
    // the idle gaps between photos show nothing but the camera.
    const [hasStarted, setHasStarted] = useState(false)
    useEffect(() => {
      if (phase.status !== 'idle') setHasStarted(true)
    }, [phase.status])

    // Auto-start after a short "get ready" delay when screen mounts
    useEffect(() => {
      const id = setTimeout(() => onStart(), 3000)
      return () => clearTimeout(id)
    }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const isRunning = phase.status === 'countdown' || phase.status === 'flash'
    const shotIndex = phase.status === 'countdown' || phase.status === 'flash'
      ? phase.shotIndex
      : -1

    return (
      <div className="shoot-screen" ref={rootRef}>
        {/* Full-screen video */}
        <video
          ref={setVideoRef}
          className={`shoot-video${mirrored ? '' : ' unmirrored'}`}
          style={videoStyle}
          autoPlay
          playsInline
          muted
        />

        {/* Flash */}
        {isFlash && <div className="preview-flash" />}

        {/* Crop guide — always visible. Sized to the exact area of the final picture. */}
        <div className="crop-guide">
          <div className="crop-guide-box" style={geometry?.guideStyle}>
            <span className="crop-guide-label">
              {photoCount === 1 ? 'Your photo' : `Photo × ${photoCount}`}
            </span>
          </div>
        </div>

        {/* Countdown overlay */}
        {phase.status === 'countdown' && (
          <div className="shoot-countdown">
            <div className="shoot-shot-label">
              Photo {phase.shotIndex + 1} / {photoCount}
            </div>
            {/* key = restart the "pop" animation on every new number */}
            <div className="shoot-number" key={`${phase.shotIndex}-${phase.secondsLeft}`}>
              {phase.secondsLeft}
            </div>
          </div>
        )}

        {/* "Get ready" overlay before auto-start */}
        {phase.status === 'idle' && !hasStarted && (
          <div className="shoot-getready">
            <p>Get ready…</p>
          </div>
        )}

        {/* Shot progress dots */}
        {isRunning && (
          <div className="shoot-dots">
            {Array.from({ length: photoCount }).map((_, i) => (
              <div
                key={i}
                className={`shoot-dot ${i < shotIndex ? 'done' : i === shotIndex ? 'active' : ''}`}
              />
            ))}
          </div>
        )}

        {/* Back button — only before shooting starts */}
        {!isRunning && phase.status === 'idle' && !hasStarted && (
          <button className="shoot-back" onClick={onBack} aria-label="Back">
            ← Back
          </button>
        )}
      </div>
    )
  }
)

ShootScreen.displayName = 'ShootScreen'
export default ShootScreen
