import { createHash } from 'node:crypto'

export const DEEP_DIVE_BUCKET = 'deep-dive-audio'

const AUDIO_EXTENSIONS: Record<string, string> = {
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/ogg': 'ogg',
  'audio/webm': 'webm',
}

/** The extension from the Notion file name, used when the download has no audio type. */
export function audioExtension(contentType: string, fileName = ''): string | null {
  const mime = contentType.split(';', 1)[0].trim().toLowerCase()
  if (AUDIO_EXTENSIONS[mime]) return AUDIO_EXTENSIONS[mime]
  const fromName = fileName.toLowerCase().match(/\.(mp3|m4a|aac|wav|ogg|webm)$/)?.[1]
  return fromName ?? null
}

export function audioContentType(extension: string): string {
  return ({ mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', webm: 'audio/webm' } as Record<string, string>)[extension] ?? 'audio/mpeg'
}

/**
 * Notion signs its file links again on every read, but the path before the
 * query string stays the same for the same upload. Keying the stored copy on
 * that path lets the 5-minute sync skip files it has already copied instead of
 * downloading a podcast-length file each time.
 */
export function deepDiveAudioPath(slug: string, notionUrl: string, extension: string): string {
  let identity = notionUrl
  try {
    const url = new URL(notionUrl)
    identity = url.origin + url.pathname
  } catch { /* Keep the raw value. */ }
  const key = createHash('sha256').update(identity).digest('hex').slice(0, 16)
  return `${slug}/${key}.${extension}`
}
