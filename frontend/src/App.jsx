import React, { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatWindow from "./components/ChatWindow";

import Topbar from './components/Topbar'
import { BrowserRouter, Routes, Route, useNavigate, useParams } from 'react-router-dom'
import { getSessions } from './utils/api'


// Root app that handles theme and layout
export default function App() {
const [dark, setDark] = useState(() => {
const saved = localStorage.getItem('theme');
return saved === 'dark';
});


useEffect(() => {
const html = document.documentElement;
if (dark) html.classList.add('dark'); else html.classList.remove('dark');
localStorage.setItem('theme', dark ? 'dark' : 'light');
}, [dark]);


return (
<BrowserRouter>
<div className={`min-h-screen flex ${dark ? 'app-bg-dark text-gray-100' : 'app-bg-light text-gray-900'}`}>
<Sidebar />
<div className="flex-1 flex flex-col">
<Topbar dark={dark} setDark={setDark} />
<main className="p-4 flex-1 overflow-auto">
<Routes>
<Route path="/" element={<ChatWindow />} />
<Route path="/session/:id" element={<ChatWindow />} />
</Routes>
</main>
</div>
</div>
</BrowserRouter>
)
}