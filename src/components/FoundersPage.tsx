interface FoundersPageProps {
  onBack: () => void
}

const base = import.meta.env.BASE_URL

const ROLE = 'Digital Transformation Consultant'

const FOUNDERS = [
  { name: 'Emma Batteux',         role: ROLE, photo: `${base}founders/Em.jpg` },
  { name: 'Marie Cristobal',      role: ROLE, photo: `${base}founders/mblur.jpg` },
  { name: 'Yohann Degli-Esposti', role: ROLE, photo: `${base}founders/yde.jpg` },
]

/** "Meet the founders" — reached from the small link at the bottom of the layout selection. */
export default function FoundersPage({ onBack }: FoundersPageProps) {
  return (
    <div className="founders-page">
      <button className="btn founders-back" onClick={onBack}>
        ← Back to photo selection
      </button>

      <h1 className="founders-title">Meet the founders</h1>

      <div className="founders-list">
        {FOUNDERS.map(f => (
          <figure key={f.name} className="founder">
            <img className="founder-photo" src={f.photo} alt={f.name} />
            <figcaption className="founder-caption">
              <span className="founder-name">{f.name}</span>
              <span className="founder-role">{f.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      <blockquote className="founders-quote">
        <p className="founders-quote-text">
          Pas besoin d’un photobooth à 900 euros pour immortaliser nos souvenirs,
          debí tirar más fotos comme l’a dit Benito
        </p>
        <footer className="founders-quote-sign">— MaYoMaCrew</footer>
      </blockquote>
    </div>
  )
}
