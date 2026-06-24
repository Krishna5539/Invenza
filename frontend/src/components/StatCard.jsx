export default function StatCard({ label, value, icon, accent = "brand" }) {
  const accents = {
    brand: "bg-brand-500/15 text-accent",
    green: "bg-green-500/15 text-green-500",
    amber: "bg-amber-500/15 text-warn",
    sky: "bg-sky-500/15 text-sky-500",
  };
  return (
    <div className="card p-5 flex items-center gap-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-2xl ${accents[accent]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-bold text-content">{value}</p>
      </div>
    </div>
  );
}
