from datetime import date, timedelta

import pytest

from app import circulation as c, monitoring, queries, search

DAY = date(2026, 12, 1)


def test_overdue_monitor_creates_fine_and_one_notification(db):   # TC-04A
    loan = c.issue_book(db, "1024160010", 1, DAY - timedelta(19))   # due 5 days ago
    later = DAY
    r = monitoring.monitor_overdues(db, later)
    assert r == {"overdue_loans": 1, "fines_created": 1, "notifications_created": 1}
    db.execute("SELECT days_late, amount FROM fines WHERE issue_id = %s", (loan["issue_id"],))
    f = db.fetchone()
    assert (f["days_late"], f["amount"]) == (5, 25)                  # 5 days x Rs 5
    again = monitoring.monitor_overdues(db, later)
    assert again["notifications_created"] == 0 and again["fines_created"] == 0


def test_loans_view_and_payment_flow(db):
    loan = c.issue_book(db, "1024160010", 1, DAY - timedelta(19))
    row = queries.student_loans(db, "1024160010", DAY)[0]
    assert (row["Status"], row["Overdue_Days"], row["Fine_Amount"]) == ("OVERDUE", 5, 25)
    with pytest.raises(c.LibraryError, match="Return the book"):
        queries.pay_fine(db, loan["issue_id"], DAY)
    c.return_book(db, loan["issue_id"], DAY)
    queries.pay_fine(db, loan["issue_id"], DAY)
    row = queries.student_loans(db, "1024160010", DAY)[0]
    assert (row["Status"], row["Paid_Status"]) == ("RETURNED", "PAID")
    with pytest.raises(c.LibraryError, match="already paid"):
        queries.pay_fine(db, loan["issue_id"], DAY)


def test_search_ranks_logs_and_respects_availability(db):          # TC-02A/B
    r = search.search(db, "1024160010", "Find beginner friendly books on Machine Learning")
    assert r["category"] == "Artificial Intelligence"
    assert [x["title"] for x in r["results"]] == ["Artificial Intelligence: A Modern Approach"]
    db.execute("SELECT category_detected FROM search_logs")
    assert db.fetchone()["category_detected"] == "Artificial Intelligence"
    c.issue_book(db, "1024160011", 1, DAY)                          # only AI copy taken
    assert search.search(db, "1024160010", "available AI books")["results"] == []
    exact = search.search(db, "1024160010", "Database System Concepts")
    assert exact["results"][0]["title"] == "Database System Concepts"


def test_demand_report_flags_low_stock(db):                        # TC-04B
    c.issue_book(db, "1024160011", 1, DAY)                          # AI copies: 0 free
    for _ in range(3):
        search.search(db, "1024160010", "AI books")
    rep = {r["category"]: r for r in monitoring.demand_report(db)}
    assert rep["Artificial Intelligence"]["high_demand_low_stock"] is True


def test_notifications_read_flags(db):
    db.execute("INSERT INTO notifications (student_id, type, title, message) VALUES (1,'OVERDUE','t','m')")
    n = queries.notifications(db, "1024160010")
    assert n[0]["read"] is False
    queries.mark_read(db, n[0]["id"])
    assert queries.notifications(db, "1024160010")[0]["read"] is True


def test_overdue_list_shows_live_days_and_fine(db):
    c.issue_book(db, "1024160010", 1, DAY - timedelta(19))          # 5 days overdue
    c.issue_book(db, "1024160011", 2, DAY)                          # not overdue
    rows = monitoring.overdue_list(db, DAY)
    assert len(rows) == 1
    assert (rows[0]["roll_no"], rows[0]["days_late"], rows[0]["fine_amount"]) == ("1024160010", 5, 25)
