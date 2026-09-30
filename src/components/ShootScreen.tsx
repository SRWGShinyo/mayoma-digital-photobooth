import { forwardRef, useEffect } from 'react'
import { type PhotoCount } from './Controls'
import { type BoothPhase } from '../hooks/usePhotobooth'

interface ShootScreenProps {
  phase: BoothPhase
  photoCount: PhotoCount
  isFlash: boolean
  onBack: () => void
  onStart: () => void
}

/**
 * ShootScreen — full-screen camera feed with auto-start countdown.
 * The <video> element is forwarded from App via CameraPreview ref.
 */
const ShootScreen = forwardRef<HTMLVideoElement, ShootScreenProps>(
  ({ phase, photoCount, isFlash, onBack, onStart }, ref) => {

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
      <div className="shoot-screen">
        {/* Full-screen video */}
        <video
          ref={ref}
          className="shoot-video"
          autoPlay
          playsInline
          muted
        />

        {/* Flash */}
        {isFlash && <div className="preview-flash" />}

        {/* Crop guide — always visible */}
        <div className="crop-guide">
          <div className="crop-guide-box">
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
            <div className="shoot-number">{phase.secondsLeft}</div>
          </div>
        )}

        {/* "Get ready" overlay before auto-start */}
        {phase.status === 'idle' && (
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
        {!isRunning && phase.status === 'idle' && (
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
