import { elapsedHoursSince } from "./time.js";

export function hoursSince(createdAt, nowText) {
  return Math.max(0, Math.floor(elapsedHoursSince(createdAt, nowText)));
}

export function formatAge(hours) {
  return `${hours}h`;
}