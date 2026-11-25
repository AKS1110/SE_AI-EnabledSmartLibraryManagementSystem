import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { mockLoans } from "../mockData/mockData";
import type { MockLoan } from "../mockData/mockData";
import {
  LOAN_PERIOD_DAYS,
  calculateLoanDetails,
  formatDate,
} from "../utils/loanRules";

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

interface LoansState {
  loans: MockLoan[];
  events: LoanEvent[];
}

interface StudentLoansContextType {
  loans: MockLoan[];
  events: LoanEvent[];
  issueAsset: (rollNo: string, assetName: string) => void;
  returnAsset: (issueId: number) => void;
  payFine: (issueId: number) => void;
}

const StudentLoansContext =
  createContext<StudentLoansContextType | null>(null);

function newEventId(kind: LoanEvent["kind"]): string {
  return `${kind.toLowerCase()}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

export function StudentLoansProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Loans and the activity log change together, so they live in one state.
  const [state, setState] = useState<LoansState>({
    loans: mockLoans,
    events: [],
  });

  const issueAsset = (rollNo: string, assetName: string) => {
    const issueDate = new Date();

    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + LOAN_PERIOD_DAYS);

    const newLoan: MockLoan = {
      Issue_Id: Date.now(),
      Roll_No: rollNo,
      Asset_Name: assetName,
      Issue_Date: formatDate(issueDate),
      Due_Date: formatDate(dueDate),
      Return_Date: null,
      Status: "ISSUED",
      Overdue_Days: 0,
      Fine_Amount: 0,
      Paid_Status: null,
    };

    setState((current) => {
      // A student cannot borrow a second copy of a book they still hold.
      const alreadyBorrowed = current.loans.some(
        (loan) =>
          loan.Roll_No === rollNo &&
          loan.Asset_Name === assetName &&
          loan.Status !== "RETURNED"
      );

      if (alreadyBorrowed) {
        return current;
      }

      return {
        loans: [...current.loans, newLoan],
        events: [
          ...current.events,
          {
            id: newEventId("BORROWED"),
            Roll_No: rollNo,
            kind: "BORROWED",
            assetName,
            date: newLoan.Issue_Date,
            dueDate: newLoan.Due_Date,
          },
        ],
      };
    });
  };

  const returnAsset = (issueId: number) => {
    const returnDate = formatDate(new Date());

    setState((current) => {
      const loan = current.loans.find(
        (item) => item.Issue_Id === issueId && item.Status !== "RETURNED"
      );

      if (!loan) {
        return current;
      }

      const returnedLoan: MockLoan = {
        ...loan,
        Status: "RETURNED",
        Return_Date: returnDate,
      };

      return {
        loans: current.loans.map((item) =>
          item.Issue_Id === issueId ? returnedLoan : item
        ),
        events: [
          ...current.events,
          {
            id: newEventId("RETURNED"),
            Roll_No: loan.Roll_No,
            kind: "RETURNED",
            assetName: loan.Asset_Name,
            date: returnDate,
            fineAmount: calculateLoanDetails(returnedLoan).Fine_Amount,
          },
        ],
      };
    });
  };

  // Marks the fine of a returned loan as paid.
  const payFine = (issueId: number) => {
    setState((current) => {
      const loan = current.loans.find(
        (item) => item.Issue_Id === issueId && item.Status === "RETURNED"
      );

      if (!loan) {
        return current;
      }

      const details = calculateLoanDetails(loan);

      if (details.Fine_Amount === 0 || details.Paid_Status === "PAID") {
        return current;
      }

      const paidLoan: MockLoan = { ...loan, Paid_Status: "PAID" };

      return {
        loans: current.loans.map((item) =>
          item.Issue_Id === issueId ? paidLoan : item
        ),
        events: [
          ...current.events,
          {
            id: newEventId("FINE_PAID"),
            Roll_No: loan.Roll_No,
            kind: "FINE_PAID",
            assetName: loan.Asset_Name,
            date: formatDate(new Date()),
            fineAmount: details.Fine_Amount,
          },
        ],
      };
    });
  };

  return (
    <StudentLoansContext.Provider
      value={{
        loans: state.loans,
        events: state.events,
        issueAsset,
        returnAsset,
        payFine,
      }}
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
    loans: context.loans
      .filter((loan) => loan.Roll_No === rollNo)
      .map(calculateLoanDetails),

    events: context.events.filter((event) => event.Roll_No === rollNo),

    issueAsset: (assetName: string) =>
      context.issueAsset(rollNo, assetName),

    returnAsset: context.returnAsset,

    payFine: context.payFine,
  };
}
