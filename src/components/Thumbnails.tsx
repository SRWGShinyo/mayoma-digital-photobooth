interface ThumbnailsProps {
  captures: string[]
  photoCount: number
}

export default function Thumbnails({ captures, photoCount }: ThumbnailsProps) {
  return (
    <div className="thumbnails">
      {Array.from({ length: photoCount }).map((_, i) => (
        <div key={i} className={`thumbnail ${captures[i] ? 'taken' : 'empty'}`}>
          {captures[i] ? (
            <img src={captures[i]} alt={`Shot ${i + 1}`} />
          ) : (
            <span className="thumbnail-number">{i + 1}</span>
          )}
        </div>
      ))}
    </div>
  )
}
