import type { Professor } from "./data";

export type ScholarUserProfile = {
  name: string;
  affiliation: string;
  hIndex: number | null;
  citedBy: number | null;
  interests: string[];
  verifiedDomain: string | null;
  homepageUrl: string | null;
  recentPaper: string;
  scholarUrl: string;
};

export type ScholarCandidate = {
  scholarId: string;
  name: string;
  affiliation: string;
  profileUrl: string;
  tags: string[];
  verifiedEmailText: string;
  verifiedDomain: string | null;
  citedBy: number | null;
  hIndex: number | null;
  homepageUrl: string | null;
  recentPaper: string;
};

export type ScholarSortMode = "highest_hindex" | "peer_proximity";
export type ScholarPriority = "High Priority" | "Medium Priority" | "Low Priority";

export type RankedScholarCandidate = ScholarCandidate & {
  matchScore: number;
  matchedTags: string[];
  synonymMatches: Array<{ userTag: string; candidateTag: string }>;
  priority: ScholarPriority;
  hIndexDelta: number | null;
};

export type ScholarRankingResult = {
  candidates: RankedScholarCandidate[];
  filteredOutCount: number;
  totalDiscovered: number;
};

const DOMAIN_RE = /^[a-z0-9.-]+\.[a-z]{2,}$/i;
const VERIFIED_TEXT_RE = /verified email at\s+([a-z0-9.-]+\.[a-z]{2,})/i;

/** Canonical synonym clusters for academic interest tags. */
const SYNONYM_GROUPS: ReadonlyArray<ReadonlyArray<string>> = [
  ["natural language processing", "nlp", "computational linguistics", "language models", "llm", "large language models", "text mining"],
  ["machine learning", "ml", "deep learning", "neural networks", "statistical learning", "representation learning"],
  ["artificial intelligence", "ai", "trustworthy ai", "explainable ai", "xai", "responsible ai"],
  ["computer vision", "cv", "image processing", "visual recognition", "object detection", "multimodal learning"],
  ["data science", "data mining", "big data", "knowledge discovery", "predictive analytics"],
  ["bioinformatics", "computational biology", "genomics", "systems biology", "proteomics"],
  ["human computer interaction", "hci", "human centered ai", "interactive systems", "usability"],
  ["reinforcement learning", "rl", "multi agent systems", "decision making", "sequential decision making"],
  ["robotics", "autonomous systems", "control systems", "embodied ai", "mechatronics"],
  ["cybersecurity", "information security", "network security", "computer security", "privacy"],
  ["software engineering", "program analysis", "software testing", "empirical software engineering"],
  ["distributed systems", "cloud computing", "edge computing", "fault tolerance"],
];

function normalizeTag(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tagTokens(tag: string): Set<string> {
  return new Set(normalizeTag(tag).split(" ").filter((word) => word.length >= 2));
}

const SYNONYM_LOOKUP = (() => {
  const map = new Map<string, number>();
  SYNONYM_GROUPS.forEach((group, groupIndex) => {
    for (const term of group) {
      map.set(normalizeTag(term), groupIndex);
    }
  });
  return map;
})();

function isSynonymTag(a: string, b: string): boolean {
  const normA = normalizeTag(a);
  const normB = normalizeTag(b);
  if (!normA || !normB || normA === normB) return false;

  const groupA = SYNONYM_LOOKUP.get(normA);
  const groupB = SYNONYM_LOOKUP.get(normB);
  if (groupA !== undefined && groupA === groupB) return true;

  const tokensA = tagTokens(normA);
  const tokensB = tagTokens(normB);
  if (!tokensA.size || !tokensB.size) return false;

  const shared = [...tokensA].filter((word) => tokensB.has(word)).length;
  const minSize = Math.min(tokensA.size, tokensB.size);
  return minSize > 0 && shared / minSize >= 0.65;
}

/** Step 3.1 Hard Filter: candidate must expose a verified email domain. */
export function hasVerifiedEmailDomain(candidate: ScholarCandidate): boolean {
  if (candidate.verifiedDomain && DOMAIN_RE.test(candidate.verifiedDomain.trim())) {
    return true;
  }
  return VERIFIED_TEXT_RE.test(candidate.verifiedEmailText || "");
}

/** Step 3.2 Primary Match: exact and synonym research-interest tag overlap. */
export function scoreInterestOverlap(
  userTags: string[],
  candidateTags: string[],
): {
  matchScore: number;
  matchedTags: string[];
  synonymMatches: Array<{ userTag: string; candidateTag: string }>;
  priority: ScholarPriority;
} {
  const cleanUserTags = userTags.map((t) => t.trim()).filter(Boolean);
  const cleanCandidateTags = candidateTags.map((t) => t.trim()).filter(Boolean);
  const matchedTags: string[] = [];
  const synonymMatches: Array<{ userTag: string; candidateTag: string }> = [];
  const usedCandidateIndices = new Set<number>();

  for (const userTag of cleanUserTags) {
    const normUser = normalizeTag(userTag);
    if (!normUser) continue;

    const exactIdx = cleanCandidateTags.findIndex(
      (candTag, idx) => !usedCandidateIndices.has(idx) && normalizeTag(candTag) === normUser,
    );
    if (exactIdx !== -1) {
      usedCandidateIndices.add(exactIdx);
      matchedTags.push(cleanCandidateTags[exactIdx]);
      continue;
    }

    const synIdx = cleanCandidateTags.findIndex(
      (candTag, idx) => !usedCandidateIndices.has(idx) && isSynonymTag(userTag, candTag),
    );
    if (synIdx !== -1) {
      usedCandidateIndices.add(synIdx);
      synonymMatches.push({ userTag, candidateTag: cleanCandidateTags[synIdx] });
    }
  }

  const totalMatches = matchedTags.length + synonymMatches.length;
  const matchScore = Number((matchedTags.length * 1.0 + synonymMatches.length * 0.75).toFixed(2));
  const priority: ScholarPriority =
    totalMatches >= 2 ? "High Priority" : totalMatches >= 1 ? "Medium Priority" : "Low Priority";

  return { matchScore, matchedTags, synonymMatches, priority };
}

function compareSecondaryMetric(
  a: RankedScholarCandidate,
  b: RankedScholarCandidate,
  sortMode: ScholarSortMode,
  userHIndex: number | null,
): number {
  if (sortMode === "peer_proximity" && userHIndex !== null && Number.isFinite(userHIndex)) {
    const aHasH = a.hIndex !== null;
    const bHasH = b.hIndex !== null;
    if (aHasH !== bHasH) return aHasH ? -1 : 1;
    if (aHasH && bHasH && a.hIndexDelta !== b.hIndexDelta) {
      return (a.hIndexDelta ?? Infinity) - (b.hIndexDelta ?? Infinity);
    }
  }

  const aH = a.hIndex ?? -1;
  const bH = b.hIndex ?? -1;
  if (bH !== aH) return bH - aH;

  return (b.citedBy ?? -1) - (a.citedBy ?? -1);
}

/** Step 3 Complete Engine: Hard filter verified domains, score overlap, and sort by h-index. */
export function rankScholarCandidates(
  candidates: ScholarCandidate[],
  userTags: string[],
  options: { sortMode?: ScholarSortMode; userHIndex?: number | null } = {},
): ScholarRankingResult {
  const sortMode = options.sortMode ?? "highest_hindex";
  const userHIndex = options.userHIndex ?? null;
  const verified = candidates.filter(hasVerifiedEmailDomain);

  const ranked: RankedScholarCandidate[] = verified
    .map((candidate) => {
      const overlap = scoreInterestOverlap(userTags, candidate.tags);
      const hIndexDelta =
        candidate.hIndex !== null && userHIndex !== null && Number.isFinite(userHIndex)
          ? Math.abs(candidate.hIndex - userHIndex)
          : null;
      return {
        ...candidate,
        ...overlap,
        hIndexDelta,
      };
    })
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
      return compareSecondaryMetric(a, b, sortMode, userHIndex);
    });

  return {
    candidates: ranked,
    filteredOutCount: candidates.length - verified.length,
    totalDiscovered: candidates.length,
  };
}

/** Convert a ranked Google Scholar candidate into a workspace Professor card. */
export function scholarCandidateToProfessor(candidate: ScholarCandidate): Professor {
  const fallbackRef = candidate.verifiedDomain
    ? `Verified email at ${candidate.verifiedDomain}${candidate.hIndex !== null ? ` · h-index ${candidate.hIndex}` : ""}`
    : "Google Scholar researcher profile";

  return {
    id: `scholar-${candidate.scholarId}`,
    name: candidate.name,
    institution: candidate.affiliation || "Affiliation not listed",
    country: candidate.verifiedDomain || "Unknown",
    topics: candidate.tags,
    paper: candidate.recentPaper || fallbackRef,
    url: candidate.profileUrl,
    source: "scholar",
    accepting: "Unknown",
    verifiedDomain: candidate.verifiedDomain ?? undefined,
    hIndex: candidate.hIndex,
    citedBy: candidate.citedBy,
  };
}
