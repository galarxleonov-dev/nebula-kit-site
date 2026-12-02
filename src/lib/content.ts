import { supabase } from "./supabase";

export type NewsRow = {
  id: number;
  title: string;
  body: string;
  published: boolean;
  pinned: boolean;
  created_at: string;
};

export type ReleaseRow = {
  id: number;
  version: string;
  platform: string;
  channel: string;
  status: string;
  title: string;
  url: string | null;
  size: string | null;
  notes: string | null;
  created_at: string;
};

export type RequestRow = {
  id: number;
  token: string;
  telegram: string | null;
  instagram: string | null;
  message: string;
  status: "new" | "contacted" | "closed";
  created_at: string;
};

// Public reads. Row-level security already hides unpublished news and hidden releases.
export async function fetchPublicNews() {
  const { data, error } = await supabase
    .from("news")
    .select("*")
    .eq("published", true)
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as NewsRow[];
}

export async function fetchReleases() {
  const { data, error } = await supabase
    .from("releases")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ReleaseRow[];
}

export async function submitSupportRequest(input: {
  token: string;
  telegram: string;
  instagram: string;
  message: string;
}) {
  const { error } = await supabase.from("support_requests").insert({
    token: input.token,
    telegram: input.telegram || null,
    instagram: input.instagram || null,
    message: input.message,
    status: "new",
  });
  if (error) throw error;
}

// Admin reads and writes. Only approved administrators pass the database checks.
export async function fetchAllNews() {
  const { data, error } = await supabase
    .from("news")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as NewsRow[];
}

export async function fetchRequests() {
  const { data, error } = await supabase
    .from("support_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as RequestRow[];
}

export async function saveNews(item: {
  id?: number;
  title: string;
  body: string;
  published: boolean;
  pinned: boolean;
}) {
  const row = { title: item.title, body: item.body, published: item.published, pinned: item.pinned };
  const { error } = item.id
    ? await supabase.from("news").update(row).eq("id", item.id)
    : await supabase.from("news").insert(row);
  if (error) throw error;
}

export async function setNewsFlags(id: number, patch: { published?: boolean; pinned?: boolean }) {
  const { error } = await supabase.from("news").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteNews(id: number) {
  const { error } = await supabase.from("news").delete().eq("id", id);
  if (error) throw error;
}

export async function saveRelease(item: {
  id?: number;
  version: string;
  platform: string;
  channel: string;
  status: string;
  title: string;
  url: string;
  size: string;
  notes: string;
}) {
  const row = {
    version: item.version,
    platform: item.platform,
    channel: item.channel,
    status: item.status,
    title: item.title,
    url: item.url || null,
    size: item.size || null,
    notes: item.notes || null,
  };
  const { error } = item.id
    ? await supabase.from("releases").update(row).eq("id", item.id)
    : await supabase.from("releases").insert(row);
  if (error) throw error;
}

export async function deleteRelease(id: number) {
  const { error } = await supabase.from("releases").delete().eq("id", id);
  if (error) throw error;
}

export async function setRequestStatus(id: number, status: RequestRow["status"]) {
  const { error } = await supabase.from("support_requests").update({ status }).eq("id", id);
  if (error) throw error;
}
