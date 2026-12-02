import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPublicNews, fetchReleases, submitSupportRequest } from "@/lib/content";
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Box,
  Brush,
  Check,
  ChevronRight,
  CircleHelp,
  Code2,
  Cpu,
  Expand,
  ExternalLink,
  Github,
  ImagePlus,
  Info,
  Instagram,
  Layers3,
  LockKeyhole,
  Menu,
  Monitor,
  MousePointer2,
  ScanLine,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { NebulaDialog } from "@/components/nebula-dialog";
import { platforms, releaseHistory, windowsDownloadUrl } from "@/lib/nebula-data";
import hero from "@/assets/hero.jpg.asset.json";
import icon from "@/assets/icon.png.asset.json";
import splash from "@/assets/splash.jpg.asset.json";
import desktop from "@/assets/workspace.png.asset.json";
import poster from "@/assets/poster.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nebula Kit — The asset store for freelancers" },
      {
        name: "description",
        content:
          "Free, open-source colours, gradients, brushes and templates with local AI upscaling, healing and image extension. Download Nebula Kit for Windows.",
      },
      { property: "og:title", content: "Nebula Kit — Your creative tools, locally" },
      {
        property: "og:description",
        content:
          "The asset store for freelancers, on your own computer. Free software, local AI, no uploads.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navigation = ["Features", "Versions", "Install", "Support", "About"];
const features = [
  {
    title: "Asset library",
    icon: Layers3,
    text: "Colours, gradients, combos, brushes and templates. Sorted into palettes and categories you can change.",
  },
  {
    title: "Local AI upscaling",
    icon: Sparkles,
    text: "Real-ESRGAN runs on your own machine. Models download once, then work completely offline.",
  },
  {
    title: "Healing & extension",
    icon: ScanLine,
    text: "Clean up with a healing brush. Extend to a new aspect ratio, with your picture right where you want it.",
  },
  {
    title: "Works with your hardware",
    icon: Cpu,
    text: "Detects your PC and recommends models that fit. No dedicated GPU? CPU-only machines are supported.",
  },
  {
    title: "Desktop integration",
    icon: MousePointer2,
    text: "Optional right-click actions in Windows Explorer. A desktop icon, a Start menu entry and a clean uninstall.",
  },
  {
    title: "Transparent logs",
    icon: Terminal,
    text: "Know what happens behind the scenes. Export a log and send it along with your bug report.",
  },
];
function WindowsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="platform-icon">
      <path
        fill="currentColor"
        d="M2 4.4 10.5 3.2v8.1H2Zm9.7-1.4L22 1.5v9.8H11.7ZM2 12.5h8.5v8.1L2 19.4Zm9.7 0H22v10l-10.3-1.5Z"
      />
    </svg>
  );
}
function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="platform-icon">
      <path
        fill="currentColor"
        d="M16.4 1.5c.2 1.6-.5 3.2-1.5 4.2-1 .9-2.4 1.5-3.8 1.4-.2-1.6.5-3.1 1.5-4.1 1-1 2.5-1.6 3.8-1.5ZM19.8 17.4c-.5 1.1-.8 1.6-1.4 2.6-.9 1.4-2.2 3.1-3.8 3.1-1.4 0-1.7-.9-3.6-.9s-2.3.9-3.7.9c-1.5.1-2.8-1.5-3.7-2.9C1 16.3.4 11.1 2.1 8.5c1.2-1.8 3-2.7 4.8-2.7 1.6 0 2.7.9 4 1 1.2 0 2.2-1 4-1 1.4 0 2.9.8 4 2.1-3.5 1.9-3.2 7 .9 9.5Z"
        transform="translate(1 -1) scale(.94)"
      />
    </svg>
  );
}
function LinuxIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="platform-icon">
      <path
        d="M8 11c-1-7 0-9 4-9s5 2 4 9c3 3 4 5 3 8l-4 1H9l-4-1c-1-3 0-5 3-8Z"
        fill="currentColor"
      />
      <ellipse cx="12" cy="15" rx="4" ry="5" fill="var(--card)" />
      <circle cx="10" cy="7" r="1" fill="var(--card)" />
      <circle cx="14" cy="7" r="1" fill="var(--card)" />
      <path d="m10 9 2-1 2 1-2 2Z" fill="var(--warning)" />
      <path d="m4 19 4-1 2 4H3Zm16 0-4-1-2 4h7Z" fill="var(--warning)" />
    </svg>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function Index() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [formNotice, setFormNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { data: news = [] } = useQuery({ queryKey: ["news"], queryFn: fetchPublicNews });
  const { data: releases = [] } = useQuery({ queryKey: ["releases"], queryFn: fetchReleases });
  const windowsUrl =
    releases.find((r) => r.platform === "windows" && r.status === "available" && r.url)?.url ??
    windowsDownloadUrl;

  async function submitSupport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const telegram = String(data.get("telegram") ?? "").trim();
    const instagram = String(data.get("instagram") ?? "").trim();
    if (!telegram && !instagram) {
      setFormNotice("Add at least one username so we can reach you.");
      return;
    }
    setSubmitting(true);
    try {
      await submitSupportRequest({ token, telegram, instagram, message });
      form.reset();
      setToken("");
      setMessage("");
      setFormNotice("Thank you. Your request was sent. We'll reply on Telegram or Instagram.");
    } catch {
      setFormNotice("Something went wrong. Please try again, or contact @Galarx on Telegram.");
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:p-3"
      >
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-container header-inner">
          <a className="brand" href="#" aria-label="Nebula Kit home">
            <img src={icon.url} alt="" />
            Nebula Kit
          </a>
          <nav aria-label="Main navigation" className="desktop-nav">
            {navigation.map((item) => (
              <a key={item} className="nav-link" href={`#${item.toLowerCase()}`}>
                {item}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild variant="hero" className="h-9 px-4 text-[11px]">
              <a href={windowsUrl} download>
                <ArrowDownToLine />
                Download
              </a>
            </Button>
            <Button
              className="mobile-menu-toggle"
              variant="ghost"
              size="icon"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile navigation" className="mobile-nav">
            {navigation.map((item) => (
              <a
                key={item}
                className="nav-link"
                href={`#${item.toLowerCase()}`}
                onClick={() => setMenuOpen(false)}
              >
                {item}
              </a>
            ))}
          </nav>
        )}
      </header>
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <img className="hero-art" src={hero.url} alt="" fetchPriority="high" />
          <div className="site-container hero-inner">
            <div className="eyebrow">Free. Open source. Yours.</div>
            <h1 id="hero-title">
              The asset store
              <br />
              for freelancers,
              <br />
              <span>on your own computer.</span>
            </h1>
            <p className="hero-copy">
              Colours, gradients, combos, brushes and templates in one place, with local AI tools
              for upscaling, healing and extending images. Nothing is uploaded to a server.
            </p>
            <div className="hero-actions">
              <Button asChild variant="hero" className="h-12 px-6 text-xs">
                <a href={windowsUrl} download>
                  <ArrowDownToLine />
                  Download beta 1.2
                  <ArrowRight />
                </a>
              </Button>
              <Button asChild variant="quiet" className="h-12 px-6 text-xs">
                <a href="https://t.me/Galarx" target="_blank" rel="noreferrer">
                  Help center
                  <ArrowUpRight />
                </a>
              </Button>
            </div>
            <div className="hero-status">
              <span className="status-dot" />
              Version 1.2 beta<span>·</span>GNU GPL v3<span>·</span>Windows 10 and 11
            </div>
            <div className="hero-bottom">
              <span>
                <LockKeyhole />
                100% local processing
              </span>
              <span>
                <Code2 />
                Open-source by design
              </span>
              <span>
                <Check />
                Free, always
              </span>
            </div>
          </div>
        </section>
        <section className="section compact">
          <div className="site-container">
            <div className="section-head mb-3">
              <div>
                <div className="eyebrow">From the studio</div>
                <h2>Latest updates</h2>
              </div>
              <a className="text-link" href="https://t.me/Galarx" target="_blank" rel="noreferrer">
                Follow on Telegram
                <ArrowUpRight />
              </a>
            </div>
            {news.length === 0 ? (
              <div className="news-empty">
                <Send />
                <p>
                  No news yet. Follow{" "}
                  <a href="https://t.me/Galarx" className="text-foreground">
                    @Galarx
                  </a>{" "}
                  on Telegram for updates.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {news.map((item) => (
                  <article key={item.id} className="py-6">
                    <time className="text-[10px] text-muted-foreground">
                      {formatDate(item.created_at)}
                    </time>
                    <h3 className="mt-2 text-xl">{item.title}</h3>
                    <p className="mt-3 whitespace-pre-line text-[13px] text-muted-foreground">
                      {item.body}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
        <section className="section" id="download">
          <div className="site-container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Start creating</div>
                <h2>Choose your version.</h2>
                <p className="section-description">
                  One creative toolkit. A home on your favourite platform.
                </p>
              </div>
              <span className="pill primary">LATEST RELEASE · 1.2 BETA</span>
            </div>
            <div className="platform-grid">
              {platforms.map((platform) => (
                <article
                  className={`platform-card ${platform.available ? "available" : ""}`}
                  key={platform.id}
                >
                  <div className="flex items-start justify-between">
                    {platform.id === "windows" ? (
                      <WindowsIcon />
                    ) : platform.id === "macos" ? (
                      <AppleIcon />
                    ) : platform.id === "linux" ? (
                      <LinuxIcon />
                    ) : (
                      <Monitor className="platform-icon" />
                    )}
                    {platform.available && <span className="pill primary mt-0">READY TO GO</span>}
                  </div>
                  <h3>{platform.name}</h3>
                  <span className={`pill ${platform.available ? "success" : ""}`}>
                    {platform.available && <span className="status-dot" />}
                    {platform.status}
                  </span>
                  <div className="release-version">
                    {platform.version}
                    <span className="ml-2 font-sans text-[10px] text-muted-foreground">
                      {platform.available ? "beta" : platform.id === "macos" ? "stable" : ""}
                    </span>
                  </div>
                  <div className="platform-details">
                    <p>{platform.detail}</p>
                    <p>{platform.size}</p>
                  </div>
                  {platform.available && (platform.id === "windows" ? windowsUrl : platform.downloadUrl) ? (
                    <Button asChild variant="hero" className="download-action text-[11px]">
                      <a href={(platform.id === "windows" ? windowsUrl : platform.downloadUrl)} download aria-label="Download for Windows">
                        <ArrowDownToLine />
                        Download for Windows
                      </a>
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      disabled
                      className="download-action text-[11px]"
                      aria-label={`${platform.name}: Not available yet`}
                    >
                      Not available yet
                    </Button>
                  )}
                  <p className="platform-helper">
                    {platform.available ? "NebulaKit-beta-v1.2-setup.exe" : "Announced on Telegram"}
                  </p>
                </article>
              ))}
            </div>
            <p className="download-footnote">
              <ShieldCheck />
              The Windows installer adds a desktop icon, a Start menu entry and a normal uninstall
              entry. No subscriptions. No account required.
            </p>
          </div>
        </section>
        <section className="section" id="features">
          <div className="site-container">
            <div className="section-head">
              <div>
                <div className="eyebrow">A little less friction</div>
                <h2>Your workflow. Upgraded.</h2>
                <p className="section-description">
                  The assets you reach for. The tools you need. All in one place.
                </p>
              </div>
              <span className="text-link">
                <LockKeyhole />
                Nothing leaves your computer.
              </span>
            </div>
            <div className="feature-grid">
              {features.map((feature) => (
                <article className="feature" key={feature.title}>
                  <div className="feature-icon">
                    <feature.icon />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section">
          <div className="site-container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Inside Nebula Kit</div>
                <h2>A space for your next idea.</h2>
              </div>
              <span className="pill">DESIGNED FOR YOUR DESKTOP</span>
            </div>
            <div className="screens-grid">
              {[
                {
                  url: splash.url,
                  title: "A familiar welcome",
                  caption: "The Nebula Kit launch screen",
                },
                { url: desktop.url, title: "Right at home", caption: "Nebula Kit on Windows" },
                {
                  url: poster.url,
                  title: "Made for creators",
                  caption: "The Nebula Kit collection",
                },
              ].map((screen) => (
                <figure key={screen.title}>
                  <Button
                    variant="ghost"
                    className="screen-trigger"
                    aria-label={`Enlarge ${screen.title}`}
                    onClick={() => setLightbox(screen)}
                  >
                    <img
                      className="screen-image"
                      src={screen.url}
                      alt={screen.caption}
                      loading="lazy"
                    />
                  </Button>
                  <figcaption>
                    <span>{screen.title}</span>
                    <Expand className="size-3" />
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
        <section className="section" id="versions">
          <div className="site-container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Built in the open</div>
                <h2>Every version. Every step.</h2>
                <p className="section-description">
                  From the first internal build to what comes next.
                </p>
              </div>
              <a
                href="https://github.com/galarxleonov-dev/nebula-kit"
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                View source on GitHub
                <ArrowUpRight />
              </a>
            </div>
            <div className="timeline">
              {releaseHistory.map((release) => (
                <article
                  className={`timeline-entry ${release.current ? "current" : ""}`}
                  key={release.version}
                >
                  <div>
                    <h3>{release.version}</h3>
                    {release.current && (
                      <span className="text-[9px] text-primary">CURRENT RELEASE</span>
                    )}
                  </div>
                  <div>
                    <div className="timeline-statuses">
                      <span
                        className={`pill ${release.current ? "success" : release.version === "1.3" ? "primary" : ""}`}
                      >
                        {release.status}
                      </span>
                      {release.current && (
                        <>
                          <span className="pill">macOS · Coming soon</span>
                          <span className="pill">Linux · Coming soon</span>
                        </>
                      )}
                    </div>
                    <p>{release.notes}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section compact">
          <div className="site-container">
            <div className="section-head">
              <div>
                <div className="eyebrow">Before you begin</div>
                <h2>System requirements</h2>
              </div>
              <span className="text-link">Windows · Beta 1.2</span>
            </div>
            <div className="requirements-empty" role="table" aria-label="System requirements">
              <div className="requirements-header" role="row">
                <span role="columnheader">Item</span>
                <span role="columnheader">Minimum</span>
                <span role="columnheader">Recommended</span>
              </div>
              <p className="requirements-message">
                Requirements will be published with the next release.
              </p>
            </div>
          </div>
        </section>
        <section className="section" id="install">
          <div className="site-container">
            <div className="section-head">
              <div>
                <div className="eyebrow">From download to desktop</div>
                <h2>Three steps. Then, create.</h2>
              </div>
              <span className="text-link">A few minutes is all it takes.</span>
            </div>
            <div className="install-grid">
              {[
                {
                  title: "Download",
                  text: "Get the Windows beta installer. Keep OpenMe-NKT.txt if you receive a free support token.",
                },
                {
                  title: "Install",
                  text: "Run the installer and follow the steps. Nebula Kit takes care of the desktop and Start menu shortcuts.",
                },
                {
                  title: "Launch",
                  text: "Open Nebula Kit. Explore your assets, choose your models and make something your own.",
                },
              ].map((step, index) => (
                <article className="install-step" key={step.title}>
                  <span className="step-number">0{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              ))}
            </div>
            <div className="notice">
              <Info />
              <p>
                Windows may show “Windows protected your PC”. Click{" "}
                <strong className="text-foreground">More info</strong>, then{" "}
                <strong className="text-foreground">Run anyway</strong>. The app is not yet
                code-signed.
              </p>
            </div>
            <div className="notice">
              <Terminal />
              <p>
                If something goes wrong, export the log from Settings → Logs and send it to{" "}
                <a href="https://t.me/Galarx" className="text-primary">
                  @Galarx
                </a>{" "}
                on Telegram.
              </p>
            </div>
          </div>
        </section>
        <section className="section" id="support">
          <div className="site-container support-layout">
            <div className="support-copy">
              <div className="eyebrow">A human on the other end</div>
              <h2>
                A little help
                <br />
                goes a long way.
              </h2>
              <p>
                Have a support token? Tell us what’s happening.
                <br />
                We’ll get back to you on Telegram or Instagram.
              </p>
              <div className="support-contact">
                <Send />
                <div>
                  <strong>Prefer a conversation?</strong>
                  <a href="https://t.me/Galarx" target="_blank" rel="noreferrer">
                    Visit the help center <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
              <p className="mt-10 text-[10px]">
                Lost your OpenMe-NKT.txt? Free tokens are tied to that file and cannot be reissued.
              </p>
            </div>
            <form onSubmit={submitSupport} className="form-grid">
              <div className="form-full">
                <label htmlFor="token">
                  Support token <span className="text-primary">*</span>
                </label>
                <input
                  id="token"
                  value={token}
                  onChange={(event) =>
                    setToken(event.target.value.toUpperCase().replace(/\s/g, ""))
                  }
                  placeholder="NKT-XXXX-XXXX-XXXX"
                  required
                />
                <p className="form-help">You’ll find this in your OpenMe-NKT.txt file.</p>
              </div>
              <div>
                <label htmlFor="telegram">Telegram username</label>
                <input id="telegram" name="telegram" placeholder="@yourname" />
              </div>
              <div>
                <label htmlFor="instagram">Instagram username</label>
                <input id="instagram" name="instagram" placeholder="@yourname" />
              </div>
              <p className="form-help form-full -mt-3">
                Add at least one username so we can reach you.
              </p>
              <div className="form-full">
                <div className="flex items-center justify-between">
                  <label htmlFor="message">Your message</label>
                  <span className="text-[9px] text-muted-foreground">{message.length}/1000</span>
                </div>
                <textarea
                  id="message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={1000}
                  placeholder="What can we help you with?"
                />
              </div>
              <div className="form-full">
                <label htmlFor="screenshot">
                  Screenshot <span className="text-muted-foreground">(optional)</span>
                </label>
                <input id="screenshot" type="file" accept="image/png,image/jpeg,image/webp" />
                <p className="form-help">PNG, JPEG or WebP · Up to 2 MB</p>
              </div>
              <label className="consent form-full">
                <input type="checkbox" required />I agree that my usernames and screenshot are used
                only to answer this request.
              </label>
              <div className="form-bottom form-full">
                <span className="text-[9px] text-muted-foreground flex items-center gap-2">
                  <LockKeyhole className="size-3" />
                  Just between us.
                </span>
                <Button variant="hero" type="submit" disabled={submitting} className="h-11 px-5 text-xs">
                  Send request
                  <ArrowUpRight />
                </Button>
              </div>
              {formNotice && (
                <p className="form-help form-full" role="status">
                  {formNotice}
                </p>
              )}
            </form>
          </div>
        </section>
        <section className="section" id="about">
          <div className="site-container about-layout">
            <div>
              <div className="eyebrow">Independent by intention</div>
              <h2>
                Made by a creator.
                <br />
                For creators.
              </h2>
            </div>
            <div>
              <p>
                Nebula Kit is created by <strong className="text-foreground">Galarx Leonov</strong>{" "}
                under the brand <strong className="text-foreground">Galarx Design</strong>. It is
                free software licensed under the GNU General Public License v3, and its source code
                is public.
              </p>
              <div className="about-links">
                <a
                  className="text-link"
                  href="https://github.com/galarxleonov-dev/nebula-kit"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Github />
                  GitHub
                  <ArrowUpRight />
                </a>
                <a
                  className="text-link"
                  href="https://t.me/Galarx"
                  target="_blank"
                  rel="noreferrer"
                >
                  <CircleHelp />
                  Help center
                  <ArrowUpRight />
                </a>
                <a
                  className="text-link"
                  href="https://t.me/galarx_design"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Send />
                  Telegram
                  <ArrowUpRight />
                </a>
                <a
                  className="text-link"
                  href="https://instagram.com/galarx_dzn"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Instagram />
                  Instagram
                  <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="site-container footer-inner">
          <p>
            © 2026 Galarx Design <span className="mx-2">·</span> Nebula Kit is free software under
            GPL v3.
          </p>
          <div className="footer-links">
            <a
              href="https://github.com/galarxleonov-dev/nebula-kit"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <a href="https://t.me/Galarx" target="_blank" rel="noreferrer">
              Telegram
            </a>
            <a href="https://instagram.com/galarx_dzn" target="_blank" rel="noreferrer">
              Instagram
            </a>
          </div>
        </div>
      </footer>
      {lightbox && (
        <NebulaDialog title={lightbox.title} wide onClose={() => setLightbox(null)}>
          <img src={lightbox.url} alt={lightbox.title} />
        </NebulaDialog>
      )}
    </>
  );
}
