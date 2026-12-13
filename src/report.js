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

function statusLabel(status) {
  if (status === "in-progress") {
    return STATUS_LABELS["in-progress"];
  }
  if (status === "blocked") {
    return STATUS_LABELS.blocked;
  }
  if (status === "review") {
    return STATUS_LABELS.review;
  }
  if (status === "done") {
    return STATUS_LABELS.done;
  }
  return STATUS_LABELS.open;
}

function incrementStatusCount(requestCounts, status) {
  if (status === "open") {
    requestCounts.open += 1;
  } else if (status === "in-progress") {
    requestCounts.inProgress += 1;
  } else if (status === "blocked") {
    requestCounts.blocked += 1;
  } else if (status === "review") {
    requestCounts.review += 1;
  } else if (status === "done") {
    requestCounts.done += 1;
  }
}

function isHighPriority(request, ageHours) {
  return request.impact === "high" || ageHours >= HIGH_PRIORITY_AGE_HOURS;
}

function isMediumPriority(request, ageHours) {
  return request.impact === "medium" || ageHours >= MEDIUM_PRIORITY_AGE_HOURS;
}

function priorityFor(request, ageHours) {
  if (isHighPriority(request, ageHours)) {
    return PRIORITY_LABELS.high;
  }
  if (isMediumPriority(request, ageHours)) {
    return PRIORITY_LABELS.medium;
  }
  return PRIORITY_LABELS.low;
}

function createReportRow(request, nowText) {
  const ageHours = hoursSince(request.createdAt, nowText);
  if (Number.isNaN(ageHours)) {
    throw new Error(`Invalid date in request ${request.id}`);
  }

  const priority = priorityFor(request, ageHours);
  return {
    id: request.id,
    priority,
    priorityRank: PRIORITY_RANKS[priority],
    ageHours,
    status: request.status,
    title: request.title,
  };
}

function compareReportRows(left, right) {
  if (left.priorityRank !== right.priorityRank) {
    return right.priorityRank - left.priorityRank;
  }
  if (left.ageHours !== right.ageHours) {
    return right.ageHours - left.ageHours;
  }
  return STATUS_RANKS[left.status] - STATUS_RANKS[right.status];
}

function formatReportHeader(totalRequests, requestCounts) {
  let reportText = `${REPORT_LABELS.heading}\n`;
  reportText += `${REPORT_LABELS.total}: ${totalRequests}\n`;
  reportText += `${STATUS_LABELS.open}: ${requestCounts.open}\n`;
  reportText += `${STATUS_LABELS["in-progress"]}: ${requestCounts.inProgress}\n`;
  reportText += `${STATUS_LABELS.blocked}: ${requestCounts.blocked}\n`;
  reportText += `${STATUS_LABELS.review}: ${requestCounts.review}\n`;
  reportText += `${STATUS_LABELS.done}: ${requestCounts.done}\n`;
  reportText += `${REPORT_LABELS.overdue}: ${requestCounts.overdue}\n`;
  reportText += "--\n";
  return reportText;
}

function formatReportRow(reportRow) {
  return [
    reportRow.id,
    reportRow.priority,
    statusLabel(reportRow.status),
    formatAge(reportRow.ageHours),
    reportRow.title,
  ].join(" | ");
}

function formatReport(totalRequests, requestCounts, reportRows) {
  let reportText = formatReportHeader(totalRequests, requestCounts);
  for (const reportRow of reportRows) {
    reportText += formatReportRow(reportRow);
    reportText += "\n";
  }
  return reportText.trimEnd();
}

export function buildMaintenanceReport(requests, nowText) {
  if (!Array.isArray(requests)) {
    throw new TypeError("requests must be an array");
  }

  const reportRows = [];
  let totalRequests = 0;
  const requestCounts = {
    open: 0,
    inProgress: 0,
    blocked: 0,
    review: 0,
    done: 0,
    overdue: 0,
  };

  for (const request of requests) {
    const reportRow = createReportRow(request, nowText);
    totalRequests += 1;
    incrementStatusCount(requestCounts, request.status);
    if (isOverdueFor(request.createdAt, nowText, request.status)) {
      requestCounts.overdue += 1;
    }
    reportRows.push(reportRow);
  }

  reportRows.sort(compareReportRows);
  return formatReport(totalRequests, requestCounts, reportRows);
}
