interface CountdownProps {
  shotIndex: number
  secondsLeft: number
  photoCount: number
}

export default function Countdown({ shotIndex, secondsLeft, photoCount }: CountdownProps) {
  return (
    <div className="countdown-overlay">
      <div className="countdown-shot-label">
        Photo {shotIndex + 1} / {photoCount}
      </div>
      <div className="countdown-number">{secondsLeft}</div>
    </div>
  )
}
