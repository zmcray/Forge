const thousands = (value) => `${value < 0 ? "-" : ""}$${Math.abs(Math.round(value)).toLocaleString("en-US")}K`;

function EvidenceRows({ source, rows, total = "Total" }) {
  const sum = rows.reduce((running, [, amount]) => running + amount, 0);
  return (
    <table className="w-full text-sm mt-1.5">
      <caption className="sr-only">{source}</caption>
      <tbody>
        {rows.map(([label, amount]) => (
          <tr key={label}>
            <th scope="row" className="text-left font-normal text-on-surface py-1 pr-3">{label}</th>
            <td className="text-right font-mono text-on-surface py-1 whitespace-nowrap">{thousands(amount)}</td>
          </tr>
        ))}
        {rows.length > 1 && (
          <tr className="border-t border-outline-variant">
            <th scope="row" className="text-left font-semibold text-on-surface py-1 pr-3">{total}</th>
            <td className="text-right font-mono font-semibold text-on-surface py-1 whitespace-nowrap">{thousands(sum)}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

/** The documents behind one adjustment. */
export default function EvidenceList({ evidence }) {
  return (
    <ul className="space-y-2">
      {evidence.map(({ source, text, rows, total }) => (
        <li key={source} className="bg-surface-container-low border border-outline-variant/30 rounded-lg px-3 py-2.5">
          <p className="text-xs font-semibold text-on-surface-variant">{source}</p>
          {text && <p className="text-sm text-on-surface mt-1">{text}</p>}
          {rows && <EvidenceRows source={source} rows={rows} total={total} />}
        </li>
      ))}
    </ul>
  );
}
