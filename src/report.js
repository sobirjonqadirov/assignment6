import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";
import {
  HIGH_PRIORITY_AGE_HOURS,
  MEDIUM_PRIORITY_AGE_HOURS,
  PRIORITY_LABELS,
  PRIORITY_RANKS,
  REPORT_LABELS,
  STATUS_LABELS,
  STATUS_RANKS,
} from "./policy.js";

function statusLabel(st) {
  if (st === "in-progress") {
    return STATUS_LABELS["in-progress"];
  }
  if (st === "blocked") {
    return STATUS_LABELS.blocked;
  }
  if (st === "review") {
    return STATUS_LABELS.review;
  }
  if (st === "done") {
    return STATUS_LABELS.done;
  }
  return STATUS_LABELS.open;
}

function incrementStatusCount(counts, status) {
  if (status === "open") {
    counts.open += 1;
  } else if (status === "in-progress") {
    counts.inProgress += 1;
  } else if (status === "blocked") {
    counts.blocked += 1;
  } else if (status === "review") {
    counts.review += 1;
  } else if (status === "done") {
    counts.done += 1;
  }
}

function priorityFor(item, age) {
  let x;
  if (item.impact === "high") {
    x = PRIORITY_LABELS.high;
  } else if (age >= HIGH_PRIORITY_AGE_HOURS) {
    x = PRIORITY_LABELS.high;
  } else if (item.impact === "medium" || age >= MEDIUM_PRIORITY_AGE_HOURS) {
    x = PRIORITY_LABELS.medium;
  } else {
    x = PRIORITY_LABELS.low;
  }
  return x;
}

function createReportRow(item, nowText) {
  const age = hoursSince(item.createdAt, nowText);
  if (Number.isNaN(age)) {
    throw new Error(`Invalid date in request ${item.id}`);
  }

  const x = priorityFor(item, age);
  return {
    id: item.id,
    priority: x,
    priorityRank: PRIORITY_RANKS[x],
    age,
    status: item.status,
    title: item.title,
  };
}

function compareReportRows(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.age !== right.age) {
    return right.age - left.age;
  }
  return STATUS_RANKS[left.status] - STATUS_RANKS[right.status];
}

function formatReportHeader(n, counts) {
  let reportText = `${REPORT_LABELS.heading}\n`;
  reportText += `${REPORT_LABELS.total}: ${n}\n`;
  reportText += `${STATUS_LABELS.open}: ${counts.open}\n`;
  reportText += `${STATUS_LABELS["in-progress"]}: ${counts.inProgress}\n`;
  reportText += `${STATUS_LABELS.blocked}: ${counts.blocked}\n`;
  reportText += `${STATUS_LABELS.review}: ${counts.review}\n`;
  reportText += `${STATUS_LABELS.done}: ${counts.done}\n`;
  reportText += `${REPORT_LABELS.overdue}: ${counts.overdue}\n`;
  reportText += "--\n";
  return reportText;
}

function formatReportRow(item) {
  return [
    item.id,
    item.priority,
    statusLabel(item.status),
    formatAge(item.age),
    item.title,
  ].join(" | ");
}

function formatReport(n, counts, d) {
  let reportText = formatReportHeader(n, counts);
  for (const item of d) {
    reportText += formatReportRow(item);
    reportText += "\n";
  }
  return reportText.trimEnd();
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const d = [];
  let n = 0;
  const counts = {
    open: 0,
    inProgress: 0,
    blocked: 0,
    review: 0,
    done: 0,
    overdue: 0,
  };

  for (const item of requests) {
    const row = createReportRow(item, nowText);
    n += 1;
    incrementStatusCount(counts, item.status);
    if (isOverdueFor(item.createdAt, nowText, item.status)) {
      counts.overdue += 1;
    }
    d.push(row);
  }

  d.sort(compareReportRows);
  return formatReport(n, counts, d);
}

