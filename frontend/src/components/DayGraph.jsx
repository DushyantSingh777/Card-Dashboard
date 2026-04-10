import React from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function DayGraph({ data, label }) {
  if (!data || data.length === 0) {
    return <p style={{ textAlign: "center" }}>No daily data available.</p>;
  }

  return (
    <div className="chart-card">
      <h3>Daily Overview — {label}</h3>
      <ResponsiveContainer width="100%" height={350}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis
            yAxisId="left"
            label={{ value: "Avg Speed (Mbps)", angle: -90, position: "insideLeft" }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            label={{ value: "Card Count", angle: 90, position: "insideRight" }}
          />
          <Tooltip />
          <Legend />
          <Bar
            yAxisId="right"
            dataKey="totalCards"
            name="Total Cards"
            fill="#42A5F5"
            barSize={40}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="avgSpeed"
            name="Avg Speed (Mbps)"
            stroke="#FF7043"
            strokeWidth={2}
            dot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
