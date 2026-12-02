import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { api, errorMessage } from "../api";
import type { MockLoan } from "../mockData/mockData";
import { formatDate } from "../utils/loanRules";

// One thing a student did: used to create "borrowed / returned / paid"
// notifications.
export interface LoanEvent {
  id: string;
  Roll_No: string;
  kind: "BORROWED" | "RETURNED" | "FINE_PAID";
  assetName: string;
  date: string;
  dueDate?: string;
  fineAmount?: number;
}

export interface ActionResult {
  ok: boolean;
  message: string;
}

interface StudentLoansContextType {
  loans: MockLoan[];
  events: LoanEvent[];
  error: string;
  issueBook: (bookId: number, title: string) => Promise<ActionResult>;
  returnAsset: (issueId: number) => Promise<void>;
  payFine: (issueId: number) => Promise<void>;
}

const StudentLoansContext =
  createContext<StudentLoansContextType | null>(null);

function newEventId(kind: LoanEvent["kind"]): string {
  return `${kind.toLowerCase()}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export function StudentLoansProvider({
  rollNo,
  children,
}: {
  rollNo: string;
  children: ReactNode;
}) {
  const [loans, setLoans] = useState<MockLoan[]>([]);
  const [events, setEvents] = useState<LoanEvent[]>([]);
  const [error, setError] = useState("");

  const loadLoans = async () => {
    const data = await api<MockLoan[]>(`/api/students/${rollNo}/loans`);
    setLoans(data);
    setError("");
  };

  useEffect(() => {
    let active = true;

    api<MockLoan[]>(`/api/students/${rollNo}/loans`)
      .then((data) => {
        if (active) {
          setLoans(data);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(errorMessage(e));
      });

    return () => {
      active = false;
    };
  }, [rollNo]);

  const addEvent = (event: Omit<LoanEvent, "id" | "Roll_No">) => {
    setEvents((current) => [
      ...current,
      { ...event, id: newEventId(event.kind), Roll_No: rollNo },
    ]);
  };

  const issueBook = async (
    bookId: number,
    title: string
  ): Promise<ActionResult> => {
    try {
      const issued = await api<{ due_date: string }>(
        "/api/circulation/issue",
        {
          method: "POST",
          body: JSON.stringify({ roll_no: rollNo, book_id: bookId }),
        }
      );

      await loadLoans();
      addEvent({
        kind: "BORROWED",
        assetName: title,
        date: formatDate(new Date()),
        dueDate: issued.due_date,
      });

      return { ok: true, message: "Resource issued successfully" };
    } catch (e) {
      return { ok: false, message: errorMessage(e) };
    }
  };

  const returnAsset = async (issueId: number) => {
    const loan = loans.find((item) => item.Issue_Id === issueId);

    try {
      const result = await api<{ fine: number }>(
        `/api/circulation/return/${issueId}`,
        { method: "POST" }
      );

      await loadLoans();
      addEvent({
        kind: "RETURNED",
        assetName: loan?.Asset_Name ?? "the book",
        date: formatDate(new Date()),
        fineAmount: result.fine,
      });
    } catch (e) {
      window.alert(errorMessage(e));
    }
  };

  const payFine = async (issueId: number) => {
    const loan = loans.find((item) => item.Issue_Id === issueId);

    try {
      await api(`/api/fines/${issueId}/pay`, { method: "POST" });

      await loadLoans();
      addEvent({
        kind: "FINE_PAID",
        assetName: loan?.Asset_Name ?? "the book",
        date: formatDate(new Date()),
        fineAmount: loan?.Fine_Amount ?? 0,
      });
    } catch (e) {
      window.alert(errorMessage(e));
    }
  };

  return (
    <StudentLoansContext.Provider
      value={{ loans, events, error, issueBook, returnAsset, payFine }}
    >
      {children}
    </StudentLoansContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStudentLoans(rollNo: string) {
  const context = useContext(StudentLoansContext);

  if (!context) {
    throw new Error(
      "useStudentLoans must be used inside StudentLoansProvider"
    );
  }

  return {
    ...context,
    loans: context.loans.filter((loan) => loan.Roll_No === rollNo),
    events: context.events.filter((event) => event.Roll_No === rollNo),
  };
}
