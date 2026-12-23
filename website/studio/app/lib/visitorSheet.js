/**
 * visitorSheet.js — what *Visitors* shows, as a spreadsheet to keep or to
 * put in a report: the totals with how they were counted, the visits over
 * time, and a sheet per list with every row of it.
 */
import { workbook } from '../../core/xlsx.js';

const day = (d) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`));
const HOW =
  'Counted by the site itself, without cookies. A visit is the first page someone opens; coming back later counts again, so this is not a number of people. Visitors whose browser asks not to be tracked and search engines’ robots aren’t counted.';

/** The sheets; `report`, `lists`, `bars` and `unit` as Visitors.jsx has them. */
export function visitorSheets({ report, downloads, lists, bars, unit, site }) {
  const began = report.since && report.since > report.from ? report.since : null;
  const countries = Object.keys(report.countries || {}).filter((c) => /^[A-Z]{2}$/.test(c)).length;
  const Unit = unit[0].toUpperCase() + unit.slice(1);
  return [
    {
      name: 'Totals',
      widths: [24, 60],
      head: 0,
      rows: [
        [`Visitors of ${site}`],
        ['From', day(began || report.from)],
        ['Up to and including', day(report.to)],
        ...(began ? [['', 'Counting began on the first of these days.']] : []),
        [],
        ['Visits', report.visits],
        ['Pages viewed', report.views],
        ['Papers downloaded', downloads],
        ['Countries', countries],
        [],
        ['How it was counted', HOW],
      ],
    },
    { name: `Per ${unit}`, widths: [44, 14, 14], head: 0, rows: [[Unit, 'Visits', 'Pages viewed'], ...bars.map((b) => (b.measured ? [b.label, b.visits, b.views] : [b.label, 'Not measured']))] },
    ...lists
      .filter((l) => l.rows.length)
      .map((l) => {
        const more = l.rows.some((r) => r.detail);
        const Counted = l.unit[0].toUpperCase() + l.unit.slice(1);
        return { name: l.title, widths: more ? [64, 14, 64] : [44, 14], head: 0, rows: [[l.title, Counted, ...(more ? ['Address or file'] : [])], ...l.rows.map((r) => [r.name, r.n, ...(more ? [r.detail] : [])])] };
      }),
  ];
}

/** → { blob, name } */
export async function visitorSheet(what) {
  const { report, site } = what;
  const bytes = await workbook(visitorSheets(what));
  return { blob: new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name: `visitors-${site}-${report.year || `${report.from}-to-${report.to}`}.xlsx` };
}
