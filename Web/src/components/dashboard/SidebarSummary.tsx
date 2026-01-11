'use client';

import React from 'react';
import { RefreshCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface SidebarSummaryProps {
    score: number;
    total: number;
    passed: number;
    failed: number;
    crashed: number;
    onRerun: () => void;
    isLoading?: boolean;
}

export default function SidebarSummary({
    score,
    total,
    passed,
    failed,
    crashed,
    onRerun,
    isLoading = false
}: SidebarSummaryProps) {
    const t = useTranslations('Index');

    // Calculate stroke dasharray for the circle
    const radius = 16;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (score / 100) * circumference;

    return (
        <div className="flex flex-col gap-4 animate-in fade-in duration-500">
            <div className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <h3 className="text-zinc-400 text-[10px] font-bold uppercase tracking-wider mb-3">
                    {t('summary') || 'Summary'}
                </h3>

                {/* Score Display */}
                <div className="mb-4">
                    <div className="flex items-baseline justify-between mb-2">
                        <span className="text-3xl font-black text-black dark:text-white">{Math.round(score)}%</span>
                        <span className={`text-sm font-bold ${score >= 50 ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {score >= 50 ? t('passing') : t('failing')}
                        </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-1000 ease-out ${score >= 50 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                            style={{ width: `${score}%` }}
                        />
                    </div>
                    <p className="text-zinc-500 text-xs mt-1.5">
                        {passed}/{total} Tests
                    </p>
                </div>

                {/* Re-run Button */}
                <button
                    onClick={onRerun}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-lg transition-colors shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                >
                    <RefreshCcw size={16} className={isLoading ? "animate-spin" : ""} />
                    <span>{t('rerun_tests') || 'Re-run Tests'}</span>
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-2">
                <div className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                    <p className="text-zinc-500 text-[10px] font-medium mb-0.5">Total</p>
                    <p className="text-lg font-bold text-black dark:text-white">{total}</p>
                </div>
                <div className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                    <p className="text-zinc-500 text-[10px] font-medium mb-0.5">Passed</p>
                    <p className="text-lg font-bold text-emerald-500">{passed}</p>
                </div>
                <div className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                    <p className="text-zinc-500 text-[10px] font-medium mb-0.5">Failed</p>
                    <p className="text-lg font-bold text-rose-500">{failed}</p>
                </div>
                <div className="bg-zinc-50 dark:bg-zinc-800/50 p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800">
                    <p className="text-zinc-500 text-[10px] font-medium mb-0.5">Crashed</p>
                    <p className="text-lg font-bold text-purple-500">{crashed}</p>
                </div>
            </div>
        </div>
    );
}
