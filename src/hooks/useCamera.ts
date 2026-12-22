import { useState, useEffect, useRef, useCallback } from 'react'

export interface CameraDevice {
  deviceId: string
  label: string
}

// 'checking' = first permission request still pending, so no "Enable camera" button yet
export type CameraAccess = 'checking' | 'granted' | 'denied'

export interface UseCameraReturn {
  devices: CameraDevice[]
  selectedDeviceId: string | null
  selectDevice: (deviceId: string) => void
  videoRef: React.RefObject<HTMLVideoElement>
  ready: boolean
  error: string | null
  /** True for webcams / front cameras (selfie view). False for a phone's rear camera. */
  mirrored: boolean
  reattach: () => void
  access: CameraAccess
  requestCamera: () => void
}

/**
 * Turns a getUserMedia failure into something a guest can act on.
 * A browser that remembers "Don't Allow" refuses silently, and no button in the page
 * can override that. The only way out is the browser's own site settings.
 */
function describeCameraError(err: unknown): string {
  const name = (err as DOMException | undefined)?.name

  // No mediaDevices at all = page is not served over https (or an in-app browser blocks it)
  if (!window.isSecureContext || !navigator.mediaDevices) {
    return 'The camera needs a secure page. Open this site with https:// in Safari or Chrome (not inside another app).'
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'No camera found on this device.'
  }
  if (name === 'NotReadableError' || name === 'AbortError') {
    return 'The camera is being used by another app. Close it and tap "Enable camera" again.'
  }
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'The camera is blocked for this site, and your browser remembers that choice, so this button cannot ask again. '
      + 'iPhone: tap "aA" in the address bar, then Website Settings, then Camera, then Allow, and reload. '
      + 'Android: tap the lock icon in the address bar, then Permissions, then Camera, then Allow, and reload.'
  }
  return 'Could not access the camera. Check your browser settings, then tap "Enable camera".'
}

export function useCamera(): UseCameraReturn {
  const [devices, setDevices] = useState<CameraDevice[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [mirrored, setMirrored] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [access, setAccess] = useState<CameraAccess>('checking')
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Enumerate cameras — must request permission first to get real labels
  const enumerateDevices = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      stream.getTracks().forEach(t => t.stop()) // just for permission, stop immediately
      setAccess('granted')
      setError(null)

      const all = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = all
        .filter(d => d.kind === 'videoinput')
        .map((d, i) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${i + 1}`,
        }))

      setDevices(videoDevices)
      if (videoDevices.length > 0) {
        setSelectedDeviceId(videoDevices[0].deviceId)
      } else {
        setError('No camera found on this device.')
      }
    } catch (err) {
      setAccess('denied')
      setError(describeCameraError(err))
      console.error(err)
    }
  }, [])

  useEffect(() => {
    enumerateDevices()
  }, [enumerateDevices])

  // Start stream when selected device changes
  useEffect(() => {
    if (!selectedDeviceId) return

    let cancelled = false

    const startStream = async () => {
      // Stop existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
      setReady(false)

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: selectedDeviceId }, width: 1280, height: 720 },
          audio: false,
        })

        if (cancelled) {
          stream.getTracks().forEach(t => t.stop())
          return
        }

        streamRef.current = stream

        // Selfie view (mirrored) only makes sense for front cameras and webcams.
        // A rear camera shown mirrored looks "inverted", so leave it as is.
        const track = stream.getVideoTracks()[0]
        const facing = track?.getSettings().facingMode
        const isRear = facing === 'environment' || /back|rear|environment/i.test(track?.label ?? '')
        setMirrored(!isRear)

        attachStream(stream)
      } catch (err) {
        if (!cancelled) {
          setError('Could not open the selected camera.')
          console.error(err)
        }
      }
    }

    startStream()

    return () => {
      cancelled = true
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
      setReady(false)
    }
  }, [selectedDeviceId])

  // Re-attaches the existing stream to the video element after remount
  const attachStream = useCallback((stream: MediaStream) => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play()
        setReady(true)
      }
    }
  }, [])

  const reattach = useCallback(() => {
    if (streamRef.current) attachStream(streamRef.current)
  }, [attachStream])

  const selectDevice = useCallback((deviceId: string) => {
    setSelectedDeviceId(deviceId)
  }, [])

  return {
    devices, selectedDeviceId, selectDevice, videoRef, ready, error, mirrored, reattach,
    access, requestCamera: enumerateDevices,
  }
}
