"""Issue / return rules. Plain parameterized SQL; the caller owns the transaction."""
from datetime import date, timedelta

from app import config


class LibraryError(Exception):
    def __init__(self, message, status=409):
        super().__init__(message)
        self.status = status


def _one(cur, sql, args):
    cur.execute(sql, args)
    return cur.fetchone()


def _as_date(value):
    return value if isinstance(value, date) else date.fromisoformat(value)


def days_late(due, on):
    return max(0, (on - due).days)


def issue_book(cur, roll_no, book_id, today=None):
    today = today or date.today()
    # Locking the student row stops two parallel requests beating the loan limit.
    student = _one(cur, "SELECT student_id, status FROM students "
                        "WHERE roll_no = %s FOR UPDATE", (roll_no,))
    if not student:
        raise LibraryError("Student not found", 404)
    if student["status"] != "ACTIVE":
        raise LibraryError("Student account is not active")
    sid = student["student_id"]

    if _one(cur, "SELECT 1 AS x FROM fines f JOIN loans l ON l.issue_id = f.issue_id "
                 "WHERE l.student_id = %s AND f.paid_status = 'UNPAID' LIMIT 1", (sid,)):
        raise LibraryError("Student has unpaid fines")
    if _one(cur, "SELECT 1 AS x FROM loans WHERE student_id = %s "
                 "AND return_date IS NULL AND due_date < %s LIMIT 1",
            (sid, today.isoformat())):
        raise LibraryError("Student has an overdue book")
    active = _one(cur, "SELECT COUNT(*) AS n FROM loans "
                       "WHERE student_id = %s AND return_date IS NULL", (sid,))["n"]
    if active >= config.MAX_ACTIVE_LOANS:
        raise LibraryError("Borrow limit reached")

    copy = _one(cur, "SELECT asset_id FROM assets WHERE book_id = %s "
                     "AND status = 'AVAILABLE' ORDER BY asset_id LIMIT 1 FOR UPDATE",
                (book_id,))
    if not copy:
        raise LibraryError("No copy of this book is available")

    due = today + timedelta(days=config.LOAN_PERIOD_DAYS)
    cur.execute("INSERT INTO loans (student_id, asset_id, issue_date, due_date, status) "
                "VALUES (%s, %s, %s, %s, 'ISSUED')",
                (sid, copy["asset_id"], today.isoformat(), due.isoformat()))
    issue_id = cur.lastrowid
    cur.execute("UPDATE assets SET status = 'ISSUED' WHERE asset_id = %s",
                (copy["asset_id"],))
    return {"issue_id": issue_id, "asset_id": copy["asset_id"], "due_date": due.isoformat()}


def return_book(cur, issue_id, today=None):
    today = today or date.today()
    loan = _one(cur, "SELECT asset_id, due_date, return_date FROM loans "
                     "WHERE issue_id = %s FOR UPDATE", (issue_id,))
    if not loan:
        raise LibraryError("Loan not found", 404)
    if loan["return_date"]:
        raise LibraryError("Book already returned")

    late = days_late(_as_date(loan["due_date"]), today)
    amount = late * config.FINE_PER_DAY
    cur.execute("UPDATE loans SET return_date = %s, status = 'RETURNED' "
                "WHERE issue_id = %s", (today.isoformat(), issue_id))
    cur.execute("UPDATE assets SET status = 'AVAILABLE' WHERE asset_id = %s",
                (loan["asset_id"],))
    if late:
        # The monitoring job may already have created this loan's fine.
        if _one(cur, "SELECT fine_id FROM fines WHERE issue_id = %s", (issue_id,)):
            cur.execute("UPDATE fines SET days_late = %s, amount = %s "
                        "WHERE issue_id = %s AND paid_status = 'UNPAID'",
                        (late, amount, issue_id))
        else:
            cur.execute("INSERT INTO fines (issue_id, days_late, amount) "
                        "VALUES (%s, %s, %s)", (issue_id, late, amount))
    return {"issue_id": issue_id, "days_late": late, "fine": amount}
