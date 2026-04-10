import React, { useEffect, useState } from "react";
import CardPieChart from "./components/CardPieChart";
import DayGraph from "./components/DayGraph";
import { fetchPieData, fetchDailyData } from "./api/sessions";

export default function App() {
  const [pieData, setPieData] = useState(null);
  const [dailyData, setDailyData] = useState([]);
  const [mode, setMode] = useState(3); // number = last N days, "all" = all, null = single date
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      let pieParams, dailyParams;

      if (selectedDate) {
        // single-date mode
        pieParams = { date: selectedDate };
        dailyParams = { date: selectedDate };
      } else if (mode === "all") {
        pieParams = { days: "all" };
        dailyParams = { days: "all" };
      } else {
        pieParams = { days: mode };
        dailyParams = { days: mode };
      }

      const [pie, daily] = await Promise.all([
        fetchPieData(pieParams),
        fetchDailyData(dailyParams),
      ]);
      setPieData(pie);
      setDailyData(daily);
      setLoading(false);
    }
    load();
  }, [mode, selectedDate]);

  function handleDayClick(d) {
    setSelectedDate("");
    setMode(d);
  }

  function handleDateChange(e) {
    const val = e.target.value;
    setSelectedDate(val);
    if (val) setMode(null);
    else setMode(3);
  }

  const label = selectedDate
    ? `Date: ${selectedDate}`
    : mode === "all"
    ? "All Data"
    : `Last ${mode} Days`;

  return (
    <div className="app">
      <header className="header">
        <h1>Card Ingestion Dashboard</h1>
        <div className="controls">
          <div className="day-selector">
            {[2, 3, 5, 7].map((d) => (
              <button
                key={d}
                className={mode === d && !selectedDate ? "active" : ""}
                onClick={() => handleDayClick(d)}
              >
                {d} Days
              </button>
            ))}
            <button
              className={mode === "all" && !selectedDate ? "active" : ""}
              onClick={() => handleDayClick("all")}
            >
              All
            </button>
          </div>
          <div className="date-picker">
            <label>Date: </label>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
            />
            {selectedDate && (
              <button className="clear-btn" onClick={() => { setSelectedDate(""); setMode(3); }}>
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      {loading ? (
        <p className="loading">Loading...</p>
      ) : (
        <div className="charts">
          <CardPieChart data={pieData} label={label} />
          <DayGraph data={dailyData} label={label} />
        </div>
      )}
    </div>
  );
}
