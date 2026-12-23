/**
 * Optional, privacy-friendly visitor counting. It is OFF until you set ONE of
 * these in the host's environment settings (Bolt: project settings, then
 * environment variables) and publish again:
 *
 *   VITE_CF_ANALYTICS_TOKEN      Cloudflare Web Analytics (the "token" in its snippet)
 *   VITE_UMAMI_WEBSITE_ID        Umami Cloud (the Website ID)
 *   VITE_GOATCOUNTER_CODE        GoatCounter (the name before .goatcounter.com)
 *
 * All three count visits without cookies and without following people to other
 * sites. None of them can see photos. Nothing loads in local development, for
 * visitors who have "Do Not Track" on, or on the public tracking pages that
 * Forge QR codes open.
 */

export type AnalyticsProvider = "cloudflare" | "umami" | "goatcounter"

export interface AnalyticsConfig {
  provider: AnalyticsProvider
  id: string
  name: string
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

/** Which provider is switched on at build time, or null when none is. */
export function analyticsConfig(): AnalyticsConfig | null {
  const cloudflare = clean(import.meta.env.VITE_CF_ANALYTICS_TOKEN)
  if (/^[a-zA-Z0-9]{16,64}$/.test(cloudflare)) return { provider: "cloudflare", id: cloudflare, name: "Cloudflare Web Analytics" }
  const umami = clean(import.meta.env.VITE_UMAMI_WEBSITE_ID)
  if (/^[0-9a-fA-F-]{32,40}$/.test(umami)) return { provider: "umami", id: umami, name: "Umami" }
  const goat = clean(import.meta.env.VITE_GOATCOUNTER_CODE)
  if (/^[a-z0-9-]{2,40}$/.test(goat)) return { provider: "goatcounter", id: goat, name: "GoatCounter" }
  return null
}

function shouldSkip(): boolean {
  if (import.meta.env.DEV) return true
  if (typeof window === "undefined") return true
  const host = window.location.hostname
  if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".local")) return true
  if (navigator.doNotTrack === "1") return true
  if (new URLSearchParams(window.location.search).has("track")) return true
  return false
}

function addScript(attributes: Record<string, string>) {
  const script = document.createElement("script")
  script.async = true
  for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value)
  document.head.appendChild(script)
}

/** Call once at start-up. Does nothing when no provider is configured. */
export function initAnalytics() {
  const config = analyticsConfig()
  if (!config || shouldSkip()) return
  if (config.provider === "cloudflare") {
    addScript({
      defer: "",
      src: "https://static.cloudflareinsights.com/beacon.min.js",
      "data-cf-beacon": JSON.stringify({ token: config.id }),
    })
  } else if (config.provider === "umami") {
    addScript({ defer: "", src: "https://cloud.umami.is/script.js", "data-website-id": config.id })
  } else {
    addScript({
      src: "https://gc.zgo.at/count.js",
      "data-goatcounter": "https://" + config.id + ".goatcounter.com/count",
    })
  }
}

/** The sentence shown in the Privacy Policy. It always matches what the build does. */
export function analyticsPrivacyNote(): string {
  const config = analyticsConfig()
  if (!config) {
    return "At the moment ForgeStamp does not use website analytics. If that ever changes, we will say so here first."
  }
  return (
    "ForgeStamp uses " + config.name + " to count visits, such as how many people open the site and which devices they use. " +
    "It does not use cookies, does not follow you to other websites, and cannot see your photos. " +
    "If your browser sends a \"Do Not Track\" signal, we do not load it."
  )
}
