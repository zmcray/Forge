/** One headline number with its label. `note` is optional context under it. */
export default function StatCard({ label, value, note }) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-xl p-4">
      <p className="text-sm text-on-surface-variant">{label}</p>
      <p className="text-2xl font-bold font-headline text-on-surface tabular-nums mt-1">{value}</p>
      {note && <p className="text-xs text-on-surface-variant mt-1">{note}</p>}
    </div>
  );
}
