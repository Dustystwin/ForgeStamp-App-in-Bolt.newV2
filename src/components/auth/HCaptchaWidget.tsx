import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react"

/**
 * Optional hCaptcha bot protection for the sign-in, sign-up and reset-password
 * forms. It is OFF until VITE_HCAPTCHA_SITEKEY is set in the host's environment
 * settings (Bolt: project settings, then environment variables) and the site is
 * published again. The matching secret key goes in the Supabase dashboard under
 * Authentication, then Attack Protection. The site key itself is public.
 */

export const HCAPTCHA_SITEKEY: string =
  (import.meta.env.VITE_HCAPTCHA_SITEKEY as string | undefined)?.trim() ?? ""

export const hcaptchaEnabled = HCAPTCHA_SITEKEY.length > 0

interface HCaptchaApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      theme?: "light" | "dark"
      callback?: (token: string) => void
      "expired-callback"?: () => void
      "error-callback"?: () => void
      "chalexpired-callback"?: () => void
    },
  ) => string | number
  reset: (widgetId?: string | number) => void
  remove: (widgetId?: string | number) => void
}

declare global {
  interface Window {
    hcaptcha?: HCaptchaApi
  }
}

const SCRIPT_ID = "forgestamp-hcaptcha-script"
const SCRIPT_SRC = "https://js.hcaptcha.com/1/api.js?render=explicit"
const STYLE_ID = "forgestamp-hcaptcha-style"

let scriptPromise: Promise<HCaptchaApi> | null = null
const ONLOAD_CALLBACK = "forgestampHCaptchaOnLoad"

/**
 * Load the hCaptcha script once, however many times the forms are opened.
 * hCaptcha calls the onload callback only once its API is ready to render.
 */
function loadHCaptcha(): Promise<HCaptchaApi> {
  if (window.hcaptcha && document.getElementById(SCRIPT_ID)?.dataset.ready === "true") {
    return Promise.resolve(window.hcaptcha)
  }
  if (scriptPromise) return scriptPromise

  scriptPromise = new Promise<HCaptchaApi>((resolve, reject) => {
    const w = window as unknown as Record<string, unknown>
    const fail = () => {
      scriptPromise = null
      delete w[ONLOAD_CALLBACK]
      document.getElementById(SCRIPT_ID)?.remove()
      reject(new Error("hCaptcha could not be loaded"))
    }
    const ready = () => {
      const script = document.getElementById(SCRIPT_ID)
      if (window.hcaptcha && script) {
        script.dataset.ready = "true"
        delete w[ONLOAD_CALLBACK]
        resolve(window.hcaptcha)
      } else {
        fail()
      }
    }
    w[ONLOAD_CALLBACK] = ready

    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null
    if (existing) {
      if (existing.dataset.ready === "true") ready()
      existing.addEventListener("error", fail, { once: true })
      return
    }

    const script = document.createElement("script")
    script.id = SCRIPT_ID
    script.src = `${SCRIPT_SRC}&onload=${ONLOAD_CALLBACK}`
    script.async = true
    script.defer = true
    script.addEventListener("error", fail, { once: true })
    document.head.appendChild(script)
  })
  return scriptPromise
}

/**
 * The hCaptcha picture puzzle opens in a layer attached to <body>, outside the
 * sign-in dialog. The dialog switches off clicks outside itself and closes when
 * something outside is clicked, so this lets that puzzle layer be clicked and
 * keeps the dialog from closing while it is used.
 */
function allowChallengeClicks() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement("style")
  style.id = STYLE_ID
  style.textContent =
    'body > div:has(iframe[src*="hcaptcha.com"]), body > div:has(iframe[src*="hcaptcha.com"]) * { pointer-events: auto !important; }'
  document.head.appendChild(style)
}

/** True when an event happened inside the hCaptcha checkbox or its puzzle. */
export function isHCaptchaEvent(event: { target: EventTarget | null; detail?: { originalEvent?: Event } }): boolean {
  const candidates: (EventTarget | null | undefined)[] = [event.target, event.detail?.originalEvent?.target]
  return candidates.some((target) => {
    if (!(target instanceof Element)) return false
    if (target.closest('iframe[src*="hcaptcha.com"], [data-hcaptcha-widget]')) return true
    return Boolean(target.querySelector?.('iframe[src*="hcaptcha.com"]'))
  })
}

export interface HCaptchaWidgetHandle {
  /** Clear the checkbox so the next try needs a fresh check. */
  reset: () => void
}

interface HCaptchaWidgetProps {
  onTokenChange: (token: string | null) => void
}

export const HCaptchaWidget = forwardRef<HCaptchaWidgetHandle, HCaptchaWidgetProps>(
  function HCaptchaWidget({ onTokenChange }, ref) {
    const containerRef = useRef<HTMLDivElement>(null)
    const widgetIdRef = useRef<string | number | null>(null)
    const onTokenChangeRef = useRef(onTokenChange)
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")

    onTokenChangeRef.current = onTokenChange

    useImperativeHandle(
      ref,
      () => ({
        reset: () => {
          const id = widgetIdRef.current
          if (id === null || !window.hcaptcha) return
          try {
            window.hcaptcha.reset(id)
          } catch {
            // The widget may already be gone.
          }
          onTokenChangeRef.current(null)
        },
      }),
      [],
    )

    useEffect(() => {
      if (!hcaptchaEnabled) return
      let cancelled = false
      allowChallengeClicks()

      loadHCaptcha()
        .then((api) => {
          const container = containerRef.current
          if (cancelled || !container) return
          const dark = document.documentElement.classList.contains("dark")
          widgetIdRef.current = api.render(container, {
            sitekey: HCAPTCHA_SITEKEY,
            theme: dark ? "dark" : "light",
            callback: (token) => onTokenChangeRef.current(token),
            "expired-callback": () => onTokenChangeRef.current(null),
            "chalexpired-callback": () => onTokenChangeRef.current(null),
            "error-callback": () => onTokenChangeRef.current(null),
          })
          setStatus("ready")
        })
        .catch(() => {
          if (!cancelled) setStatus("error")
        })

      return () => {
        cancelled = true
        const id = widgetIdRef.current
        widgetIdRef.current = null
        if (id !== null && window.hcaptcha) {
          try {
            window.hcaptcha.remove(id)
          } catch {
            // Already removed.
          }
        }
        if (containerRef.current) containerRef.current.innerHTML = ""
        onTokenChangeRef.current(null)
      }
    }, [])

    if (!hcaptchaEnabled) return null

    return (
      <div className="flex flex-col items-center gap-1.5" data-hcaptcha-widget>
        <div ref={containerRef} className="flex min-h-[78px] justify-center" />
        {status === "loading" && (
          <p className="text-xs text-muted-foreground">Loading the security check...</p>
        )}
        {status === "error" && (
          <p className="text-xs text-destructive text-center">
            The security check couldn't load. Please turn off any ad blocker for this site and refresh the page.
          </p>
        )}
      </div>
    )
  },
)
