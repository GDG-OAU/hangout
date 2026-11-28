import { useCallback, useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Globe02Icon,
  InstagramIcon,
  Linkedin01Icon,
  NewTwitterIcon,
} from '@hugeicons/core-free-icons'
import { PosterGeometricBorder } from './components/BrandShapes'
import { CreateDp } from './components/CreateDp'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { PrivacyPolicy } from './components/PrivacyPolicy'
import { WhosComing } from './components/WhosComing'

type RoutePath = '/' | '/attendees' | '/create' | '/privacy'

function normalizePath(pathname: string): RoutePath {
  if (pathname.startsWith('/attendees')) return '/attendees'
  if (pathname.startsWith('/create')) return '/create'
  if (pathname.startsWith('/privacy')) return '/privacy'
  return '/'
}

function App() {
  const [path, setPath] = useState<RoutePath>(() => normalizePath(window.location.pathname))

  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((target: string) => {
    const nextPath = normalizePath(target.split('#')[0] || '/')
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath)
    }
    setPath(nextPath)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-mint text-ink">
      <Navbar currentPath={path} onNavigate={navigate} />

      <main className={`flex-1 flex flex-col ${path === '/' ? 'justify-center' : ''}`}>
        {path === '/attendees' && <WhosComing onNavigate={navigate} />}
        {path === '/create' && <CreateDp onNavigate={navigate} />}
        {path === '/privacy' && <PrivacyPolicy onNavigate={navigate} />}
        {path === '/' && <Hero onNavigate={navigate} />}
      </main>

      {/* Poster-inspired Social Pill & Geometric Footer */}
      <footer className="pt-2">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pb-5 flex justify-center">
          <div className="inline-flex flex-nowrap items-center justify-center gap-x-2.5 sm:gap-x-5 bg-surface border-2 border-ink shadow-brutal-sm px-3 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-sm font-bold whitespace-nowrap max-w-full">
            <a
              href="https://gdgoau.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 sm:gap-2 hover:text-blue transition-colors"
            >
              <HugeiconsIcon icon={Globe02Icon} size={15} strokeWidth={2} className="shrink-0 sm:w-[18px] sm:h-[18px]" />
              <span>gdgoau.com</span>
            </a>

            <span className="inline-block w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-ink/30 shrink-0" />

            <div className="inline-flex items-center gap-1.5 sm:gap-2.5">
              <a
                href="https://instagram.com/GDGOAU"
                target="_blank"
                rel="noreferrer"
                aria-label="GDG OAU on Instagram"
                className="hover:text-pink transition-colors"
              >
                <HugeiconsIcon icon={InstagramIcon} size={15} strokeWidth={2} className="sm:w-[18px] sm:h-[18px]" />
              </a>
              <a
                href="https://linkedin.com/company/gdgoau"
                target="_blank"
                rel="noreferrer"
                aria-label="GDG OAU on LinkedIn"
                className="hover:text-blue transition-colors"
              >
                <HugeiconsIcon icon={Linkedin01Icon} size={15} strokeWidth={2} className="sm:w-[18px] sm:h-[18px]" />
              </a>
              <a
                href="https://x.com/GDGOAU"
                target="_blank"
                rel="noreferrer"
                aria-label="GDG OAU on X"
                className="hover:text-grass transition-colors"
              >
                <HugeiconsIcon icon={NewTwitterIcon} size={15} strokeWidth={2} className="sm:w-[18px] sm:h-[18px]" />
              </a>
              <span>GDGOAU</span>
            </div>

            <span className="inline-block w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-ink/30 shrink-0" />

            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault()
                navigate('/privacy')
              }}
              className="font-bold text-ink/75 hover:text-blue transition-colors"
            >
              Privacy
            </a>
          </div>
        </div>

        <PosterGeometricBorder />
      </footer>
    </div>
  )
}

export default App
