const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';


export async function newSession(title) {
const r = await fetch(`${BASE}/api/new-session`, {
method: 'POST', headers: {'Content-Type':'application/json'},
body: JSON.stringify({ title })
});
return r.json();
}


export async function askQuestion(sessionId, question) {
const r = await fetch(`${BASE}/api/session/${sessionId}/ask`, {
method:'POST', headers:{'Content-Type':'application/json'},
body: JSON.stringify({ question })
});
return r.json();
}


export async function getSessions() {
const r = await fetch(`${BASE}/api/sessions`);
return r.json();
}


export async function getHistory(sessionId) {
const r = await fetch(`${BASE}/api/session/${sessionId}/history`);
return r.json();
}


export async function sendFeedback(sessionId, answerId, liked) {
const r = await fetch(`${BASE}/api/session/${sessionId}/feedback`, {
method:'POST', headers:{'Content-Type':'application/json'},
body: JSON.stringify({ answerId, liked })
});
return r.json();
}