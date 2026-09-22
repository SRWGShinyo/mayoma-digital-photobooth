import { useState, useEffect, useRef, useCallback } from 'react'

export interface CameraDevice {
  deviceId: string
  label: string
}

export interface UseCameraReturn {
  devices: CameraDevice[]
  selectedDeviceId: string | null
  selectDevice: (deviceId: string) => void
  videoRef: React.RefObject<HTMLVideoElement>
  ready: boolean
  error: string | null
  reattach: () => void
}

export function useCamera(): UseCameraReturn {
  const [devices, setDevices] = useState<CameraDevice[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Enumerate cameras — must request permission first to get real labels
  const enumerateDevices = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      stream.getTracks().forEach(t => t.stop()) // just for permission, stop immediately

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
      setError('Camera permission denied. Please allow camera access and reload.')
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

  return { devices, selectedDeviceId, selectDevice, videoRef, ready, error, reattach }
}
