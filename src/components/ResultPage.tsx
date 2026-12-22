import { useState, useEffect, useRef, useCallback, type CSSProperties } from 'react'
import { composite, savePng, canShareToGallery, shareToGallery } from '../compositor'
import { type PhotoCount } from './Controls'

interface ResultPageProps {
  captures: string[]
  photoCount: PhotoCount
  onRetake: () => void
}

interface FrameOption {
  id: string
  label: string
  src: string                // the actual frame PNG used for compositing
  illustration?: string      // optional image shown in the carousel instead of the frame
  tag?: string               // optional style tag, matched against the ?style= URL parameter
}

// Reads ?style=Pokemon from the URL (case-insensitive, surrounding quotes ignored)
function getStyleParam(): string | null {
  const raw = new URLSearchParams(window.location.search).get('style')
  const style = raw?.trim().replace(/^["']|["']$/g, '').trim().toLowerCase()
  return style || null
}

// When a style is requested, keep only frames with that tag.
// If nothing matches, fall back to all frames so the page never ends up empty.
function filterByStyle(frames: FrameOption[], style: string | null): FrameOption[] {
  if (!style) return frames
  const matches = frames.filter(f => f.tag?.toLowerCase() === style)
  return matches.length > 0 ? matches : frames
}

function makeFrames(base: string) {
  const ill = (name: string) => `${base}illustrations/${name}`
  return {
    one: [
      { id: 'yonan-1',  label: 'Yonans Espeon', src: `${base}1-shot/Yonan-frame.png`,  illustration: ill('PatternYoh.png'), tag: 'Pokemon' },
      { id: 'marie-1',  label: 'Marie Blurry',  src: `${base}1-shot/Marie-frame.png`,  illustration: ill('PatternMarie.png'), tag: 'Cherry' },
      { id: 'emma-1',   label: 'Emma BN',        src: `${base}1-shot/Emma-frame.png`,   illustration: ill('PatternEm.png'), tag: 'Chick' },
      { id: 'endoy-2026-party-V1', label: 'DPE 2026 EoY Party 1', src: `${base}1-shot/DPE_1_Vert.png`, illustration: ill('PatternDPEGreen.png') },
      { id: 'endoy-2026-party-R1', label: 'DPE 2026 EoY Party 2', src: `${base}1-shot/DPE_1_Rouge.png`, illustration: ill('PatternDPERed.png') },
      { id: 'eoy-2026-ibmc-b', label: 'IBM C end of year 2026', src: `${base}1-shot/party_blue_1.png`, illustration: ill('PatternStar.png'), tag:'dpe-2026' },
      { id: 'eoy-2026-ibmc-r', label: 'IBM C end of year 2026', src: `${base}1-shot/party_red_1.png`, illustration: ill('PatternRedStar.png'), tag:'dpe-2026' }

    ] as FrameOption[],
    three: [
      { id: 'yohann-3', label: 'Yohanns Espeon', src: `${base}3-shots/Yohann-frame.png`, illustration: ill('PatternYoh.png'), tag: 'Pokemon' },
      { id: 'marie-3',  label: 'Marie Blurry',   src: `${base}3-shots/frame-Marie.png`,  illustration: ill('marie-3.png'), tag: 'Cherry' },
      { id: 'emma-3',   label: 'Emma NB',         src: `${base}3-shots/frame-Emma.png`,  illustration: ill('PatternEm.png'), tag: 'Chick'  },
      { id: 'endoy-2026-party-V3', label: 'DPE 2026 EoY Party 1', src: `${base}3-shots/DPE_3_Vert.png`, illustration: ill('PatternDPEGreen.png')},
      { id: 'endoy-2026-party-R3', label: 'DPE 2026 EoY Party 2', src: `${base}3-shots/DPE_3_Rouge.png`, illustration: ill('PatternDPERed.png')},
      { id: 'eoy-2026-ibmc-b', label: 'IBM C end of year 2026', src: `${base}3-shots/party_blue_3.png`, illustration: ill('PatternStar.png'), tag:'dpe-2026' },
      { id: 'eoy-2026-ibmc-r', label: 'IBM C end of year 2026', src: `${base}3-shots/party_red_3.png`, illustration: ill('PatternRedStar.png'), tag:'dpe-2026' }
    ] as FrameOption[],
    four: [
      { id: 'emmawork-4', label: 'Emma At Work',  src: `${base}4-shots/Emma-work.png`,  illustration: ill('PatternEm.png'), tag: 'Chick'  },
      { id: 'yonan-4',    label: 'Yonans Espeon', src: `${base}4-shots/Yonan-frame.png`, illustration: ill('PatternYoh.png'), tag: 'Pokemon' },
      { id: 'marie-4',    label: 'Marie Blurry',  src: `${base}4-shots/Marie-frame.png`, illustration: ill('PatternMarie.png'), tag: 'Cherry' },
      { id: 'endoy-2026-party-V4', label: 'DPE 2026 EoY Party 1', src: `${base}4-shots/DPE_4_Vert.png`, illustration: ill('PatternDPEGreen.png') },
      { id: 'endoy-2026-party-R4', label: 'DPE 2026 EoY Party 2', src: `${base}4-shots/DPE_4_Rouge.png`, illustration: ill('PatternDPERed.png') },
      { id: 'eoy-2026-ibmc-b', label: 'IBM C end of year 2026', src: `${base}4-shots/party_blue_4.png`, illustration: ill('PatternStar.png'), tag:'dpe-2026' },
      { id: 'eoy-2026-ibmc-r', label: 'IBM C end of year 2026', src: `${base}4-shots/party_red_4.png`, illustration: ill('PatternRedStar.png'), tag:'dpe-2026' }
    ] as FrameOption[],
  }
}

export default function ResultPage({ captures, photoCount, onRetake }: ResultPageProps) {
  const { one: FRAMES_1, three: FRAMES_3, four: FRAMES_4 } = makeFrames(import.meta.env.BASE_URL)
  const allFrames = photoCount === 1 ? FRAMES_1 : photoCount === 3 ? FRAMES_3 : FRAMES_4
  const frames = filterByStyle(allFrames, getStyleParam())
  const [frameIndex, setFrameIndex] = useState(0)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  // The composited PNG as a Blob, loaded ahead of time so the share sheet can open
  // synchronously from the tap (iOS refuses to share after an await).
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null)
  const [isCompositing, setIsCompositing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const prevBlobUrl = useRef<string | null>(null)

  const currentFrame = frames[frameIndex]

  // Reset to first frame when photoCount changes
  useEffect(() => {
    setFrameIndex(0)
  }, [photoCount])

  // Carousel navigation
  const prev = useCallback(() =>
    setFrameIndex(i => (i - 1 + frames.length) % frames.length),
    [frames.length]
  )
  const next = useCallback(() =>
    setFrameIndex(i => (i + 1) % frames.length),
    [frames.length]
  )

  // Left/right arrow keys
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft')  prev()
      if (e.code === 'ArrowRight') next()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [prev, next])

  // Re-composite whenever the selected frame changes
  useEffect(() => {
    let cancelled = false
    setIsCompositing(true)
    setError(null)

    composite(captures, currentFrame.src, photoCount)
      .then(async blobUrl => {
        const blob = await fetch(blobUrl).then(r => r.blob())
        // Load + decode the picture now, hidden, so it is ready to slide in
        // the moment it is shown (no half-loaded flash during the animation).
        const preload = new Image()
        preload.src = blobUrl
        await preload.decode().catch(() => undefined)
        if (cancelled) { URL.revokeObjectURL(blobUrl); return }
        if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current)
        prevBlobUrl.current = blobUrl
        setPreviewUrl(blobUrl)
        setPreviewBlob(blob)
        setIsCompositing(false)
      })
      .catch(err => {
        if (!cancelled) {
          setError(String(err))
          setIsCompositing(false)
        }
      })

    return () => { cancelled = true }
  }, [captures, currentFrame.src, photoCount])

  // Revoke blob on unmount
  useEffect(() => {
    return () => {
      if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current)
    }
  }, [])

  // The file name is no longer chosen by the user
  const FILE_NAME = 'Event'
  // Phones: open the share sheet ("Save Image" puts the photo in the gallery).
  // PC: keep the normal download.
  const useShareSheet = canShareToGallery(previewBlob, FILE_NAME)

  const handleSave = () => {
    if (!previewUrl) return
    if (useShareSheet && previewBlob) {
      // Called straight from the tap, no await before it
      shareToGallery(previewBlob, FILE_NAME).catch(() => savePng(previewUrl, FILE_NAME))
      return
    }
    savePng(previewUrl, FILE_NAME)
  }

  return (
    <div className="result-page">
      <header className="header">
        <h1 className="title">🎄 Digital Photobooth 🎄</h1>
      </header>

      <div className="result-layout">
        {/* Preview */}
        <div className="result-preview-area">
          {/* Printer slot: the picture comes out from under it */}
          <div className="printer-slot" aria-hidden="true" />
          <div className="print-window">
            {isCompositing && (
              <div className="result-compositing">Printing<span className="dots" /></div>
            )}
            {!isCompositing && error && (
              <div className="result-error">❌ {error}</div>
            )}
            {!isCompositing && previewUrl && (
              <img
                key={previewUrl}   /* new picture = the print animation plays again */
                className="result-preview-img"
                src={previewUrl}
                alt="Photobooth result"
              />
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="result-sidebar">

          {/* Frame carousel */}
          <div className="result-section carousel-section">
            <h2 className="result-section-title">Select a frame</h2>
            <div className="carousel">
              <button
                className="carousel-arrow carousel-prev"
                onClick={prev}
                disabled={frames.length <= 1}
                aria-label="Previous frame"
              >‹</button>

              <div className="carousel-slide">
                <img
                  key={frameIndex}   /* replays the swap animation */
                  src={currentFrame.illustration ?? currentFrame.src}
                  alt={currentFrame.label}
                  className="carousel-thumb"
                />
                <span className="carousel-label">{currentFrame.label}</span>
                <span className="carousel-counter">
                  {frameIndex + 1} / {frames.length}
                </span>
              </div>

              <button
                className="carousel-arrow carousel-next"
                onClick={next}
                disabled={frames.length <= 1}
                aria-label="Next frame"
              >›</button>
            </div>
            {frames.length > 1 && (
              <p className="carousel-hint">← → arrow keys also work</p>
            )}
          </div>

          {/* Save & retake */}
          <div className="result-section">
            <button
              className="btn btn-download btn-download-big"
              onClick={handleSave}
              disabled={!previewUrl || isCompositing}
            >
              {useShareSheet ? '📲 Save the photo' : '⬇️ Save the photo'}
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
                  style={{ '--i': i } as CSSProperties}
                />
              ))}
            </div>
          </div>

        </aside>
      </div>
    </div>
  )
}
