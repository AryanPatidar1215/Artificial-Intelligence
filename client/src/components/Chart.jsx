import { useEffect, useState } from "react";

export default function Chart({ data }) {
  const [maxValue, setMaxValue] = useState(1);

  useEffect(() => {
    if (data && Object.values(data).length) {
      setMaxValue(Math.max(...Object.values(data)));
    }
  }, [data]);

  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
        No performance data available
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {Object.entries(data).map(([model, score], idx) => {
        const percent = (score / maxValue) * 100;
        return (
          <div key={model} className="group">
            <div className="flex justify-between items-end mb-1">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                {model.replace(/_/g, " ")}
              </span>
              <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-purple-600">
                {score.toFixed(4)}
              </span>
            </div>
            <div className="relative h-8 w-full bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden shadow-inner">
              <div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${percent}%` }}
              >
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  {percent.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}