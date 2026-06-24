export default function ErrorState({ message, onRetry }) {
  return (
    <div className="card border-red-500/30 bg-red-500/10 p-6 text-center">
      <p className="text-sm font-medium text-danger">{message || "Something went wrong."}</p>
      {onRetry && (
        <button className="btn-secondary mt-3" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
