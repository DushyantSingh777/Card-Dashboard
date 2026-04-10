const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const DATA_DIR = path.join(__dirname, "..", "data", "sessions");

const SPEED_THRESHOLD = 50; // Mbps

// ---------- helpers ----------

function loadAllSessions() {
  if (!fs.existsSync(DATA_DIR)) return [];
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const raw = fs.readFileSync(path.join(DATA_DIR, f), "utf-8");
      return JSON.parse(raw);
    });
}

function classifyCard(speed, status, notes) {
  if (speed === null || speed === undefined || speed === 0 || !status) {
    return "empty";
  }
  return speed < SPEED_THRESHOLD ? "slow" : "good";
  /*
  if (notes && notes.toLowerCase().includes("slow")) {
    return "slow";
  } else if (notes && notes.toLowerCase().includes("good")) {
    return "good";
  } else if (notes && notes.toLowerCase().includes("empty")) {
    return "empty";
  }
  */
}

// ---------- routes ----------

// GET /api/sessions  – list all sessions
router.get("/sessions", (_req, res) => {
  const sessions = loadAllSessions();
  res.json(sessions);
});

// GET /api/sessions/:id  – single session
router.get("/sessions/:id", (req, res) => {
  const sessions = loadAllSessions();
  const session = sessions.find((s) => s.session_id === req.params.id);
  if (!session) return res.status(404).json({ error: "Session not found" });
  res.json(session);
});

// GET /api/dashboard/pie  – aggregate pie chart data
// optional ?date=YYYY-MM-DD to filter by a specific date
// optional ?days=N to filter by last N days (ignored if date is set)
router.get("/dashboard/pie", (req, res) => {
  let sessions = loadAllSessions();
  if (req.query.date) {
    sessions = sessions.filter((s) => s.date_of_copy_paste === req.query.date);
  } else if (req.query.days && req.query.days !== "all") {
    const days = Math.min(parseInt(req.query.days) || 3, 30);
    const allDates = [...new Set(sessions.map((s) => s.date_of_copy_paste))].filter(Boolean).sort();
    const recentDates = new Set(allDates.slice(-days));
    sessions = sessions.filter((s) => recentDates.has(s.date_of_copy_paste));
  }

  let slow = 0;
  let good = 0;
  let empty = 0;

  for (const s of sessions) {
    const speedMap = s.per_card_speed_mbps || {};
    const statusMap = s.per_card_status || {};
    const card_notes = s.per_card_notes || {};
    const allCards = new Set([
      ...Object.keys(speedMap),
      ...Object.keys(statusMap),
      ...Object.keys(card_notes),
    ]);

    for (const card of allCards) {
      const cat = classifyCard(speedMap[card], statusMap[card], card_notes[card]);
      if (cat === "slow") slow++;
      else if (cat === "good") good++;
      else empty++;
    }
  }

  res.json({ slow, good, empty, total: slow + good + empty });
});

// GET /api/dashboard/daily?days=3  – daily graph data
// ?days=all returns all dates; ?date=YYYY-MM-DD returns one date
router.get("/dashboard/daily", (req, res) => {
  let sessions = loadAllSessions();

  // single date filter
  if (req.query.date) {
    sessions = sessions.filter((s) => s.date_of_copy_paste === req.query.date);
  }

  // bucket by date
  const buckets = {};
  for (const s of sessions) {
    const date = s.date_of_copy_paste;
    if (!date) continue;
    if (!buckets[date]) buckets[date] = [];
    buckets[date].push(s);
  }


  // build sorted dates — all or last N
  let sortedDates;
  if (req.query.date || req.query.days === "all") {
    sortedDates = Object.keys(buckets).sort();
  } else {
    const days = Math.min(parseInt(req.query.days) || 3, 30);
    sortedDates = Object.keys(buckets).sort().slice(-days);
  }

  const result = sortedDates.map((date) => {
    const daySessions = buckets[date];
    let totalSpeed = 0;
    let cardCount = 0;
    let sessionCount = daySessions.length;

    for (const s of daySessions) {
      const speedMap = s.per_card_speed_mbps || {};
      for (const speed of Object.values(speedMap)) {
        if (speed != null) {
          totalSpeed += speed;
          cardCount++;
        }
      }
    }

    return {
      date,
      avgSpeed: cardCount > 0 ? Math.round((totalSpeed / cardCount) * 100) / 100 : 0,
      totalCards: cardCount,
      sessionCount,
    };
  });

  res.json(result);
});

module.exports = router;
