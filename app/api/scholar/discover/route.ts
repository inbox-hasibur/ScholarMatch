import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import {
  rankScholarCandidates,
  type ScholarCandidate,
  type ScholarSortMode,
} from "@/lib/scholar-matching";
import { runScholarScraper, ScholarWorkerError } from "@/lib/scholar-runner";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request must be valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid discovery request." }, { status: 400 });
  }

  const payload = body as {
    tags?: unknown;
    userHIndex?: unknown;
    sortMode?: unknown;
    perTag?: unknown;
    enrichTop?: unknown;
  };

  const tags = Array.isArray(payload.tags)
    ? payload.tags
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => item.length >= 2 && item.length <= 80)
        .slice(0, 5)
    : [];

  if (!tags.length) {
    return NextResponse.json(
      { error: "Provide 1 to 5 research interest tags (at least 2 characters each)." },
      { status: 400 },
    );
  }

  const sortMode: ScholarSortMode =
    payload.sortMode === "peer_proximity" ? "peer_proximity" : "highest_hindex";
  const userHIndex =
    typeof payload.userHIndex === "number" && Number.isFinite(payload.userHIndex) && payload.userHIndex >= 0
      ? payload.userHIndex
      : null;
  const perTag =
    typeof payload.perTag === "number" && Number.isFinite(payload.perTag)
      ? Math.max(10, Math.min(30, Math.round(payload.perTag)))
      : 20;
  const enrichTop =
    typeof payload.enrichTop === "number" && Number.isFinite(payload.enrichTop)
      ? Math.max(0, Math.min(15, Math.round(payload.enrichTop)))
      : 0;

  try {
    const args = [
      "discover",
      "--tags",
      ...tags,
      "--per-tag",
      String(perTag),
      "--enrich-top",
      String(enrichTop),
    ];
    const raw = await runScholarScraper<{ candidates: ScholarCandidate[]; queriedLabels: string[] }>(args, 240_000);
    const ranked = rankScholarCandidates(raw.candidates || [], tags, { sortMode, userHIndex });

    return NextResponse.json({
      ...ranked,
      queriedLabels: raw.queriedLabels || [],
      fetchedAt: new Date().toISOString(),
      note: "Hard-filtered for verified email domains; ranked by exact/synonym tag overlap and h-index.",
    });
  } catch (error) {
    if (error instanceof ScholarWorkerError) {
      return NextResponse.json({ error: error.message, blocked: error.blocked }, { status: error.status });
    }
    return NextResponse.json({ error: "Google Scholar discovery failed." }, { status: 502 });
  }
}
