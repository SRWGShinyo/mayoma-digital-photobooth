import { CameraDevice } from '../hooks/useCamera'

const LAYOUT_OPTIONS = [1, 2, 3, 4] as const
export type PhotoCount = (typeof LAYOUT_OPTIONS)[number]

interface ControlsProps {
  devices: CameraDevice[]
  selectedDeviceId: string | null
  onSelectDevice: (id: string) => void
  photoCount: PhotoCount
  onSelectPhotoCount: (n: PhotoCount) => void
  onStart: () => void
  disabled: boolean
}

export default function Controls({
  devices,
  selectedDeviceId,
  onSelectDevice,
  photoCount,
  onSelectPhotoCount,
  onStart,
  disabled,
}: ControlsProps) {
  return (
    <div className="controls">
      {/* Camera selector */}
      <div className="control-group">
        <label htmlFor="camera-select" className="control-label">
          Camera
        </label>
        <select
          id="camera-select"
          className="select"
          value={selectedDeviceId ?? ''}
          onChange={e => onSelectDevice(e.target.value)}
          disabled={disabled}
        >
          {devices.map(d => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      {/* Layout picker */}
      <div className="control-group">
        <span className="control-label">Number of photos</span>
        <div className="layout-picker">
          {LAYOUT_OPTIONS.map(n => (
            <button
              key={n}
              className={`layout-option ${photoCount === n ? 'active' : ''}`}
              onClick={() => onSelectPhotoCount(n)}
              disabled={disabled}
              title={`${n} photo${n > 1 ? 's' : ''}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Shoot button */}
      <button
        className="btn btn-shoot"
        onClick={onStart}
        disabled={disabled}
      >
        📸 Take {photoCount} Photo{photoCount > 1 ? 's' : ''}
      </button>
    </div>
  )
}
