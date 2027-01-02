import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findReplacedSearches, type Search } from "@/lib/search-history";
import { toRecommendedUniversities } from "@/lib/recommendations";
import { formatTuitionRange } from "@/lib/utils";
import { recommendationsResponseSchema } from "@/lib/validators/recommendation.validator";
import { recordSearchSchema } from "@/lib/validators/search.validator";

const now = new Date("2027-01-02T12:00:00Z");
const search: Search = {
  mode: "Keyword",
  query: "data science",
  country: "Netherlands",
  degreeType: null,
  field: null,
};
const stored = (changes: Partial<Search>, secondsAgo: number) => ({
  ...search,
  ...changes,
  id: "stored",
  createdAt: new Date(now.getTime() - secondsAgo * 1000),
});

describe("findReplacedSearches", () => {
  const replaces = (changes: Partial<Search>, secondsAgo: number) =>
    findReplacedSearches([stored(changes, secondsAgo)], search, now).length > 0;

  it("replaces the same search, whenever it was made", () => {
    assert.ok(replaces({}, 86_400));
    assert.ok(replaces({ query: " Data  SCIENCE " }, 86_400));
  });

  it("replaces a half-typed version only when it is recent", () => {
    assert.ok(replaces({ query: "data sci" }, 5));
    assert.ok(!replaces({ query: "data sci" }, 300));
  });

  it("keeps searches that differ in any other way", () => {
    assert.ok(!replaces({ mode: "Semantic" }, 5));
    assert.ok(!replaces({ country: "United Kingdom" }, 5));
    assert.ok(!replaces({ degreeType: "Master" }, 5));
    assert.ok(!replaces({ field: "Law" }, 5));
    assert.ok(!replaces({ query: "law" }, 5));
    assert.ok(!replaces({ query: null }, 5));
  });
});

describe("recordSearchSchema", () => {
  it("ignores queries under two characters unless a filter is set", () => {
    assert.ok(!recordSearchSchema.safeParse({ query: "a" }).success);
    assert.ok(!recordSearchSchema.safeParse({}).success);
    assert.deepEqual(recordSearchSchema.parse({ query: "a", field: "Law" }), {
      query: null,
      country: null,
      degreeType: null,
      field: "Law",
      resultCount: null,
    });
  });

  it("rejects fields outside the list", () => {
    assert.ok(!recordSearchSchema.safeParse({ field: "Wizardry" }).success);
  });
});

describe("recommendations", () => {
  const university = (id: string) => ({
    id,
    userId: id,
    name: id,
    location: "Utrecht, Netherlands",
    photos: [],
    isApproved: true,
    createdAt: now.toISOString(),
  });
  const first = "11111111-1111-4111-8111-111111111111";
  const second = "22222222-2222-4222-8222-222222222222";
  const response = (score: number | null) => ({
    recommendations: [second, first].map((universityId) => ({
      universityId,
      name: universityId,
      location: "Utrecht, Netherlands",
      score,
      reason: "Popular with students",
      contentScore: score,
      collabScore: score,
      matchedCourses: [],
    })),
    personalized: score !== null,
    modelVersion: "test",
  });

  it("keeps the ranking and skips universities that are gone", () => {
    const data = recommendationsResponseSchema.parse(response(0.9));
    assert.deepEqual(
      toRecommendedUniversities(data, [
        university(first),
        university(second),
      ]).map(({ id }) => id),
      [second, first],
    );
    assert.equal(
      toRecommendedUniversities(data, [university(first)]).length,
      1,
    );
  });

  it("has no score when the list isn't personalized", () => {
    const data = recommendationsResponseSchema.parse(response(null));
    const [item] = toRecommendedUniversities(data, [university(second)]);
    assert.equal(item.recommendationScore, undefined);
    assert.equal(item.recommendationReason, "Popular with students");
  });
});

describe("formatTuitionRange", () => {
  it("says the amounts are per year", () => {
    assert.equal(
      formatTuitionRange("9250", 38000, "GBP"),
      "£9,250 to £38,000 per year",
    );
    assert.equal(formatTuitionRange(null, null, "GBP"), null);
  });
});
