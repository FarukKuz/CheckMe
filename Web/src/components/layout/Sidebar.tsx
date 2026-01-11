"use client";

import React from 'react';
import { Github, RefreshCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import SidebarSummary from '../dashboard/SidebarSummary';

interface SidebarProps {
  url?: string;
  setUrl?: (url: string) => void;
  project?: string;
  setProject?: (project: string) => void;
  loading?: boolean;
  onStart?: () => void;
  terminalLogs?: string[];
  terminalEndRef?: React.RefObject<HTMLDivElement | null>;
  stats?: {
    score: number;
    total: number;
    passed: number;
    failed: number;
    crashed: number;
  } | null;
  titleKey?: string;
  descKey?: string;
  children?: React.ReactNode;
  showDefaultInput?: boolean;
}

export default function Sidebar({
  url = "",
  setUrl = () => { },
  project = "push_swap",
  setProject = () => { },
  loading = false,
  onStart = () => { },
  terminalLogs = [],
  terminalEndRef = { current: null },
  stats = null,
  titleKey = 'new_evaluation',
  descKey = 'sidebar_desc',
  children,
  showDefaultInput = true
}: SidebarProps) {
  const t = useTranslations('Index');

  return (
    <aside className="w-96 border-r bg-white dark:bg-zinc-900 p-8 flex flex-col gap-6 shrink-0 shadow-sm overflow-hidden h-full">
      <div className="flex-1 space-y-6 overflow-y-auto custom-scrollbar">
        <div className="space-y-2">
          <h3 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[2px]">
            {t(titleKey) || titleKey}
          </h3>
          <p className="text-xs text-zinc-500 leading-relaxed">
            {t(descKey) || descKey}
          </p>
        </div>

        {showDefaultInput && (
          <div className="space-y-4">
            <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
              <button
                type="button"
                onClick={() => setProject('push_swap')}
                disabled={loading}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${project === 'push_swap'
                  ? 'bg-white dark:bg-zinc-700 text-black dark:text-white shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                  }`}
              >
                push_swap
              </button>
              <button
                type="button"
                onClick={() => setProject('libft')}
                disabled={loading}
                className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all ${project === 'libft'
                  ? 'bg-white dark:bg-zinc-700 text-black dark:text-white shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300'
                  }`}
              >
                libft
              </button>
            </div>
            <div className="relative group">
              <Github className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full pl-12 pr-4 py-4 text-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-inner text-black dark:text-white"
                placeholder="username/repo or github.com link..."
                disabled={loading}
              />
            </div>
            <button
              onClick={onStart}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:bg-zinc-200 dark:disabled:bg-zinc-700 disabled:text-zinc-400 dark:disabled:text-zinc-500"
            >
              {loading ? <RefreshCcw className="animate-spin" size={18} /> : t('start_test')}
            </button>
          </div>
        )}

        {children}

        {/* Summary or Default Content */}
        {stats ? (
          <SidebarSummary
            score={stats.score}
            total={stats.total}
            passed={stats.passed}
            failed={stats.failed}
            crashed={stats.crashed}
            onRerun={onStart}
            isLoading={loading}
          />
        ) : (
          children
        )}
      </div>
    </aside>
  );
}