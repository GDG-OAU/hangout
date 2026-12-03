import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Calendar03Icon,
  Camera01Icon,
  Location01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import flyerOverlay from '../assets/flyer-overlay.png'
import { HangOut2026Badge } from './BrandShapes'

// 19th December, 2026 at 10:00 AM WAT (UTC+1)
const EVENT_TIMESTAMP = new Date('2026-12-19T10:00:00+01:00').getTime()

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(): TimeLeft {
  const diff = Math.max(0, EVENT_TIMESTAMP - Date.now())
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

interface HeroProps {
  onNavigate: (path: string) => void
}

export function Hero({ onNavigate }: HeroProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(getTimeLeft)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft(getTimeLeft())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const countdownUnits = [
    { label: 'Days', value: String(timeLeft.days).padStart(2, '0'), accent: 'bg-surface' },
    { label: 'Hours', value: String(timeLeft.hours).padStart(2, '0'), accent: 'bg-surface' },
    { label: 'Mins', value: String(timeLeft.minutes).padStart(2, '0'), accent: 'bg-surface' },
    { label: 'Secs', value: String(timeLeft.seconds).padStart(2, '0'), accent: 'bg-yellow' },
  ]

  return (
    <section id="hero" className="relative py-6 sm:py-10 lg:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Event Copy, Jogging Plan & CTAs */}
          <div className="lg:col-span-7 space-y-5">
            {/* Eyebrow Badges */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center bg-grass text-surface text-xs sm:text-sm font-bold px-3 sm:px-3.5 py-1 sm:py-1.5 border-2 border-ink shadow-brutal-sm -rotate-2">
                Touching Grass
              </span>
              <span className="inline-flex items-center gap-1.5 bg-surface text-ink text-xs sm:text-sm font-bold px-3 sm:px-3.5 py-1 sm:py-1.5 border-2 border-ink shadow-brutal-sm">
                <HugeiconsIcon icon={Calendar03Icon} size={14} strokeWidth={2.25} />
                19th December, 2026
              </span>
              <span className="inline-flex items-center bg-yellow text-ink text-xs sm:text-sm font-bold px-3 py-1 sm:py-1.5 border-2 border-ink shadow-brutal-sm">
                With Ile-Ife Run Club
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-ink leading-[0.95]">
                <span className="inline-flex items-center gap-3 sm:gap-4 flex-wrap">
                  <span>Hang Out</span>
                  <HangOut2026Badge className="text-4xl sm:text-5xl lg:text-6xl" />
                </span>
              </h1>
              <p className="inline-block bg-amber text-surface text-xs sm:text-base font-bold px-3 py-1 border-2 border-ink shadow-brutal-sm">
                404: Screen Not Found · 1km+ Jog &amp; Field Hangout
              </p>
            </div>

            {/* Subcopy */}
            <p className="text-base sm:text-lg text-ink/85 max-w-xl leading-relaxed font-medium">
              No code, no slides, no standups. Lace up your sneakers with GDG on Campus OAU and
              Ile-Ife Run Club for a 1km+ jog from Campus Gate to SUB, then settle on the field for
              games, light exercises, and fruit salad.
            </p>

            {/* The Plan: Jog + Field Hangout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl">
              <div className="bg-surface border-2 border-ink shadow-brutal-sm p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-grass">
                  1km+ Campus Jog
                </div>
                <p className="text-sm font-bold text-ink mt-1">
                  Campus Gate to Students&apos; Union Building
                </p>
                <p className="text-xs text-ink/70 mt-0.5">
                  Group jog hosted with Ile-Ife Run Club.
                </p>
              </div>
              <div className="bg-surface border-2 border-ink shadow-brutal-sm p-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue">
                  On the Field
                </div>
                <p className="text-sm font-bold text-ink mt-1">
                  Games, Light Exercises &amp; Fruit Salad
                </p>
                <p className="text-xs text-ink/70 mt-0.5">
                  Relax on the field with the whole GDG OAU community.
                </p>
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
              <a
                href="/create"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate('/create')
                }}
                className="inline-flex items-center justify-center gap-2.5 bg-grass text-surface text-base font-bold px-6 py-3.5 border-2 border-ink shadow-brutal hover:bg-green-vivid transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
              >
                <HugeiconsIcon icon={Camera01Icon} size={20} strokeWidth={2.25} />
                <span>Create Your DP</span>
              </a>
              <a
                href="/attendees"
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate('/attendees')
                }}
                className="inline-flex items-center justify-center gap-2.5 bg-surface text-ink text-base font-bold px-6 py-3.5 border-2 border-ink shadow-brutal hover:bg-yellow/40 transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none"
              >
                <HugeiconsIcon icon={UserGroupIcon} size={20} strokeWidth={2.25} />
                <span>See Who&apos;s Coming</span>
              </a>
            </div>

            {/* Live Countdown */}
            <div className="pt-2 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold text-ink/75 uppercase tracking-wide whitespace-nowrap">
                <HugeiconsIcon
                  icon={Location01Icon}
                  size={14}
                  strokeWidth={2.25}
                  className="text-blue shrink-0"
                />
                <span>Obafemi Awolowo University · Countdown</span>
              </div>
              <div className="grid grid-cols-4 gap-2.5 sm:gap-3 max-w-md">
                {countdownUnits.map((unit) => (
                  <div
                    key={unit.label}
                    className={`${unit.accent} border-2 border-ink shadow-brutal-sm py-2.5 px-2 text-center`}
                  >
                    <div className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums leading-none">
                      {unit.value}
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold text-ink/70 uppercase mt-1">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Official Updated Flyer Preview (with Ile-Ife Run Club) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <a
              href="/create"
              onClick={(e) => {
                e.preventDefault()
                onNavigate('/create')
              }}
              className="group block w-full max-w-[350px] sm:max-w-[380px] bg-surface border-2 border-ink shadow-brutal-lg overflow-hidden transition-transform duration-150 hover:-translate-y-1"
              aria-label="Create your Hang Out 2026 attending card"
            >
              <div className="relative w-full aspect-[818/1024] bg-surface">
                <img
                  src={flyerOverlay}
                  alt="GDG on Campus OAU Hang Out 2026 official flyer with Ile-Ife Run Club"
                  className="w-full h-full block object-cover"
                />
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
