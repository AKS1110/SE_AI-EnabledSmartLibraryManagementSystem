import { COPIES_HELD_BY_OTHERS, mockAssets } from "../mockData/mockData";
import type {
  MockAsset,
  MockSearchResponse,
  MockSearchResult,
} from "../mockData/mockData";

// Keyword search over the mock catalogue. It does NOT use an AI model,
// so it always reports used_ai: false. When a real AI backend is added,
// that backend will set used_ai: true and the UI labels will follow.

// Subjects the catalogue knows about, with the words people use for them.
const TOPICS: { category: string; terms: string[] }[] = [
  {
    category: "Artificial Intelligence",
    terms: ["artificial intelligence", "ai"],
  },
  {
    category: "Machine Learning",
    terms: [
      "machine learning",
      "ml",
      "deep learning",
      "neural network",
      "neural networks",
    ],
  },
  { category: "Programming", terms: ["programming", "coding", "code"] },
  { category: "Database", terms: ["database", "databases", "dbms", "sql"] },
  { category: "Networking", terms: ["networking", "network", "networks"] },
  {
    category: "Operating Systems",
    terms: ["operating systems", "operating system", "os"],
  },
  {
    category: "Algorithms",
    terms: ["algorithms", "algorithm", "dsa", "data structures"],
  },
  { category: "Robotics", terms: ["robotics", "robotic", "robot", "robots"] },
];

// Longest terms first, so "neural networks" is matched before "networks".
const TERM_LIST = TOPICS.flatMap((topic) =>
  topic.terms.map((term) => ({ term, category: topic.category })),
).sort((a, b) => b.term.length - a.term.length);

// Words that carry no search meaning.
const STOP_WORDS = new Set([
  "find",
  "show",
  "me",
  "the",
  "an",
  "of",
  "for",
  "to",
  "in",
  "on",
  "about",
  "any",
  "some",
  "all",
  "please",
  "with",
  "and",
  "or",
  "is",
  "are",
  "do",
  "you",
  "have",
  "what",
  "which",
  "can",
  "get",
  "want",
  "need",
  "looking",
  "book",
  "books",
  "resource",
  "resources",
  "textbook",
  "textbooks",
  "material",
  "materials",
  "library",
  "available",
  "availability",
  "borrow",
  "issue",
  "stock",
]);

const delay = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function joinNames(names: string[]): string {
  if (names.length <= 1) return names.join("");

  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

// Finds subjects in the query and returns the words left over.
function detectTopics(normalized: string) {
  let remaining = ` ${normalized} `;
  const categories: string[] = [];

  for (const { term, category } of TERM_LIST) {
    const pattern = ` ${term} `;

    if (remaining.includes(pattern)) {
      if (!categories.includes(category)) categories.push(category);
      remaining = remaining.split(pattern).join(" ");
    }
  }

  return { categories, remaining: remaining.trim() };
}

function toResult(asset: MockAsset, score: number): MockSearchResult {
  const heldByOthers = COPIES_HELD_BY_OTHERS[asset.Asset_Id] ?? 0;

  return {
    asset_id: asset.Asset_Id,
    title: asset.Title,
    isbn: null,
    publisher: asset.Author_Publisher,
    category: asset.Category,
    total_copies: asset.Total_Copies,
    currently_issued: heldByOthers,
    available_copies: Math.max(asset.Total_Copies - heldByOthers, 0),
    relevance_score: Number(score.toFixed(2)),
  };
}

export async function searchCatalog(
  _rollNo: string,
  queryText: string,
): Promise<MockSearchResponse> {
  await delay(500);

  const normalized = normalize(queryText);

  const isAvailableRequest =
    /\b(available|availability|borrow|issue|in stock)\b/.test(normalized) ||
    normalized.includes("can i get");

  const { categories, remaining } = detectTopics(normalized);

  const keywords = remaining
    .split(" ")
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

  const isBrowseRequest = categories.length === 0 && keywords.length === 0;

  const scored = mockAssets.map((asset) => {
    const assetWords = normalize(
      `${asset.Title} ${asset.Author_Publisher} ${asset.Category}`,
    ).split(" ");

    let score = 0;
    const matchedKeywords: string[] = [];

    if (categories.includes(asset.Category)) {
      score += 1;
    }

    for (const keyword of keywords) {
      if (assetWords.some((word) => word.startsWith(keyword))) {
        score += 0.5;
        matchedKeywords.push(keyword);
      }
    }

    return { asset, score: isBrowseRequest ? 0.5 : score, matchedKeywords };
  });

  const results = scored
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) => b.score - a.score || a.asset.Title.localeCompare(b.asset.Title),
    )
    .map((entry) => toResult(entry.asset, entry.score));

  // Search words that matched no book at all (reported honestly to the user).
  const unmatchedKeywords = keywords.filter(
    (keyword) =>
      !scored.some((entry) => entry.matchedKeywords.includes(keyword)),
  );

  const availabilityNote = isAvailableRequest ? " you can borrow" : "";

  let intent: string;

  if (results.length === 0) {
    const subjects = Array.from(
      new Set(mockAssets.map((asset) => asset.Category)),
    ).sort();

    intent = `No resources matched “${queryText.trim()}”. Try a subject such as ${joinNames(subjects)}, or a title or author.`;
  } else if (isBrowseRequest) {
    intent = isAvailableRequest
      ? "Showing the resources you can borrow right now."
      : "Showing all library resources.";
  } else if (categories.length > 0) {
    intent = `Looking for ${joinNames(categories)} resources${availabilityNote}.`;
  } else {
    intent = `Searching titles, authors and subjects for “${keywords.join(" ")}”${availabilityNote}.`;
  }

  if (results.length > 0 && unmatchedKeywords.length > 0) {
    intent += ` No catalogue match for: ${unmatchedKeywords.join(", ")}.`;
  }

  return {
    intent,
    category: categories.length > 0 ? categories.join(", ") : null,
    is_available_request: isAvailableRequest,
    used_ai: false,
    fallback_used: false,
    results,
  };
}