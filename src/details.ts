import raw from "../content/wedding-details.md?raw";

/* Parses content/wedding-details.md: "## Heading" sections holding "Label: value" lines
   and "- a | b | c" rows. Missing labels fail loudly so a typo is caught immediately. */

type Section = { fields: Map<string, string>; rows: string[][] };

function parse(md: string) {
  const sections = new Map<string, Section>();
  let current: Section | null = null;
  for (const line of md.split(/\r?\n/)) {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      current = { fields: new Map(), rows: [] };
      sections.set(heading[1].toLowerCase(), current);
      continue;
    }
    if (!current) continue;
    if (line.startsWith("- ")) {
      current.rows.push(line.slice(2).split("|").map((c) => c.trim()));
      continue;
    }
    const i = line.indexOf(":");
    if (i > 0) current.fields.set(line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim());
  }
  return sections;
}

const sections = parse(raw);

function field(section: string, label: string, optional = false) {
  const value = sections.get(section.toLowerCase())?.fields.get(label.toLowerCase()) ?? "";
  if (!value && !optional) throw new Error(`wedding-details.md: "${label}:" under "## ${section}" is missing or empty`);
  return value;
}

/** Offset like "+05:30" for a timezone on a given day, so local wall-clock times become exact instants. */
function offsetFor(timeZone: string, date: string) {
  const name = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((p) => p.type === "timeZoneName")!.value; // "GMT+05:30" or "GMT"
  return name === "GMT" ? "Z" : name.slice(3);
}

function toInstant(date: string, time: string, timeZone: string, where: string) {
  const d = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const t = time.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!d || !t) throw new Error(`wedding-details.md: can't read date/time "${date} ${time}" (${where}). Use 2026-12-26 and 6:00 PM.`);
  let h = Number(t[1]) % 12;
  if (t[3].toUpperCase() === "PM") h += 12;
  const hh = String(h).padStart(2, "0");
  return new Date(`${date}T${hh}:${t[2] ?? "00"}:00${offsetFor(timeZone, date)}`);
}

/** A "## Display" switch; unknown or blank values fall back so a typo never breaks the page. */
function choice<T extends string>(label: string, options: T[], fallback: T): T {
  const v = field("Display", label, true).toLowerCase();
  return options.find((o) => v.startsWith(o)) ?? fallback;
}

const timezone = field("Date", "Timezone");
const [lat, lng] = field("Venue", "Coordinates").split(",").map((n) => Number(n.trim()));

export type WeddingEvent = { name: string; start: Date };

export const details = {
  groom: field("Couple", "Groom"),
  bride: field("Couple", "Bride"),
  tagline: field("Couple", "Tagline"),
  groomParents: field("Couple", "Groom parents", true),
  brideParents: field("Couple", "Bride parents", true),
  note: {
    bismillah: field("Note", "Bismillah", true),
    verseArabic: field("Note", "Verse Arabic", true),
    verseEnglish: field("Note", "Verse English", true),
    verseReference: field("Note", "Verse reference", true),
    invitation: field("Note", "Invitation"),
  },
  timezone,
  date: toInstant(field("Date", "Date"), field("Date", "Time"), timezone, "## Date"),
  venue: {
    name: field("Venue", "Name"),
    address: field("Venue", "Address"),
    mapLink: field("Venue", "Map link"),
    lat,
    lng,
    routeFrom: field("Venue", "Route from", true),
  },
  events: (sections.get("events")?.rows ?? []).map(([name, date, time], i): WeddingEvent => ({
    name,
    start: toInstant(date, time, timezone, `event ${i + 1}`),
  })),
  closing: field("Closing", "Message"),
  introVideo: field("Optional", "Intro video", true),
  namesAt: Number(field("Optional", "Names appear at (seconds)", true)) || 6,
  music: field("Optional", "Music", true),
  display: {
    openSections: choice("Section style", ["open", "cards"], "open") === "open",
    directionsFirst: choice("Map buttons", ["directions first", "save first"], "directions first") === "directions first",
    mobileFullscreen: choice("Mobile full screen", ["on", "off"], "on") === "on",
  },
};

const fmt = (opts: Intl.DateTimeFormatOptions) => (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: timezone, ...opts }).format(d);

export const formatDate = fmt({ day: "numeric", month: "long", year: "numeric" });
export const formatWeekday = fmt({ weekday: "long" });
export const formatTime = (d: Date) =>
  new Intl.DateTimeFormat("en-US", { timeZone: timezone, hour: "numeric", minute: "2-digit" }).format(d);
export const formatDayMonth = fmt({ weekday: "short", day: "numeric", month: "short" });

const coupleTitle = `${details.groom} & ${details.bride}`;

/** Google Calendar "add event" link (no sign-in needed to open; guest saves it to their own calendar). */
export function googleCalendarUrl(title: string, start: Date, hours = 3) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(start.getTime() + hours * 36e5);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${title} — ${coupleTitle}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: `${details.note.invitation} ${coupleTitle}.\nVenue: ${details.venue.name}\nMap: ${details.venue.mapLink}`,
    location: `${details.venue.name}, ${details.venue.address}`,
    ctz: timezone,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export const maps = {
  routeEmbed: details.venue.routeFrom
    ? `https://www.google.com/maps?saddr=${encodeURIComponent(details.venue.routeFrom)}&daddr=${lat},${lng}&output=embed`
    : `https://www.google.com/maps?q=${lat},${lng}&z=15&output=embed`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}${
    details.venue.routeFrom ? `&origin=${encodeURIComponent(details.venue.routeFrom)}` : ""
  }`,
  place: details.venue.mapLink,
};
