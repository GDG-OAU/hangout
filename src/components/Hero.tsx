import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Calendar03Icon,
  Camera01Icon,
  Location01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { AsteriskShape, GreenPlusShape, HangOut2026Badge } from './BrandShapes'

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
          {/* Left Column: Event Copy & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Eyebrow Badges */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center bg-grass text-surface text-xs sm:text-sm font-bold px-3.5 py-1.5 border-2 border-ink shadow-brutal-sm -rotate-2">
                Touching Grass
              </span>
              <span className="inline-flex items-center gap-1.5 bg-surface text-ink text-xs sm:text-sm font-bold px-3.5 py-1.5 border-2 border-ink shadow-brutal-sm">
                <HugeiconsIcon icon={Calendar03Icon} size={15} strokeWidth={2.25} />
                19th December, 2026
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
              <p className="inline-block bg-amber text-surface text-sm sm:text-base font-bold px-3 py-1 border-2 border-ink shadow-brutal-sm">
                404: Screen Not Found
              </p>
            </div>

            {/* Subcopy */}
            <p className="text-base sm:text-lg text-ink/85 max-w-xl leading-relaxed font-medium">
              No code, no slides, no standups. Just GDG OAU outside with games, food, and familiar
              faces. Grab your attending card and see who is pulling up.
            </p>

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
            <div className="pt-3 space-y-3">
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

          {/* Right Column: Poster-Inspired "I'll be Attending" Preview Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[340px] sm:max-w-[380px] pt-8 pb-4 px-3">
              {/* Top Heading above card, matching poster */}
              <div className="text-center mb-3">
                <span className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                  I&apos;ll be Attending
                </span>
              </div>

              {/* Decorative Green Plus (Top-Left) */}
              <GreenPlusShape className="w-14 h-14 sm:w-16 sm:h-16 absolute top-11 -left-2 sm:-left-4 z-20 pointer-events-none" />

              {/* Tilted "Touching Grass" Sticker (Top-Right) */}
              <div className="absolute top-[4.25rem] sm:top-16 -right-1 sm:-right-3 z-20 rotate-6 bg-grass text-surface text-xs sm:text-sm font-bold px-3.5 py-1.5 border-2 border-ink shadow-brutal-sm pointer-events-none">
                Touching Grass
              </div>

              {/* Main Square Photo Frame */}
              <div className="relative z-10 aspect-square w-full bg-surface border-2 border-ink shadow-brutal-lg flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-mint border-2 border-ink shadow-brutal-sm flex items-center justify-center mb-4">
                  <HugeiconsIcon icon={Camera01Icon} size={28} strokeWidth={2} className="text-ink" />
                </div>
                <p className="text-lg font-bold text-ink">Add Your Photo</p>
                <p className="text-sm text-ink/70 mt-1 max-w-[220px]">
                  Generate your Hang Out 2026 card and appear on the attendee wall.
                </p>

                {/* Overlapping Three-Color Attendee Stack */}
                <div className="mt-5 inline-flex items-center gap-3 bg-mint px-3.5 py-2 border-2 border-ink shadow-brutal-sm">
                  <div className="flex items-center -space-x-3" aria-hidden="true">
                    <span className="relative z-10 w-7 h-7 rounded-full bg-blue border-2 border-ink ring-2 ring-mint" />
                    <span className="relative z-20 w-7 h-7 rounded-full bg-yellow border-2 border-ink ring-2 ring-mint" />
                    <span className="relative z-30 w-7 h-7 rounded-full bg-pink border-2 border-ink ring-2 ring-mint" />
                  </div>
                  <span className="text-xs font-bold text-ink">GDG OAU Community</span>
                </div>
              </div>

              {/* Decorative 8-Point Asterisk (Bottom-Right) */}
              <AsteriskShape className="w-12 h-12 sm:w-14 sm:h-14 absolute bottom-2 -right-2 sm:-right-5 z-20 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
