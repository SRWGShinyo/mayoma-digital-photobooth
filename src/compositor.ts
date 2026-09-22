/**
 * compositor.ts
 * -------------
 * Composites 4 captured photos into a frame PNG.
 *
 * Canvas size: 1200 × 1500 px
 * Photo slots (x, y, w, h):
 *   [0] top-left      60,  60,  520, 520
 *   [1] top-right    620,  60,  520, 520
 *   [2] bottom-left   60, 620,  520, 520
 *   [3] bottom-right 620, 620,  520, 520
 *
 * Bottom strip (y=1200 → y=1500, 300px tall) is free for frame decoration.
 */

export const CANVAS_W = 1200
export const CANVAS_H = 1500

export const SLOTS: [number, number, number, number][] = [
  [60,  60,  520, 520],
  [620, 60,  520, 520],
  [60,  620, 520, 520],
  [620, 620, 520, 520],
]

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

  // Draw each photo into its slot (cover-fit, cropped from centre)
  // Unused slots stay white — same frame works for all counts
  for (let i = 0; i < photoCount; i++) {
    const [x, y, w, h] = SLOTS[i]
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

/** Trigger a PNG download from a blob URL with a timestamped filename. */
export function download(blobUrl: string): string {
  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, '-')
    .slice(0, 19)
  const filename = `photobooth_${timestamp}.png`
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  a.click()
  return filename
}
