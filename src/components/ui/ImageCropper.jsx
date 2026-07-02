// src/components/ui/ImageCropper.jsx
// ─────────────────────────────────────────────────────────────
// A small dependency-free image cropper shown in a modal. The user picks
// an aspect ratio, then zooms and drags the image to frame it; on Apply we
// render the framed region to a canvas and hand back a cropped JPEG File.
//
//   <ImageCropper
//     src={objectUrl}
//     fileName="avatar.jpg"
//     onCancel={() => ...}
//     onConfirm={(file) => uploadIt(file)}
//   />
//
// No external libraries — uses pointer events + <canvas>.drawImage.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, useCallback } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

const ASPECTS = [
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '3:4', value: 3 / 4 },
  { label: '16:9', value: 16 / 9 },
]

const VIEW_W = 320       // fixed viewport width (px)
const MAX_OUTPUT = 1024  // cap the longest side of the exported image

export function ImageCropper({ src, fileName = 'image.jpg', onCancel, onConfirm }) {
  const [img, setImg] = useState(null)          // { el, nw, nh }
  const [aspect, setAspect] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [working, setWorking] = useState(false)

  const drag = useRef(null) // { startX, startY, startOffset }
  const viewW = VIEW_W
  const viewH = Math.round(VIEW_W / aspect)

  // ── Load the image and read its natural size ──────────────────
  useEffect(() => {
    const el = new Image()
    el.crossOrigin = 'anonymous'
    el.onload = () => setImg({ el, nw: el.naturalWidth, nh: el.naturalHeight })
    el.src = src
  }, [src])

  // Base scale so the image always covers the viewport at zoom = 1.
  const baseScale = img ? Math.max(viewW / img.nw, viewH / img.nh) : 1
  const scale = baseScale * zoom
  const dispW = img ? img.nw * scale : 0
  const dispH = img ? img.nh * scale : 0

  // Keep the image covering the viewport (no empty gaps at the edges).
  const clamp = useCallback((o) => {
    const minX = viewW - dispW
    const minY = viewH - dispH
    return {
      x: Math.min(0, Math.max(minX, o.x)),
      y: Math.min(0, Math.max(minY, o.y)),
    }
  }, [viewW, viewH, dispW, dispH])

  // Re-center / re-clamp whenever the frame or scale changes.
  useEffect(() => {
    if (!img) return
    setOffset((o) => clamp({ x: o.x || (viewW - dispW) / 2, y: o.y || (viewH - dispH) / 2 }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, aspect, zoom])

  function onPointerDown(e) {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startX: e.clientX, startY: e.clientY, startOffset: offset }
  }
  function onPointerMove(e) {
    if (!drag.current) return
    const dx = e.clientX - drag.current.startX
    const dy = e.clientY - drag.current.startY
    setOffset(clamp({ x: drag.current.startOffset.x + dx, y: drag.current.startOffset.y + dy }))
  }
  function onPointerUp() {
    drag.current = null
  }

  // ── Export the framed region as a JPEG File ───────────────────
  async function handleApply() {
    if (!img) return
    setWorking(true)
    try {
      // Map the viewport back onto the source image pixels.
      const sx = -offset.x / scale
      const sy = -offset.y / scale
      const sw = viewW / scale
      const sh = viewH / scale

      // Output size: the framed region, capped to MAX_OUTPUT on the long side.
      let outW = sw
      let outH = sh
      const longest = Math.max(outW, outH)
      if (longest > MAX_OUTPUT) {
        const k = MAX_OUTPUT / longest
        outW *= k
        outH *= k
      }

      const canvas = document.createElement('canvas')
      canvas.width = Math.round(outW)
      canvas.height = Math.round(outH)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img.el, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)

      const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.9))
      const outName = fileName.replace(/\.\w+$/, '') + '.jpg'
      onConfirm(new File([blob], outName, { type: 'image/jpeg' }))
    } finally {
      setWorking(false)
    }
  }

  return (
    <Modal isOpen onClose={onCancel} title="Adjust photo" maxWidth={420}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        {/* Aspect ratio picker */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {ASPECTS.map((a) => (
            <Button
              key={a.label}
              size="sm"
              variant={aspect === a.value ? 'primary' : 'secondary'}
              onClick={() => setAspect(a.value)}
            >
              {a.label}
            </Button>
          ))}
        </div>

        {/* Crop viewport */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            position: 'relative',
            width: viewW,
            height: viewH,
            overflow: 'hidden',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-default)',
            background: '#000',
            cursor: 'grab',
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          {img && (
            <img
              src={src}
              alt="crop preview"
              draggable={false}
              style={{
                position: 'absolute',
                left: offset.x,
                top: offset.y,
                width: dispW,
                height: dispH,
                maxWidth: 'none',
                pointerEvents: 'none',
              }}
            />
          )}
        </div>

        {/* Zoom control */}
        <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Zoom</span>
          <input
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            style={{ flex: 1, accentColor: 'var(--accent)' }}
          />
        </div>

        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: 0, textAlign: 'center' }}>
          Drag to reposition · use the slider to zoom
        </p>
      </div>

      <Modal.Footer>
        <Button variant="ghost" type="button" onClick={onCancel} disabled={working}>Cancel</Button>
        <Button variant="primary" type="button" onClick={handleApply} loading={working} loadingText="Processing...">
          Apply
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ImageCropper
