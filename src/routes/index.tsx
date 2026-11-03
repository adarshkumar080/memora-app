import { createFileRoute } from "@tanstack/react-router";
import postcard from "@/assets/postcard.jpg";
import polaroid from "@/assets/polaroid.jpg";
import family from "@/assets/family.jpg";
import couple from "@/assets/couple.jpg";
import group from "@/assets/group.jpg";

const TITLE = "Memora — Create Memories. Together.";
const DESC =
  "A private digital scrapbook where you and the people you love can create, edit and keep memories together.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const btnPrimary =
  "inline-flex items-center justify-center rounded-full bg-electric px-7 py-3.5 font-medium text-ink transition hover:brightness-110";
const btnGhost =
  "inline-flex items-center justify-center rounded-full border border-ice/25 px-7 py-3.5 font-medium text-ice transition hover:bg-ice/10";
const eyebrow = "mb-4 text-xs uppercase tracking-[0.25em] text-electric";

const steps = [
  ["Start a scrapbook", "Pick a cover, name your album and choose who gets in. Nothing is ever public."],
  ["Invite your people", "Send a private link to a partner, best friends or the whole family."],
  ["Create together", "Add photos, notes, drawings and stickers live — then flip through it like a real book."],
];

const features = [
  ["Beautiful pages", "Compose spreads with a simple, Canva-like editor."],
  ["Edit together live", "See everyone's changes appear as they happen."],
  ["Private albums", "Invite-only. No strangers, no algorithm."],
  ["Group collaboration", "Friends, classes, trips — one shared book."],
  ["Album chat", "Talk right beside the pages you're making."],
  ["Cloud storage", "Everything saved safely online, not on your phone."],
  ["Page flipping", "Turn spreads like a real notebook."],
  ["Photos and text", "Captions, quotes, handwritten-style notes."],
  ["Drawings and stickers", "Sketch, doodle and decorate every page."],
];

const albums = [
  ["Maya & Jonas", "Two-person album · 89 memories", couple],
  ["The Okafor Family", "Group album · 6 members · 214 memories", family],
  ["The Sunday Table", "Group album · 8 members · 156 memories", group],
] as const;

const promises = [
  ["Real-time", "Live collaboration", "Edits and chat sync instantly across every device."],
  ["Private", "Privacy & security", "Only people you invite can ever open an album."],
  ["Cloud", "Safe storage", "Photos and pages are backed up online, never lost with a phone."],
  ["Templates", "Scrapbook templates", "Start from trips, birthdays, couples and more."],
];

function Index() {
  return (
    <div className="font-body text-ice">
      <section className="relative min-h-screen overflow-hidden bg-kinetic">
        <div className="absolute inset-0 bg-kinetic-glow" />
        <div className="absolute -left-16 -top-16 h-72 w-72 rounded-full bg-electric/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cool/40 blur-3xl" />

        <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-8">
          <div className="font-display text-2xl tracking-wide">MEMORA</div>
          <div className="hidden gap-8 text-sm text-ice/70 md:flex">
            <a href="#how" className="hover:text-electric">How it works</a>
            <a href="#features" className="hover:text-electric">Features</a>
            <a href="#albums" className="hover:text-electric">Albums</a>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="hidden text-sm text-ice/70 hover:text-electric sm:inline">Sign in</a>
            <a href="#" className="rounded-full bg-electric px-5 py-2 text-sm font-medium text-ink hover:brightness-110">Start free</a>
          </div>
        </nav>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-6 pb-28 pt-10 sm:px-8 lg:grid-cols-2">
          <div className="animate-fade-in">
            <p className={eyebrow}>Private · Collaborative · Yours</p>
            <h1 className="mb-6 font-display text-6xl uppercase leading-[0.9] sm:text-7xl lg:text-8xl">
              Create<br />
              <span className="text-electric">Memories.</span><br />
              Together.
            </h1>
            <p className="mb-8 max-w-md text-lg text-ice/70">{DESC}</p>
            <div className="flex flex-wrap gap-4">
              <a href="#" className={btnPrimary}>Create Your Scrapbook</a>
              <a href="#" className={btnGhost}>Join an Album</a>
            </div>
            <p className="mt-6 text-sm text-ice/40">No card needed · Invite your people in seconds</p>
          </div>

          <div className="relative mx-auto h-[420px] w-full max-w-lg">
            <div className="absolute inset-0 rotate-6 rounded-2xl border border-electric/25 bg-cool/10 backdrop-blur-sm" />
            <div className="absolute inset-0 -rotate-3 rounded-2xl border border-electric/30 bg-ice/5 backdrop-blur-sm" />
            {/* turning page */}
            <div className="absolute inset-y-6 left-1/2 w-[45%] animate-page-turn rounded-r-2xl border border-electric/20 bg-ice/10 backdrop-blur-md" />
            <div className="absolute left-8 top-4 w-64 rotate-3 animate-float rounded-2xl border border-electric/40 bg-ice/10 p-4 shadow-2xl backdrop-blur-md">
              <div className="mb-1 font-display text-xl text-electric">The Lisbon Trip</div>
              <div className="mb-3 text-xs text-ice/60">4 friends · 38 memories</div>
              <img src={postcard} alt="Handwritten postcard with dried flowers" width={944} height={704} className="aspect-[4/3] w-full rounded-lg object-cover" />
            </div>
            <div className="absolute bottom-0 right-0 w-40 -rotate-6 rounded-2xl border border-ice/20 bg-ice/5 p-3 backdrop-blur-md">
              <div className="mb-2 font-display text-sm text-electric">New memory</div>
              <div className="space-y-2">
                <div className="h-2 rounded bg-ice/20" />
                <div className="h-2 w-3/4 rounded bg-ice/15" />
              </div>
            </div>
            <div className="absolute right-6 top-24 w-32 rotate-12 rounded-xl border border-electric/30 bg-ice/10 p-2 backdrop-blur-md [animation-delay:1.5s] animate-float">
              <img src={polaroid} alt="Polaroid of two friends laughing" width={816} height={816} className="aspect-square w-full rounded object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="bg-ink px-6 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 max-w-2xl">
            <p className={eyebrow}>How it works</p>
            <h2 className="font-display text-4xl leading-none sm:text-5xl">
              A scrapbook that feels like <span className="text-electric">yours</span>, not a feed.
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map(([t, d], i) => (
              <div key={t} className="relative overflow-hidden rounded-3xl border border-electric/20 bg-cool/15 p-8 backdrop-blur-sm">
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-electric/20 blur-2xl" />
                <div className="mb-6 font-display text-5xl text-electric/30">0{i + 1}</div>
                <h3 className="mb-3 font-display text-2xl">{t}</h3>
                <p className="text-sm leading-relaxed text-ice/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="bg-ink px-6 pb-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className={eyebrow}>Features</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([t, d]) => (
              <div key={t} className="rounded-2xl border border-ice/10 bg-cool/10 p-6 transition hover:border-electric/40">
                <h3 className="font-display text-xl tracking-wide">{t}</h3>
                <p className="mt-1 text-sm text-ice/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="albums" className="bg-ink px-6 pb-24 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className={eyebrow}>Two-person & group albums</p>
          <div className="grid gap-6 sm:grid-cols-3">
            {albums.map(([t, d, img]) => (
              <div key={t} className="rounded-2xl border border-electric/20 bg-cool/10 p-5">
                <div className="mb-1 font-display text-xl">{t}</div>
                <div className="mb-4 text-sm text-ice/50">{d}</div>
                <img src={img} alt={t} loading="lazy" width={1024} height={768} className="aspect-[4/3] w-full rounded-lg object-cover" />
              </div>
            ))}
          </div>
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map(([k, t, d]) => (
              <div key={t} className="rounded-2xl border border-ice/10 p-6">
                <p className="text-xs uppercase tracking-[0.25em] text-electric">{k}</p>
                <h3 className="mt-3 font-display text-xl">{t}</h3>
                <p className="mt-2 text-sm text-ice/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-kinetic px-6 py-24 text-center sm:px-8">
        <div className="absolute inset-0 bg-kinetic-glow" />
        <div className="relative z-10 mx-auto max-w-3xl">
          <h2 className="mb-6 font-display text-5xl leading-[0.95] sm:text-6xl">Start collecting<br />what matters.</h2>
          <p className="mb-8 text-ice/70">Free for your first album. No ads, no data sales, no feeds.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#" className={btnPrimary}>Create Your Scrapbook</a>
            <a href="#" className={btnGhost}>Join an Album</a>
          </div>
        </div>
      </section>

      <footer className="border-t border-ice/10 bg-ink px-6 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="font-display text-xl">MEMORA</div>
          <p className="text-sm text-ice/40">Private memories for the people who matter.</p>
          <div className="flex gap-6 text-sm text-ice/50">
            <a href="#" className="hover:text-electric">Privacy</a>
            <a href="#" className="hover:text-electric">Terms</a>
            <a href="#" className="hover:text-electric">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
