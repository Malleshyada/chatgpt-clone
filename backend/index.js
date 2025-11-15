// Simple Node/Express backend that uses JSON file as mock database.
const express = require("express");
const fs = require("fs");
const path = require("path");
const bodyParser = require("body-parser");
const cors = require("cors");
const { nanoid } = require("nanoid");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(bodyParser.json());

// Files
const DB_DIR = path.join(__dirname, "mock");
const SESSIONS_FILE = path.join(DB_DIR, "sessions.json");
const RESPONSES_FILE = path.join(DB_DIR, "responses.json");

// Helpers
function readJson(file) {
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  return JSON.parse(raw || "null");
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Create a title from first question
function makeTitleFromQuestion(question, fallback) {
  if (!question || !question.trim()) return fallback || "New Session";

  let title = question.trim();
  if (title.length > 40) title = title.slice(0, 40) + "...";

  return title.charAt(0).toUpperCase() + title.slice(1);
}

/* --------------------------------------------
   CREATE NEW SESSION
-------------------------------------------- */
app.post("/api/new-session", (req, res) => {
  const sessions = readJson(SESSIONS_FILE) || [];

  const sessionId = nanoid(10);
  const title = req.body.title || `Session ${sessions.length + 1}`;

  const newSession = {
    id: sessionId,
    title,
    createdAt: new Date().toISOString(),
    history: [],
  };

  sessions.unshift(newSession);
  writeJson(SESSIONS_FILE, sessions);

  res.json({ ok: true, sessionId, session: newSession });
});

/* --------------------------------------------
   ASK QUESTION IN SESSION
-------------------------------------------- */
app.post("/api/session/:id/ask", (req, res) => {
  const { id } = req.params;
  const { question } = req.body;

  const sessions = readJson(SESSIONS_FILE) || [];

  const index = sessions.findIndex((s) => s.id.trim() === id.trim());
  if (index === -1) {
    return res.status(404).json({ ok: false, error: "Session not found" });
  }

  // Clone to avoid memory reference issues
  const session = JSON.parse(JSON.stringify(sessions[index]));

  const responses = readJson(RESPONSES_FILE)?.defaultResponses || [];
  const chosen = responses[Math.floor(Math.random() * responses.length)];

  const userEntry = {
    id: nanoid(8),
    role: "user",
    text: question,
    createdAt: new Date().toISOString(),
  };

  const assistantEntry = {
    id: nanoid(8),
    role: "assistant",
    question,
    answer: chosen,
    liked: null,
    createdAt: new Date().toISOString(),
  };

  // Update session title if default
  if (session.title.startsWith("Session ")) {
    session.title = makeTitleFromQuestion(question, session.title);
  }

  session.history.push(userEntry);
  session.history.push(assistantEntry);

  sessions[index] = session;
  writeJson(SESSIONS_FILE, sessions);

  res.json({ ok: true, answer: assistantEntry });
});

/* --------------------------------------------
   LIST SESSIONS
-------------------------------------------- */
app.get("/api/sessions", (req, res) => {
  const sessions = readJson(SESSIONS_FILE) || [];

  const list = sessions.map((s) => ({
    id: s.id,
    title: s.title,
    createdAt: s.createdAt,
  }));

  res.json({ ok: true, sessions: list });
});

/* --------------------------------------------
   GET SESSION HISTORY
-------------------------------------------- */
app.get("/api/session/:id/history", (req, res) => {
  const { id } = req.params;

  const sessions = readJson(SESSIONS_FILE) || [];
  const session = sessions.find((s) => s.id.trim() === id.trim());

  if (!session) {
    return res.status(404).json({ ok: false, error: "Session not found" });
  }

  res.json({ ok: true, session });
});

/* --------------------------------------------
   DELETE SESSION
-------------------------------------------- */
app.delete("/api/session/:id", (req, res) => {
  const { id } = req.params;

  const sessions = readJson(SESSIONS_FILE) || [];
  const filtered = sessions.filter((s) => s.id.trim() !== id.trim());

  writeJson(SESSIONS_FILE, filtered);

  res.json({ ok: true, msg: "Session deleted" });
});

/* --------------------------------------------
   SERVER CHECK
-------------------------------------------- */
app.get("/", (req, res) => {
  res.send("Backend running");
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
