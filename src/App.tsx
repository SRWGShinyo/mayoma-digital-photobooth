import { useState, useCallback, useEffect } from 'react'
import { useCamera } from './hooks/useCamera'
import { usePhotobooth } from './hooks/usePhotobooth'
import { type PhotoCount } from './components/Controls'
import SelectScreen from './components/SelectScreen'
import ShootScreen from './components/ShootScreen'
import ResultPage from './components/ResultPage'
import FoundersPage from './components/FoundersPage'

type AppScreen = 'select' | 'shoot' | 'result' | 'founders'

export default function App() {
  const { devices, selectedDeviceId, selectDevice, videoRef, reattach, error, access, requestCamera, mirrored } = useCamera()
  const { phase, captures, start, reset } = usePhotobooth()
  const [screen, setScreen] = useState<AppScreen>('select')
  const [photoCount, setPhotoCount] = useState<PhotoCount>(4)

  const isFlash = phase.status === 'flash'

  // Move to result page when all shots are taken
  useEffect(() => {
    if (phase.status === 'ready') setScreen('result')
  }, [phase.status])

  // Re-attach camera stream whenever the shoot screen appears
  useEffect(() => {
    if (screen !== 'shoot') return
    const id = setTimeout(() => reattach(), 80)
    return () => clearTimeout(id)
  }, [screen, reattach])

  const handleSelect = useCallback((count: PhotoCount) => {
    setPhotoCount(count)
    setScreen('shoot')
  }, [])

  const handleStart = useCallback(() => {
    if (!videoRef.current) return
    start(videoRef.current, photoCount, mirrored)
  }, [videoRef, start, photoCount, mirrored])

  const handleBack = useCallback(() => {
    reset()
    setScreen('select')
  }, [reset])

  const handleRetake = useCallback(() => {
    reset()
    setScreen('select')
  }, [reset])

  // Escape key cancels shoot and goes back to select
  useEffect(() => {
    if (screen !== 'shoot') return
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Escape') handleBack()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [screen, handleBack])

  if (screen === 'select') {
    return (
      <>
        {error && <div className="error-banner">⚠️ {error}</div>}
        <SelectScreen
          devices={devices}
          selectedDeviceId={selectedDeviceId}
          onSelectDevice={selectDevice}
          onSelect={handleSelect}
          cameraAccess={access}
          onEnableCamera={requestCamera}
          onShowFounders={() => setScreen('founders')}
        />
      </>
    )
  }

  if (screen === 'founders') {
    return <FoundersPage onBack={() => setScreen('select')} />
  }

  if (screen === 'shoot') {
    return (
      <ShootScreen
        ref={videoRef}
        phase={phase}
        photoCount={photoCount}
        isFlash={isFlash}
        mirrored={mirrored}
        onBack={handleBack}
        onStart={handleStart}
      />
    )
  }

  // screen === 'result'
  return (
    <ResultPage
      captures={captures}
      photoCount={photoCount}
      onRetake={handleRetake}
    />
  )
}
