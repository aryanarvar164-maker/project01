import { HNJob } from "./types";

const HN_BASE = "https://hacker-news.firebaseio.com/v0";

/**
 * Fetches the full list of job story IDs from the Hacker News API.
 * The API returns IDs newest-first, so no extra sorting is required.
 */
export async function fetchJobIds(): Promise<number[]> {
  const res = await fetch(`${HN_BASE}/jobstories.json`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch job IDs: ${res.status}`);
  }

  return res.json();
}

/**
 * Fetches a single job posting's details by ID.
 * Returns null for deleted/dead items so callers can filter them out.
 */
export async function fetchJobById(id: number): Promise<HNJob | null> {
  const res = await fetch(`${HN_BASE}/item/${id}.json`, {
    cache: "no-store",
  });

  if (!res.ok) {
    return null;
  }

  const data = await res.json();

  if (!data || data.dead || data.deleted) {
    return null;
  }

  return data as HNJob;
}

/**
 * Fetches a page of job postings given the full ID list, a page index,
 * and a page size. Runs the individual item fetches in parallel.
 */
export async function fetchJobsPage(
  ids: number[],
  page: number,
  pageSize: number
): Promise<{ jobs: HNJob[]; hasMore: boolean }> {
  const start = page * pageSize;
  const pageIds = ids.slice(start, start + pageSize);

  const results = await Promise.all(pageIds.map((id) => fetchJobById(id)));
  const jobs = results.filter((job): job is HNJob => job !== null);

  return {
    jobs,
    hasMore: start + pageSize < ids.length,
  };
}

/**
 * Formats a Unix timestamp (seconds) as a relative time string,
 * e.g. "3h ago", "2d ago", falling back to a date for older posts.
 */
export function formatRelativeTime(unixSeconds: number): string {
  const now = Date.now();
  const diffMs = now - unixSeconds * 1000;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;

  return new Date(unixSeconds * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Formats a Unix timestamp (seconds) as an absolute date/time string,
 * e.g. "5/12/2023, 5:01:12 AM" — matches the reference design.
 */
export function formatAbsoluteTime(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

/**
 * Extracts a YC batch tag like "YC W22" from a job title, if present.
 */
export function extractYCBatch(title: string): string | null {
  const match = title.match(/\(YC\s+([A-Z]\d{2})\)/i);
  return match ? match[1].toUpperCase() : null;
}
