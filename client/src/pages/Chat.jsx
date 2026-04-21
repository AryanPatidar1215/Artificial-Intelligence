// import { useState, useRef, useEffect } from "react";
// import api from "../services/api";

// export default function Chat() {
//   const [messages, setMessages] = useState([]);
//   const [input, setInput] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [sessionId, setSessionId] = useState(null);
//   const [isLoadingHistory, setIsLoadingHistory] = useState(true);
//   const messagesEndRef = useRef(null);

//   // Initialize session and load history
//   useEffect(() => {
//     const initializeSession = async () => {
//       try {
//         // Get or create session ID
//         let id = localStorage.getItem("chatSessionId");
//         if (!id) {
//           id = session_;
//           localStorage.setItem("chatSessionId", id);
//         }
//         setSessionId(id);

//         // Load chat history
//         try {
//           const response = await api.get(/chat/history/);
//           if (response.data.messages && response.data.messages.length > 0) {
//             setMessages(response.data.messages);
//           }
//         } catch (err) {
//           console.log("No chat history found or DB unavailable");
//         }
//       } finally {
//         setIsLoadingHistory(false);
//       }
//     };

//     initializeSession();
//   }, []);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const sendMessage = async () => {
//     if (!input.trim() || !sessionId) return;

//     setLoading(true);
//     setError(null);
//     const userMessage = input;
//     setInput("");
//     setMessages((prev) => [...prev, { role: "user", text: userMessage }]);

//     try {
//       const res = await api.post("/chat", {
//         query: userMessage,
//         sessionId
//       });

//       const botData = res.data;
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "bot",
//           text: botData.response,
//           confidence: botData.confidence,
//           queryType: botData.queryType
//         }
//       ]);
//     } catch (err) {
//       const errorMsg = err.response?.data?.error || err.message || "Chat failed";
//       setError(errorMsg);

//       // Remove the user message if request failed
//       setMessages((prev) => prev.slice(0, -1));

//       // Log error for debugging
//       console.error("[Chat Error]", errorMsg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const clearSession = async () => {
//     if (!confirm("Clear all chat history?")) return;

//     try {
//       await api.delete(/chat/session/);
//       setMessages([]);
//       localStorage.removeItem("chatSessionId");
//       setSessionId(session_);
//       localStorage.setItem("chatSessionId", sessionId);
//       setError(null);
//     } catch (err) {
//       setError("Failed to clear chat history");
//     }
//   };

//   const retryLastMessage = async () => {
//     if (messages.length === 0) return;

//     // Find the last user message
//     let lastUserMsg = null;
//     for (let i = messages.length - 1; i >= 0; i--) {
//       if (messages[i].role === "user") {
//         lastUserMsg = messages[i].text;
//         break;
//       }
//     }

//     if (lastUserMsg) {
//       // Remove the last bot message if it exists and failed
//       if (messages[messages.length - 1].role === "bot") {
//         setMessages((prev) => prev.slice(0, -1));
//       }
//       setInput(lastUserMsg);
//       setError(null);
//     }
//   };

//   if (isLoadingHistory) {
//     return (
//       <div className="flex flex-col h-[85vh] bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-xl overflow-hidden items-center justify-center">
//         <div className="flex flex-col items-center gap-4">
//           <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
//           <p className="text-gray-600 dark:text-gray-400">Loading chat history...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col h-[85vh] bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-xl overflow-hidden">
//       {/* Header */}
//       <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-5">
//         <div className="flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
//               <span className="text-2xl">??</span>
//             </div>
//             <div>
//               <h2 className="text-xl font-bold text-white">AI Data Assistant</h2>
//               <p className="text-violet-100 text-sm">
//                 {messages.length === 0
//                   ? "Ask anything about your dataset"
//                   : ${messages.filter((m) => m.role === "user").length} questions asked}
//               </p>
//             </div>
//           </div>
//           <button
//             onClick={clearSession}
//             className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white rounded-lg text-sm font-medium transition-colors"
//           >
//             Clear Chat
//           </button>
//         </div>
//       </div>

//       {/* Messages */}
//       <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50 to-white dark:from-slate-900 dark:to-slate-800">
//         {messages.length === 0 && (
//           <div className="flex flex-col items-center justify-center h-full text-center">
//             <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mb-4">
//               <span className="text-4xl">??</span>
//             </div>
//             <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
//               Start a Conversation
//             </h3>
//             <p className="text-gray-600 dark:text-gray-400 max-w-sm mb-6">
//               Ask about averages, trends, predictions, or summaries � the AI will answer based on your data.
//             </p>
//             <div className="grid grid-cols-2 gap-3 text-left">
//               <div className="text-sm text-gray-600 dark:text-gray-400">
//                 <strong>?? Statistics:</strong> "What is the average?"
//               </div>
//               <div className="text-sm text-gray-600 dark:text-gray-400">
//                 <strong>?? Prediction:</strong> "Can you predict?"
//               </div>
//               <div className="text-sm text-gray-600 dark:text-gray-400">
//                 <strong>?? Trends:</strong> "Show me the trend"
//               </div>
//               <div className="text-sm text-gray-600 dark:text-gray-400">
//                 <strong>?? Info:</strong> "Describe the data"
//               </div>
//             </div>
//           </div>
//         )}

//         {messages.map((msg, i) => (
//           <div
//             key={i}
//             className={lex }
//           >
//             <div className="flex items-start gap-2 max-w-[80%]">
//               {msg.role === "bot" && (
//                 <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
//                   <span className="text-white text-sm">AI</span>
//                 </div>
//               )}
//               <div
//                 className={px-4 py-3 rounded-2xl }
//               >
//                 <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.text}</p>
//                 {msg.role === "bot" && msg.confidence !== undefined && (
//                   <p className="text-xs mt-2 opacity-60">
//                     Confidence: {(msg.confidence * 100).toFixed(0)}%
//                   </p>
//                 )}
//               </div>
//               {msg.role === "user" && (
//                 <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
//                   <span className="text-gray-700 dark:text-gray-300 text-sm">You</span>
//                 </div>
//               )}
//             </div>
//           </div>
//         ))}

//         {loading && (
//           <div className="flex justify-start">
//             <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm">
//               <div className="flex gap-1">
//                 <div
//                   className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"
//                   style={{ animationDelay: "0ms" }}
//                 ></div>
//                 <div
//                   className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"
//                   style={{ animationDelay: "150ms" }}
//                 ></div>
//                 <div
//                   className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"
//                   style={{ animationDelay: "300ms" }}
//                 ></div>
//               </div>
//               <span className="text-sm text-gray-600 dark:text-gray-400">AI is thinking...</span>
//             </div>
//           </div>
//         )}

//         {error && (
//           <div className="flex justify-center">
//             <div className="bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg text-sm flex items-center justify-between gap-3 max-w-md">
//               <div className="flex items-center gap-2">
//                 <span>??</span> {error}
//               </div>
//               <button
//                 onClick={retryLastMessage}
//                 className="text-xs font-semibold px-2 py-1 bg-red-200 dark:bg-red-900 rounded hover:bg-red-300 dark:hover:bg-red-800 transition-colors"
//               >
//                 Retry
//               </button>
//             </div>
//           </div>
//         )}
//         <div ref={messagesEndRef} />
//       </div>

//       {/* Input */}
//       <div className="border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
//         <div className="flex gap-3">
//           <input
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             onKeyPress={(e) => e.key === "Enter" && !loading && sendMessage()}
//             placeholder="Ask about your data (e.g., 'What is the average salary?')..."
//             disabled={loading}
//             className="flex-1 px-5 py-3 bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
//           />
//           <button
//             onClick={sendMessage}
//             disabled={loading || !input.trim()}
//             className="px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
//           >
//             <span>??</span> Send
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
import { useState, useRef, useEffect } from "react";
import api from "../services/api";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const initializeSession = async () => {
      try {
        let id = localStorage.getItem("chatSessionId");
        if (!id) {
          id = `session_${Date.now()}`;
          localStorage.setItem("chatSessionId", id);
        }
        setSessionId(id);

        try {
          const response = await api.get(`/chat/history/${id}`);
          if (response.data.messages && response.data.messages.length > 0) {
            setMessages(response.data.messages);
          }
        } catch (err) {
          console.log("No chat history found or DB unavailable");
        }
      } finally {
        setIsLoadingHistory(false);
      }
    };

    initializeSession();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || !sessionId) return;

    setLoading(true);
    setError(null);
    const userMessage = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);

    try {
      const res = await api.post("/chat", {
        query: userMessage,
        sessionId
      });

      const botData = res.data;
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: botData.response,
          confidence: botData.confidence,
          queryType: botData.queryType
        }
      ]);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || "Chat failed";
      setError(errorMsg);
      setMessages((prev) => prev.slice(0, -1));
      console.error("[Chat Error]", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const clearSession = async () => {
    if (!confirm("Clear all chat history?")) return;

    try {
      await api.delete(`/chat/session/${sessionId}`);
      setMessages([]);
      localStorage.removeItem("chatSessionId");
      const newId = `session_${Date.now()}`;
      setSessionId(newId);
      localStorage.setItem("chatSessionId", newId);
      setError(null);
    } catch (err) {
      setError("Failed to clear chat history");
    }
  };

  const retryLastMessage = () => {
    if (messages.length === 0) return;

    let lastUserMsg = null;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        lastUserMsg = messages[i].text;
        break;
      }
    }

    if (lastUserMsg) {
      if (messages[messages.length - 1].role === "bot") {
        setMessages((prev) => prev.slice(0, -1));
      }
      setInput(lastUserMsg);
      setError(null);
    }
  };

  if (isLoadingHistory) {
    return (
      <div className="flex flex-col h-[85vh] bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-xl overflow-hidden items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading chat history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[85vh] bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-6 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">AI Data Assistant</h2>
              <p className="text-violet-100 text-sm">
                {messages.length === 0
                  ? "Ask anything about your dataset"
                  : `${messages.filter((m) => m.role === "user").length} questions asked`}
              </p>
            </div>
          </div>
          <button
            onClick={clearSession}
            className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Clear Chat
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-gray-50 to-white dark:from-slate-900 dark:to-slate-800">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mb-4">
              <span className="text-4xl">💬</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Start a Conversation
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-sm mb-6">
              Ask about averages, trends, predictions, or summaries – the AI will answer based on your data.
            </p>
            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <strong>📊 Statistics:</strong> "What is the average?"
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <strong>🔮 Prediction:</strong> "Can you predict?"
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <strong>📈 Trends:</strong> "Show me the trend"
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <strong>ℹ️ Info:</strong> "Describe the data"
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className="flex items-start gap-2 max-w-[80%]">
              {msg.role === "bot" && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm">AI</span>
                </div>
              )}
              <div
                className={`px-4 py-3 rounded-2xl ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-br-none"
                    : "bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-gray-100 rounded-bl-none shadow-sm"
                }`}
              >
                <p className="text-base leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                {msg.role === "bot" && msg.confidence !== undefined && (
                  <p className="text-xs mt-2 opacity-60">
                    Confidence: {(msg.confidence * 100).toFixed(0)}%
                  </p>
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                  <span className="text-gray-700 dark:text-gray-300 text-sm">You</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-4 py-3 rounded-2xl rounded-bl-none shadow-sm">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400">AI is thinking...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-center">
            <div className="bg-red-50 dark:bg-red-950/70 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-200 px-4 py-3 rounded-lg text-sm flex items-center justify-between gap-3 max-w-md">
              <div className="flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
              <button
                onClick={retryLastMessage}
                className="text-xs font-semibold px-2 py-1 bg-red-200 dark:bg-red-900 rounded hover:bg-red-300 dark:hover:bg-red-800 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex gap-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && !loading && sendMessage()}
            placeholder="Ask about your data (e.g., 'What is the average salary?')..."
            disabled={loading}
            className="flex-1 px-5 py-3 bg-gray-100 dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:opacity-50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <span>🚀</span> Send
          </button>
        </div>
      </div>
    </div>
  );
}