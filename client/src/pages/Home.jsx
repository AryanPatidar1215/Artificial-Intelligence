import Chart from "../components/Chart";

export default function Home({ analysis }) {
  if (!analysis) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-center max-w-md">
          <div className="text-7xl mb-6 animate-bounce">📊</div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">No Dataset Yet</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Upload a CSV file to unlock AI‑powered insights and visualizations.
          </p>
          <a
            href="/upload"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            <span>🚀</span> Go to Upload
          </a>
        </div>
      </div>
    );
  }

  const { problem, best_model, results, report, correlation } = analysis;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
          Analysis Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Machine learning insights & model performance metrics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Problem Type
            </h3>
            <span className="text-3xl">🎯</span>
          </div>
          {/* <p className="text-2xl font-bold mt-3 gradient-text capitalize">{problem}</p> */}
          <p className="text-2xl font-bold mt-3 text-white capitalize">
  {problem}
</p>

        </div>

        <div className="card p-6 hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Best Model
            </h3>
            <span className="text-3xl">🏆</span>
          </div>
          <p className="text-2xl font-bold mt-3 text-gray-900 dark:text-white capitalize">
            {best_model}
          </p>
        </div>

        <div className="card p-6 hover:scale-[1.02] transition-transform">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Dataset Info
            </h3>
            <span className="text-3xl">📋</span>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Rows</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400 ">{report.rows}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Columns</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400 ">{report.columns.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Missing</span>
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                {report.missing_values}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Model Performance & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">📊</span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Model Performance
            </h3>
          </div>
          <div className="space-y-4">
            {Object.entries(results).map(([model, value]) => (
              <div key={model}>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span className="capitalize">{model.replace(/_/g, " ")}</span>
                  <span className="gradient-text">{value.toFixed(4)}</span>
                </div>
                <div className="w-full h-2 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-700"
                    style={{
                      width: `${(value / Math.max(...Object.values(results))) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">📈</span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Performance Chart
            </h3>
          </div>
          <Chart data={results} />
        </div>
      </div>

      {/* Correlation Insight */}
      <div className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/50 dark:to-purple-950/50 rounded-2xl border border-violet-200 dark:border-violet-800/50 p-6 shadow-md">
        <div className="flex gap-4 items-start">
          <div className="text-3xl">💡</div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              Data Insight
            </h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{correlation}</p>
          </div>
        </div>
      </div>
    </div>
  );
}