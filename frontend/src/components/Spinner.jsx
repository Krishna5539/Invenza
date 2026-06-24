export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-night-border border-t-brand-500" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
