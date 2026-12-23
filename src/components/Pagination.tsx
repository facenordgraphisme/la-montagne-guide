import { Fragment } from 'react'
import Link from '@/components/LocaleLink'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  basePath: string
  category?: string
  massif?: string
  q?: string
}

export default function Pagination({ currentPage, totalPages, basePath, category, massif, q }: PaginationProps) {
  if (totalPages <= 1) return null

  const buildHref = (page: number) => {
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (massif) params.set('massif', massif)
    if (q) params.set('q', q)
    if (page > 1) params.set('page', String(page))
    const query = params.toString()
    return query ? `${basePath}?${query}` : basePath
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  // On small screens only the first, current and last pages show; the others stay in the HTML for crawlers
  const nearby = (page: number) => page === 1 || page === totalPages || page === currentPage

  return (
    <nav className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mt-20">
      <Link
        href={buildHref(Math.max(1, currentPage - 1))}
        aria-disabled={currentPage === 1}
        className={`p-2 sm:p-2.5 rounded-full border transition-all ${
          currentPage === 1
            ? 'border-white/5 text-foreground/20 pointer-events-none'
            : 'border-white/10 text-foreground/60 hover:border-accent/40 hover:text-accent'
        }`}
      >
        <ChevronLeft size={16} />
      </Link>

      {pages.map((page) => (
        <Fragment key={page}>
          {/* Mobile gap marker before a hidden run of pages */}
          {!nearby(page) && nearby(page - 1) && (
            <span aria-hidden="true" className="sm:hidden text-xs font-black text-foreground/30">…</span>
          )}
          <Link
            href={buildHref(page)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={`min-w-9 h-9 px-2 sm:min-w-[2.5rem] sm:h-10 sm:px-3 items-center justify-center rounded-full text-xs font-black transition-all border ${
              nearby(page) ? 'flex' : 'hidden sm:flex'
            } ${
              page === currentPage
                ? 'bg-accent border-accent text-white shadow-xl'
                : 'bg-transparent border-white/10 text-foreground/40 hover:border-accent/40'
            }`}
          >
            {page}
          </Link>
        </Fragment>
      ))}

      <Link
        href={buildHref(Math.min(totalPages, currentPage + 1))}
        aria-disabled={currentPage === totalPages}
        className={`p-2 sm:p-2.5 rounded-full border transition-all ${
          currentPage === totalPages
            ? 'border-white/5 text-foreground/20 pointer-events-none'
            : 'border-white/10 text-foreground/60 hover:border-accent/40 hover:text-accent'
        }`}
      >
        <ChevronRight size={16} />
      </Link>
    </nav>
  )
}
