// Small, dependency-free rendering helpers shared by all screens.
import { CLOCK_LABEL, TIMEZONE } from "./config.js";
import {
  blockLabel,
  findNextFreeInWeek,
  formatShortDate,
  formatWeekRange,
  getLeadWindowInterval,
  minutesToTime,
  nowMinutes,
  todayKey,
} from "./time.js";

// Re-export the live formatters for compatibility with early cached builds of
// the home screen. Their canonical home is time.js; new code imports them there.
export { formatLiveClock, formatLiveDate } from "./time.js";

export function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const icons = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLong: '<path d="M2 12h20M17 7l5 5-5 5"/>',
  back: '<path d="M19 12H5m6 6-6-6 6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  motion: '<path d="M4 8v8m4-11v14m4-11v8m4-10v12m4-9v6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};

// Brand marks are solid shapes, so they fill instead of using the line stroke.
const brandIcons = {
  github:
    '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',
  instagram:
    '<path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>',
  discord:
    '<path d="M20.317 4.3698a19.7913 19.7913 0 0 0-4.8851-1.5152.0741.0741 0 0 0-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 0 0-.0785-.037 19.7363 19.7363 0 0 0-4.8852 1.515.0699.0699 0 0 0-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 0 0 .0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 0 0 .0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 0 0-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 0 1-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 0 1 .0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 0 1 .0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 0 1-.0066.1276 12.2986 12.2986 0 0 1-1.873.8914.0766.0766 0 0 0-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 0 0 .0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 0 0 .0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 0 0-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z"/>',
};

export function brandIcon(name, className = "") {
  const glyph = brandIcons[name];
  if (!glyph) return "";
  return `<svg class="icon ${escapeHTML(className)}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${glyph}</svg>`;
}

export function icon(name, className = "") {
  return `<svg class="icon ${escapeHTML(className)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.arrow}</svg>`;
}

export function timelineAria(day, selection = null) {
  const blocks = (day.blocks || []).map(
    (block) =>
      `${blockLabel(block)} ${minutesToTime(block.s)} to ${minutesToTime(block.e)}`,
  );
  const base = `${formatShortDate(day.date)}. ${blocks.length ? blocks.join("; ") : "Free all day"}.`;
  if (!selection) return base;
  return `${base} Selected ${minutesToTime(selection.start)} to ${minutesToTime(selection.start + selection.duration)}.`;
}

// Returns a presentational 24-hour bar. Interactive day labels wrap it in a
// real button in the week screen; the status panel uses the same visual scale.
export function timelineMarkup(day, options = {}) {
  const now = options.now || new Date();
  const timeZone = options.timeZone || TIMEZONE;
  const isToday = day.date === todayKey(now, timeZone);
  const blocks = (day.blocks || [])
    .map((block) => {
      const left = Math.max(0, Math.min(100, (block.s / 1440) * 100));
      const width = Math.max(0, Math.min(100 - left, ((block.e - block.s) / 1440) * 100));
      return `<span class="timeline__block ${block.pending ? "is-pending" : "is-occupied"}" style="left:${left}%;width:${width}%" title="${escapeHTML(`${minutesToTime(block.s)}–${minutesToTime(block.e)} · ${blockLabel(block)}`)}"></span>`;
    })
    .join("");
  const lead = getLeadWindowInterval(
    day.date,
    options.step || 30,
    options.leadHours || 0,
    now,
    timeZone,
  );
  const leadMarkup = lead
    ? `<span class="timeline__lead" style="left:${(lead.s / 1440) * 100}%;width:${((lead.e - lead.s) / 1440) * 100}%" title="Unavailable: past or lead window"></span>`
    : "";
  const nowMarkup = isToday
    ? `<span class="timeline__now" data-now-line style="left:${(nowMinutes(now, timeZone) / 1440) * 100}%" title="Now ${minutesToTime(nowMinutes(now, timeZone))} ${escapeHTML(CLOCK_LABEL)}"></span>`
    : "";
  // Single-day selection overlay, used by the time screen. It is drawn
  // over the occupied / lead blocks so an overlap is visible in red,
  // and in black when the selected start + duration is free. It is
  // deliberately taller than the bar (see styles.css) and has drag
  // handles on both ends when the duration is not fixed.
  const selection = options.selection;
  const selectionMarkup = selection
    ? (() => {
        const left = Math.max(0, Math.min(100, (selection.start / 1440) * 100));
        const width = Math.max(0, Math.min(100 - left, (selection.duration / 1440) * 100));
        const handles = selection.resizable === false
          ? ""
          : `<span class="timeline__selection-handle timeline__selection-handle--start" data-selection-handle="start" aria-hidden="true"></span><span class="timeline__selection-handle timeline__selection-handle--end" data-selection-handle="end" aria-hidden="true"></span>`;
        return `<span class="timeline__selection ${selection.ok ? "is-free" : "is-error"}" data-day-selection tabindex="0" role="slider" aria-label="Selected start time" aria-valuemin="0" aria-valuemax="1440" aria-valuenow="${selection.start}" aria-valuetext="${minutesToTime(selection.start)} to ${minutesToTime(selection.start + selection.duration)}" style="left:${left}%;width:${width}%" title="Selected ${minutesToTime(selection.start)}–${minutesToTime(selection.start + selection.duration)} ${escapeHTML(CLOCK_LABEL)} — drag to move, drag an end to change duration">${handles}</span>`;
      })()
    : "";
  return `<div class="timeline ${options.compact ? "timeline--compact" : ""}" role="img" aria-label="${escapeHTML(timelineAria(day, selection))}">${blocks}${leadMarkup}${nowMarkup}${selectionMarkup}</div>`;
}

export function timelineScaleMarkup() {
  return `<div class="timeline-scale" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>`;
}

export function legendMarkup() {
  return `<div class="timeline-legend"><span><i class="legend-swatch is-occupied"></i>HATCHED: OCCUPIED</span><span><i class="legend-swatch is-pending"></i>DASHED: PENDING</span><span><i class="legend-swatch"></i>EMPTY: FREE</span></div>`;
}

export function statusPanelMarkup(week, config, now = new Date(), { offline = false, nextWeek = null } = {}) {
  // Distinguish "still loading" from "the API is down": when offline the
  // panel must say Unavailable, not keep promising that data is loading.
  if (!week) {
    return offline
      ? '<p class="muted">Unavailable — live data could not be loaded.</p>'
      : '<p class="muted">Loading the current week…</p>';
  }
  const timeZone = config?.timeZone || TIMEZONE;
  const today = todayKey(now, timeZone);
  const minutes = nowMinutes(now, timeZone);
  const weekRange = formatWeekRange(week.days[0].date);
  const clock = formatClockWithLabel(now);

  const dayRows = week.days
    .map((day) => {
      const isToday = day.date === today;
      const blocks = (day.blocks || [])
        .map((block) => {
          const left = Math.max(0, Math.min(100, (block.s / 1440) * 100));
          const width = Math.max(0, Math.min(100 - left, ((block.e - block.s) / 1440) * 100));
          if (block.pending) {
            return `<div class="status__block status__block--pending" style="left:${left}%;width:${width}%" title="${escapeHTML(`${minutesToTime(block.s)}–${minutesToTime(block.e)} · pending`)}"></div>`;
          }
          return `<div class="status__block status__block--occupied" style="left:${left}%;width:${width}%" title="${escapeHTML(`${minutesToTime(block.s)}–${minutesToTime(block.e)} · occupied`)}"></div>`;
        })
        .join("");
      const nowLine = isToday
        ? `<div class="status__now" data-now-line style="left:${(minutes / 1440) * 100}%" title="Now ${minutesToTime(minutes)} ${escapeHTML(CLOCK_LABEL)}"></div>`
        : "";
      const dayLabel = new Intl.DateTimeFormat("en-GB", {
        timeZone: "UTC",
        weekday: "short",
        day: "2-digit",
      })
        .format(new Date(`${day.date}T12:00:00Z`))
        .toUpperCase();
      return `<div class="status__day${isToday ? " is-today" : ""}"><span class="status__day-label">${escapeHTML(`${dayLabel.slice(0, 3)} ${dayLabel.slice(-2)}`)}</span><div class="status__track">${blocks}${nowLine}</div></div>`;
    })
    .join("");

  const next = findNextFreeInWeek(
    week,
    {
      ...config,
      duration: config?.step ?? 30,
      today,
      now,
      timeZone,
    },
    nextWeek,
  );
  const todayStr = todayKey(now, timeZone);
  const nextText = next
    ? `NEXT FREE: ${next.date === todayStr ? "TODAY" : formatShortDate(next.date)} ${minutesToTime(next.start)} ${escapeHTML(CLOCK_LABEL)}`
    : "NEXT FREE: NONE THIS WEEK";

  return `<div class="status-panel__heading"><span class="status-panel__title">WEEK ${escapeHTML(weekRange)}</span><span class="status-panel__grid">[GRID 24H]</span></div>
    <div class="status-days">${dayRows}</div>
    <div class="status-panel__footer"><strong data-status-footer>${escapeHTML(clock)} // ${escapeHTML(nextText)}</strong><span>LEGEND: HATCHED: OCCUPIED // DASHED: PENDING</span></div>`;
}

export function formatClockWithLabel(now = new Date()) {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return `${time} ${CLOCK_LABEL}`;
}

export function focusScreenTitle(container) {
  const title = container.querySelector("[data-screen-title]");
  if (!title) return;
  // Don't steal focus if the user is already interacting with this screen
  // (e.g. typing in the student-code input on the lesson intro).
  if (document.activeElement && container.contains(document.activeElement)) return;
  title.setAttribute("tabindex", "-1");
  title.focus({ preventScroll: true });
}

export function trapFocus(event, container) {
  if (event.key !== "Tab") return;
  const focusable = Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]',
    ),
  ).filter((element) => !element.hidden && element.getClientRects().length);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
