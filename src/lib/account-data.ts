import { Zip, ZipPassThrough } from "fflate"
import { supabase } from "@/lib/supabase"
import { normalizeTier, planName } from "@/lib/plans"
import { savedDownloadName } from "@/lib/save-messages"
import type { Profile, StoredImage } from "@/lib/supabase"

const BUCKET = "watermark-images"

/** The email the account was made with is the only identifier in the export. No ids, no keys. */
export interface AccountExport {
  app: "ForgeStamp"
  exportedAt: string
  account: { email: string; plan: string; joined: string }
  savedImages: {
    filename: string
    savedAt: string
    expiresAt: string
    sizeBytes: number
    settings: Record<string, unknown>
  }[]
  presets: { name: string; settings: Record<string, unknown>; createdAt: string }[]
  brandKits: Record<string, unknown>[]
  trackingPages: Record<string, unknown>[]
}

/** A table that is not set up yet (or not allowed) just gives an empty list. */
async function optionalRows(table: string, columns: string): Promise<Record<string, unknown>[]> {
  const { data, error } = await supabase.from(table).select(columns)
  if (error || !data) return []
  return data as unknown as Record<string, unknown>[]
}

export async function loadSavedImages(): Promise<StoredImage[]> {
  const { data, error } = await supabase
    .from("images")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw new Error("We couldn't read your saved images. Please try again.")
  return (data as StoredImage[]) ?? []
}

export async function buildAccountExport(profile: Profile): Promise<AccountExport> {
  const [images, presets, kits, pages] = await Promise.all([
    loadSavedImages(),
    optionalRows("watermark_presets", "name, settings, created_at"),
    optionalRows("brand_kits", "name, fonts, colors, handles, website, created_at"),
    optionalRows("track_pages", "slug, shop_url, contact, socials, created_at"),
  ])
  return {
    app: "ForgeStamp",
    exportedAt: new Date().toISOString(),
    account: {
      email: profile.email,
      plan: planName(normalizeTier(profile.tier)),
      joined: profile.created_at,
    },
    savedImages: images.map((image) => ({
      filename: image.filename,
      savedAt: image.created_at,
      expiresAt: image.expires_at,
      sizeBytes: Number(image.total_size) || 0,
      settings: image.settings ?? {},
    })),
    presets: presets.map((row) => ({
      name: String(row.name ?? ""),
      settings: (row.settings as Record<string, unknown>) ?? {},
      createdAt: String(row.created_at ?? ""),
    })),
    brandKits: kits,
    trackingPages: pages,
  }
}

export function accountExportBlob(data: AccountExport): Blob {
  return new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
}

async function fetchStored(path: string): Promise<Uint8Array | null> {
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 120)
  if (error || !data?.signedUrl) return null
  const response = await fetch(data.signedUrl)
  if (!response.ok) return null
  return new Uint8Array(await response.arrayBuffer())
}

function entryName(folder: string, index: number, name: string): string {
  return folder + "/" + String(index + 1).padStart(3, "0") + "-" + name
}

function originalName(image: StoredImage): string {
  const ext = image.original_path.split(".").pop()?.toLowerCase()
  const stem = image.filename.replace(/\.(png|jpe?g|webp)$/i, "")
  const safe = stem.replace(/[\\/:*?"<>|]+/g, "-").replace(/^\.+/, "") || "forgestamp-image"
  return safe + "-original." + (ext && /^[a-z0-9]{2,5}$/.test(ext) ? ext : "png")
}

export interface ZipProgress {
  done: number
  total: number
}

/**
 * Every saved image, as the watermarked copy and the original you uploaded.
 * Images are already compressed, so they are stored as they are.
 */
export async function buildImagesZip(
  images: StoredImage[],
  onProgress?: (progress: ZipProgress) => void,
): Promise<{ blob: Blob; skipped: number }> {
  const chunks: Uint8Array[] = []
  let failure: Error | null = null
  const zip = new Zip((error, chunk) => {
    if (error) failure = error
    else chunks.push(chunk)
  })
  let skipped = 0
  for (let index = 0; index < images.length; index++) {
    const image = images[index]
    const [finished, original] = await Promise.all([
      fetchStored(image.output_path),
      fetchStored(image.original_path),
    ])
    if (!finished && !original) skipped++
    if (finished) {
      const file = new ZipPassThrough(entryName("watermarked", index, savedDownloadName(image.filename, image.output_path)))
      zip.add(file)
      file.push(finished, true)
    }
    if (original) {
      const file = new ZipPassThrough(entryName("originals", index, originalName(image)))
      zip.add(file)
      file.push(original, true)
    }
    onProgress?.({ done: index + 1, total: images.length })
  }
  zip.end()
  if (failure) throw failure
  return { blob: new Blob(chunks as BlobPart[], { type: "application/zip" }), skipped }
}

export const DELETE_CONFIRM_WORD = "DELETE"

export type DeleteAccountResult = { ok: true } | { ok: false; message: string }

/** Asks the delete-account function to remove the signed-in account and everything saved in it. */
export async function deleteMyAccount(): Promise<DeleteAccountResult> {
  const { data, error } = await supabase.functions.invoke("delete-account", {
    body: { confirm: DELETE_CONFIRM_WORD },
  })
  if (error) {
    let message = ""
    const context = (error as { context?: unknown }).context
    if (context instanceof Response) {
      try {
        const body = await context.clone().json()
        if (body && typeof body.error === "string") message = body.error
      } catch {
        // fall through to the calm default below
      }
    }
    return {
      ok: false,
      message: message || "We couldn't delete your account just now. Nothing was removed, so you can try again or email us.",
    }
  }
  if (!data || (data as { ok?: boolean }).ok !== true) {
    return { ok: false, message: "We couldn't confirm the deletion. Please try again or email us." }
  }
  return { ok: true }
}
