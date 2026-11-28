import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, Shield01Icon } from '@hugeicons/core-free-icons'

interface PrivacyPolicyProps {
  onNavigate: (path: string) => void
}

export function PrivacyPolicy({ onNavigate }: PrivacyPolicyProps) {
  return (
    <section className="py-8 sm:py-12" aria-labelledby="privacy-heading">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-6">
        <div>
          <a
            href="/create"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('/create')
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-blue transition-colors"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={2.5} />
            <span>Back to Create Your DP</span>
          </a>
        </div>

        <article className="bg-surface border-2 border-ink shadow-brutal p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-mint text-ink text-xs font-bold px-3 py-1 border-2 border-ink shadow-brutal-sm">
              <HugeiconsIcon icon={Shield01Icon} size={15} strokeWidth={2.25} />
              <span>GDG on Campus OAU</span>
            </div>
            <h1 id="privacy-heading" className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Privacy Policy
            </h1>
            <p className="text-sm text-ink/65 font-medium">
              Hang Out 2026 · Last updated November 2026
            </p>
          </div>

          <div className="space-y-5 text-sm sm:text-base text-ink/85 leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-ink">What we collect</h2>
              <p>
                We only collect the <strong>full name</strong> and <strong>photo</strong> you choose
                to submit when creating your Hang Out 2026 attending card. We do not ask for your
                email, phone number, password, or bank details on this page.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-ink">How we use it</h2>
              <p>
                Your name and compressed photo are used only to generate your{' '}
                <strong>I&apos;ll be Attending</strong> card and show your circle on the{' '}
                <strong>Who&apos;s Coming</strong> list for the GDG OAU Hang Out 2026 event.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-ink">We do not sell or share your data</h2>
              <p>
                We never sell, rent, or trade your name or photo to advertisers, sponsors, or any
                third party. Your photo is compressed in your browser before storage to keep the
                site fast and strip extra camera metadata.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-ink">Want your card removed?</h2>
              <p>
                Participation is completely optional. If you ever want your name and photo taken off
                the Who&apos;s Coming list, send a message to{' '}
                <a
                  href="https://x.com/GDGOAU"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-blue underline underline-offset-2"
                >
                  @GDGOAU
                </a>{' '}
                or reach out via{' '}
                <a
                  href="https://gdgoau.com"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-blue underline underline-offset-2"
                >
                  gdgoau.com
                </a>{' '}
                and we will remove it.
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
