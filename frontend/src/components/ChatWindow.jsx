import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { askQuestion, getHistory, newSession } from "../utils/api";
import TableView from "./TableView";

export default function ChatWindow() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState(id || null);
  const [history, setHistory] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  // When route changes → sync sessionId & load correct history
  useEffect(() => {
    setHistory([]); // clear previous session's history
    setSessionId(id || null);

    if (id) {
      loadHistory(id);
    }
  }, [id]);

  async function loadHistory(sid) {
    const res = await getHistory(sid);
    if (res.ok) {
      setHistory(res.session.history || []);
    }
  }

  // Auto-scroll to bottom when history changes
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [history]);

  async function handleNewSession() {
    const res = await newSession();
    if (res.ok) {
      setHistory([]);
      setSessionId(res.sessionId);
      navigate(`/session/${res.sessionId}`);
    }
  }

  async function submitQuestion(e) {
    e.preventDefault();
    if (!question.trim()) return;

    let sid = sessionId;
    if (!sid) {
      const res = await newSession();
      if (!res.ok) return;
      sid = res.sessionId;
      setSessionId(sid);
      navigate(`/session/${sid}`);
    }

    const currentQuestion = question;
    setQuestion("");

    // optimistic user message
    setHistory((prev) => [
      ...prev,
      { id: `local-${Date.now()}`, role: "user", text: currentQuestion },
    ]);

    setLoading(true);
    const res = await askQuestion(sid, currentQuestion);
    setLoading(false);

    if (res.ok) {
      setHistory((prev) => [...prev, res.answer]);
    }
  }

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold">
            {sessionId ? `Session: ${sessionId}` : "New Chat"}
          </h2>
          <p className="text-sm text-gray-500">
            Ask anything, responses come in a structured table format.
          </p>
        </div>
        <button
          onClick={handleNewSession}
          className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          + New Session
        </button>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-auto rounded-lg border dark:border-gray-800 p-3 bg-white/60 dark:bg-gray-900/60">
        {history.length === 0 && !loading && (
          <div className="h-full flex items-center justify-center text-sm text-gray-500">
            Start by asking a question 👇
          </div>
        )}

        <div className="space-y-3">
          {history.map((msg) =>
            msg.role === "user" ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl px-3 py-2 bg-indigo-600 text-white text-sm shadow-sm">
                  <div>{msg.text}</div>
                  <div className="mt-1 text-[10px] text-indigo-100 text-right">
                    You
                  </div>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl px-3 py-2 bg-gray-100 dark:bg-gray-800 text-sm shadow-sm w-full">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold">
                      {msg.answer?.title || "Answer"}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString()
                        : ""}
                    </span>
                  </div>
                  {msg.answer?.description && (
                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
                      {msg.answer.description}
                    </p>
                  )}
                  {msg.answer?.table && <TableView table={msg.answer.table} />}
                </div>
              </div>
            )
          )}
          {loading && (
            <div className="flex justify-start text-xs text-gray-500 px-2">
              SimpleGPT is thinking…
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <form onSubmit={submitQuestion} className="mt-3 flex gap-2">
        <input
          className="flex-1 px-3 py-2 rounded-lg border dark:border-gray-700 dark:bg-gray-900 text-sm"
          placeholder="Type your question..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm disabled:opacity-60"
        >
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>
    </div>
  );
}
