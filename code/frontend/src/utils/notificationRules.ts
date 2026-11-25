import { mockNotifications } from "../mockData/mockData";
import type { MockLoan, MockNotification } from "../mockData/mockData";
import type { LoanEvent } from "../hooks/useStudentLoans";
import { daysUntil, formatDate, formatLongDate } from "./loanRules";

// A return reminder appears when a book is due within this many days.
export const REMINDER_DAYS_BEFORE_DUE = 5;

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// Builds one student's notifications from their loans and loan activity,
// plus any fixed announcements addressed to them. Nothing is stored twice,
// so a notification can never disagree with the loan it talks about.
export function buildNotifications(
  rollNo: string,
  loans: MockLoan[],
  events: LoanEvent[],
): MockNotification[] {
  const today = formatDate(new Date());
  const notifications: MockNotification[] = [];

  // 1. What the student just did (newest first).
  for (const event of [...events].reverse()) {
    if (event.kind === "BORROWED") {
      notifications.push({
        id: event.id,
        Roll_No: rollNo,
        type: "LOAN",
        title: "Book Borrowed",
        message: `You borrowed ${event.assetName}. It is due on ${formatLongDate(event.dueDate ?? event.date)}.`,
        date: event.date,
        read: false,
      });
    } else if (event.kind === "RETURNED") {
      notifications.push({
        id: event.id,
        Roll_No: rollNo,
        type: "LOAN",
        title: "Book Returned",
        message:
          (event.fineAmount ?? 0) > 0
            ? `You returned ${event.assetName}. A late fine of ₹${event.fineAmount} is waiting to be paid.`
            : `You returned ${event.assetName} on time. Thank you!`,
        date: event.date,
        read: false,
      });
    } else {
      notifications.push({
        id: event.id,
        Roll_No: rollNo,
        type: "FINE",
        title: "Fine Paid",
        message: `Your payment of ₹${event.fineAmount} for ${event.assetName} was received.`,
        date: event.date,
        read: false,
      });
    }
  }

  // 2. What needs attention right now (generated from the loans).
  for (const loan of loans) {
    if (loan.Status === "OVERDUE") {
      notifications.push({
        id: `overdue-${loan.Issue_Id}`,
        Roll_No: rollNo,
        type: "OVERDUE",
        title: "Book Overdue",
        message: `${loan.Asset_Name} is overdue by ${plural(loan.Overdue_Days, "day")}. The fine so far is ₹${loan.Fine_Amount}. Return it to stop the fine from growing.`,
        date: today,
        read: false,
      });
    } else if (loan.Status === "ISSUED") {
      const daysLeft = daysUntil(loan.Due_Date);

      if (daysLeft >= 0 && daysLeft <= REMINDER_DAYS_BEFORE_DUE) {
        notifications.push({
          id: `due-${loan.Issue_Id}`,
          Roll_No: rollNo,
          type: "REMINDER",
          title: "Return Reminder",
          message:
            daysLeft === 0
              ? `${loan.Asset_Name} is due today.`
              : `${loan.Asset_Name} is due on ${formatLongDate(loan.Due_Date)} (in ${plural(daysLeft, "day")}).`,
          date: today,
          read: false,
        });
      }
    } else if (loan.Fine_Amount > 0 && loan.Paid_Status === "UNPAID") {
      notifications.push({
        id: `fine-${loan.Issue_Id}`,
        Roll_No: rollNo,
        type: "FINE",
        title: "Fine to Pay",
        message: `${loan.Asset_Name} was returned ${plural(loan.Overdue_Days, "day")} late. Pay the ₹${loan.Fine_Amount} fine under My Borrowed Assets.`,
        date: loan.Return_Date ?? today,
        read: false,
      });
    }
  }

  // 3. Fixed announcements for this student only.
  for (const announcement of mockNotifications) {
    if (announcement.Roll_No === rollNo) {
      notifications.push(announcement);
    }
  }

  // Newest date first. The sort is stable, so the order above is kept
  // within the same day.
  return notifications.sort((a, b) => b.date.localeCompare(a.date));
}