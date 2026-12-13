import { elapsedHoursSince } from "./time.js";
import { OVERDUE_AGE_HOURS } from "./policy.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  return elapsedHoursSince(createdAt, nowText) >= OVERDUE_AGE_HOURS;
}
