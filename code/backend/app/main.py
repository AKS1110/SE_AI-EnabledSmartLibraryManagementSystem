from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app import circulation
from app.database import get_db

app = FastAPI(title="Smart Library API")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])


@app.exception_handler(circulation.LibraryError)
def library_error(_: Request, exc: circulation.LibraryError):
    return JSONResponse(status_code=exc.status, content={"detail": str(exc)})


class IssueRequest(BaseModel):
    roll_no: str = Field(min_length=1, max_length=20)
    book_id: int = Field(gt=0)


# NOTE: no login yet. Add authentication before exposing this beyond your laptop.
@app.get("/health")
def health():
    return {"status": "ok"}


# scope="function" makes the commit happen before the response is sent.
@app.post("/api/circulation/issue", status_code=201)
def issue(body: IssueRequest, cur=Depends(get_db, scope="function")):
    return circulation.issue_book(cur, body.roll_no, body.book_id)


@app.post("/api/circulation/return/{issue_id}")
def give_back(issue_id: int, cur=Depends(get_db, scope="function")):
    return circulation.return_book(cur, issue_id)
