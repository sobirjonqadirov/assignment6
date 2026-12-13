import { elapsedHoursSince } from "./time.js";

export function isOverdueFor(createdAt, nowText, status) {
  if (status === "done") {
    return false;
  }

  return elapsedHoursSince(createdAt, nowText) >= 24;
}