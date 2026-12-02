import os

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app import circulation, monitoring, queries, search
from app.database import get_db

app = FastAPI(title="Smart Library API")
app.add_middleware(CORSMiddleware,
                   allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["*"], allow_headers=["*"])


@app.exception_handler(circulation.LibraryError)
def library_error(_: Request, exc: circulation.LibraryError):
    return JSONResponse(status_code=exc.status, content={"detail": str(exc)})


class IssueRequest(BaseModel):
    roll_no: str = Field(min_length=1, max_length=20)
    book_id: int = Field(gt=0)


class SearchRequest(BaseModel):
    roll_no: str = Field(min_length=1, max_length=20)
    query: str = Field(min_length=1, max_length=500)


# NOTE: no login yet. Add authentication before exposing this beyond your laptop.
# scope="function" makes each request commit before the response is sent.
DB = Depends(get_db, scope="function")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/circulation/issue", status_code=201)
def issue(body: IssueRequest, cur=DB):
    return circulation.issue_book(cur, body.roll_no, body.book_id)


@app.post("/api/circulation/return/{issue_id}")
def give_back(issue_id: int, cur=DB):
    return circulation.return_book(cur, issue_id)


@app.get("/api/students/{roll_no}/loans")
def loans(roll_no: str, cur=DB):
    return queries.student_loans(cur, roll_no)


@app.post("/api/fines/{issue_id}/pay")
def pay(issue_id: int, cur=DB):
    return queries.pay_fine(cur, issue_id)


@app.get("/api/students/{roll_no}/notifications")
def notifications(roll_no: str, cur=DB):
    return queries.notifications(cur, roll_no)


@app.post("/api/students/{roll_no}/notifications/read-all")
def read_all(roll_no: str, cur=DB):
    return queries.mark_all_read(cur, roll_no)


@app.post("/api/notifications/{notification_id}/read")
def read_one(notification_id: int, cur=DB):
    return queries.mark_read(cur, notification_id)


@app.post("/api/search/intelligent")
def intelligent_search(body: SearchRequest, cur=DB):
    return search.search(cur, body.roll_no, body.query)


@app.post("/api/cron/monitor-overdues")
def monitor(cur=DB, x_cron_token: str | None = Header(default=None)):
    expected = os.getenv("CRON_TOKEN")          # unset = open, fine for a local demo
    if expected and x_cron_token != expected:
        raise HTTPException(status_code=401, detail="Invalid cron token")
    return monitoring.monitor_overdues(cur)


@app.get("/api/admin/overdue")
def overdue(cur=DB):
    return monitoring.overdue_list(cur)


@app.get("/api/admin/demand")
def demand(cur=DB):
    return monitoring.demand_report(cur)
