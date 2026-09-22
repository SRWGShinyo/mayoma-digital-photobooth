import { forwardRef } from 'react'
import { type PhotoCount } from './Controls'

interface CameraPreviewProps {
  isFlash: boolean
  photoCount: PhotoCount
}

/**
 * CameraPreview
 * Renders the live <video> feed with a square crop guide overlay.
 * The guide shows exactly what area will be captured into each photo slot.
 * The video element is forwarded so the parent can snapshot it.
 */
const CameraPreview = forwardRef<HTMLVideoElement, CameraPreviewProps>(
  ({ isFlash, photoCount }, ref) => {
    return (
      <div className="preview-wrapper">
        <video
          ref={ref}
          className="preview-video"
          autoPlay
          playsInline
          muted
        />

        {/* Crop guide — square centred on the feed */}
        <div className="crop-guide">
          <div className="crop-guide-box">
            <span className="crop-guide-label">
              {photoCount === 1 ? 'Your photo' : `Photo ${'\u00d7'} ${photoCount}`}
            </span>
          </div>
        </div>

        {isFlash && <div className="preview-flash" />}
      </div>
    )
  },
)

CameraPreview.displayName = 'CameraPreview'

export default CameraPreview
