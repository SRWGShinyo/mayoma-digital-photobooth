import { useState, useEffect, useRef } from 'react'
import { composite, download } from '../compositor'
import { type PhotoCount } from './Controls'

interface ResultPageProps {
  captures: string[]
  photoCount: PhotoCount
  onRetake: () => void
}

interface FrameOption {
  id: string
  label: string
  src: string
}

// Frames for 4-photo layout — add entries here as you add 4-photo frames to /public
const FRAMES_4: FrameOption[] = [
  { id: 'default-4',  label: 'Default',        src: '/4-shots/frame.png' },
  { id: 'mayoma-4',   label: 'MaYoMa',          src: '/4-shots/MaYoMa-frame.png' },
  { id: 'emmawork-4', label: 'Emma At Work',    src: '/4-shots/Emma-work.png' },
  { id: 'yonan-4',    label: 'Yonans Espeon',   src: '/4-shots/Yonan-frame.png' },
  { id: 'marie-4',    label: 'Marie Blurry',   src: '/4-shots/Marie-frame.png' },
]

// Frames for 1-photo layout — add entries here as you add 1-photo frames to /public
const FRAMES_1: FrameOption[] = [
  { id: 'default-1', label: 'Default', src: '/1-shot/frame-1photo.png' },
]

export default function ResultPage({ captures, photoCount, onRetake }: ResultPageProps) {
  const frames = photoCount === 1 ? FRAMES_1 : FRAMES_4
  const [selectedFrame, setSelectedFrame] = useState(frames[0].src)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isCompositing, setIsCompositing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const prevBlobUrl = useRef<string | null>(null)

  // Reset to first frame of the new list when photoCount changes
  useEffect(() => {
    const list = photoCount === 1 ? FRAMES_1 : FRAMES_4
    setSelectedFrame(list[0].src)
  }, [photoCount])

  // Re-composite whenever the selected frame changes
  useEffect(() => {
    let cancelled = false
    setIsCompositing(true)
    setError(null)

    composite(captures, selectedFrame, photoCount)
      .then(blobUrl => {
        if (cancelled) { URL.revokeObjectURL(blobUrl); return }
        if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current)
        prevBlobUrl.current = blobUrl
        setPreviewUrl(blobUrl)
        setIsCompositing(false)
      })
      .catch(err => {
        if (!cancelled) {
          setError(String(err))
          setIsCompositing(false)
        }
      })

    return () => { cancelled = true }
  }, [captures, selectedFrame, photoCount])

  // Revoke blob on unmount
  useEffect(() => {
    return () => {
      if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current)
    }
  }, [])

  const handleDownload = () => {
    if (previewUrl) download(previewUrl)
  }

  return (
    <div className="result-page">
      <header className="header">
        <h1 className="title">📷 Digital Photobooth</h1>
      </header>

      <div className="result-layout">
        {/* Preview */}
        <div className="result-preview-area">
          {isCompositing && (
            <div className="result-compositing">Compositing…</div>
          )}
          {!isCompositing && error && (
            <div className="result-error">❌ {error}</div>
          )}
          {!isCompositing && previewUrl && (
            <img
              className="result-preview-img"
              src={previewUrl}
              alt="Photobooth result"
            />
          )}
        </div>

        {/* Sidebar */}
        <aside className="result-sidebar">
          {/* Frame selector */}
          <div className="result-section">
            <h2 className="result-section-title">Select a frame</h2>
            <div className="frame-selector">
              {frames.map(f => (
                <button
                  key={f.id}
                  className={`frame-option ${selectedFrame === f.src ? 'active' : ''}`}
                  onClick={() => setSelectedFrame(f.src)}
                >
                  <img src={f.src} alt={f.label} className="frame-option-thumb" />
                  <span>{f.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="result-section">
            <button
              className="btn btn-download"
              onClick={handleDownload}
              disabled={!previewUrl || isCompositing}
            >
              ⬇️ Download PNG
            </button>
            <button
              className="btn btn-retake"
              onClick={onRetake}
            >
              🔄 Retake Photos
            </button>
          </div>

          {/* Raw captures strip */}
          <div className="result-section">
            <h2 className="result-section-title">Your shots</h2>
            <div className="result-thumbs">
              {captures.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Shot ${i + 1}`}
                  className="result-thumb"
                />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
