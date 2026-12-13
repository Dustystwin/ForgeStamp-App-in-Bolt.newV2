import { ArrowLeft, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useNavigation } from "@/App"
import { SUPPORT_EMAIL, supportMailto } from "@/lib/contact"

/** A block inside a section: a paragraph, or a short bulleted list. */
type Block = string | { list: readonly string[] }

interface LegalSection {
  heading: string
  blocks: readonly Block[]
}

interface PageContent {
  title: string
  intro: string
  /** Shown under the title on policy pages. Left out on Contact and Help. */
  updated?: string
  sections: readonly LegalSection[]
  /** Show the big "Email us" button under the intro. */
  emailButton?: boolean
}

const UPDATED = "December 12, 2026"

export const LEGAL_PAGES = {
  privacy: {
    title: "Privacy Policy",
    intro:
      "ForgeStamp is a free watermarking app from Savvy Luxe Studios. This page explains, in plain words, what we keep, why we keep it, and how you can ask us to remove it.",
    updated: UPDATED,
    sections: [
      {
        heading: "Using ForgeStamp without an account",
        blocks: [
          "You can try the editor without signing up. Your photo is watermarked right in your browser. It is not uploaded to us, and we do not keep a copy.",
        ],
      },
      {
        heading: "What we keep when you have an account",
        blocks: [
          { list: [
            "Your email address, so you can sign in and so we can send account emails such as the confirmation link and password resets.",
            "Your password, which is scrambled by our sign-in service. We cannot read it.",
            "Your plan. ForgeStamp is free right now, and Spark and Forge are not for sale yet.",
            "Images you choose to save. We store the photo you uploaded and the finished watermarked image, plus the watermark settings you used, so you can open them again in My Images.",
            "Things you save on purpose, such as watermark looks (presets) and brand kits.",
            "Forge tracking pages, if you make one: the shop link, contact line, and social handles you type in, and a simple count of how many times its QR code was opened.",
          ] },
          "We do not sell your information. We do not show ads. We do not look through your photos, and we do not use them to train anything.",
        ],
      },
      {
        heading: "Where your images live",
        blocks: [
          "Saved images are kept in private storage with our database provider, Supabase. Each account can only open its own files. They are never put on a public web address.",
          "How long we keep them depends on the plan: 30 days on Free, 180 days on Spark, and until you delete them on Forge. After that time, saved images are removed automatically.",
        ],
      },
      {
        heading: "The companies that help us run ForgeStamp",
        blocks: [
          "We use a few trusted services to make the app work. They handle your information only to do their job.",
          { list: [
            "Supabase: sign-in, the database, and private image storage.",
            "Resend: sends our account emails.",
            "Bolt: hosts the ForgeStamp website.",
            "Google Fonts: the fonts you see in the app load from Google.",
            "Have I Been Pwned: when you choose a password, we check it against a list of leaked passwords. Only a small scrambled piece of it is sent, never the password itself or your email.",
          ] },
        ],
      },
      {
        heading: "Cookies and similar storage",
        blocks: [
          "ForgeStamp keeps small bits of information in your browser so the app works: whether you are signed in, which page you were on, and a few of your editor choices. When someone opens a Forge tracking page, a random code is saved in their browser so one person is not counted many times in a row. We do not use advertising cookies.",
          "At the moment ForgeStamp does not use website analytics. If that ever changes, we will say so here first.",
        ],
      },
      {
        heading: "Your choices",
        blocks: [
          { list: [
            "Delete a saved image any time from My Images.",
            "Download a copy of your information and your saved images, or delete your whole account and everything saved in it, from My Account in the account menu.",
            "Prefer to ask us? Email infosupport@savvyluxeliving.com and we will do it for you.",
          ] },
          "We answer privacy requests within 30 days. We may ask you to write from the email on your account so we know it is really you.",
        ],
      },
      {
        heading: "Children",
        blocks: [
          "ForgeStamp is not meant for children under 13, and we do not knowingly collect information from them. If you think a child has made an account, email us and we will remove it.",
        ],
      },
      {
        heading: "Changes to this page",
        blocks: [
          "If we change how we handle your information, we will update this page and the date at the top. If a change is a big one, we will tell account holders by email.",
        ],
      },
      {
        heading: "Questions",
        blocks: ["Email infosupport@savvyluxeliving.com and a real person will write back."],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    intro:
      "These are the simple ground rules for using ForgeStamp, a watermarking app from Savvy Luxe Studios. By using the app or making an account, you agree to them.",
    updated: UPDATED,
    sections: [
      {
        heading: "ForgeStamp is free right now",
        blocks: [
          "Every feature you can use today is free. The Spark and Forge plans are not for sale, nothing in the app charges a card, and using ForgeStamp will never start a subscription by accident. If paid plans are offered one day, we will explain the price clearly before you are asked to pay anything.",
        ],
      },
      {
        heading: "Your photos stay yours",
        blocks: [
          "You keep all rights to the photos and artwork you upload and to the watermarked images you make. We only store and process them so the app can work for you.",
          "Please only upload things you own or have permission to use. You are responsible for what you upload and for how you use your finished images.",
        ],
      },
      {
        heading: "Please use ForgeStamp kindly",
        blocks: [
          { list: [
            "Do not upload anything illegal, harmful, or that belongs to someone else without permission.",
            "Do not use ForgeStamp to remove or cover up someone else's watermark or credit.",
            "Do not try to break, overload, or get around the limits of the app or other people's accounts.",
            "Keep your password private. You are responsible for what happens on your account.",
          ] },
          "If an account is used for harm or breaks these rules, we may pause or close it.",
        ],
      },
      {
        heading: "Limits on saving",
        blocks: [
          "Saved images are kept for a limited time and up to a limited size, depending on your plan. The Help page lists the numbers. Please keep your own copy of anything important. Saving in ForgeStamp is a convenience, not a backup.",
        ],
      },
      {
        heading: "A watermark helps, but it is not a guarantee",
        blocks: [
          "A watermark makes it harder to reuse your photos without credit, but nothing can fully stop someone from copying an image. ForgeStamp cannot promise that a watermark will prevent or prove misuse.",
        ],
      },
      {
        heading: "The app as it is",
        blocks: [
          "We work hard to keep ForgeStamp running and your saved images safe, but the app is provided as it is, without promises that it will always be available or free of mistakes. To the extent the law allows, Savvy Luxe Studios is not responsible for lost images, lost income, or other indirect losses that come from using the app.",
          "We may change, add, or remove features, or end the service. If we do, we will try to give account holders notice by email first.",
        ],
      },
      {
        heading: "Ending your account",
        blocks: [
          "You can stop using ForgeStamp at any time. You can delete your account and everything saved in it yourself from My Account in the account menu, or email infosupport@savvyluxeliving.com.",
        ],
      },
      {
        heading: "Changes and questions",
        blocks: [
          "We may update these terms. The date at the top shows the latest version, and continuing to use ForgeStamp after a change means you accept it. Questions? Email infosupport@savvyluxeliving.com.",
        ],
      },
    ],
  },
  contact: {
    title: "Contact",
    intro:
      "Questions, ideas, or something not working? Send us an email and a real person will write back.",
    emailButton: true,
    sections: [
      {
        heading: "What you can write to us about",
        blocks: [
          { list: [
            "Help with signing in, your saved images, or a watermark that does not look right.",
            "A privacy request, such as a copy of your information or deleting your account. We answer these within 30 days.",
            "A bug, a feature idea, or something you love.",
          ] },
        ],
      },
      {
        heading: "Helpful details to include",
        blocks: [
          "If something is not working, tell us what you were doing, which device and browser you use, and what you expected to happen. Please do not send passwords. For privacy requests, write from the email address on your account.",
        ],
      },
      {
        heading: "Good to know",
        blocks: [
          "ForgeStamp is free right now, and the Spark and Forge plans are not for sale yet, so there is nothing to buy or cancel.",
        ],
      },
    ],
  },
  help: {
    title: "Help",
    intro:
      "Everything you need to get your first watermark done, plus answers to the questions we hear most.",
    sections: [
      {
        heading: "Make your first watermark",
        blocks: [
          { list: [
            "Open the editor and add a photo. PNG, JPG, and WebP files work, up to 15 MB each.",
            "Choose a text, logo, or QR watermark and type your words, such as @yourhandle.",
            "Pick where it goes, or choose a pattern to repeat it across the photo, and watch the live preview.",
            "Download your finished image. You do not need an account to try the editor.",
          ] },
        ],
      },
      {
        heading: "What each plan includes",
        blocks: [
          "ForgeStamp is free to use today. Spark and Forge are shown so you can see where the app is going, but they are not for sale and there is no checkout.",
          { list: [
            "Free: text, logo, and QR watermarks, patterns, a text outline, a copyright mark, a date stamp, crop and rotate, and starter looks. PNG downloads at the photo's original size, up to 3 photos at once as a ZIP, and up to 20 saved images kept for 30 days.",
            "Spark adds: premium fonts and colors, drop shadow, a signature watermark, JPG and WebP with a quality slider, smaller export sizes, 10 saved presets, up to 25 photos at once, and up to 100 saved images kept for 180 days.",
            "Forge adds: up to 200 saved presets, up to 50 photos at once, photo tracking pages for QR codes, and saved images that stay until you delete them.",
          ] },
        ],
      },
      {
        heading: "Accounts and saved images",
        blocks: [
          { list: [
            "Make a free account with your email. We send a confirmation link; if you do not see it, check your spam folder.",
            "Forgot your password? Use Forgot password on the sign-in window and we will email you a link.",
            "Saved images appear in My Images, where you can download, edit again, or delete them. Each account can store up to 500 MB.",
            "Want a copy of your information, or your account removed? Open My Account in the account menu to download your things or delete your account. You can also contact us.",
          ] },
        ],
      },
      {
        heading: "If something is not working",
        blocks: [
          { list: [
            "My photo will not upload: check that it is a PNG, JPG, or WebP and smaller than 15 MB.",
            "My download did not start: try again, and allow downloads for this site in your browser.",
            "I cannot save any more images: you may have reached your plan's limit or the 500 MB of space. Delete some in My Images to make room.",
            "A page looks stuck: refresh the page. Your account and saved images are not affected.",
          ] },
          "Still stuck? Email us from the Contact page and we will help.",
        ],
      },
    ],
  },
} as const satisfies Record<string, PageContent>

export type LegalPageId = keyof typeof LEGAL_PAGES

function renderBlock(block: Block, key: string) {
  if (typeof block === "string") {
    return (
      <p key={key} className="text-sm leading-relaxed text-[var(--fs-ink)]/80 md:text-base">
        {block}
      </p>
    )
  }
  return (
    <ul key={key} className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--fs-ink)]/80 marker:text-[var(--fs-orange)] md:text-base">
      {block.list.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

export function LegalPage({ page }: { page: LegalPageId }) {
  const { navigateTo } = useNavigation()
  const content: PageContent = LEGAL_PAGES[page]

  return (
    <section className="fs-surface-cream px-4 py-16 md:px-6 md:py-20">
      <div className="mx-auto max-w-3xl">
        <Button
          variant="ghost"
          className="mb-6 -ml-2 text-[var(--fs-ink)]/70 hover:text-[var(--fs-ink)]"
          onClick={() => navigateTo("landing")}
        >
          <ArrowLeft className="size-4" />
          Back to ForgeStamp
        </Button>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--fs-ink)] md:text-4xl">
          {content.title}
        </h1>
        {content.updated && (
          <p className="mt-2 text-sm text-[var(--fs-ink)]/60">Last updated {content.updated}</p>
        )}
        <p className="mt-4 text-base leading-relaxed text-[var(--fs-ink)]/80 md:text-lg">
          {content.intro}
        </p>

        {content.emailButton && (
          <div className="mt-6">
            <Button asChild className="fs-btn-primary min-h-11 gap-2">
              <a href={supportMailto("ForgeStamp question")}>
                <Mail className="size-4" />
                Email us
              </a>
            </Button>
            <p className="mt-3 text-sm text-[var(--fs-ink)]/70">
              Or write to{" "}
              <a className="font-medium underline underline-offset-2" href={supportMailto()}>
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>
        )}

        <div className="mt-10 space-y-6">
          {content.sections.map((section) => (
            <section key={section.heading} className="rounded-2xl border border-black/5 bg-white px-5 py-5 shadow-sm md:px-6">
              <h2 className="text-lg font-semibold text-[var(--fs-ink)] md:text-xl">{section.heading}</h2>
              <div className="mt-3 space-y-3">
                {section.blocks.map((block, index) => renderBlock(block, section.heading + "-" + index))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}
