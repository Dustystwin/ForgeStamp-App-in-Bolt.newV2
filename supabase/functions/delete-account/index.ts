// Deletes the signed-in person's account and everything saved in it.
//
// What it removes:
//   1. Every file under {user id}/ in the private watermark-images bucket.
//   2. The sign-in account itself. The database rows (profile, saved images,
//      presets, brand kits, tracking pages and their scan counts) are removed
//      with it because they all point at the account with ON DELETE CASCADE.
//
// If any file cannot be removed the account is left alone and the person is
// told to try again, so nothing is half deleted without them knowing.
//
// Deploy from a machine logged into the Supabase CLI, only after Chantel says yes:
//   supabase functions deploy delete-account
// Leave "Verify JWT" ON (the default). The function also checks the token itself.
// It uses the built-in SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY
// settings that every function already has. Do not add the service role key anywhere else.
//
// Admin accounts are refused on purpose. Remove an admin by hand in the dashboard.
import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2"

const BUCKET = "watermark-images"
const PAGE = 100
const MAX_FILES = 20000

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

function err(msg: string, status = 400) {
  return json({ error: msg }, status)
}

/** Every file path under a folder, walking into sub folders. */
async function listAllFiles(admin: SupabaseClient, prefix: string, found: string[]): Promise<void> {
  let offset = 0
  while (found.length < MAX_FILES) {
    const { data, error } = await admin.storage.from(BUCKET).list(prefix, {
      limit: PAGE,
      offset,
      sortBy: { column: "name", order: "asc" },
    })
    if (error) throw new Error("list failed")
    if (!data || data.length === 0) return
    for (const entry of data) {
      const path = prefix + "/" + entry.name
      // Folders come back without an id. Files have one.
      if (entry.id) found.push(path)
      else await listAllFiles(admin, path, found)
    }
    if (data.length < PAGE) return
    offset += PAGE
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders })
  if (req.method !== "POST") return err("Use POST.", 405)

  try {
    const authHeader = req.headers.get("Authorization")
    if (!authHeader) return err("Please sign in again.", 401)

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!

    // Work out who is asking from their own token. The id never comes from the request body.
    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    })
    const { data: { user }, error: userErr } = await callerClient.auth.getUser()
    if (userErr || !user) return err("Please sign in again.", 401)

    let body: { confirm?: unknown } = {}
    try {
      body = await req.json()
    } catch {
      return err("Please confirm the deletion.", 400)
    }
    if (body.confirm !== "DELETE") return err("Please confirm the deletion.", 400)

    const admin = createClient(supabaseUrl, serviceKey)

    const { data: profile } = await admin
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle()
    if (profile?.is_admin) {
      return err("Admin accounts can't be deleted here. Please email us and we'll help.", 403)
    }

    // 1. Files first, so a failure leaves the account intact for another try.
    const files: string[] = []
    await listAllFiles(admin, user.id, files)
    for (let i = 0; i < files.length; i += PAGE) {
      const { error: removeErr } = await admin.storage.from(BUCKET).remove(files.slice(i, i + PAGE))
      if (removeErr) return err("We couldn't remove your saved images, so nothing was deleted. Please try again.", 500)
    }

    // 2. The account. Database rows follow through ON DELETE CASCADE.
    const { error: deleteErr } = await admin.auth.admin.deleteUser(user.id)
    if (deleteErr) return err("We couldn't finish deleting your account. Please try again or email us.", 500)

    return json({ ok: true })
  } catch {
    return err("Something went wrong, and nothing was deleted. Please try again.", 500)
  }
})
