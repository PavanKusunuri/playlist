import { useState } from 'react';
import { formatCompact, formatMoney, formatNumber, yearOf } from '../lib/format.js';

function niceCeiling(value) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 2.5, 4, 5, 10].find((m) => m * power >= value) * power;
}

/** One series (copies sold per release), so: one hue, no legend, a table twin. */
export function SalesChart({ albums }) {
  const [table, setTable] = useState(false);
  const releases = [...albums].sort((a, b) => new Date(a.date) - new Date(b.date));
  const top = Math.max(...releases.map((a) => a.copiesSold || 0));
  const max = niceCeiling(top);

  return (
    <figure className="chart">
      <figcaption>
        <h2>Copies sold by release</h2>
        <button type="button" className="text-btn" aria-pressed={table} onClick={() => setTable(!table)}>
          {table ? 'View chart' : 'View table'}
        </button>
      </figcaption>
      {table ? (
        <table>
          <thead>
            <tr>
              <th scope="col">Album</th>
              <th scope="col">Year</th>
              <th scope="col">Copies sold</th>
              <th scope="col">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {releases.map((al) => (
              <tr key={al._id}>
                <th scope="row">{al.title}</th>
                <td>{yearOf(al) ?? '—'}</td>
                <td>{formatNumber(al.copiesSold)}</td>
                <td>{formatMoney(al.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="plot">
          <div className="grid-lines" aria-hidden="true">
            {[max, max / 2, 0].map((v) => (
              <span key={v}>
                <b>{formatCompact(v)}</b>
              </span>
            ))}
          </div>
          <ul className="bars">
            {releases.map((al) => (
              <li key={al._id}>
                <div
                  className="bar"
                  tabIndex={0}
                  role="img"
                  aria-label={`${al.title}, ${yearOf(al)}: ${formatNumber(al.copiesSold)} copies`}
                  style={{ '--size': (al.copiesSold || 0) / max }}
                >
                  {al.copiesSold === top && <em>{formatCompact(top)}</em>}
                  <div className="tip" aria-hidden="true">
                    <strong>{formatCompact(al.copiesSold)} copies</strong>
                    <span>{al.title}</span>
                    <span>{formatMoney(al.revenue)} revenue</span>
                  </div>
                </div>
                <span className="bar-label">
                  <span>{al.title}</span>
                  <small>{yearOf(al)}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </figure>
  );
}
