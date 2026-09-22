/**
 * compositor.ts
 * -------------
 * Composites captured photos into a frame PNG.
 *
 * Canvas size: 1200 × 1500 px
 * Bottom strip (y=1200 → y=1500, 300px tall) is free for frame decoration.
 *
 * Slot layouts (centred within the 1200×1200 photo area):
 *   1 photo  — one large centred square
 *   2 photos — two side-by-side, centred vertically
 *   3 photos — one centred on top row, two on bottom row
 *   4 photos — 2×2 grid
 */

export const CANVAS_W = 1200
export const CANVAS_H = 1500

// Pixel gap between photos and from the edges of the photo area
const GAP = 40
const AREA = 1200   // photo area height (top portion of canvas)

// Slot sets per photo count — (x, y, w, h)
const SLOT_LAYOUTS: Record<number, [number, number, number, number][]> = {
  1: (() => {
    const size = AREA - GAP * 2           // 1120×1120
    const x = (CANVAS_W - size) / 2       // 40
    const y = (AREA - size) / 2           // 40
    return [[x, y, size, size]]
  })(),

  4: (() => {
    const w = (CANVAS_W - GAP * 3) / 2    // 560
    const h = w
    const rowH = h + GAP
    const totalH = h + rowH
    const startY = (AREA - totalH) / 2
    return [
      [GAP,          startY,        w, h],
      [GAP * 2 + w,  startY,        w, h],
      [GAP,          startY + rowH, w, h],
      [GAP * 2 + w,  startY + rowH, w, h],
    ]
  })(),
}

// Keep SLOTS exported for reference (defaults to 4-photo layout)
export const SLOTS = SLOT_LAYOUTS[4]

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * Composites 4 photo data-URLs with a frame and returns a blob URL
 * pointing to the resulting PNG. Caller is responsible for revoking it.
 */
export async function composite(
  photoDataUrls: string[],
  frameSrc: string,
  photoCount: number = photoDataUrls.length,
): Promise<string> {
  if (photoDataUrls.length !== photoCount) {
    throw new Error(`Expected ${photoCount} photos, got ${photoDataUrls.length}`)
  }

  const canvas = document.createElement('canvas')
  canvas.width = CANVAS_W
  canvas.height = CANVAS_H
  const ctx = canvas.getContext('2d')!

  // White background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

  // Pick the slot layout for this photo count
  const slots = SLOT_LAYOUTS[photoCount] ?? SLOT_LAYOUTS[4]

  // Draw each photo into its slot (cover-fit, cropped from centre)
  for (let i = 0; i < photoCount; i++) {
    const [x, y, w, h] = slots[i]
    const img = await loadImage(photoDataUrls[i])
    const scale = Math.max(w / img.width, h / img.height)
    const sw = w / scale
    const sh = h / scale
    const sx = (img.width - sw) / 2
    const sy = (img.height - sh) / 2
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
  }

  // Draw frame on top (transparent holes let photos show through)
  const frame = await loadImage(frameSrc)
  ctx.drawImage(frame, 0, 0, CANVAS_W, CANVAS_H)

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) { reject(new Error('Canvas toBlob failed')); return }
      resolve(URL.createObjectURL(blob))
    }, 'image/png')
  })
}

/**
 * Save the PNG to disk.
 * Uses the File System Access API (showSaveFilePicker) when available —
 * the user picks the folder in a native dialog.
 * Falls back to a plain <a download> (goes to the browser's default Downloads folder).
 */
export async function savePng(blobUrl: string, name: string): Promise<string> {
  const date = new Date().toISOString().slice(0, 10)   // 2025-07-15
  // Sanitise name — replace spaces with hyphens, keep alphanumeric
  const safeName = name.replace(/\s+/g, '-')
  const filename = `${safeName}-MaYoMaphotobooth-${date}.png`

  // Modern save-picker (Chrome / Edge on desktop)
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as Window & typeof globalThis & {
        showSaveFilePicker: (opts: object) => Promise<FileSystemFileHandle>
      }).showSaveFilePicker({
        suggestedName: filename,
        types: [{ description: 'PNG Image', accept: { 'image/png': ['.png'] } }],
      })
      const blob = await fetch(blobUrl).then(r => r.blob())
      const writable = await handle.createWritable()
      await writable.write(blob)
      await writable.close()
      return handle.name
    } catch (err) {
      // User cancelled the picker — don't fall through to auto-download
      if ((err as DOMException).name === 'AbortError') return ''
      // Any other error → fall back to plain download
    }
  }

  // Fallback — goes to browser's default Downloads folder
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  a.click()
  return filename
}
