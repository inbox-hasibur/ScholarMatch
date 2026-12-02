import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  hasVerifiedEmailDomain,
  rankScholarCandidates,
  scholarCandidateToProfessor,
  scoreInterestOverlap,
  type ScholarCandidate,
} from "./scholar-matching.ts";

function makeCandidate(overrides: Partial<ScholarCandidate>): ScholarCandidate {
  return {
    scholarId: "id-1",
    name: "Dr. Example",
    affiliation: "Demo University",
    profileUrl: "https://scholar.google.com/citations?user=id-1&hl=en",
    tags: [],
    verifiedEmailText: "Verified email at mit.edu",
    verifiedDomain: "mit.edu",
    citedBy: 500,
    hIndex: 15,
    homepageUrl: null,
    recentPaper: "",
    ...overrides,
  };
}

describe("scholar-matching engine", () => {
  it("applies hard filter for verified email domain", () => {
    const valid = makeCandidate({ verifiedDomain: "ethz.ch", verifiedEmailText: "Verified email at ethz.ch" });
    const unverified = makeCandidate({ verifiedDomain: null, verifiedEmailText: "" });
    assert.equal(hasVerifiedEmailDomain(valid), true);
    assert.equal(hasVerifiedEmailDomain(unverified), false);
  });

  it("scores exact and synonym tag overlap with High Priority for 2+ matches", () => {
    const result = scoreInterestOverlap(
      ["Natural Language Processing", "Machine Learning", "Bioinformatics"],
      ["NLP", "Deep Learning", "Robotics"],
    );
    assert.equal(result.matchedTags.length, 0);
    assert.equal(result.synonymMatches.length, 2);
    assert.equal(result.matchScore, 1.5);
    assert.equal(result.priority, "High Priority");
  });

  it("ranks exact overlap above synonym overlap and sorts ties by highest h-index", () => {
    const candidates: ScholarCandidate[] = [
      makeCandidate({ scholarId: "unverified", verifiedDomain: null, verifiedEmailText: "", tags: ["NLP", "Machine Learning"], hIndex: 99 }),
      makeCandidate({ scholarId: "synonym-low", tags: ["Computational Linguistics", "Deep Learning"], hIndex: 20 }),
      makeCandidate({ scholarId: "exact-low", tags: ["Natural Language Processing", "Machine Learning"], hIndex: 12 }),
      makeCandidate({ scholarId: "exact-high", tags: ["Natural Language Processing", "Machine Learning"], hIndex: 42 }),
    ];

    const ranked = rankScholarCandidates(candidates, ["Natural Language Processing", "Machine Learning"], {
      sortMode: "highest_hindex",
    });

    assert.equal(ranked.totalDiscovered, 4);
    assert.equal(ranked.filteredOutCount, 1);
    assert.deepEqual(
      ranked.candidates.map((c) => c.scholarId),
      ["exact-high", "exact-low", "synonym-low"],
    );
    assert.equal(ranked.candidates[0].priority, "High Priority");
  });

  it("supports peer proximity sorting near the user's h-index", () => {
    const candidates: ScholarCandidate[] = [
      makeCandidate({ scholarId: "senior", tags: ["Machine Learning"], hIndex: 65 }),
      makeCandidate({ scholarId: "peer", tags: ["Machine Learning"], hIndex: 11 }),
      makeCandidate({ scholarId: "mid", tags: ["Machine Learning"], hIndex: 26 }),
    ];

    const ranked = rankScholarCandidates(candidates, ["Machine Learning"], {
      sortMode: "peer_proximity",
      userHIndex: 10,
    });

    assert.deepEqual(
      ranked.candidates.map((c) => c.scholarId),
      ["peer", "mid", "senior"],
    );
    assert.equal(ranked.candidates[0].hIndexDelta, 1);
  });

  it("converts a candidate into a workspace Professor record", () => {
    const prof = scholarCandidateToProfessor(
      makeCandidate({ scholarId: "abc123", name: "Dr. Alice", affiliation: "TU Munich", verifiedDomain: "tum.de", hIndex: 22 }),
    );
    assert.equal(prof.id, "scholar-abc123");
    assert.equal(prof.source, "scholar");
    assert.equal(prof.country, "tum.de");
  });
});
