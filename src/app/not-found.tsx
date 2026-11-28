import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-50">
      <div className="max-w-sm w-full space-y-3 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-xl p-6">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400 tabular-nums">
          Error 404
        </p>
        <h1 className="text-xl font-semibold tracking-tight">Page Not Found</h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          The requested CivicSnap route does not exist.
        </p>
        <Link
          href="/"
          className="inline-block mt-2 px-4 py-2 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium transition-colors"
        >
          Return to CivicSnap
        </Link>
      </div>
    </div>
  );
}
