import { Component, type ErrorInfo, type ReactNode } from "react"
import { Mail, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BrandMark } from "@/components/layout/BrandMark"
import { supportMailto } from "@/lib/contact"

interface Props {
  children: ReactNode
}

interface State {
  failed: boolean
}

const VIEW_STORAGE_KEY = "wmf_view"

/**
 * Catches any crash while the app is drawing itself and shows a calm screen
 * instead of a blank page. It sits outside the rest of the app, so it only
 * uses plain links and buttons.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Stays in the browser console. Nothing is sent anywhere.
    console.error("ForgeStamp hit an unexpected error:", error, info.componentStack)
  }

  private reload = () => {
    window.location.reload()
  }

  private goHome = () => {
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, "landing")
    } catch {
      // storage unavailable: a normal reload still works
    }
    window.location.assign("/")
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div className="fs-landing flex min-h-svh flex-col items-center justify-center px-6 py-16 text-center">
        <BrandMark />
        <div className="mt-8 flex size-16 items-center justify-center rounded-3xl bg-[var(--fs-orange)]/15 text-3xl" aria-hidden="true">
          ✨
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[var(--fs-ink)] md:text-4xl">
          Oops, something went wrong.
        </h1>
        <p className="mt-3 max-w-md text-base leading-relaxed text-[var(--fs-ink)]/75">
          That was our mistake, not yours. Your account and any images you already saved are safe.
          A photo you were editing may need to be added again.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button className="fs-btn-primary min-h-11 gap-2" onClick={this.reload}>
            <RefreshCw className="size-4" />
            Try again
          </Button>
          <Button variant="outline" className="min-h-11 bg-white" onClick={this.goHome}>
            Go to the home page
          </Button>
        </div>
        <p className="mt-8 text-sm text-[var(--fs-ink)]/65">
          Still stuck?{" "}
          <a className="inline-flex items-center gap-1 font-medium underline underline-offset-2" href={supportMailto("ForgeStamp problem")}>
            <Mail className="size-3.5" />
            Email us
          </a>
        </p>
      </div>
    )
  }
}
