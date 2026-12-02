"""Read APIs for the student dashboard. Output field names match the frontend's mock types."""
from datetime import date

from app import config
from app.circulation import LibraryError, _as_date, _one, days_late


def _student(cur, roll_no):
    s = _one(cur, "SELECT student_id, name FROM students WHERE roll_no = %s", (roll_no,))
    if not s:
        raise LibraryError("Student not found", 404)
    return s


def student_loans(cur, roll_no, today=None):
    today = today or date.today()
    sid = _student(cur, roll_no)["student_id"]
    cur.execute(
        "SELECT l.issue_id, b.title, l.issue_date, l.due_date, l.return_date, "
        "f.amount AS fine_amount, f.paid_status "
        "FROM loans l JOIN assets a ON a.asset_id = l.asset_id "
        "JOIN books b ON b.book_id = a.book_id "
        "LEFT JOIN fines f ON f.issue_id = l.issue_id "
        "WHERE l.student_id = %s ORDER BY l.issue_id", (sid,))
    out = []
    for r in cur.fetchall():
        due = _as_date(r["due_date"])
        ret = _as_date(r["return_date"]) if r["return_date"] else None
        late = days_late(due, ret or today)
        if ret and r["fine_amount"] is not None:      # fine is final once returned
            amount, paid = float(r["fine_amount"]), r["paid_status"]
        else:                                         # active loan: always live
            amount = late * config.FINE_PER_DAY
            paid = (r["paid_status"] or "UNPAID") if amount else None
        out.append({
            "Issue_Id": r["issue_id"], "Roll_No": roll_no, "Asset_Name": r["title"],
            "Issue_Date": _as_date(r["issue_date"]).isoformat(), "Due_Date": due.isoformat(),
            "Return_Date": ret.isoformat() if ret else None,
            "Status": "RETURNED" if ret else ("OVERDUE" if late else "ISSUED"),
            "Overdue_Days": late, "Fine_Amount": amount, "Paid_Status": paid})
    return out


def pay_fine(cur, issue_id, today=None):
    today = today or date.today()
    loan = _one(cur, "SELECT return_date FROM loans WHERE issue_id = %s", (issue_id,))
    if not loan:
        raise LibraryError("Loan not found", 404)
    if not loan["return_date"]:
        raise LibraryError("Return the book before paying the fine")
    fine = _one(cur, "SELECT paid_status FROM fines WHERE issue_id = %s", (issue_id,))
    if not fine:
        raise LibraryError("No fine for this loan", 404)
    if fine["paid_status"] == "PAID":
        raise LibraryError("Fine already paid")
    cur.execute("UPDATE fines SET paid_status = 'PAID', payment_date = %s WHERE issue_id = %s",
                (today.isoformat(), issue_id))
    return {"issue_id": issue_id, "paid_status": "PAID"}


def notifications(cur, roll_no):
    sid = _student(cur, roll_no)["student_id"]
    cur.execute("SELECT notification_id, type, title, message, is_read, created_at "
                "FROM notifications WHERE student_id = %s ORDER BY notification_id DESC", (sid,))
    return [{"id": r["notification_id"], "type": r["type"], "title": r["title"],
             "message": r["message"], "date": str(r["created_at"])[:10],
             "read": bool(r["is_read"])} for r in cur.fetchall()]


def mark_read(cur, notification_id):
    cur.execute("UPDATE notifications SET is_read = 1 WHERE notification_id = %s", (notification_id,))
    return {"id": notification_id, "read": True}


def mark_all_read(cur, roll_no):
    sid = _student(cur, roll_no)["student_id"]
    cur.execute("UPDATE notifications SET is_read = 1 WHERE student_id = %s", (sid,))
    return {"read": True}
