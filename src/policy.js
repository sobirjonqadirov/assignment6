export const HIGH_PRIORITY_AGE_HOURS = 72;
export const MEDIUM_PRIORITY_AGE_HOURS = 24;
export const OVERDUE_AGE_HOURS = 24;

export const PRIORITY_LABELS = Object.freeze({
  high: "HIGH",
  medium: "MEDIUM",
  low: "LOW",
});

export const PRIORITY_RANKS = Object.freeze({
  [PRIORITY_LABELS.high]: 3,
  [PRIORITY_LABELS.medium]: 2,
  [PRIORITY_LABELS.low]: 1,
});

export const STATUS_LABELS = Object.freeze({
  open: "Open",
  "in-progress": "In progress",
  blocked: "Blocked",
  review: "Review",
  done: "Done",
});

export const STATUS_RANKS = Object.freeze({
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
});

export const REPORT_LABELS = Object.freeze({
  heading: "MAINTENANCE REPORT",
  total: "Total",
  overdue: "Overdue",
});
