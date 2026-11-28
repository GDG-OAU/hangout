import { useCallback, useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  RefreshIcon,
  Search01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import {
  clearAttendeesCache,
  fetchAttendees,
  type Attendee,
} from '../services/attendeesApi'

const PAGE_SIZE = 12

interface WhosComingProps {
  onNavigate: (path: string) => void
}

export function WhosComing({ onNavigate }: WhosComingProps) {
  const [attendees, setAttendees] = useState<Attendee[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(
    async (opts: { nextPage: number; query: string; forceRefresh?: boolean }) => {
      if (opts.forceRefresh) {
        setRefreshing(true)
      } else if (opts.nextPage > 1) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }

      try {
        const res = await fetchAttendees({
          page: opts.nextPage,
          limit: PAGE_SIZE,
          search: opts.query,
          forceRefresh: opts.forceRefresh,
        })
        setAttendees(res.items)
        setTotal(res.total)
        setPage(res.page)
        setHasMore(res.hasMore)
      } finally {
        setLoading(false)
        setLoadingMore(false)
        setRefreshing(false)
      }
    },
    [],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load({ nextPage: 1, query: search })
    }, 140)
    return () => window.clearTimeout(timer)
  }, [search, load])

  const handleLoadMore = () => {
    void load({ nextPage: page + 1, query: search })
  }

  const handleRefresh = () => {
    clearAttendeesCache()
    void load({ nextPage: page, query: search, forceRefresh: true })
  }

  return (
    <section
      className="py-8 sm:py-12"
      aria-labelledby="whos-coming-heading"
    >
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Back link */}
        <div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('/')
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-blue transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2.5} />
            <span>Back to Home</span>
          </a>
        </div>

        {/* Page Header: Heading left, "pulling up" pill aligned right */}
        <div className="flex items-center justify-between gap-3">
          <h1
            id="whos-coming-heading"
            className="text-3xl sm:text-4xl font-bold tracking-tight text-ink"
          >
            Who&apos;s Coming
          </h1>

          <div className="inline-flex items-center gap-2 bg-yellow text-ink text-xs sm:text-sm font-bold px-3 py-1.5 border-2 border-ink shadow-brutal-sm shrink-0">
            <HugeiconsIcon icon={UserGroupIcon} size={15} strokeWidth={2.25} />
            <span>{loading ? 'Loading...' : `${total} pulling up`}</span>
          </div>
        </div>

        {/* Search & Refresh Bar */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/60">
              <HugeiconsIcon icon={Search01Icon} size={18} strokeWidth={2.25} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name..."
              aria-label="Search attendees by name"
              className="w-full bg-surface text-ink placeholder:text-ink/45 text-sm sm:text-base font-medium pl-10 pr-9 py-2.5 border-2 border-ink shadow-brutal-sm focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/60 hover:text-ink cursor-pointer"
              >
                <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2.25} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            title="Refresh attendee list"
            aria-label="Refresh attendee list"
            className="inline-flex items-center justify-center w-11 h-11 shrink-0 bg-surface border-2 border-ink shadow-brutal-sm hover:bg-yellow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:opacity-60"
          >
            <HugeiconsIcon
              icon={RefreshIcon}
              size={18}
              strokeWidth={2.25}
              className={refreshing ? 'animate-spin' : ''}
            />
          </button>
        </div>

        {/* Vertical List: Circle Avatar + Person's Name */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3.5 bg-surface/70 border-2 border-ink/25 px-4 py-3 animate-pulse"
              >
                <div className="w-12 h-12 rounded-full bg-mint-deep shrink-0" />
                <div className="h-4 w-40 bg-mint-deep rounded" />
              </div>
            ))}
          </div>
        ) : attendees.length === 0 ? (
          <div className="bg-surface border-2 border-ink shadow-brutal p-8 text-center space-y-3">
            {search ? (
              <>
                <p className="text-lg font-bold text-ink">No match for &ldquo;{search}&rdquo;</p>
                <p className="text-sm text-ink/70">
                  Try another name, or tell them to create their attending card.
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-ink">Be the first to pull up!</p>
                <p className="text-sm text-ink/70">
                  Create your Hang Out 2026 attending card to show up right here.
                </p>
                <div className="pt-1">
                  <a
                    href="/create"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate('/create')
                    }}
                    className="inline-flex items-center justify-center bg-grass text-surface text-sm font-bold px-5 py-2.5 border-2 border-ink shadow-brutal-sm hover:bg-green-vivid transition-colors"
                  >
                    Create Your DP
                  </a>
                </div>
              </>
            )}
          </div>
        ) : (
          <ul className="space-y-3">
            {attendees.map((person) => (
              <li
                key={person.id}
                className="flex items-center gap-3.5 sm:gap-4 bg-surface border-2 border-ink shadow-brutal-sm px-4 py-3 transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 rounded-full border-2 border-ink overflow-hidden bg-mint shrink-0">
                  <img
                    src={person.avatarUrl}
                    alt={person.name}
                    width={48}
                    height={48}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-base sm:text-lg font-bold text-ink truncate">
                  {person.name}
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* Load More Button */}
        {hasMore && !loading && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 bg-surface text-ink text-sm sm:text-base font-bold px-6 py-3 border-2 border-ink shadow-brutal-sm hover:bg-yellow active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer disabled:opacity-60"
            >
              <span>{loadingMore ? 'Loading...' : 'Load More'}</span>
              <HugeiconsIcon icon={ArrowDown01Icon} size={18} strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
