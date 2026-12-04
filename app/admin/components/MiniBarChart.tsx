export default function MiniBarChart({ data }: { data: { date: string; count: number }[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="adm-chart" role="img"
      aria-label={`Daily page views: ${data.map((d) => `${d.date} ${d.count}`).join(", ")}`}>
      <div className="adm-chart-grid" aria-hidden>
        <span>{max}</span>
        <span>{Math.round(max / 2)}</span>
        <span>0</span>
      </div>
      <div className="adm-chart-bars">
        {data.map((d, i) => (
          <div key={d.date} className={`adm-chart-col${d.date === today ? " is-today" : ""}${i % 2 ? " is-odd" : ""}`}>
            <div className="adm-chart-track">
              <span className="adm-chart-val">{d.count}</span>
              <div className="adm-chart-bar" style={{ height: `${Math.max((d.count / max) * 100, 2)}%` }} />
            </div>
            <div className="adm-chart-label">
              {d.date === today ? "Today" : new Date(d.date + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
