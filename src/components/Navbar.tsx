import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons'
import gdgMark from '../assets/gdg-mark.png'

const navLinks = [
  { label: 'About', href: '/' },
  { label: 'Get Your DP', href: '/create' },
  { label: "Who's Coming", href: '/attendees' },
]

interface NavbarProps {
  currentPath: string
  onNavigate: (path: string) => void
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [menuOpen])

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault()
    setMenuOpen(false)
    onNavigate(href)
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 bg-mint/95 backdrop-blur-md border-b-2 border-ink"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          {/* Official GDG on Campus OAU Brand */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="flex items-center gap-2.5 group focus:outline-none min-w-0"
          >
            <img
              src={gdgMark}
              alt="Google Developer Group logo"
              width={44}
              height={27}
              className="w-10 sm:w-11 h-auto shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <div className="leading-tight truncate">
              <div className="text-sm sm:text-base font-bold text-ink tracking-tight truncate">
                Google Developer Group
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-blue truncate">
                on Campus OAU
              </div>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5" aria-label="Main navigation">
            {navLinks.map((link) => {
              const isActive = link.href === currentPath
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-1.5 text-sm font-bold text-ink border-2 transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                    isActive
                      ? 'border-ink bg-yellow shadow-brutal-sm'
                      : 'border-transparent hover:border-ink hover:bg-yellow hover:shadow-brutal-sm'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>

          {/* Desktop CTA (hidden on mobile; lives inside accordion below md) */}
          <div className="flex items-center">
            <a
              href="/create"
              onClick={(e) => handleLinkClick(e, '/create')}
              className="hidden md:inline-flex items-center gap-1.5 bg-grass text-surface text-sm font-bold px-4 py-2.5 border-2 border-ink shadow-brutal-sm hover:bg-green-vivid transition-all active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
            >
              <span>I&apos;ll be Attending</span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={2.5} />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 bg-surface border-2 border-ink shadow-brutal-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-accordion"
            >
              <HugeiconsIcon
                icon={menuOpen ? Cancel01Icon : Menu01Icon}
                size={20}
                strokeWidth={2.25}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Accordion Menu */}
      <div
        id="mobile-nav-accordion"
        className={`md:hidden overflow-hidden transition-all duration-200 ease-out bg-surface ${
          menuOpen ? 'max-h-80 border-t-2 border-ink opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 py-4 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {navLinks.map((link) => {
              const isActive = link.href === currentPath
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className={`px-3 py-2.5 text-base font-bold text-ink transition-colors border-2 ${
                    isActive
                      ? 'bg-yellow border-ink'
                      : 'border-transparent hover:bg-mint hover:border-ink'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>
          <div className="pt-2">
            <a
              href="/create"
              onClick={(e) => handleLinkClick(e, '/create')}
              className="w-full inline-flex items-center justify-center gap-2 bg-grass text-surface text-base font-bold px-4 py-3 border-2 border-ink shadow-brutal-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              <span>I&apos;ll be Attending</span>
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={2.5} />
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}
