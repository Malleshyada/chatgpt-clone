import React from "react";

export default function Topbar({ dark, setDark }) {
  return (
    <div className="flex items-center justify-between py-3 px-4 border-b dark:border-gray-700">
      <h1 className="text-lg font-semibold">Chat — SimpleGPT</h1>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={dark}
            onChange={(e) => setDark(e.target.checked)}
          />
          <span className="text-sm">Dark</span>
        </label>
      </div>
    </div>
  );
}
