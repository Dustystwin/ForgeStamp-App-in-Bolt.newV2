/**
 * The public web address people reach ForgeStamp at. QR codes and tracking
 * links always use this, so a code made while editing in a preview or on
 * localhost still opens the real site when someone scans it.
 *
 * To move to your own domain later, set VITE_PUBLIC_SITE_URL (for example
 * https://forgestamp.example) in the host's settings, or change the fallback below.
 */
export const DEFAULT_SITE_URL = "https://dustystwin-forgestam-ynfz.bolt.host"

export function publicSiteUrl(): string {
  const configured = (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined)?.trim()
  const base = configured && /^https:\/\//i.test(configured) ? configured : DEFAULT_SITE_URL
  return base.replace(/\/+$/, "")
}
