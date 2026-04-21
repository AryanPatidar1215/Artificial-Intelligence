// import { useState } from "react";
// import API from "../services/api";
// import { Bar } from "react-chartjs-2";
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
// } from "chart.js";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend
// );

// export default function Upload() {
//   const [file, setFile] = useState(null);
//   const [uploaded, setUploaded] = useState(false);

//   const [analysis, setAnalysis] = useState(null);
//   const [summary, setSummary] = useState("");
//   const [sentiment, setSentiment] = useState([]);
//   const [loading, setLoading] = useState(false);

//   // ================= RESET =================
//   const resetResults = () => {
//     setAnalysis(null);
//     setSummary("");
//     setSentiment([]);
//   };

//   // ================= FILE SELECT =================
//   const handleFileChange = (e) => {
//     setFile(e.target.files[0]);
//     setUploaded(false); // reset upload step
//     resetResults();
//   };

//   // ================= UPLOAD STEP =================
//   const handleUpload = () => {
//     if (!file) return alert("Select file first");

//     setUploaded(true);
//     resetResults();
//   };

//   // ================= ANALYZE =================
//   const handleAnalyze = async () => {
//     resetResults();
//     setLoading(true);

//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       console.log("[UI] Sending analyze request...");
//       const res = await API.post("/upload", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       console.log("[UI] Analyze response:", res.data);
      
//       if (res.data.error) {
//         alert("❌ Analyze failed: " + res.data.error);
//         return;
//       }
      
//       setAnalysis(res.data);
//     } catch (err) {
//       console.error("[UI] Analyze error:", err);
//       const errorMsg = err.response?.data?.error || err.message || "Network error";
//       alert("❌ Analyze failed: " + errorMsg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ================= SUMMARY =================
//   const handleSummary = async () => {
//     resetResults();
//     setLoading(true);

//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       console.log("[UI] Sending summary request...");
//       const res = await API.post("/llm/summarize", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       console.log("[UI] Summary response:", res.data);
      
//       if (res.data.error) {
//         alert("❌ Summary failed: " + res.data.error);
//         return;
//       }
      
//       setSummary(res.data.summary);
//     } catch (err) {
//       console.error("[UI] Summary error:", err);
//       const errorMsg = err.response?.data?.error || err.message || "Network error";
//       alert("❌ Summary failed: " + errorMsg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ================= SENTIMENT =================
//   const handleSentiment = async () => {
//     resetResults();
//     setLoading(true);

//     const formData = new FormData();
//     formData.append("file", file);

//     try {
//       console.log("[UI] Sending sentiment request...");
//       const res = await API.post("/llm/sentiment", formData, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       console.log("[UI] Sentiment response:", res.data);
      
//       if (res.data.error) {
//         alert("❌ Sentiment failed: " + res.data.error);
//         return;
//       }
      
//       setSentiment(res.data.sentiment);
//     } catch (err) {
//       console.error("[UI] Sentiment error:", err);
//       const errorMsg = err.response?.data?.error || err.message || "Network error";
//       alert("❌ Sentiment failed: " + errorMsg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div
//       style={{
//         padding: "20px",
//         maxWidth: "800px",
//         margin: "auto",
//         display: "flex",
//         flexDirection: "column",
//         gap: "20px",
//       }}
//     >
//       <h2>AI Data Analyst</h2>

//       {/* STEP 1: FILE */}
//       <input type="file" accept=".csv" onChange={handleFileChange} />

//       {/* STEP 2: UPLOAD */}
//       <button onClick={handleUpload}>Upload</button>

//       {/* STEP 3: ACTIONS */}
//       {uploaded && (
//         <div style={{ display: "flex", gap: "10px" }}>
//           <button onClick={handleAnalyze}>Analyze</button>
//           <button onClick={handleSummary}>Summarize</button>
//           <button onClick={handleSentiment}>Sentiment</button>
//         </div>
//       )}

//       {/* LOADING */}
//       {loading && (
//         <div style={{ padding: "15px", background: "#fff3cd", borderRadius: "5px", border: "2px solid #ffc107" }}>
//           <h4>⏳ Processing...</h4>
//           <p>Model training can take 30-60 seconds on first run.</p>
//           <p style={{ fontSize: "12px", color: "#666" }}>ML Service is working... Please wait.</p>
//         </div>
//       )}

//       {/* ANALYSIS */}
//       {analysis && (
//         <div>
//           <h3>Model Comparison</h3>

//           <Bar
//             data={{
//               labels: Object.keys(analysis.results || {}),
//               datasets: [
//                 {
//                   label: "Score",
//                   data: Object.values(analysis.results || {}),
//                 },
//               ],
//             }}
//           />

//           <h4>Best Model: {analysis.best_model}</h4>
//         </div>
//       )}

//       {/* SUMMARY */}
//       {summary && (
//         <div style={{ background: "#f5f5f5", padding: "10px" }}>
//           <h3>Summary</h3>
//           <p>{summary}</p>
//         </div>
//       )}

//       {/* SENTIMENT */}
//       {sentiment.length > 0 && (
//         <div>
//           <h3>Sentiment</h3>
//           {sentiment.map((s, i) => (
//             <div key={i}>
//               {s.label} → {(s.score * 100).toFixed(1)}%
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

import { useState } from "react";
import api from "../services/api";

export default function Upload({ setAnalysis }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleUpload = async () => {
  if (!file) {
    setError("Please select a CSV file first");
    return;
  }

  setLoading(true);
  setError(null);

  const formData = new FormData();
  formData.append("file", file);

  try {
    // 🔥 1. UPLOAD FILE TO SERVER
    const res = await api.post("/upload", formData);

    const analysis = res.data;

    // 🔥 2. UPDATE UI
    setAnalysis(analysis);

    // 🔥 3. SAVE TO MONGODB
    await api.post("/api/data/save", {
      dataset: {
        name: file.name,
        rows: analysis.report?.rows || 0,
        columns: analysis.report?.columns || []
      },
      analysis: {
        problemType: analysis.problem,
        bestModel: analysis.best_model,
        results: analysis.results
      }
    });

    console.log("✅ Saved to MongoDB");

    setFile(null);

  } catch (err) {
    console.error(err);
    setError(err.response?.data?.error || err.message || "Upload failed");
  } finally {
    setLoading(false);
  }
};

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile?.type === "text/csv") {
      setFile(droppedFile);
      setError(null);
    } else {
      setError("Only CSV files are supported");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* <div className="text-center">
        <h1 className="text-4xl font-bold gradient-text">Upload Dataset</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Upload a CSV file – our AI will analyze and visualise key insights
        </p>
      </div> */}

      <div className="max-w-3xl mx-auto space-y-8">
  <div className="text-center">
    {/* Replaced 'gradient-text' with 'text-white' */}
    <h1 className="text-4xl font-bold text-white">Upload Dataset</h1>
    <p className="text-gray-600 dark:text-gray-400 mt-2">
      Upload a CSV file – our AI will analyze and visualise key insights
    </p>
  </div>
</div>

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-12 transition-all duration-200 ${
          dragActive
            ? "border-violet-500 bg-violet-50/50 dark:bg-violet-950/30"
            : "border-gray-300 dark:border-slate-700 hover:border-violet-400 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm"
        }`}
      >
        <div className="text-center">
          <div className="text-6xl mb-4">📂</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Drop your CSV file here
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">or click to browse</p>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => {
              setFile(e.target.files[0]);
              setError(null);
            }}
            disabled={loading}
            id="file-input"
            className="hidden"
          />
          <label
            htmlFor="file-input"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold cursor-pointer shadow-md hover:shadow-lg transition-all hover:scale-105"
          >
            Choose File
          </label>
        </div>
      </div>

      {file && (
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/50 dark:to-emerald-950/50 rounded-xl border border-green-200 dark:border-green-800 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📄</span>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">{file.name}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
          <button
            onClick={() => setFile(null)}
            className="text-gray-500 hover:text-red-500 transition-colors"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-xl p-5 flex items-start gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <h4 className="font-semibold text-red-800 dark:text-red-200">Error</h4>
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {file && (
        <button
          onClick={handleUpload}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyzing dataset (30‑60s)...
            </>
          ) : (
            <>
              🚀 Analyze Dataset
            </>
          )}
        </button>
      )}
    </div>
  );
}