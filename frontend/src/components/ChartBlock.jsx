import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

const COLORS = ["#818cf8", "#34d399", "#f472b6", "#fbbf24", "#60a5fa"];

// Renders an interactive chart from a config object produced by the
// data_analysis agent. Fails gracefully if the config is malformed.
function ChartBlock({ config }) {
  if (!config || !Array.isArray(config.data) || !config.data.length) {
    return null;
  }

  const { type, title, xKey = "label", series = [] } = config;

  const axisProps = {
    stroke: "#64748b",
    tick: { fill: "#94a3b8", fontSize: 11 },
  };

  return (
    <div className="my-4 rounded-xl border border-white/10 bg-[#111318] p-4">
      {title && (
        <p className="text-sm font-medium text-slate-200 mb-3">{title}</p>
      )}
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          {type === "line" ? (
            <LineChart data={config.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
              <XAxis dataKey={xKey} {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip
                contentStyle={{
                  background: "#1b1d24",
                  border: "1px solid #ffffff1a",
                  borderRadius: 8,
                  color: "#e2e8f0",
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
              {series.map((s, i) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label || s.key}
                  stroke={COLORS[i % COLORS.length]}
                  dot={false}
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart data={config.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff14" />
              <XAxis dataKey={xKey} {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip
                cursor={{ fill: "#ffffff0a" }}
                contentStyle={{
                  background: "#1b1d24",
                  border: "1px solid #ffffff1a",
                  borderRadius: 8,
                  color: "#e2e8f0",
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
              {series.map((s, i) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label || s.key}
                  fill={COLORS[i % COLORS.length]}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ChartBlock;
