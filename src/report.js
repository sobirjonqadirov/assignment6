import { formatAge, hoursSince } from "./format.js";
import { isOverdueFor } from "./week.js";

const statusRank = {
  open: 1,
  "in-progress": 2,
  blocked: 3,
  review: 4,
  done: 5,
};

function statusLabel(st) {
  if (st === "in-progress") {
    return "In progress";
  }
  if (st === "blocked") {
    return "Blocked";
  }
  if (st === "review") {
    return "Review";
  }
  if (st === "done") {
    return "Done";
  }
  return "Open";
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
    x = "HIGH";
  } else if (age >= 72) {
    x = "HIGH";
  } else if (item.impact === "medium" || age >= 24) {
    x = "MEDIUM";
  } else {
    x = "LOW";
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
    priorityRank: x === "HIGH" ? 3 : x === "MEDIUM" ? 2 : 1,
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
  return statusRank[left.status] - statusRank[right.status];
}

function formatReportHeader(n, counts) {
  let reportText = "MAINTENANCE REPORT\n";
  reportText += `Total: ${n}\n`;
  reportText += `Open: ${counts.open}\n`;
  reportText += `In progress: ${counts.inProgress}\n`;
  reportText += `Blocked: ${counts.blocked}\n`;
  reportText += `Review: ${counts.review}\n`;
  reportText += `Done: ${counts.done}\n`;
  reportText += `Overdue: ${counts.overdue}\n`;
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
