import styles from './ReviewFactbox.module.css'
import type { Review } from '@/payload-types'

type MovieDetails = NonNullable<Review['movieDetails']>

export function ReviewFactbox({ details }: { details?: MovieDetails | null }) {
  if (!details) return null

  const renderDiceDots = (rating: number) => {
    const dotsCount = Math.min(Math.max(Math.round(rating), 1), 6)
    const pipPositions: Record<number, number[]> = {
      1: [4],
      2: [2, 6],
      3: [2, 4, 6],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    }

    return (
      <div
        className={styles.dice}
        role="img"
        aria-label={`Terningkast: ${dotsCount}`}
        title={`Terningkast: ${dotsCount}`}
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <span
            key={i}
            className={pipPositions[dotsCount].includes(i) ? styles.pipActive : styles.pip}
          />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.factbox}>
      <h2 className={styles.title}>Faktaboks</h2>
      <div className={styles.grid}>
        {details.movieTitle && (
          <div>
            <div className={styles.label}>Originaltittel</div>
            <div className={styles.value}>{details.movieTitle}</div>
          </div>
        )}
        {details.director && (
          <div>
            <div className={styles.label}>Regissør</div>
            <div className={styles.value}>{details.director}</div>
          </div>
        )}
        {details.releaseYear && (
          <div>
            <div className={styles.label}>Utgivelsesår</div>
            <div className={styles.value}>{details.releaseYear}</div>
          </div>
        )}
        {details.duration && (
          <div>
            <div className={styles.label}>Lengde</div>
            <div className={styles.value}>{details.duration} min</div>
          </div>
        )}
        {details.ageLimit && (
          <div>
            <div className={styles.label}>Aldersgrense</div>
            <div className={styles.value}>{details.ageLimit}</div>
          </div>
        )}
        {details.cast && (
          <div className={styles.fullWidth}>
            <div className={styles.label}>Hovedroller</div>
            <div className={styles.value}>{details.cast}</div>
          </div>
        )}
      </div>

      {details.rating && (
        <div className={styles.diceContainer}>
          {renderDiceDots(details.rating)}
          <div>
            <div className={styles.label}>Terningkast</div>
            <div className={styles.ratingValue}>{details.rating} / 6</div>
          </div>
        </div>
      )}
    </div>
  )
}
