import { forwardRef } from 'react'

interface CameraPreviewProps {
  isFlash: boolean
}

/**
 * CameraPreview
 * Renders the live <video> feed. No frame overlay — frame is applied on the result page.
 * The video element is forwarded so the parent can snapshot it.
 */
const CameraPreview = forwardRef<HTMLVideoElement, CameraPreviewProps>(
  ({ isFlash }, ref) => {
    return (
      <div className="preview-wrapper">
        <video
          ref={ref}
          className="preview-video"
          autoPlay
          playsInline
          muted
        />
        {isFlash && <div className="preview-flash" />}
      </div>
    )
  },
)

CameraPreview.displayName = 'CameraPreview'

export default CameraPreview
