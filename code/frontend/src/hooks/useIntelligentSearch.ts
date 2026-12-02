import { useState } from "react";
import { api, errorMessage } from "../api";
import type { MockSearchResponse } from "../mockData/mockData";

export function useIntelligentSearch(rollNo: string) {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<MockSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const search = async (searchQuery?: string) => {
    const finalQuery = searchQuery ?? query;

    if (!finalQuery.trim()) {
      setError("Please enter something to search.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api<MockSearchResponse>("/api/search/intelligent", {
        method: "POST",
        body: JSON.stringify({ roll_no: rollNo, query: finalQuery }),
      });
      setResult(response);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return {
    query,
    setQuery,
    result,
    loading,
    error,
    search,
  };
}