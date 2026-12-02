import CountUp from "../CountUp";

export default function StatCard({ label, value, icon, color = "text-brick bg-ink/10", suffix, index = 0 }) {
  return (
    <div
      style={{ animationDelay: `${index * 70}ms` }}
      className="kitzz-reveal  border border-ink/20 bg-paper p-5  transition duration-200 hover:-translate-y-0.5 hover:"
    >
      <div className={`mb-3 grid h-10 w-10 place-items-center  ${color}`}>
        <i className={`fa-solid ${icon}`} />
      </div>
      <p className="text-2xl font-bold tracking-tight text-ink">
        <CountUp value={value} suffix={suffix} />
      </p>
      <p className="mt-0.5 text-sm text-ink/60">{label}</p>
    </div>
  );
}