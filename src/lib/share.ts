import { cafe } from '@/config/cafe.config'
import { track, withTable } from '@/lib/analytics'

/** Builds the WhatsApp share link. No contact is pre-selected. */
export function whatsappShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`
}

export function shareMessage(game: string, score: string, title: string): string {
  return [
    `I scored ${score} on ${game} at ${cafe.name} — "${title}"!`,
    '',
    `Beat me: ${cafe.siteUrl}`,
  ].join('\n')
}

export function openWhatsAppShare(game: string, score: string, title: string): void {
  track('share_clicked', withTable({ game, score }))
  window.open(whatsappShareUrl(shareMessage(game, score, title)), '_blank', 'noopener')
}

export function instagramUrl(): string {
  return `https://instagram.com/${cafe.instagram.replace(/^@/, '')}`
}
