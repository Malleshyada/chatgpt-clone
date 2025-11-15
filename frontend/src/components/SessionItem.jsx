import React from "react";
import { Link } from "react-router-dom";

export default function SessionItem({ session, collapsed, isActive, onDeleted }) {
  async function handleDelete(e) {
    e.preventDefault(); // prevent navigation when clicking delete

    const ok = window.confirm(`Delete session "${session.title}"?`);
    if (!ok) return;

    await fetch(
      `${import.meta.env.VITE_API_BASE || "http://localhost:4000"}/api/session/${
        session.id
      }`,
      { method: "DELETE" }
    );

    if (onDeleted) onDeleted(session.id);
  }

  return (
    <div
      className={`group flex items-center justify-between my-1 rounded ${
        isActive
          ? "bg-indigo-100 dark:bg-indigo-900 text-indigo-900 dark:text-indigo-100"
          : "hover:bg-gray-100 dark:hover:bg-gray-800"
      }`}
    >
      <Link
        to={`/session/${session.id}`}
        className="flex-1 px-2 py-2 truncate text-sm"
      >
        <div className="truncate">
          {collapsed ? session.id.slice(0, 6) : session.title}
        </div>
        {!collapsed && (
          <div className="text-[11px] text-gray-400">
            {new Date(session.createdAt).toLocaleDateString()}
          </div>
        )}
      </Link>

      <button
        onClick={handleDelete}
        className="px-2 text-xs text-red-500 opacity-0 group-hover:opacity-100"
        title="Delete session"
      >
        ✕
      </button>
    </div>
  );
}
