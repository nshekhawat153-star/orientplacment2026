import { Rich } from "./Rich";
import type { DataTableDef } from "./types";

/** Accessible table: caption, column headers with scope, first cell of each row is the row header. The wrapper scrolls on small screens. */
export function DataTable({ table, id }: { table: DataTableDef; id: string }) {
  return (
    <>
      <div className="guide-scroll" role="region" aria-labelledby={`${id}-cap`} tabIndex={0}>
        <table className="guide-table">
          <caption id={`${id}-cap`}>{table.caption}</caption>
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r[0]}>
                {r.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row">
                      <Rich text={cell} />
                    </th>
                  ) : (
                    <td key={i}>
                      <Rich text={cell} />
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && (
        <p className="guide-table-note">
          <Rich text={table.note} />
        </p>
      )}
    </>
  );
}
