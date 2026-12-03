import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, Shield01Icon } from '@hugeicons/core-free-icons'

interface PrivacyPolicyProps {
  onNavigate: (path: string) => void
}

export function PrivacyPolicy({ onNavigate }: PrivacyPolicyProps) {
  return (
    <section className="py-6 sm:py-12" aria-labelledby="privacy-heading">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 space-y-5 sm:space-y-6">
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

        <article className="bg-surface border-2 border-ink shadow-brutal p-5 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-mint text-ink text-xs font-bold px-3 py-1 border-2 border-ink shadow-brutal-sm">
              <HugeiconsIcon icon={Shield01Icon} size={15} strokeWidth={2.25} />
              <span>GDG on Campus OAU</span>
            </div>
            <h1 id="privacy-heading" className="text-2xl sm:text-4xl font-bold tracking-tight text-ink">
              Privacy Policy
            </h1>
            <p className="text-xs sm:text-sm text-ink/65 font-medium">
              Hang Out 2026 · Last updated December 2026
            </p>
          </div>

          <div className="space-y-5 text-sm sm:text-base text-ink/85 leading-relaxed">
            <div className="space-y-1.5">
              <h2 className="text-base sm:text-lg font-bold text-ink">What we collect</h2>
              <p>
                We only collect the <strong>full name</strong> you enter and, if you choose to
                appear on the public list, the <strong>compressed photo</strong> you upload for your
                Hang Out 2026 attending card. We do not ask for your email, phone number, password,
                or bank details on this site.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base sm:text-lg font-bold text-ink">
                Public list vs. private card generation
              </h2>
              <p>
                On the Create Your DP page, you control whether your name and photo show up on{' '}
                <strong>Who&apos;s Coming</strong>:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Checked (default):</strong> Your name and compressed photo appear once on
                  the public Who&apos;s Coming list. If you generate again with the same name, your
                  existing entry is updated instead of creating a duplicate.
                </li>
                <li>
                  <strong>Unchecked (private):</strong> Your flyer is generated right inside your
                  browser, your photo is not uploaded to our storage, and you are only counted once
                  in the total turnout number without appearing in the public list or search results.
                </li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base sm:text-lg font-bold text-ink">
                We do not sell or share your data
              </h2>
              <p>
                We never sell, rent, or trade your name or photo to advertisers, sponsors, or any
                third party. Uploaded photos are compressed in your browser first to keep the site
                fast and strip extra camera metadata.
              </p>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-base sm:text-lg font-bold text-ink">Want your card removed?</h2>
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
