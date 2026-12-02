"""Runs the real service SQL on in-memory SQLite. Re-test on MySQL too."""
import sqlite3
from datetime import date, timedelta

import pytest

from app import circulation as c, config


class Cursor:
    """Makes sqlite accept the MySQL-style SQL used by the service."""
    def __init__(self, conn):
        self.cur = conn.cursor()

    def execute(self, sql, args=()):
        self.cur.execute(sql.replace("%s", "?").replace(" FOR UPDATE", ""), args)

    def fetchone(self):
        row = self.cur.fetchone()
        return dict(row) if row else None

    @property
    def lastrowid(self):
        return self.cur.lastrowid


DAY = date(2026, 12, 1)


@pytest.fixture
def cur():
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.executescript("""
    CREATE TABLE students(student_id INTEGER PRIMARY KEY, roll_no TEXT, status TEXT);
    CREATE TABLE assets(asset_id INTEGER PRIMARY KEY, book_id INT, status TEXT);
    CREATE TABLE loans(issue_id INTEGER PRIMARY KEY, student_id INT, asset_id INT,
        issue_date TEXT, due_date TEXT, return_date TEXT, status TEXT);
    CREATE TABLE fines(fine_id INTEGER PRIMARY KEY, issue_id INT UNIQUE, days_late INT,
        amount NUMERIC, paid_status TEXT DEFAULT 'UNPAID');
    INSERT INTO students VALUES (1,'1024160010','ACTIVE'),(2,'1024160011','ACTIVE');
    INSERT INTO assets VALUES (1,101,'AVAILABLE');
    """)
    return Cursor(conn)


def test_issue_sets_due_date_and_takes_copy(cur):   # TC-01A
    loan = c.issue_book(cur, "1024160010", 101, DAY)
    assert loan["due_date"] == (DAY + timedelta(config.LOAN_PERIOD_DAYS)).isoformat()
    with pytest.raises(c.LibraryError, match="No copy"):
        c.issue_book(cur, "1024160011", 101, DAY)


def test_on_time_return_has_no_fine(cur):           # TC-01B
    loan = c.issue_book(cur, "1024160010", 101, DAY)
    assert c.return_book(cur, loan["issue_id"], DAY)["fine"] == 0
    c.issue_book(cur, "1024160011", 101, DAY)       # copy is free again


def test_late_return_fines_and_blocks_borrowing(cur):
    loan = c.issue_book(cur, "1024160010", 101, DAY)
    late_day = date.fromisoformat(loan["due_date"]) + timedelta(5)
    result = c.return_book(cur, loan["issue_id"], late_day)
    assert (result["days_late"], result["fine"]) == (5, 5 * config.FINE_PER_DAY)
    with pytest.raises(c.LibraryError, match="unpaid"):
        c.issue_book(cur, "1024160010", 101, late_day)


def test_cannot_return_twice(cur):
    loan = c.issue_book(cur, "1024160010", 101, DAY)
    c.return_book(cur, loan["issue_id"], DAY)
    with pytest.raises(c.LibraryError, match="already"):
        c.return_book(cur, loan["issue_id"], DAY)


def test_unknown_student(cur):
    with pytest.raises(c.LibraryError) as err:
        c.issue_book(cur, "nope", 101, DAY)
    assert err.value.status == 404
