import { useCallback, useEffect, useState } from "react"
import { ArrowLeft, Download, FileArchive, FileJson, Loader as Loader2, Mail, ShieldAlert, Trash2, UserRound } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useAuth } from "@/context/AuthContext"
import { useNavigation } from "@/App"
import { downloadBlob } from "@/lib/batch-export"
import { supportMailto } from "@/lib/contact"
import { effectivePlan, planName } from "@/lib/plans"
import {
  accountExportBlob,
  buildAccountExport,
  buildImagesZip,
  DELETE_CONFIRM_WORD,
  deleteMyAccount,
  loadSavedImages,
} from "@/lib/account-data"

export function AccountPage() {
  const { session, profile, signOut } = useAuth()
  const { navigateTo, openLegalPage } = useNavigation()
  const [busy, setBusy] = useState<"data" | "images" | null>(null)
  const [progress, setProgress] = useState<string | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [typed, setTyped] = useState("")
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  useEffect(() => {
    if (!session) navigateTo("landing")
  }, [session, navigateTo])

  const downloadData = useCallback(async () => {
    if (!profile) return
    setBusy("data")
    try {
      const data = await buildAccountExport(profile)
      downloadBlob(accountExportBlob(data), "forgestamp-my-data.json")
      toast.success("Your information was downloaded.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn't prepare your information. Please try again.")
    } finally {
      setBusy(null)
    }
  }, [profile])

  const downloadImages = useCallback(async () => {
    setBusy("images")
    setProgress(null)
    try {
      const images = await loadSavedImages()
      if (images.length === 0) {
        toast.info("You don't have any saved images yet.")
        return
      }
      const { blob, skipped } = await buildImagesZip(images, ({ done, total }) =>
        setProgress("Packing image " + done + " of " + total + "..."),
      )
      downloadBlob(blob, "forgestamp-my-images.zip")
      if (skipped > 0) {
        toast.warning(skipped + " saved image(s) could not be read and were left out.")
      } else {
        toast.success("Your images were downloaded.")
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn't pack your images. Please try again.")
    } finally {
      setBusy(null)
      setProgress(null)
    }
  }, [])

  const confirmed = typed.trim().toUpperCase() === DELETE_CONFIRM_WORD

  const closeDialog = () => {
    if (deleting) return
    setConfirmOpen(false)
    setTyped("")
    setDeleteError(null)
  }

  const deleteAccount = async () => {
    if (!confirmed || deleting) return
    setDeleting(true)
    setDeleteError(null)
    const result = await deleteMyAccount()
    setDeleting(false)
    if (!result.ok) {
      setDeleteError(result.message)
      return
    }
    setConfirmOpen(false)
    setTyped("")
    await signOut()
    navigateTo("landing")
    toast.success("Your account and saved images have been deleted.")
  }

  if (!session || !profile) return null

  const plan = effectivePlan(profile.tier, profile.is_admin)

  return (
    <div className="fs-landing min-h-svh">
      <header className="sticky top-0 z-40 border-b border-black/5 bg-[var(--fs-cream)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4 md:px-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigateTo("landing")}
            className="-ml-2 gap-1.5 text-[var(--fs-ink)]/70 hover:text-[var(--fs-ink)]"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-[var(--fs-orange)]/15">
            <UserRound className="size-5 text-[var(--fs-orange-deep)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--fs-ink)]">My account</h1>
            <p className="text-sm text-[var(--fs-ink)]/70">
              {profile.email} &middot; {profile.is_admin ? "Admin" : planName(plan)} plan
            </p>
          </div>
        </div>

        <section className="mt-8 rounded-2xl border border-black/5 bg-white px-5 py-5 shadow-sm md:px-6">
          <h2 className="text-lg font-semibold text-[var(--fs-ink)]">Take your things with you</h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--fs-ink)]/75">
            Download a copy of what ForgeStamp keeps for you. It is yours any time you want it.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-black/5 bg-[var(--fs-cream)] p-4">
              <FileJson className="size-5 text-[var(--fs-orange-deep)]" />
              <p className="mt-2 text-sm font-semibold text-[var(--fs-ink)]">My information</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fs-ink)]/70">
                Your account details, saved image list, presets, and brand kits in one file.
              </p>
              <Button
                className="fs-btn-primary mt-3 min-h-10 gap-2"
                size="sm"
                onClick={downloadData}
                disabled={busy !== null}
              >
                {busy === "data" ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                Download my information
              </Button>
            </div>

            <div className="rounded-xl border border-black/5 bg-[var(--fs-cream)] p-4">
              <FileArchive className="size-5 text-[var(--fs-orange-deep)]" />
              <p className="mt-2 text-sm font-semibold text-[var(--fs-ink)]">My saved images</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fs-ink)]/70">
                A ZIP with every saved image and the original photo you uploaded. Big libraries can take a minute.
              </p>
              <Button
                className="fs-btn-primary mt-3 min-h-10 gap-2"
                size="sm"
                onClick={downloadImages}
                disabled={busy !== null}
              >
                {busy === "images" ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
                {busy === "images" && progress ? progress : "Download my images"}
              </Button>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-destructive/25 bg-white px-5 py-5 shadow-sm md:px-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[var(--fs-ink)]">
            <ShieldAlert className="size-5 text-destructive" />
            Delete my account
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--fs-ink)]/75">
            This permanently removes your account and everything saved in it: your saved images and the originals,
            your presets, brand kits, and any tracking page. It cannot be undone, and we cannot bring it back.
            Download your things first if you want to keep them.
          </p>
          <Button
            variant="outline"
            className="mt-4 min-h-10 gap-2 border-destructive/40 text-destructive hover:bg-destructive/5 hover:text-destructive"
            onClick={() => setConfirmOpen(true)}
          >
            <Trash2 className="size-4" />
            Delete my account
          </Button>
        </section>

        <p className="mt-6 text-sm text-[var(--fs-ink)]/70">
          Questions about your information? Read the{" "}
          <button type="button" className="font-medium underline underline-offset-2" onClick={() => openLegalPage("privacy")}>
            Privacy Policy
          </button>{" "}
          or{" "}
          <a className="font-medium underline underline-offset-2" href={supportMailto("ForgeStamp account question")}>
            <Mail className="mr-1 inline size-3.5" />
            email us
          </a>
          .
        </p>
      </main>

      <AlertDialog open={confirmOpen} onOpenChange={(open) => { if (!open) closeDialog() }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account for good?</AlertDialogTitle>
            <AlertDialogDescription>
              Your saved images, originals, presets, brand kits, and tracking page will be removed forever.
              To confirm, type <strong>{DELETE_CONFIRM_WORD}</strong> below.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            placeholder={DELETE_CONFIRM_WORD}
            aria-label={"Type " + DELETE_CONFIRM_WORD + " to confirm"}
            autoComplete="off"
            disabled={deleting}
          />
          {deleteError && (
            <p role="alert" className="text-sm text-destructive">
              {deleteError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Keep my account</AlertDialogCancel>
            <Button variant="destructive" disabled={!confirmed || deleting} onClick={deleteAccount} className="gap-2">
              {deleting && <Loader2 className="size-4 animate-spin" />}
              {deleting ? "Deleting..." : "Delete everything"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
