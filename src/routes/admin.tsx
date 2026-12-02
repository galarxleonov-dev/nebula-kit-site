import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Check,
  Download,
  Eye,
  FileText,
  Github,
  Inbox,
  KeyRound,
  LayoutList,
  LockKeyhole,
  Pencil,
  Pin,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { NebulaDialog } from "@/components/nebula-dialog";
import icon from "@/assets/icon.png.asset.json";
import { useAdminSession, signInWithGitHub, signOut } from "@/lib/auth";
import {
  fetchAllNews,
  fetchReleases,
  fetchRequests,
  saveNews,
  setNewsFlags,
  deleteNews,
  saveRelease,
  deleteRelease,
  setRequestStatus,
  type NewsRow,
  type ReleaseRow,
} from "@/lib/content";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Nebula Kit — Administration" },
      {
        name: "description",
        content: "Nebula Kit administration: news, releases and support requests.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Nebula Kit — Administration" },
      { property: "og:description", content: "Manage Nebula Kit releases and support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

type Section = "News" | "Releases" | "Support inbox";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function Admin() {
  const { session, isAdmin, ready } = useAdminSession();
  if (!ready) return <Centered><p>Checking access…</p></Centered>;
  if (!session) return <SignIn />;
  if (!isAdmin) return <Denied />;
  return <Workspace />;
}

function Centered({ children }: { children: ReactNode }) {
  return <div className="grid min-h-screen place-items-center px-4">{children}</div>;
}

function SignIn() {
  const [error, setError] = useState("");
  return (
    <Centered>
      <div className="dialog-panel text-center">
        <img src={icon.url} alt="Nebula Kit" className="mx-auto mb-5 size-16 rounded-lg" />
        <h1 className="text-xl">Admin sign in</h1>
        <p className="my-4">
          Nebula Kit administration.
          <br />
          Access is restricted to approved administrators.
        </p>
        <Button
          variant="quiet"
          className="h-11 w-full"
          onClick={async () => {
            const { error } = await signInWithGitHub();
            if (error) setError(error.message);
          }}
        >
          <Github />
          Sign in with GitHub
        </Button>
        {error && <p className="form-help mt-4">{error}</p>}
      </div>
    </Centered>
  );
}

function Denied() {
  return (
    <Centered>
      <div className="dialog-panel text-center">
        <h1 className="text-xl">Access denied</h1>
        <p className="my-4">This GitHub account is not an administrator of Nebula Kit.</p>
        <Button variant="ghost" onClick={() => signOut()}>
          Sign out
        </Button>
      </div>
    </Centered>
  );
}

function Workspace() {
  const qc = useQueryClient();
  const [section, setSection] = useState<Section>("News");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<"news" | "release" | null>(null);
  const [editNews, setEditNews] = useState<NewsRow | null>(null);
  const [editRelease, setEditRelease] = useState<ReleaseRow | null>(null);
  const [deleting, setDeleting] = useState<{ kind: "news" | "release"; id: number } | null>(null);
  const [error, setError] = useState("");

  const news = useQuery({ queryKey: ["admin", "news"], queryFn: fetchAllNews });
  const releases = useQuery({ queryKey: ["admin", "releases"], queryFn: fetchReleases });
  const requests = useQuery({ queryKey: ["admin", "requests"], queryFn: fetchRequests });

  const newsRows = news.data ?? [];
  const releaseRows = releases.data ?? [];
  const requestRows = requests.data ?? [];

  // Runs a database write, reports any error, and refreshes the affected lists.
  async function write(action: () => Promise<void>, keys: string[]) {
    try {
      await action();
      setError("");
      for (const key of keys) {
        await qc.invalidateQueries({ queryKey: ["admin", key] });
        await qc.invalidateQueries({ queryKey: [key] });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  function selectSection(value: Section) {
    setSection(value);
    setFilter("All");
    setSearch("");
    setError("");
  }

  async function onSaveNews(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await write(
      () =>
        saveNews({
          id: editNews?.id,
          title: String(data.get("title")),
          body: String(data.get("body")),
          published: data.get("published") === "on",
          pinned: data.get("pinned") === "on",
        }),
      ["news"],
    );
    setEditor(null);
  }

  async function onSaveRelease(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await write(
      () =>
        saveRelease({
          id: editRelease?.id,
          version: String(data.get("version")),
          platform: String(data.get("platform")),
          channel: String(data.get("channel")),
          status: String(data.get("status")),
          title: String(data.get("title")),
          url: String(data.get("url")),
          size: String(data.get("size")),
          notes: String(data.get("notes")),
        }),
      ["releases"],
    );
    setEditor(null);
  }

  async function onDelete() {
    if (!deleting) return;
    const target = deleting;
    await write(
      () => (target.kind === "news" ? deleteNews(target.id) : deleteRelease(target.id)),
      [target.kind === "news" ? "news" : "releases"],
    );
    setDeleting(null);
  }

  const filteredNews = newsRows.filter(
    (item) =>
      (filter === "All" ||
        (filter === "Published" && item.published) ||
        (filter === "Drafts" && !item.published)) &&
      item.title.toLowerCase().includes(search.toLowerCase()),
  );

  const sectionDescriptions: Record<Section, string> = {
    News: "Updates, announcements and what’s coming next.",
    Releases: "Every platform. Every version. One place.",
    "Support inbox": "Conversations with your creative community.",
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="brand">
          <img src={icon.url} alt="" />
          Nebula Kit
        </Link>
        <p className="sidebar-caption">Workspace</p>
        <nav aria-label="Administration" className="admin-nav">
          {(
            [
              ["News", FileText],
              ["Releases", Download],
              ["Support inbox", Inbox],
            ] as const
          ).map(([item, Icon]) => (
            <Button
              variant="ghost"
              className={`admin-nav-button ${section === item ? "active" : ""}`}
              key={item}
              onClick={() => selectSection(item)}
            >
              <Icon />
              {item}
              {item === "Support inbox" && requestRows.some((r) => r.status === "new") && (
                <span className="ml-auto pill primary">
                  {requestRows.filter((r) => r.status === "new").length}
                </span>
              )}
            </Button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <Button asChild variant="ghost" className="admin-nav-button w-full">
            <Link to="/">
              <ArrowUpRight />
              View website
            </Link>
          </Button>
          <div className="admin-user">
            <div className="avatar">GL</div>
            <div>
              <p className="text-[11px]">Galarx Design</p>
              <p className="text-[9px] text-muted-foreground">Administrator</p>
            </div>
            <Button size="icon" variant="ghost" title="Sign out" aria-label="Sign out" onClick={() => signOut()}>
              <LockKeyhole />
            </Button>
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <p>
            Workspace <span className="mx-3 text-border">/</span>
            <span className="text-foreground">{section}</span>
          </p>
          <div className="flex items-center gap-4">
            <span className="pill success">SIGNED IN</span>
            <Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" onClick={() => signOut()}>
              <ShieldCheck />
            </Button>
          </div>
        </header>
        <div className="admin-content">
          <div className="admin-heading">
            <div>
              <div className="eyebrow">Nebula Kit administration</div>
              <h1 className="mt-3">{section}</h1>
              <p>{sectionDescriptions[section]}</p>
            </div>
            {(section === "News" || section === "Releases") && (
              <Button
                variant="hero"
                className="h-10 text-[11px]"
                onClick={() => {
                  setEditNews(null);
                  setEditRelease(null);
                  setEditor(section === "News" ? "news" : "release");
                }}
              >
                <Plus />
                {section === "News" ? "New update" : "New release"}
              </Button>
            )}
          </div>
          {error && (
            <p role="alert" className="notice mb-6">
              <LockKeyhole />
              <span className="mt-0">{error}</span>
            </p>
          )}

          {section === "News" && (
            <>
              <div className="admin-stats">
                <Stat label="Total updates" value={String(newsRows.length)} note="All news and announcements" icon={<FileText />} />
                <Stat label="Published" value={String(newsRows.filter((i) => i.published).length)} note="Visible on the public website" icon={<Eye />} />
                <Stat label="Pinned updates" value={String(newsRows.filter((i) => i.pinned).length)} note="Always at the top" icon={<Pin />} />
              </div>
              <div className="table-toolbar">
                <Filters values={["All", "Published", "Drafts"]} value={filter} onChange={setFilter} />
                <div className="relative max-w-52">
                  <Search className="absolute left-3 top-3 size-3 text-muted-foreground" />
                  <input
                    className="py-2 pl-9 text-[11px]"
                    aria-label="Search updates"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search updates…"
                  />
                </div>
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Update</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Pinned</th>
                      <th className="w-36">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNews.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <p className="row-title">{item.title}</p>
                          <p className="row-subtitle">{item.body.slice(0, 58)}…</p>
                        </td>
                        <td className="text-muted-foreground">{formatDate(item.created_at)}</td>
                        <td>
                          <Button
                            variant="ghost"
                            className="h-auto p-0"
                            title={item.published ? "Unpublish update" : "Publish update"}
                            onClick={() =>
                              write(() => setNewsFlags(item.id, { published: !item.published }), ["news"])
                            }
                          >
                            <span className={`pill ${item.published ? "success" : ""}`}>
                              {item.published ? "Published" : "Draft"}
                            </span>
                          </Button>
                        </td>
                        <td>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`${item.pinned ? "Unpin" : "Pin"} ${item.title}`}
                            title={item.pinned ? "Unpin update" : "Pin update"}
                            onClick={() => write(() => setNewsFlags(item.id, { pinned: !item.pinned }), ["news"])}
                          >
                            <Pin className={item.pinned ? "text-primary" : "text-muted-foreground"} />
                          </Button>
                        </td>
                        <td>
                          <div className="row-actions">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${item.title}`}
                              title="Edit update"
                              onClick={() => {
                                setEditNews(item);
                                setEditor("news");
                              }}
                            >
                              <Pencil />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete ${item.title}`}
                              title="Delete update"
                              onClick={() => setDeleting({ kind: "news", id: item.id })}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredNews.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center text-muted-foreground">
                          No updates found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-[10px] text-muted-foreground">
                Showing {filteredNews.length} of {newsRows.length} updates <span className="mx-2">·</span> Pinned updates appear first on the public site.
              </p>
            </>
          )}

          {section === "Releases" && (
            <>
              <div className="admin-stats">
                <Stat label="Releases" value={String(releaseRows.length)} note="Across all platforms" icon={<Download />} />
                <Stat label="Available now" value={String(releaseRows.filter((r) => r.status === "available").length)} note="Ready for download" icon={<Check />} />
                <Stat
                  label="Current version"
                  value={releaseRows.find((r) => r.status === "available")?.version ?? "—"}
                  note="Windows · Beta"
                  icon={<LayoutList />}
                />
              </div>
              <div className="data-table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Release</th>
                      <th>Platform</th>
                      <th>Channel</th>
                      <th>Status</th>
                      <th>Size</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {releaseRows.map((release) => (
                      <tr key={release.id}>
                        <td>
                          <p className="row-title">{release.title}</p>
                          <p className="row-subtitle">Version {release.version}</p>
                        </td>
                        <td className="capitalize">{release.platform}</td>
                        <td>
                          <span className="pill capitalize">{release.channel}</span>
                        </td>
                        <td>
                          <span className={`pill ${release.status === "available" ? "success" : ""}`}>
                            {release.status.replace("_", " ")}
                          </span>
                        </td>
                        <td className="text-muted-foreground">{release.size ? `${release.size} MB` : "—"}</td>
                        <td>
                          <div className="row-actions">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${release.title}`}
                              title="Edit release"
                              onClick={() => {
                                setEditRelease(release);
                                setEditor("release");
                              }}
                            >
                              <Pencil />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete ${release.title}`}
                              title="Delete release"
                              onClick={() => setDeleting({ kind: "release", id: release.id })}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {section === "Support inbox" && (
            <>
              <div className="admin-stats">
                <Stat label="New requests" value={String(requestRows.filter((r) => r.status === "new").length)} note="Waiting for your response" icon={<Inbox />} />
                <Stat label="Contacted" value={String(requestRows.filter((r) => r.status === "contacted").length)} note="Conversations in progress" icon={<ArrowUpRight />} />
                <Stat label="Closed" value={String(requestRows.filter((r) => r.status === "closed").length)} note="A little help, delivered" icon={<Check />} />
              </div>
              <div className="table-toolbar">
                <Filters
                  values={["All", "New", "Contacted", "Closed"]}
                  value={filter}
                  onChange={setFilter}
                />
                <span className="text-[10px] text-muted-foreground">Newest first</span>
              </div>
              {requestRows
                .filter((r) => filter === "All" || r.status === filter.toLowerCase())
                .map((request) => (
                  <article className="inbox-item" key={request.id}>
                    <div className="inbox-top">
                      <div>
                        <h3>Support request</h3>
                        <p className="mt-1 text-[10px]">
                          {formatDate(request.created_at)} · Token {request.token}
                        </p>
                      </div>
                      <select
                        className="inbox-status"
                        aria-label="Request status"
                        value={request.status}
                        onChange={(event) =>
                          write(
                            () =>
                              setRequestStatus(request.id, event.target.value as "new" | "contacted" | "closed"),
                            ["requests"],
                          )
                        }
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                    <p>{request.message}</p>
                    <div className="inbox-links">
                      {request.telegram && (
                        <a href={`https://t.me/${request.telegram.replace(/^@/, "")}`} target="_blank" rel="noreferrer" className="text-link">
                          {request.telegram}
                          <ArrowUpRight />
                        </a>
                      )}
                      {request.instagram && (
                        <a href={`https://instagram.com/${request.instagram.replace(/^@/, "")}`} target="_blank" rel="noreferrer" className="text-link">
                          Instagram {request.instagram}
                          <ArrowUpRight />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
            </>
          )}
        </div>
      </main>

      {editor === "news" && (
        <NebulaDialog title={editNews ? "Edit update" : "New update"} onClose={() => setEditor(null)}>
          <form className="editor-form" onSubmit={onSaveNews}>
            <div>
              <label htmlFor="news-title">Title</label>
              <input id="news-title" name="title" defaultValue={editNews?.title ?? ""} maxLength={120} required placeholder="What’s new in Nebula Kit?" />
              <p className="form-help">Up to 120 characters</p>
            </div>
            <div>
              <label htmlFor="news-body">Text</label>
              <textarea id="news-body" name="body" defaultValue={editNews?.body ?? ""} maxLength={2000} required placeholder="Share the update…" />
              <p className="form-help">Up to 2000 characters</p>
            </div>
            <div className="flex gap-6">
              <label className="consent text-foreground">
                <input type="checkbox" name="published" defaultChecked={editNews?.published ?? false} />
                Published
              </label>
              <label className="consent text-foreground">
                <input type="checkbox" name="pinned" defaultChecked={editNews?.pinned ?? false} />
                Pinned
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditor(null)}>Cancel</Button>
              <Button variant="hero" type="submit">
                <Check />
                Save update
              </Button>
            </div>
          </form>
        </NebulaDialog>
      )}

      {editor === "release" && (
        <NebulaDialog title={editRelease ? "Edit release" : "New release"} onClose={() => setEditor(null)}>
          <form className="editor-form max-h-[65vh] overflow-y-auto pr-2" onSubmit={onSaveRelease}>
            <div className="form-grid">
              <div>
                <label htmlFor="version">Version</label>
                <input id="version" name="version" defaultValue={editRelease?.version ?? ""} placeholder="1.3" required />
              </div>
              <div>
                <label htmlFor="platform">Platform</label>
                <select id="platform" name="platform" defaultValue={editRelease?.platform ?? "windows"}>
                  {["windows", "macos", "linux", "demo"].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="channel">Channel</label>
                <select id="channel" name="channel" defaultValue={editRelease?.channel ?? "beta"}>
                  {["beta", "stable", "demo"].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="release-status">Status</label>
                <select id="release-status" name="status" defaultValue={editRelease?.status ?? "coming_soon"}>
                  {["available", "coming_soon", "internal", "hidden"].map((value) => (
                    <option key={value} value={value}>{value}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="release-title">Title</label>
              <input id="release-title" name="title" defaultValue={editRelease?.title ?? ""} required />
            </div>
            <div>
              <label htmlFor="download-url">Download link</label>
              <input id="download-url" name="url" type="url" defaultValue={editRelease?.url ?? ""} placeholder="https://…" />
              <p className="form-help">Required when the Windows release is available. The site’s Download buttons use it.</p>
            </div>
            <div>
              <label htmlFor="file-size">Size in MB</label>
              <input id="file-size" name="size" type="number" min={0} defaultValue={editRelease?.size ?? ""} />
            </div>
            <div>
              <label htmlFor="notes">Release notes</label>
              <textarea id="notes" name="notes" defaultValue={editRelease?.notes ?? ""} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditor(null)}>Cancel</Button>
              <Button variant="hero" type="submit">
                <Check />
                Save release
              </Button>
            </div>
          </form>
        </NebulaDialog>
      )}

      {deleting && (
        <NebulaDialog title={deleting.kind === "news" ? "Delete this update?" : "Delete this release?"} onClose={() => setDeleting(null)}>
          <p>This cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={onDelete}>
              <Trash2 />
              Delete
            </Button>
          </div>
        </NebulaDialog>
      )}
    </div>
  );
}

function Stat({ label, value, note, icon }: { label: string; value: string; note: string; icon: ReactNode }) {
  return (
    <div className="stat-item">
      <div className="stat-label">
        <span>{label}</span>
        {icon}
      </div>
      <div className="stat-value">{value}</div>
      <p className="stat-note">{note}</p>
    </div>
  );
}

function Filters({ values, value, onChange }: { values: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="filter-tabs">
      {values.map((item) => (
        <Button
          key={item}
          size="sm"
          variant="ghost"
          className={`text-[10px] ${value === item ? "selected" : "text-muted-foreground"}`}
          onClick={() => onChange(item)}
        >
          {item}
        </Button>
      ))}
    </div>
  );
}
