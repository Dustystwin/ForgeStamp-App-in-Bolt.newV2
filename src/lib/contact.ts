/** Where people can reach ForgeStamp. A mailto link only: no form, no mailing address. */
export const SUPPORT_EMAIL = "infosupport@savvyluxeliving.com"

export function supportMailto(subject?: string): string {
  return subject ? "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent(subject) : "mailto:" + SUPPORT_EMAIL
}
