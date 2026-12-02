import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import type { ScholarUserProfile } from "@/lib/scholar-matching";
import { runScholarScraper, ScholarWorkerError } from "@/lib/scholar-runner";

export const runtime = "nodejs";

const SCHOLAR_PROFILE_RE = /^https:\/\/scholar\.google\.com\/citations\?.*user=[A-Za-z0-9_-]{6,32}/i;

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request must be valid JSON." }, { status: 400 });
  }

  const rawUrl =
    body && typeof body === "object" && !Array.isArray(body) && typeof (body as { url?: unknown }).url === "string"
      ? (body as { url: string }).url.trim()
      : "";

  if (!rawUrl || rawUrl.length > 500 || !SCHOLAR_PROFILE_RE.test(rawUrl)) {
    return NextResponse.json(
      { error: "Enter a valid https://scholar.google.com/citations?user=... profile URL." },
      { status: 400 },
    );
  }

  try {
    const result = await runScholarScraper<{ profile: ScholarUserProfile }>(["profile", "--url", rawUrl], 25_000);
    return NextResponse.json({
      profile: result.profile,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof ScholarWorkerError) {
      return NextResponse.json({ error: error.message, blocked: error.blocked }, { status: error.status });
    }
    return NextResponse.json({ error: "Could not parse Google Scholar profile." }, { status: 502 });
  }
}
