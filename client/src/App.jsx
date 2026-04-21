// import { Routes, Route, Link } from "react-router-dom";
// import Home from "./pages/Home";
// import Chat from "./pages/Chat";
// import Upload from "./pages/Upload";
// import "./App.css";

// export default function App() {
//   const [analysis, setAnalysis] = useState(null);
//   return (
//     <div className="app">
//       {/* Sidebar */}
//       <div className="sidebar">
//         <h2>AI Analyst</h2>
//         <Link to="/">Dashboard</Link>
//         <Link to="/upload">Upload</Link>
//         <Link to="/chat">Chat</Link>
//       </div>

//       {/* Main */}
//       <div className="main">
//         <div className="topbar">AI Data Analyst 🚀</div>

//         <Routes>
//           <Route path="/" element={<Home analysis={analysis}  />} />
//           <Route path="/upload" element={<Upload setAnalysis={setAnalysis}/>} />
//           <Route path="/chat" element={<Chat />} />
//         </Routes>
//       </div>
//     </div>
//   );
// }

import { useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Chat from "./pages/Chat";
import Upload from "./pages/Upload";

export default function App() {
  const [analysis, setAnalysis] = useState(null);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: "/", label: "Dashboard", icon: "📈" },
    { path: "/upload", label: "Upload", icon: "📤" },
    { path: "/chat", label: "Chat", icon: "💬" },
  ];

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-slate-950 dark:to-slate-900">
      {/* Sidebar */}
      <aside className="w-72 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-r border-gray-200 dark:border-slate-800 shadow-xl flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">📊</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">AI Analyst</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Data Intelligence</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map(({ path, label, icon }) => (
            <Link
              key={path}
              to={path}
              className={`group flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                isActive(path)
                  ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white shadow-md"
                  : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 hover:translate-x-1"
              }`}
            >
              <span className="text-xl">{icon}</span>
              {label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-slate-800 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">© 2025 AI Data Analyst</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">v2.0 · Pro Insights</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Home analysis={analysis} />} />
            <Route path="/upload" element={<Upload setAnalysis={setAnalysis} />} />
            <Route path="/chat" element={<Chat />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}