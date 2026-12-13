const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
});

// The backend sometimes wraps a date in an array (["Now"], ["04-25-2021"]) and uses "Now"
// for an ongoing entry.
function unwrap(value) {
  return Array.isArray(value) ? value[0] : value;
}

function isOngoing(value) {
  return !value || (typeof value === "string" && /^(now|present|current)$/i.test(value.trim()));
}

export function formatDate(rawValue) {
  const value = unwrap(rawValue);
  if (isOngoing(value)) return "Present";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
}

// Sorts timeline entries newest first by start date. Entries without a valid start date go last.
export function sortByStartDesc(items) {
  const time = (item) => {
    const t = new Date(unwrap(item.start_date)).getTime();
    return Number.isNaN(t) ? -Infinity : t;
  };
  return [...items].sort((a, b) => time(b) - time(a));
}

// The last part of a comma-separated address, e.g. "East Ilisha, Bhola Sadar, Bhola." -> "Bhola".
// Used so the page shows a city, never a street or village.
export function cityFromAddress(address) {
  if (typeof address !== "string") return null;
  const parts = address
    .split(",")
    .map((part) => part.trim().replace(/\.$/, ""))
    .filter(Boolean);
  return parts.length ? parts[parts.length - 1] : null;
}

// The backend's freelance field is free text; only an explicit "Available" claims availability.
export function isAvailable(freelance) {
  return typeof freelance === "string" && /^available$/i.test(freelance.trim());
}

// Splits prose into its first sentence and the rest, so the first can be set as a lead.
export function splitLead(text) {
  const value = typeof text === "string" ? text.trim() : "";
  const match = value.match(/^(.+?[.!?])\s+(\S[\s\S]*)$/);
  return match ? [match[1], match[2]] : [value, ""];
}
