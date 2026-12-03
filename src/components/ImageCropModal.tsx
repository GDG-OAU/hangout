import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { FLYER_ASPECT, type CropRegion, type LoadedRawImage } from '../utils/imageValidation'

interface ImageCropModalProps {
  image: LoadedRawImage
  onCancel: () => void
  onApply: (crop: CropRegion) => void
}

function getResponsiveFrameWidth(): number {
  if (typeof window === 'undefined') return 300
  return Math.max(240, Math.min(320, window.innerWidth - 76))
}

export function ImageCropModal({ image, onCancel, onApply }: ImageCropModalProps) {
  const [frameWidth] = useState<number>(getResponsiveFrameWidth)
  const frameHeight = Math.round(frameWidth / FLYER_ASPECT)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const dragStartRef = useRef({ pointerX: 0, pointerY: 0, startX: 0, startY: 0 })

  // Base cover scale so the photo always fills the crop box at zoom = 1
  const baseScale = Math.max(
    frameWidth / image.naturalWidth,
    frameHeight / image.naturalHeight,
  )
  const renderedWidth = image.naturalWidth * baseScale * zoom
  const renderedHeight = image.naturalHeight * baseScale * zoom

  const clampOffset = (x: number, y: number, currentZoom = zoom) => {
    const rw = image.naturalWidth * baseScale * currentZoom
    const rh = image.naturalHeight * baseScale * currentZoom
    const maxX = Math.max(0, (rw - frameWidth) / 2)
    const maxY = Math.max(0, (rh - frameHeight) / 2)
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    }
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom)
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom))
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    dragStartRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: offset.x,
      startY: offset.y,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const dx = event.clientX - dragStartRef.current.pointerX
    const dy = event.clientY - dragStartRef.current.pointerY
    setOffset(clampOffset(dragStartRef.current.startX + dx, dragStartRef.current.startY + dy))
  }

  const handlePointerUp = () => {
    setDragging(false)
  }

  const handleApply = () => {
    const totalScale = baseScale * zoom
    const imgLeft = (frameWidth - renderedWidth) / 2 + offset.x
    const imgTop = (frameHeight - renderedHeight) / 2 + offset.y

    const sx = Math.max(0, -imgLeft / totalScale)
    const sy = Math.max(0, -imgTop / totalScale)
    const sw = Math.min(image.naturalWidth - sx, frameWidth / totalScale)
    const sh = Math.min(image.naturalHeight - sy, frameHeight / totalScale)

    onApply({ sx, sy, sw, sh })
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
    >
      <div className="w-full max-w-md bg-surface border-2 border-ink shadow-brutal-lg overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-mint border-b-2 border-ink">
          <div>
            <h2 id="crop-modal-title" className="text-lg font-bold text-ink leading-tight">
              Crop your picture
            </h2>
            <p className="text-xs font-medium text-ink/75">
              Drag and zoom so your photo fits the flyer frame cleanly.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop dialog"
            className="w-8 h-8 inline-flex items-center justify-center bg-surface border-2 border-ink hover:bg-yellow transition-colors cursor-pointer shrink-0"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2.5} />
          </button>
        </div>

        {/* Interactive Crop Stage */}
        <div className="p-5 space-y-5">
          <div className="flex justify-center">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ width: frameWidth, height: frameHeight }}
              className={`relative overflow-hidden bg-ink/90 border-2 border-ink shadow-brutal-sm select-none touch-none ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <img
                src={image.objectUrl}
                alt="Adjust crop"
                draggable={false}
                style={{
                  width: renderedWidth,
                  height: renderedHeight,
                  left: (frameWidth - renderedWidth) / 2 + offset.x,
                  top: (frameHeight - renderedHeight) / 2 + offset.y,
                }}
                className="absolute max-w-none pointer-events-none select-none"
              />

              {/* Subtle rule-of-thirds guide lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                <div className="border-r border-b border-surface/35" />
                <div className="border-r border-b border-surface/35" />
                <div className="border-b border-surface/35" />
                <div className="border-r border-b border-surface/35" />
                <div className="border-r border-b border-surface/35" />
                <div className="border-b border-surface/35" />
                <div className="border-r border-surface/35" />
                <div className="border-r border-surface/35" />
                <div />
              </div>
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-ink">
              <label htmlFor="crop-zoom">Zoom</label>
              <span>{Math.round(zoom * 100)}%</span>
            </div>
            <input
              id="crop-zoom"
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={zoom}
              onChange={(e) => handleZoomChange(Number(e.target.value))}
              className="w-full accent-grass cursor-pointer"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setZoom(1)
                setOffset({ x: 0, y: 0 })
              }}
              className="text-xs font-bold text-ink/75 hover:text-ink underline underline-offset-2 cursor-pointer"
            >
              Reset
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-sm font-bold bg-surface text-ink border-2 border-ink hover:bg-mint transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="px-5 py-2 text-sm font-bold bg-grass text-surface border-2 border-ink shadow-brutal-sm hover:bg-green-vivid active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer"
              >
                Set Picture
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
