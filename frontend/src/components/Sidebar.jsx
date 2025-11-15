import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getSessions, newSession } from "../utils/api";
import SessionItem from "./SessionItem";

export default function Sidebar() {
  const [open, setOpen] = useState(true);
  const [sessions, setSessions] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  const activeId = location.pathname.startsWith("/session/")
    ? location.pathname.split("/session/")[1]
    : null;

  async function loadSessions() {
    const res = await getSessions();
    if (res.ok) setSessions(res.sessions);
  }

  useEffect(() => {
    loadSessions();
  }, []);

  async function handleNew() {
    const res = await newSession();
    if (res.ok) {
      navigate(`/session/${res.sessionId}`);
      loadSessions();
    }
  }

  // helper passed to children when deleting session
  function handleSessionDeleted(deletedId) {
    setSessions(prev => prev.filter(s => s.id !== deletedId));
    if (activeId === deletedId) {
      navigate("/");
    }
  }

  return (
    <aside
      className={`transition-all ${
        open ? "w-72" : "w-16"
      } bg-white dark:bg-gray-900 border-r dark:border-gray-800 p-3 flex flex-col`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded" />
          {open && <strong>SimpleGPT</strong>}
        </div>
        <button
          className="text-sm px-2 py-1 border rounded"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "◀" : "▶"}
        </button>
      </div>

      <button
        onClick={handleNew}
        className="mb-3 text-left px-2 py-2 rounded bg-indigo-50 dark:bg-indigo-900/40 hover:bg-indigo-100 dark:hover:bg-indigo-800 text-sm"
      >
        + New Chat
      </button>

      <div className="flex-1 overflow-auto">
        {sessions.length === 0 && (
          <div className="text-sm text-gray-500">No sessions yet. Start one 👇</div>
        )}

        {sessions.map((s) => (
          <SessionItem
            key={s.id}
            session={s}
            collapsed={!open}
            isActive={activeId === s.id}
            onDeleted={handleSessionDeleted}
          />
        ))}
      </div>

      <div className="mt-3 pt-3 border-t dark:border-gray-800 text-sm">
        {open ? (
          <>
            <div className="font-medium">User</div>
            <div className="text-xs text-gray-500">P Mallesh</div>
          </>
        ) : (
          <div className="text-xs">PM</div>
        )}
      </div>
    </aside>
  );
}
