export const CONTENT_PAGE_SIZE = 12

export function parsePageNumber(value: string | string[] | undefined): number {
  const pageValue = Array.isArray(value) ? value[0] : value

  if (!pageValue || !/^[1-9]\d*$/.test(pageValue)) {
    return 1
  }

  const page = Number(pageValue)
  return Number.isSafeInteger(page) ? page : 1
}

export function getPaginationItems(
  currentPage: number,
  totalPages: number,
): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = [1, currentPage - 1, currentPage, currentPage + 1, totalPages]
    .filter((page) => page >= 1 && page <= totalPages)
    .filter((page, index, list) => list.indexOf(page) === index)
    .sort((left, right) => left - right)

  return pages.flatMap((page, index) => {
    if (index === 0) {
      return [page]
    }

    const previousPage = pages[index - 1]
    return [...(page - previousPage > 1 ? (['ellipsis'] as const) : []), page]
  })
}
