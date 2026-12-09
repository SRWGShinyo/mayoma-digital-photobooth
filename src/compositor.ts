/**
 * compositor.ts
 * -------------
 * Composites captured photos into a frame PNG.
 *
 * Layouts:
 *   1 photo  — 1200×1500, one large centred square
 *   3 photos — 600×2200, vertical strip (matches 3-shot frames)
 *   4 photos — 1200×1500, 2×2 grid
 */

// Canvas dimensions per photo count
const CANVAS_SIZES: Record<number, [number, number]> = {
  1: [1200, 1500],
  3: [600,  2200],
  4: [1200, 1500],
}

// Slot sets per photo count — (x, y, w, h)
// For 3-shot: matches the Yohann-frame exactly (600×2200, slots 600×570)
const SLOT_LAYOUTS: Record<number, [number, number, number, number][]> = {
  1: (() => {
    const [cw, ] = CANVAS_SIZES[1]
    const gap = 40
    const size = cw - gap * 2        // 1120×1120
    const x = (cw - size) / 2
    const y = (1200 - size) / 2      // centred in 1200px photo area
    return [[x, y, size, size]]
  })(),

  3: [
    // x, y, w, h — exact slot positions from the 600×2200 frame
    [0,   80,   600, 570],
    [0,  670,   600, 570],
    [0, 1260,   600, 570],
  ],

  4: (() => {
    const [cw, ] = CANVAS_SIZES[4]
    const gap = 40
    const w = (cw - gap * 3) / 2    // 560
    const h = w
    const rowH = h + gap
    const totalH = h + rowH
    const startY = (1200 - totalH) / 2
    return [
      [gap,          startY,        w, h],
      [gap * 2 + w,  startY,        w, h],
      [gap,          startY + rowH, w, h],
      [gap * 2 + w,  startY + rowH, w, h],
    ]
  })(),
}

/**
 * Width / height of a photo slot, i.e. the shape the final picture is cropped to.
 * The shoot screen uses it to draw a guide that matches the real crop.
 */
export function getSlotAspect(photoCount: number): number {
  const [, , w, h] = (SLOT_LAYOUTS[photoCount] ?? SLOT_LAYOUTS[4])[0]
  return w / h
}

// Exported for reference (defaults to 4-photo layout)
export const CANVAS_W = 1200
export const CANVAS_H = 1500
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

  // Pick canvas size and slot layout for this photo count
  const [cw, ch] = CANVAS_SIZES[photoCount] ?? CANVAS_SIZES[4]
  const slots = SLOT_LAYOUTS[photoCount] ?? SLOT_LAYOUTS[4]

  const canvas = document.createElement('canvas')
  canvas.width = cw
  canvas.height = ch
  const ctx = canvas.getContext('2d')!

  // White background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, cw, ch)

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
  ctx.drawImage(frame, 0, 0, cw, ch)

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (!blob) { reject(new Error('Canvas toBlob failed')); return }
      resolve(URL.createObjectURL(blob))
    }, 'image/png')
  })
}

function buildFilename(name: string): string {
  const date = new Date().toISOString().slice(0, 10)   // 2025-07-15
  // Sanitise name — replace spaces with hyphens, keep alphanumeric
  const safeName = name.replace(/\s+/g, '-')
  return `${safeName}-MaYoMaphotobooth-${date}.png`
}

/**
 * True on phones / tablets whose share sheet can take an image file.
 * The share sheet has "Save Image" (iOS) / "Save to gallery" (Android), which puts
 * the photo straight into the gallery instead of the Downloads folder.
 * Desktop browsers are excluded on purpose: a share dialog is worse than a download there.
 */
export function canShareToGallery(blob: Blob | null, name = 'Event'): boolean {
  if (!blob || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false
  if (!window.matchMedia('(pointer: coarse)').matches) return false     // touch devices only
  return navigator.canShare({ files: [new File([blob], buildFilename(name), { type: 'image/png' })] })
}

/**
 * Opens the system share sheet with the PNG. Returns false if the user closed the sheet.
 * IMPORTANT: call it directly from the tap handler and pass a blob that is ALREADY loaded.
 * iOS cancels the share if there is an `await` (e.g. a fetch) between the tap and this call.
 */
export async function shareToGallery(blob: Blob, name: string): Promise<boolean> {
  const file = new File([blob], buildFilename(name), { type: 'image/png' })
  try {
    await navigator.share({ files: [file] })
    return true
  } catch (err) {
    if ((err as DOMException).name === 'AbortError') return false   // user closed the sheet
    throw err                                                       // caller falls back to a download
  }
}

/**
 * Save the PNG to disk.
 * Uses the File System Access API (showSaveFilePicker) when available —
 * the user picks the folder in a native dialog.
 * Falls back to a plain <a download> (goes to the browser's default Downloads folder).
 */
export async function savePng(blobUrl: string, name: string): Promise<string> {
  const filename = buildFilename(name)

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
