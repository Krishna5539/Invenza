export default function EmptyState({ title = "Nothing here yet", subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="text-4xl">📭</div>
      <p className="font-medium text-content">{title}</p>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      {action}
    </div>
  );
}
