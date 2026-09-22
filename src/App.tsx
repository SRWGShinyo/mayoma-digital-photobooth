import { useState, useCallback, useEffect } from 'react'
import { useCamera } from './hooks/useCamera'
import { usePhotobooth } from './hooks/usePhotobooth'
import CameraPreview from './components/CameraPreview'
import Countdown from './components/Countdown'
import Thumbnails from './components/Thumbnails'
import Controls, { type PhotoCount } from './components/Controls'
import ResultPage from './components/ResultPage'

export default function App() {
  const { devices, selectedDeviceId, selectDevice, videoRef, ready, error, reattach } = useCamera()
  const { phase, captures, start, reset } = usePhotobooth()
  const [photoCount, setPhotoCount] = useState<PhotoCount>(4)

  const isRunning =
    phase.status === 'countdown' ||
    phase.status === 'flash'

  const isFlash = phase.status === 'flash'

  const handleStart = useCallback(() => {
    if (!videoRef.current || !ready) return
    start(videoRef.current, photoCount)
  }, [videoRef, ready, start, photoCount])

  // Re-attach stream to video element whenever the camera screen appears
  // (on first load and after returning from the result page)
  useEffect(() => {
    if (phase.status !== 'idle') return
    // Small delay to ensure the <video> element is in the DOM after remount
    const id = setTimeout(() => reattach(), 50)
    return () => clearTimeout(id)
  }, [phase.status, reattach])

  // Keyboard shortcuts (only active on camera screen)
  useEffect(() => {
    if (phase.status === 'ready') return
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isRunning) {
        e.preventDefault()
        handleStart()
      }
      if (e.code === 'Escape' && isRunning) {
        reset()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleStart, isRunning, reset, phase.status])

  // Show result page once all shots are taken
  if (phase.status === 'ready') {
    return <ResultPage captures={captures} photoCount={photoCount} onRetake={reset} />
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">📷 Digital Photobooth</h1>
      </header>

      {error && (
        <div className="error-banner">⚠️ {error}</div>
      )}

      <main className="main">
        <div className="preview-area">
          <CameraPreview ref={videoRef} isFlash={isFlash} photoCount={photoCount} />

          {phase.status === 'countdown' && (
            <Countdown
              shotIndex={phase.shotIndex}
              secondsLeft={phase.secondsLeft}
              photoCount={photoCount}
            />
          )}
        </div>

        <aside className="sidebar">
          <Controls
            devices={devices}
            selectedDeviceId={selectedDeviceId}
            onSelectDevice={selectDevice}
            photoCount={photoCount}
            onSelectPhotoCount={setPhotoCount}
            onStart={handleStart}
            disabled={isRunning || !ready}
          />

          <Thumbnails captures={captures} photoCount={photoCount} />

          <p className="hint">
            {isRunning
              ? 'Press Esc to cancel'
              : 'Press Space or click "Take Photos" to start'}
          </p>
        </aside>
      </main>
    </div>
  )
}
