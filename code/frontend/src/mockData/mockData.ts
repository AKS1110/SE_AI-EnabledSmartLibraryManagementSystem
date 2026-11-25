import {
  FINE_PER_DAY,
  LOAN_PERIOD_DAYS,
  calculateLoanDetails,
  daysFromToday,
} from "../utils/loanRules";

export interface MockStudent {
  Roll_No: string;
  Name: string;
  Department: string;
  Year: number;
  Status: string;
}

export interface MockAsset {
  Asset_Id: number;
  Title: string;
  Author_Publisher: string;
  Category: string;
  Status: string;
  Total_Copies: number;
}

export interface MockLoan {
  Issue_Id: number;
  Roll_No: string;
  Asset_Name: string;
  Issue_Date: string;
  Due_Date: string;
  Return_Date: string | null;
  Status: "ISSUED" | "RETURNED" | "OVERDUE";
  Overdue_Days: number;
  Fine_Amount: number;
  Paid_Status: "PAID" | "UNPAID" | null;
}

export interface MockNotification {
  id: string;
  Roll_No: string;
  type: "OVERDUE" | "REMINDER" | "COLLECTION" | "FINE" | "LOAN";
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface MockDemandLog {
  category: string;
  search_count: number;
}

export interface MockOverdueIssue {
  issue_id: number;
  student_name: string;
  roll_no: string;
  asset_name: string;
  due_date: string;
  days_late: number;
  fine_amount: number;
}

export interface MockSearchResult {
  asset_id: number;
  title: string;
  isbn: string | null;
  publisher: string | null;
  category: string | null;
  total_copies: number;
  currently_issued: number;
  available_copies: number;
  relevance_score: number;
}

export interface MockSearchResponse {
  intent: string;
  category: string | null;
  is_available_request: boolean;
  used_ai: boolean;
  fallback_used: boolean;
  results: MockSearchResult[];
}

export const mockStudents: MockStudent[] = [
  {
    Roll_No: "1024160010",
    Name: "Arnav Agarwal",
    Department: "Computer Science",
    Year: 2,
    Status: "ACTIVE",
  },
  {
    Roll_No: "1024160011",
    Name: "Aman Sharma",
    Department: "Computer Science",
    Year: 3,
    Status: "ACTIVE",
  },
  {
    Roll_No: "1024160012",
    Name: "Simran Kaur",
    Department: "Information Technology",
    Year: 2,
    Status: "ACTIVE",
  },
];

export const mockAssets: MockAsset[] = [
  {
    Asset_Id: 101,
    Title: "Artificial Intelligence: A Modern Approach",
    Author_Publisher: "Stuart Russell & Peter Norvig",
    Category: "Artificial Intelligence",
    Status: "AVAILABLE",
    Total_Copies: 5,
  },
  {
    Asset_Id: 102,
    Title: "Clean Code",
    Author_Publisher: "Robert C. Martin",
    Category: "Programming",
    Status: "AVAILABLE",
    Total_Copies: 4,
  },
  {
    Asset_Id: 103,
    Title: "Database System Concepts",
    Author_Publisher: "Silberschatz, Korth & Sudarshan",
    Category: "Database",
    Status: "AVAILABLE",
    Total_Copies: 3,
  },
  {
    Asset_Id: 104,
    Title: "Computer Networks",
    Author_Publisher: "Andrew S. Tanenbaum",
    Category: "Networking",
    Status: "AVAILABLE",
    Total_Copies: 4,
  },
  {
    Asset_Id: 105,
    Title: "Machine Learning with Python",
    Author_Publisher: "Sebastian Raschka",
    Category: "Machine Learning",
    Status: "AVAILABLE",
    Total_Copies: 3,
  },
  {
    Asset_Id: 106,
    Title: "Operating System Concepts",
    Author_Publisher: "Silberschatz, Galvin & Gagne",
    Category: "Operating Systems",
    Status: "AVAILABLE",
    Total_Copies: 4,
  },
  {
    Asset_Id: 107,
    Title: "Introduction to Algorithms",
    Author_Publisher: "Cormen, Leiserson, Rivest & Stein",
    Category: "Algorithms",
    Status: "AVAILABLE",
    Total_Copies: 5,
  },
  {
    Asset_Id: 108,
    Title: "Robotics Engineering Handbook",
    Author_Publisher: "Academic Press",
    Category: "Robotics",
    Status: "AVAILABLE",
    Total_Copies: 2,
  },
];

const STUDENT_ROLL_NO = "1024160010";

// Builds a mock loan from "how many days ago" values, so the demo data
// stays correct on any day. Due date, fine and status are worked out by
// the same rules the app uses (see utils/loanRules.ts).
function makeLoan(options: {
  issueId: number;
  assetName: string;
  issuedDaysAgo: number;
  returnedDaysAgo: number | null;
  paidStatus: MockLoan["Paid_Status"];
}): MockLoan {
  return calculateLoanDetails({
    Issue_Id: options.issueId,
    Roll_No: STUDENT_ROLL_NO,
    Asset_Name: options.assetName,
    Issue_Date: daysFromToday(-options.issuedDaysAgo),
    Due_Date: daysFromToday(LOAN_PERIOD_DAYS - options.issuedDaysAgo),
    Return_Date:
      options.returnedDaysAgo === null
        ? null
        : daysFromToday(-options.returnedDaysAgo),
    Status: options.returnedDaysAgo === null ? "ISSUED" : "RETURNED",
    Overdue_Days: 0,
    Fine_Amount: 0,
    Paid_Status: options.paidStatus,
  });
}

// Borrowed 10 days ago, due in 4 days: active, not overdue.
const aiBookLoan = makeLoan({
  issueId: 501,
  assetName: "Artificial Intelligence: A Modern Approach",
  issuedDaysAgo: 10,
  returnedDaysAgo: null,
  paidStatus: null,
});

// Borrowed 20 days ago, due 6 days ago: overdue, fine still growing.
const cleanCodeLoan = makeLoan({
  issueId: 502,
  assetName: "Clean Code",
  issuedDaysAgo: 20,
  returnedDaysAgo: null,
  paidStatus: null,
});

// Returned 2 days before it was due: no fine.
const databaseLoan = makeLoan({
  issueId: 503,
  assetName: "Database System Concepts",
  issuedDaysAgo: 40,
  returnedDaysAgo: 28,
  paidStatus: "PAID",
});

// Returned 3 days late: fine is final but still unpaid.
const osLoan = makeLoan({
  issueId: 505,
  assetName: "Operating System Concepts",
  issuedDaysAgo: 30,
  returnedDaysAgo: 13,
  paidStatus: null,
});

export const mockLoans: MockLoan[] = [
  aiBookLoan,
  cleanCodeLoan,
  databaseLoan,
  osLoan,
];

// Fixed library announcements, each belonging to one student.
// Overdue, reminder, fine and borrow/return notifications are NOT listed
// here: they are generated from the loans (see utils/notificationRules.ts),
// so they always match what the loan panel shows.
export const mockNotifications: MockNotification[] = [
  {
    id: "announcement-1",
    Roll_No: STUDENT_ROLL_NO,
    type: "COLLECTION",
    title: "Collection Notification",
    message: "Your requested library collection is ready for pickup.",
    date: daysFromToday(-1),
    read: true,
  },
  {
    id: "announcement-2",
    Roll_No: "1024160011",
    type: "OVERDUE",
    title: "Book Overdue",
    message:
      "Computer Networks is overdue. Please return it to avoid further fines.",
    date: daysFromToday(0),
    read: false,
  },
];

export const mockDemandLogs: MockDemandLog[] = [
  {
    category: "Artificial Intelligence",
    search_count: 142,
  },
  {
    category: "Machine Learning",
    search_count: 118,
  },
  {
    category: "Programming",
    search_count: 96,
  },
  {
    category: "Database",
    search_count: 74,
  },
  {
    category: "Cyber Security",
    search_count: 61,
  },
];

const AMAN_DAYS_LATE = 9;

export const mockOverdueIssues: MockOverdueIssue[] = [
  {
    issue_id: cleanCodeLoan.Issue_Id,
    student_name: "Arnav Agarwal",
    roll_no: cleanCodeLoan.Roll_No,
    asset_name: cleanCodeLoan.Asset_Name,
    due_date: cleanCodeLoan.Due_Date,
    days_late: cleanCodeLoan.Overdue_Days,
    fine_amount: cleanCodeLoan.Fine_Amount,
  },
  {
    issue_id: 504,
    student_name: "Aman Sharma",
    roll_no: "1024160011",
    asset_name: "Computer Networks",
    due_date: daysFromToday(-AMAN_DAYS_LATE),
    days_late: AMAN_DAYS_LATE,
    fine_amount: AMAN_DAYS_LATE * FINE_PER_DAY,
  },
];

// Copies of each book (by Asset_Id) currently borrowed by OTHER students.
// The logged-in student's own loans are added on top of this in the UI.
export const COPIES_HELD_BY_OTHERS: Record<number, number> = {
  102: 1, // Clean Code
  104: 1, // Computer Networks (Aman Sharma's overdue loan)
  108: 1, // Robotics Engineering Handbook
};

const delay = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

export async function mockStudentFines(rollNo: string) {
  await delay(350);

  const loans = mockLoans.filter((loan) => loan.Roll_No === rollNo);

  return {
    roll_no: rollNo,

    active_loans: loans.map((loan) => ({
      issue_id: loan.Issue_Id,
      title: loan.Asset_Name,
      issue_date: loan.Issue_Date,
      due_date: loan.Due_Date,
      return_date: loan.Return_Date,
      status: loan.Status,
      overdue_days: loan.Overdue_Days,
      fine_amount: loan.Fine_Amount,
      paid_status: loan.Paid_Status,
    })),

    total_outstanding_balance: loans
      .filter((loan) => loan.Paid_Status === "UNPAID")
      .reduce((total, loan) => total + loan.Fine_Amount, 0),
  };
}

export async function mockMonitorOverdues() {
  await delay(600);

  return {
    overdue_loans_processed: mockOverdueIssues.length,
    notifications_created: mockOverdueIssues.length,
    coverage_percent: 100,
    demand_recommendations: [
      "Increase Artificial Intelligence collection capacity.",
      "Consider adding more Machine Learning resources.",
      "Programming resources show consistently high demand.",
    ],
  };
}