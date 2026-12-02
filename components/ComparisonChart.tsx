import { Icons } from "./Illustrations";

/**
 * "Why compare with ClearLane" chart: ClearLane's selling points against the other ways
 * people usually shop. Competitors are generic categories, not named companies, so the
 * chart makes no claims about any real business. Rows only state what ClearLane's own
 * flow actually does (two questions, no phone or email to start, plain language).
 *
 * A real <table> with a caption, column and row headers, so screen readers announce each
 * cell with its row and column. Icons carry visually hidden text ("Yes", "No").
 */

type Cell = "yes" | "no" | "varies";

interface Row {
  feature: string;
  detail?: string;
  clearlane: Cell;
  direct: Cell;
  others: Cell;
}

const ROWS: Row[] = [
  {
    feature: "Helps you weigh more than one option",
    detail: "Going direct shows one company’s prices",
    clearlane: "yes",
    direct: "no",
    others: "yes",
  },
  { feature: "Start with just age range and ZIP", clearlane: "yes", direct: "no", others: "varies" },
  { feature: "No phone number or email to start", clearlane: "yes", direct: "varies", others: "varies" },
  { feature: "Coverage explained in plain language", clearlane: "yes", direct: "varies", others: "varies" },
  { feature: "Free, with no obligation to switch", clearlane: "yes", direct: "yes", others: "yes" },
];

const COLUMNS = [
  { key: "clearlane", label: "ClearLane", short: "ClearLane" },
  { key: "direct", label: "One insurer’s website", short: "One insurer" },
  { key: "others", label: "Typical quote sites", short: "Quote sites" },
] as const;

function Mark({ value }: { value: Cell }) {
  if (value === "yes")
    return (
      <span className="mark mark--yes">
        <Icons.check />
        <span className="visually-hidden">Yes</span>
      </span>
    );
  if (value === "no")
    return (
      <span className="mark mark--no">
        <Icons.cross />
        <span className="visually-hidden">No</span>
      </span>
    );
  return <span className="mark mark--varies">Varies</span>;
}

export function ComparisonChart() {
  return (
    <div className="compare-chart">
      <table className="compare-table">
        <caption className="visually-hidden">How ClearLane compares with other ways to shop for car insurance</caption>
        <thead>
          <tr>
            <td className="compare-table__corner" />
            {COLUMNS.map((c) => (
              <th key={c.key} scope="col" className={c.key === "clearlane" ? "is-us" : undefined}>
                <span className="compare-table__full">{c.label}</span>
                <span className="compare-table__short" aria-hidden="true">
                  {c.short}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.feature}>
              <th scope="row">
                {r.feature}
                {r.detail && <span className="compare-table__detail">{r.detail}</span>}
              </th>
              {COLUMNS.map((c) => (
                <td key={c.key} className={c.key === "clearlane" ? "is-us" : undefined}>
                  <Mark value={r[c.key]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fine-print compare-chart__note">
        Based on how these ways of shopping typically work. Individual sites vary.
      </p>
    </div>
  );
}
