"""Keyword search (the documented non-AI fallback). An LLM can later replace parse_query()."""
import re

from app.circulation import _one

STOP = {"find", "show", "me", "some", "good", "books", "book", "about", "on", "for", "the", "a",
        "an", "and", "of", "to", "i", "want", "need", "suggest", "recommend", "beginner",
        "friendly", "available", "learning", "in", "with", "please", "any"}
SYNONYMS = {   # word -> category in the catalogue
    "ai": "Artificial Intelligence", "artificial": "Artificial Intelligence",
    "intelligence": "Artificial Intelligence", "ml": "Artificial Intelligence",
    "machine": "Artificial Intelligence", "deep": "Artificial Intelligence",
    "learning": "Artificial Intelligence", "database": "Database", "databases": "Database",
    "sql": "Database", "dbms": "Database", "algorithm": "Algorithms", "algorithms": "Algorithms",
    "programming": "Programming", "coding": "Programming", "java": "Programming", "c": "Programming",
    "network": "Computer Networks", "networks": "Computer Networks", "networking": "Computer Networks",
    "os": "Operating Systems", "operating": "Operating Systems", "software": "Software Engineering",
    "engineering": "Software Engineering"}


def parse_query(query):
    words = re.findall(r"[a-z0-9+#]+", query.lower())
    keywords = [w for w in words if w not in STOP]
    cats = [SYNONYMS[w] for w in words if w in SYNONYMS and not (w == "learning" and "machine" not in words and "deep" not in words)]
    return {"keywords": keywords, "category": cats[0] if cats else None,
            "is_available_request": "available" in words or "availability" in words}


def search(cur, roll_no, query, limit=20):
    parsed = parse_query(query)
    cur.execute(
        "SELECT b.book_id, b.isbn, b.title, b.author, b.publisher, b.category, "
        "COUNT(a.asset_id) AS total, COALESCE(SUM(a.status = 'AVAILABLE'), 0) AS free "
        "FROM books b LEFT JOIN assets a ON a.book_id = b.book_id "
        "GROUP BY b.book_id, b.isbn, b.title, b.author, b.publisher, b.category")
    results = []
    for b in cur.fetchall():
        score = 0.0
        text = f"{b['title']} {b['author'] or ''}".lower()
        for kw in parsed["keywords"]:
            if kw in text:
                score += 3 if kw in b["title"].lower() else 1
        if parsed["category"] and b["category"] == parsed["category"]:
            score += 2
        if score <= 0:
            continue
        free, total = int(b["free"]), int(b["total"])
        if parsed["is_available_request"] and free == 0:
            continue
        results.append({"asset_id": b["book_id"], "book_id": b["book_id"], "title": b["title"],
                        "isbn": b["isbn"], "publisher": b["publisher"], "category": b["category"],
                        "total_copies": total, "currently_issued": total - free,
                        "available_copies": free, "relevance_score": score})
    results.sort(key=lambda r: (-r["relevance_score"], -r["available_copies"]))
    student = _one(cur, "SELECT student_id FROM students WHERE roll_no = %s", (roll_no,))
    cur.execute("INSERT INTO search_logs (student_id, query, category_detected) VALUES (%s, %s, %s)",
                (student["student_id"] if student else None, query[:500], parsed["category"]))
    return {"intent": "RESOURCE_SEARCH", "category": parsed["category"],
            "is_available_request": parsed["is_available_request"],
            "used_ai": False, "fallback_used": True, "results": results[:limit]}
