import sqlite3
import pytest


class Cursor:
    """Lets sqlite run the MySQL-style SQL used by the services."""
    def __init__(self, conn):
        self.cur = conn.cursor()

    def execute(self, sql, args=()):
        self.cur.execute(sql.replace("%s", "?").replace(" FOR UPDATE", ""), args)

    def fetchone(self):
        r = self.cur.fetchone()
        return dict(r) if r else None

    def fetchall(self):
        return [dict(r) for r in self.cur.fetchall()]

    @property
    def lastrowid(self):
        return self.cur.lastrowid


@pytest.fixture
def db():
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.executescript("""
    CREATE TABLE students(student_id INTEGER PRIMARY KEY, roll_no TEXT, name TEXT, status TEXT);
    CREATE TABLE books(book_id INTEGER PRIMARY KEY, isbn TEXT, title TEXT, author TEXT,
        publisher TEXT, category TEXT);
    CREATE TABLE assets(asset_id INTEGER PRIMARY KEY, book_id INT, status TEXT);
    CREATE TABLE loans(issue_id INTEGER PRIMARY KEY, student_id INT, asset_id INT,
        issue_date TEXT, due_date TEXT, return_date TEXT, status TEXT);
    CREATE TABLE fines(fine_id INTEGER PRIMARY KEY, issue_id INT UNIQUE, days_late INT,
        amount NUMERIC, paid_status TEXT DEFAULT 'UNPAID', payment_date TEXT);
    CREATE TABLE notifications(notification_id INTEGER PRIMARY KEY, student_id INT, type TEXT,
        title TEXT, message TEXT, is_read INT DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE search_logs(search_id INTEGER PRIMARY KEY, student_id INT, query TEXT,
        category_detected TEXT, searched_at TEXT DEFAULT CURRENT_TIMESTAMP);
    INSERT INTO students VALUES (1,'1024160010','Arnav','ACTIVE'),(2,'1024160011','Aman','ACTIVE');
    INSERT INTO books VALUES (1,'111','Artificial Intelligence: A Modern Approach','Stuart Russell','Pearson','Artificial Intelligence'),
        (2,'222','Database System Concepts','Silberschatz','McGraw','Database');
    INSERT INTO assets VALUES (1,1,'AVAILABLE'),(2,2,'AVAILABLE'),(3,2,'AVAILABLE');
    """)
    return Cursor(conn)
