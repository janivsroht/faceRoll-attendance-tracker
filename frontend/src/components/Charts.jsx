import React from 'react';

/**
 * 1. Weekly Attendance Trend Bar Chart (SVG-based)
 */
export function WeeklyTrendChart({ history = [], students = [] }) {
  // If no history, show dummy AI trend data for display
  const totalStudentsCount = students.length || 25;
  
  // Group history by date
  const groupedByDate = {};
  history.forEach(record => {
    const d = record.date;
    if (!groupedByDate[d]) {
      groupedByDate[d] = { date: d, present: 0, total: totalStudentsCount };
    }
    if (record.status === 'present') {
      groupedByDate[d].present += 1;
    }
  });

  let chartData = Object.values(groupedByDate)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-5); // Last 5 sessions

  // Fallback beautiful presentation data if no database history yet
  if (chartData.length === 0) {
    chartData = [
      { date: '05/17', present: 22, total: 25 },
      { date: '05/18', present: 24, total: 25 },
      { date: '05/19', present: 19, total: 25 },
      { date: '05/20', present: 23, total: 25 },
      { date: '05/22', present: 21, total: 25 },
    ];
  }

  const maxVal = 100;
  const graphHeight = 160;
  const graphWidth = 400;
  const paddingLeft = 35;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = graphWidth - paddingLeft - paddingRight;
  const chartHeight = graphHeight - paddingTop - paddingBottom;

  return (
    <div className="w-full">
      <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-4">WEEKLY ATTENDANCE TREND</h4>
      <div className="relative h-44 w-full">
        <svg viewBox={`0 0 ${graphWidth} ${graphHeight}`} className="w-full h-full overflow-visible">
          {/* Y Axis Grid Lines */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const y = paddingTop + chartHeight - (tick / maxVal) * chartHeight;
            return (
              <g key={tick} className="opacity-40">
                <line 
                  x1={paddingLeft} 
                  y1={y} 
                  x2={graphWidth - paddingRight} 
                  y2={y} 
                  className="stroke-slate-200 dark:stroke-slate-800" 
                  strokeDasharray="4 4"
                />
                <text 
                  x={paddingLeft - 8} 
                  y={y + 4} 
                  textAnchor="end" 
                  className="fill-slate-400 dark:fill-slate-500 text-[9px] font-medium"
                >
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Render Bars */}
          {chartData.map((session, index) => {
            const rate = Math.round((session.present / session.total) * 100) || 0;
            const barWidth = 32;
            const step = chartWidth / (chartData.length || 1);
            const x = paddingLeft + index * step + (step - barWidth) / 2;
            const barHeight = (rate / maxVal) * chartHeight;
            const y = paddingTop + chartHeight - barHeight;

            // Date format helper
            const label = session.date.includes('-') 
              ? session.date.split('-').slice(1).join('/') // YYYY-MM-DD -> MM/DD
              : session.date;

            return (
              <g key={index} className="group cursor-pointer">
                {/* Background Full Bar for Hover Target */}
                <rect
                  x={x - 4}
                  y={paddingTop}
                  width={barWidth + 8}
                  height={chartHeight}
                  className="fill-transparent hover:fill-slate-50/50 dark:hover:fill-slate-900/10 transition-colors"
                />

                {/* Animated Indigo Gradient Bar */}
                <defs>
                  <linearGradient id={`indigo-grad-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="6"
                  fill={`url(#indigo-grad-${index})`}
                  className="transition-all duration-500 ease-out origin-bottom hover:brightness-110"
                />

                {/* Floating percentage values */}
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  className="fill-slate-700 dark:fill-slate-300 text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {rate}%
                </text>

                {/* X Axis Labels */}
                <text
                  x={x + barWidth / 2}
                  y={graphHeight - 10}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-medium"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

/**
 * 2. Donut Chart - Present vs Absent Breakdown (SVG-based)
 */
export function RatioDonutChart({ present = 0, absent = 0 }) {
  const total = present + absent;
  const presentPercent = total > 0 ? Math.round((present / total) * 100) : 0;
  const absentPercent = total > 0 ? Math.round((absent / total) * 100) : 0;

  // SVG parameters
  const size = 160;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate dashes
  const presentDashOffset = circumference - (presentPercent / 100) * circumference;
  const absentDashOffset = circumference - (absentPercent / 100) * circumference;

  return (
    <div className="w-full flex flex-col items-center">
      <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-6 w-full text-left">TODAY'S RATIO</h4>
      
      <div className="relative flex items-center justify-center h-40 w-40">
        <svg width={size} height={size} className="transform -rotate-90 overflow-visible">
          {/* Base Background Track (Representing Absence) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-rose-500 dark:stroke-rose-500/80 fill-none"
            strokeWidth={strokeWidth}
          />
          
          {/* Active Overlay Track (Representing Presence) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-indigo-500 dark:stroke-indigo-500 fill-none transition-all duration-700 ease-out"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={presentDashOffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Percentage Widget */}
        <div className="absolute text-center flex flex-col items-center">
          <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            {total > 0 ? presentPercent : 0}%
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Present Rate
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-6 mt-6 justify-center w-full">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Present ({present})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500"></span>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Absent ({absent})
          </span>
        </div>
      </div>
    </div>
  );
}
