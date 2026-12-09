import { type PhotoCount } from './Controls'
import { type CameraAccess } from '../hooks/useCamera'

interface SelectScreenProps {
  devices: { deviceId: string; label: string }[]
  selectedDeviceId: string | null
  onSelectDevice: (id: string) => void
  onSelect: (count: PhotoCount) => void
  cameraAccess: CameraAccess
  onEnableCamera: () => void
  onShowFounders: () => void
}

const base = import.meta.env.BASE_URL

const OPTIONS: { count: PhotoCount; label: string; description: string; frame: string }[] = [
  {
    count: 1,
    label: '1 Photo',
    description: 'One large portraite',
    frame: `${base}1-shot/frame-1photo.png`,
  },
  {
    count: 3,
    label: '3 Photos',
    description: 'Vertical strip',
    frame: `${base}3-shots/preview.png`,
  },
  {
    count: 4,
    label: '4 Photos',
    description: '2×2 grid strip',
    frame: `${base}4-shots/frame.png`,
  },
]

export default function SelectScreen({
  devices,
  selectedDeviceId,
  onSelectDevice,
  onSelect,
  cameraAccess,
  onEnableCamera,
  onShowFounders,
}: SelectScreenProps) {
  return (
    <div className="select-screen">
      <header className="select-header">
        <h1 className="select-title">🎄 Digital Photobooth 🎄</h1>
        <p className="select-subtitle">Choose your layout to get started</p>
      </header>

      {/* Only shown while the camera has not been allowed */}
      {cameraAccess === 'denied' && (
        <button className="btn btn-enable-camera" onClick={onEnableCamera}>
          📷 Enable camera
        </button>
      )}

      {/* Camera selector */}
      {devices.length > 1 && (
        <div className="select-camera">
          <label htmlFor="sel-camera" className="control-label">Camera</label>
          <select
            id="sel-camera"
            className="select"
            value={selectedDeviceId ?? ''}
            onChange={e => onSelectDevice(e.target.value)}
          >
            {devices.map(d => (
              <option key={d.deviceId} value={d.deviceId}>{d.label}</option>
            ))}
          </select>
        </div>
      )}

      {/* Layout options */}
      <div className="select-options">
        {OPTIONS.map(opt => (
          <button
            key={opt.count}
            className="select-option"
            onClick={() => onSelect(opt.count)}
          >
            <div className="select-option-frame">
              <img
                src={opt.frame}
                alt={opt.label}
                className="select-option-img"
              />
            </div>
            <div className="select-option-info">
              <span className="select-option-label">{opt.label}</span>
              <span className="select-option-desc">{opt.description}</span>
            </div>
          </button>
        ))}
      </div>

      <p className="select-hint">Frame selection happens after taking photos</p>

      {/* Discreet link, only on this screen */}
      <button className="founders-link" onClick={onShowFounders}>
        Meet the founders
      </button>
    </div>
  )
}
