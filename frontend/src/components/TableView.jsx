import React from "react";

export default function TableView({ table }) {
  if (!table) return null;

  return (
    <div className="overflow-auto border rounded-md mt-2">
      <table className="min-w-full text-xs md:text-sm">
        <thead className="bg-gray-200 dark:bg-gray-700">
          <tr>
            {table.headers.map((h, i) => (
              <th key={i} className="px-3 py-2 text-left font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className={
                rIdx % 2
                  ? "bg-white dark:bg-gray-900"
                  : "bg-gray-50 dark:bg-gray-800"
              }
            >
              {row.map((cell, cIdx) => (
                <td key={cIdx} className="px-3 py-2 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
