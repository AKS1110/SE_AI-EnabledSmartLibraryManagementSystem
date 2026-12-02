"""Deterministic overdue + demand logic (no AI is trusted with money)."""
from datetime import date

from app import config
from app.circulation import days_late, _as_date


def monitor_overdues(cur, today=None):
    today = today or date.today()
    cur.execute("SELECT l.issue_id, l.student_id, l.due_date FROM loans l "
                "WHERE l.return_date IS NULL AND l.due_date < %s", (today.isoformat(),))
    loans = cur.fetchall()
    fines = notes = 0
    for loan in loans:
        iid = loan["issue_id"]
        late = days_late(_as_date(loan["due_date"]), today)
        amount = late * config.FINE_PER_DAY
        cur.execute("UPDATE loans SET status = 'OVERDUE' WHERE issue_id = %s", (iid,))
        cur.execute("SELECT fine_id FROM fines WHERE issue_id = %s", (iid,))
        if cur.fetchone():
            cur.execute("UPDATE fines SET days_late = %s, amount = %s "
                        "WHERE issue_id = %s AND paid_status = 'UNPAID'", (late, amount, iid))
        else:
            cur.execute("INSERT INTO fines (issue_id, days_late, amount) VALUES (%s, %s, %s)",
                        (iid, late, amount))
            fines += 1
        marker = f"[loan #{iid}]"      # notifications has no loan column, so dedupe on this tag
        cur.execute("SELECT 1 AS x FROM notifications WHERE student_id = %s "
                    "AND type = 'OVERDUE' AND message LIKE %s", (loan["student_id"], "%" + marker + "%"))
        if not cur.fetchone():
            cur.execute("INSERT INTO notifications (student_id, type, title, message) "
                        "VALUES (%s, 'OVERDUE', 'Book Overdue', %s)",
                        (loan["student_id"], f"Your book is overdue {marker}. Fine so far: "
                                             f"Rs. {amount}. Please return it."))
            notes += 1
    return {"overdue_loans": len(loans), "fines_created": fines, "notifications_created": notes}


def overdue_list(cur, today=None):
    """Every active loan past its due date, with live days late and fine."""
    today = today or date.today()
    cur.execute(
        "SELECT l.issue_id, s.name, s.roll_no, b.title, l.due_date FROM loans l "
        "JOIN students s ON s.student_id = l.student_id "
        "JOIN assets a ON a.asset_id = l.asset_id "
        "JOIN books b ON b.book_id = a.book_id "
        "WHERE l.return_date IS NULL AND l.due_date < %s ORDER BY l.due_date",
        (today.isoformat(),))
    rows = []
    for r in cur.fetchall():
        due = _as_date(r["due_date"])
        late = days_late(due, today)
        rows.append({"issue_id": r["issue_id"], "student_name": r["name"],
                     "roll_no": r["roll_no"], "asset_name": r["title"],
                     "due_date": due.isoformat(), "days_late": late,
                     "fine_amount": late * config.FINE_PER_DAY})
    return rows


def demand_report(cur):
    """Categories people search a lot but that have little stock left."""
    cur.execute(
        "SELECT s.category_detected AS category, COUNT(*) AS searches FROM search_logs s "
        "WHERE s.category_detected IS NOT NULL GROUP BY s.category_detected "
        "ORDER BY searches DESC")
    rows = []
    for r in cur.fetchall():
        cur.execute("SELECT COALESCE(SUM(a.status = 'AVAILABLE'), 0) AS free, COUNT(a.asset_id) AS total "
                    "FROM books b LEFT JOIN assets a ON a.book_id = b.book_id WHERE b.category = %s",
                    (r["category"],))
        st = cur.fetchone()
        free, total = int(st["free"]), int(st["total"])
        flagged = r["searches"] >= config.DEMAND_MIN_SEARCHES and free <= config.LOW_STOCK_COPIES
        rows.append({"category": r["category"], "search_count": r["searches"],
                     "available_copies": free, "total_copies": total,
                     "high_demand_low_stock": flagged,
                     "recommendation": "Purchase additional copies" if flagged else "No action"})
    return rows
