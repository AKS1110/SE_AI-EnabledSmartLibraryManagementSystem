import { useState } from "react";
import { useStudentLoans } from "./useStudentLoans";
import { buildNotifications } from "../utils/notificationRules";

export function useNotifications(rollNo: string) {
  const { loans, events } = useStudentLoans(rollNo);

  // Notifications are generated from the loans, so only the ids the student
  // has already read need to be remembered.
  const [readIds, setReadIds] = useState<string[]>([]);

  const generated = buildNotifications(rollNo, loans, events);

  const notifications = generated.map((notification) => ({
    ...notification,
    read: notification.read || readIds.includes(notification.id),
  }));

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const markAsRead = (id: string) => {
    setReadIds((current) =>
      current.includes(id) ? current : [...current, id],
    );
  };

  const markAllAsRead = () => {
    setReadIds((current) =>
      Array.from(
        new Set([
          ...current,
          ...generated.map((notification) => notification.id),
        ]),
      ),
    );
  };

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  };
}
