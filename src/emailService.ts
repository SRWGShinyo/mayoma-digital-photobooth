/**
 * emailService.ts
 * ---------------
 * Sends the composited photo by email via EmailJS.
 *
 * ── Setup ────────────────────────────────────────────────────────────────────
 * 1. Sign up at https://emailjs.com (free — 200 emails/month)
 * 2. Add an email service (Gmail etc.) → copy the Service ID
 * 3. Create an email template with these variables:
 *      {{to_email}}  — recipient address
 *      {{from_name}} — sender label
 *      {{image}}     — the photo (base64 data URL, render as <img src="{{image}}">)
 * 4. Copy your Template ID and Public Key below
 * ─────────────────────────────────────────────────────────────────────────────
 */

// ↓ Paste your EmailJS credentials here
export const EMAILJS_CONFIG = {
  serviceId:  'service_tn3sx0s',    // e.g. 'service_abc123'
  templateId: 'template_dhkx28x',   // e.g. 'template_xyz789'
  publicKey:  'nMnhIXVG0twqr_nPk',    // e.g. 'aBcDeFgHiJkLmNoPq'
  fromName:   'MaYoMa Photobooth', // shown as sender name in the email
}

const EMAILJS_API = 'https://api.emailjs.com/api/v1.0/email/send'

export type SendStatus = 'idle' | 'sending' | 'sent' | 'error'

/**
 * Sends the photo to the given email address.
 * @param toEmail   recipient address
 * @param blobUrl   blob URL of the composited PNG (from compositor.composite())
 */
export async function sendPhoto(toEmail: string, blobUrl: string): Promise<void> {
  // Convert blob URL → base64 data URL so EmailJS can embed it
  const dataUrl = await blobToDataUrl(blobUrl)

  const payload = {
    service_id:  EMAILJS_CONFIG.serviceId,
    template_id: EMAILJS_CONFIG.templateId,
    user_id:     EMAILJS_CONFIG.publicKey,
    template_params: {
      to_email:  toEmail,
      from_name: EMAILJS_CONFIG.fromName,
      image:     dataUrl,
    },
  }

  const res = await fetch(EMAILJS_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`EmailJS error ${res.status}: ${text}`)
  }
}

function blobToDataUrl(blobUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    fetch(blobUrl)
      .then(r => r.blob())
      .then(blob => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })
      .catch(reject)
  })
}
