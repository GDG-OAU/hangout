import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  ArrowLeft01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  ImageAdd01Icon,
  UserIcon,
} from '@hugeicons/core-free-icons'
import flyerOverlay from '../assets/flyer-overlay.png'
import { registerAttendee } from '../services/attendeesApi'
import {
  FLYER_BOX,
  FLYER_HEIGHT,
  FLYER_WIDTH,
  cropAndCompressImage,
  renderFlyerComposite,
  sanitizeFullName,
  validateRawImageFile,
  type CropRegion,
  type LoadedRawImage,
  type ValidatedImage,
} from '../utils/imageValidation'
import { ImageCropModal } from './ImageCropModal'

interface CreateDpProps {
  onNavigate: (path: string) => void
}

const PHOTO_SLOT_STYLE = {
  left: `${(FLYER_BOX.x / FLYER_WIDTH) * 100}%`,
  top: `${(FLYER_BOX.y / FLYER_HEIGHT) * 100}%`,
  width: `${(FLYER_BOX.width / FLYER_WIDTH) * 100}%`,
  height: `${(FLYER_BOX.height / FLYER_HEIGHT) * 100}%`,
}

export function CreateDp({ onNavigate }: CreateDpProps) {
  const [fullName, setFullName] = useState('')
  const [rawImage, setRawImage] = useState<LoadedRawImage | null>(null)
  const [showCropModal, setShowCropModal] = useState(false)
  const [photo, setPhoto] = useState<ValidatedImage | null>(null)
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null)
  const [savedToWall, setSavedToWall] = useState(false)
  const [showOnWall, setShowOnWall] = useState(true)
  const [processingPhoto, setProcessingPhoto] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (photo?.previewUrl) URL.revokeObjectURL(photo.previewUrl)
    }
  }, [photo])

  useEffect(() => {
    return () => {
      if (rawImage?.objectUrl) URL.revokeObjectURL(rawImage.objectUrl)
    }
  }, [rawImage])

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    setGeneratedUrl(null)
    setSavedToWall(false)
    setProcessingPhoto(true)

    try {
      const loaded = await validateRawImageFile(file)
      setRawImage((prev) => {
        if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl)
        return loaded
      })

      if (loaded.needsCrop) {
        setShowCropModal(true)
      } else {
        const compressed = await cropAndCompressImage(loaded.objectUrl)
        setPhoto((prev) => {
          if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
          return compressed
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please upload a valid picture.')
    } finally {
      setProcessingPhoto(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleCropApply = async (crop: CropRegion) => {
    if (!rawImage) return
    setShowCropModal(false)
    setProcessingPhoto(true)
    setError(null)
    setGeneratedUrl(null)
    setSavedToWall(false)

    try {
      const compressed = await cropAndCompressImage(rawImage.objectUrl, crop)
      setPhoto((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl)
        return compressed
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not crop this picture.')
    } finally {
      setProcessingPhoto(false)
    }
  }

  const handleCropCancel = () => {
    setShowCropModal(false)
    if (!photo && rawImage) {
      URL.revokeObjectURL(rawImage.objectUrl)
      setRawImage(null)
    }
  }

  const handleRemovePhoto = () => {
    if (photo?.previewUrl) URL.revokeObjectURL(photo.previewUrl)
    if (rawImage?.objectUrl) URL.revokeObjectURL(rawImage.objectUrl)
    setPhoto(null)
    setRawImage(null)
    setGeneratedUrl(null)
    setSavedToWall(false)
    setError(null)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const cleanName = sanitizeFullName(fullName)

    if (cleanName.length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (cleanName.length > 60) {
      setError('Please keep your name under 60 characters.')
      return
    }
    if (!photo) {
      setError('Please add a picture before generating your card.')
      return
    }

    setError(null)
    setGenerating(true)
    try {
      // 1. Render the exact 819x1024 flyer locally for instant PNG download
      const dataUrl = await renderFlyerComposite(photo.previewUrl, flyerOverlay)
      setGeneratedUrl(dataUrl)

      // 2. Count attendee in D1 (and store photo in R2 only if they chose to appear on Who's Coming)
      await registerAttendee(cleanName, photo.blob, showOnWall)
      setSavedToWall(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate your flyer.')
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!generatedUrl) return
    const cleanSlug = sanitizeFullName(fullName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    const link = document.createElement('a')
    link.href = generatedUrl
    link.download = `gdgoau-hangout-2026-${cleanSlug || 'attending'}.png`
    link.click()
  }

  const cleanName = sanitizeFullName(fullName)
  const canGenerate = cleanName.length >= 2 && Boolean(photo) && !processingPhoto && !generating

  return (
    <section className="py-8 sm:py-12" aria-labelledby="create-dp-heading">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Clean Form */}
          <div className="lg:col-span-7 bg-surface border-2 border-ink shadow-brutal p-4 sm:p-8 space-y-5 sm:space-y-6">
            <div className="space-y-1.5">
              <span className="inline-block bg-grass text-surface text-xs font-bold px-3 py-1 border-2 border-ink shadow-brutal-sm">
                Hang Out 2026
              </span>
              <h1
                id="create-dp-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight text-ink pt-1"
              >
                Create Your DP
              </h1>
              <p className="text-sm sm:text-base text-ink/75 font-medium">
                Enter your full name and add your photo. If it does not fit the flyer frame, you can
                crop it right away.
              </p>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5" noValidate>
              {/* Full Name Input */}
              <div className="space-y-2">
                <label htmlFor="full-name" className="block text-sm font-bold text-ink">
                  Full Name
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/55">
                    <HugeiconsIcon icon={UserIcon} size={18} strokeWidth={2.25} />
                  </span>
                  <input
                    id="full-name"
                    type="text"
                    required
                    maxLength={60}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value)
                      setGeneratedUrl(null)
                      setSavedToWall(false)
                      if (error) setError(null)
                    }}
                    placeholder="e.g. Feranmi Oresajo"
                    className="w-full bg-surface text-ink placeholder:text-ink/40 text-base font-medium pl-10 pr-4 py-3 border-2 border-ink shadow-brutal-sm focus:outline-none focus:bg-mint/25 transition-colors"
                  />
                </div>
              </div>

              {/* Picture Upload */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="dp-photo" className="block text-sm font-bold text-ink">
                    Add a Picture
                  </label>
                  <span className="text-[11px] sm:text-xs font-medium text-ink/60 whitespace-nowrap">
                    JPG, PNG, or WebP · Max 5 MB
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  id="dp-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleFile(e.target.files?.[0])}
                  className="sr-only"
                />

                {!photo ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragActive(true)
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragActive(false)
                      void handleFile(e.dataTransfer.files?.[0])
                    }}
                    disabled={processingPhoto}
                    className={`w-full border-2 border-dashed border-ink p-7 text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-2.5 ${
                      dragActive ? 'bg-yellow/40' : 'bg-mint/40 hover:bg-mint/70'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-surface border-2 border-ink shadow-brutal-sm flex items-center justify-center">
                      <HugeiconsIcon icon={ImageAdd01Icon} size={22} strokeWidth={2.25} />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-sm sm:text-base font-bold text-ink">
                        {processingPhoto ? 'Checking picture...' : 'Tap to choose a photo'}
                      </p>
                      <p className="text-xs text-ink/65">
                        Or drag and drop here. Opens crop tool automatically if resizing is needed.
                      </p>
                    </div>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-mint/45 border-2 border-ink p-3.5 shadow-brutal-sm">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={photo.previewUrl}
                        alt="Uploaded preview"
                        className="w-14 h-14 rounded-full object-cover border-2 border-ink shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                          <HugeiconsIcon
                            icon={CheckmarkCircle02Icon}
                            size={16}
                            strokeWidth={2.25}
                            className="text-grass shrink-0"
                          />
                          <span className="truncate">Picture verified</span>
                        </div>
                        <p className="text-xs text-ink/65 mt-0.5">
                          Compressed to {photo.sizeKb} KB
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {rawImage && (
                        <button
                          type="button"
                          onClick={() => setShowCropModal(true)}
                          className="text-xs font-bold px-3 py-1.5 bg-surface border-2 border-ink hover:bg-yellow transition-colors cursor-pointer"
                        >
                          Crop
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs font-bold px-3 py-1.5 bg-surface border-2 border-ink hover:bg-yellow transition-colors cursor-pointer"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        aria-label="Remove picture"
                        className="inline-flex items-center justify-center w-8 h-8 bg-surface border-2 border-ink hover:bg-red hover:text-surface transition-colors cursor-pointer"
                      >
                        <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={2.25} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Visibility Setting: Show on Who's Coming or Count Privately */}
              <label className="flex items-start gap-3 bg-mint/45 border-2 border-ink p-3.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showOnWall}
                  onChange={(e) => {
                    setShowOnWall(e.target.checked)
                    setSavedToWall(false)
                  }}
                  className="mt-0.5 w-4 h-4 accent-grass shrink-0 cursor-pointer"
                />
                <span className="space-y-0.5">
                  <span className="block text-sm font-bold text-ink leading-tight">
                    Show my name &amp; photo on Who&apos;s Coming
                  </span>
                  <span className="block text-xs text-ink/70 leading-snug">
                    Uncheck to only generate your flyer. You will still be counted in the turnout,
                    just hidden from the public list.
                  </span>
                </span>
              </label>

              {/* Inline Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 bg-red/10 border-2 border-red text-ink px-3.5 py-2.5 text-sm font-semibold"
                >
                  <HugeiconsIcon
                    icon={AlertCircleIcon}
                    size={18}
                    strokeWidth={2.25}
                    className="text-red shrink-0 mt-0.5"
                  />
                  <span>{error}</span>
                </div>
              )}

              {/* Success Confirmation */}
              {savedToWall && (
                <div className="flex items-start gap-2.5 bg-mint border-2 border-ink px-3.5 py-3 text-sm font-semibold text-ink">
                  <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    size={18}
                    strokeWidth={2.25}
                    className="text-grass shrink-0 mt-0.5"
                  />
                  {showOnWall ? (
                    <span>
                      You&apos;re on the list, <strong>{cleanName}</strong>! Download your flyer
                      below or check{' '}
                      <a
                        href="/attendees"
                        onClick={(e) => {
                          e.preventDefault()
                          onNavigate('/attendees')
                        }}
                        className="underline decoration-2 underline-offset-2 font-bold text-blue"
                      >
                        Who&apos;s Coming
                      </a>
                      .
                    </span>
                  ) : (
                    <span>
                      Your flyer is ready, <strong>{cleanName}</strong>! You&apos;re counted in the
                      turnout while staying hidden from the public list.
                    </span>
                  )}
                </div>
              )}

              {/* Generate & Download Actions + Privacy Notice */}
              <div className="pt-1 space-y-3">
                <button
                  type="submit"
                  disabled={!canGenerate}
                  className="w-full inline-flex items-center justify-center gap-2 bg-grass text-surface text-base font-bold px-6 py-3.5 border-2 border-ink shadow-brutal hover:bg-green-vivid transition-all active:translate-x-[4px] active:translate-y-[4px] active:shadow-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-grass"
                >
                  <span>{generating ? 'Generating...' : 'Generate'}</span>
                </button>

                {generatedUrl && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full inline-flex items-center justify-center gap-2 bg-yellow text-ink text-base font-bold px-6 py-3 border-2 border-ink shadow-brutal-sm hover:bg-amber hover:text-surface transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
                  >
                    <span>Download Flyer (PNG)</span>
                  </button>
                )}

                <p className="text-[11px] sm:text-xs text-center text-ink/70 whitespace-nowrap">
                  By clicking Generate, you accept our{' '}
                  <a
                    href="/privacy"
                    onClick={(e) => {
                      e.preventDefault()
                      onNavigate('/privacy')
                    }}
                    className="font-bold text-ink underline decoration-2 underline-offset-2 hover:text-blue transition-colors"
                  >
                    Privacy Policy
                  </a>
                  .
                </p>
              </div>
            </form>
          </div>

          {/* Right Column: Exact Original Flyer Live Preview */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[360px] border-2 border-ink shadow-brutal-lg bg-surface overflow-hidden">
              <div className="relative w-full aspect-[818/1024] bg-surface">
                {/* User's photo placed directly inside the exact white window */}
                <div style={PHOTO_SLOT_STYLE} className="absolute overflow-hidden bg-surface">
                  {photo ? (
                    <img
                      src={photo.previewUrl}
                      alt={cleanName || 'Your photo inside the flyer'}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>

                {/* Exact original flyer overlaid on top so green + and Touching Grass sit cleanly over the photo */}
                <img
                  src={flyerOverlay}
                  alt="GDG OAU Hang Out 2026 Flyer Preview"
                  className="relative z-10 w-full h-full block pointer-events-none select-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* GitHub-style Crop Modal */}
      {showCropModal && rawImage && (
        <ImageCropModal
          image={rawImage}
          onCancel={handleCropCancel}
          onApply={(crop) => void handleCropApply(crop)}
        />
      )}
    </section>
  )
}
