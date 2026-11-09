import Link from 'next/link'
import { getPaginationItems } from '@/utilities/pagination'
import styles from './Pagination.module.css'

export type PaginationInfo = {
  page: number
  totalPages: number
  path: string
}

type PaginationProps = {
  pagination: PaginationInfo
}

export function Pagination({ pagination }: PaginationProps) {
  const { page, totalPages, path } = pagination

  if (totalPages <= 1) {
    return null
  }

  const getPageHref = (targetPage: number) =>
    targetPage === 1 ? path : `${path}?page=${targetPage}`

  return (
    <nav className={styles.pagination} aria-label="Paginering">
      {page > 1 ? (
        <Link className={styles.direction} href={getPageHref(page - 1)} rel="prev">
          <span aria-hidden="true">←</span> Forrige
        </Link>
      ) : (
        <span className={`${styles.direction} ${styles.disabled}`} aria-disabled="true">
          <span aria-hidden="true">←</span> Forrige
        </span>
      )}

      <ol className={styles.pages}>
        {getPaginationItems(page, totalPages).map((item, index) =>
          item === 'ellipsis' ? (
            <li className={styles.ellipsis} key={`ellipsis-${index}`} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              {item === page ? (
                <span className={`${styles.pageLink} ${styles.current}`} aria-current="page">
                  {item}
                </span>
              ) : (
                <Link
                  className={styles.pageLink}
                  href={getPageHref(item)}
                  aria-label={`Side ${item}`}
                >
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
      </ol>

      {page < totalPages ? (
        <Link className={styles.direction} href={getPageHref(page + 1)} rel="next">
          Neste <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span className={`${styles.direction} ${styles.disabled}`} aria-disabled="true">
          Neste <span aria-hidden="true">→</span>
        </span>
      )}
    </nav>
  )
}
