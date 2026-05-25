import React from 'react';

export function CardSkeleton() {
  return (
    <div className="glass-card p-6 animate-pulse border border-slate-200/50 dark:border-slate-800/30">
      <div className="flex justify-between items-center mb-4">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-full w-8"></div>
      </div>
      <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/2 mb-2"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <tr className="animate-pulse border-b border-slate-100 dark:border-slate-800/30">
      <td className="py-4 pl-4 pr-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
          <div className="space-y-2 flex-1">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-24"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
          </div>
        </div>
      </td>
      <td className="px-3 py-4">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
      </td>
      <td className="px-3 py-4">
        <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-full w-14"></div>
      </td>
      <td className="px-3 py-4 text-right pr-4">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-10 ml-auto"></div>
      </td>
    </tr>
  );
}

export function GridItemSkeleton() {
  return (
    <div className="glass-card p-4 flex items-center gap-4 animate-pulse">
      <div className="h-12 w-12 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
      </div>
      <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-12"></div>
    </div>
  );
}
