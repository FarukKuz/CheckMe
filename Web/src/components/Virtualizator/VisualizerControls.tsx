"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Play, Pause, RotateCcw, SkipForward, SkipBack, Zap } from "lucide-react";

interface VisualizerControlsProps {
    repoUrl: string;
    setRepoUrl: (url: string) => void;
    count: number;
    setCount: (count: number) => void;
    speed: number;
    setSpeed: (speed: number) => void;
    onGenerate: () => void;
    isPlaying: boolean;
    onPlayPause: () => void;
    onReset: () => void;
    onStepForward: () => void;
    onStepBack: () => void;
    isGenerating: boolean;
    maxSteps: number;
    currentStep: number;
    testInfo: { owner?: string; name?: string; id?: string } | null;
}

export default function VisualizerControls({
    repoUrl,
    setRepoUrl,
    count,
    setCount,
    speed,
    setSpeed,
    onGenerate,
    isPlaying,
    onPlayPause,
    onReset,
    onStepForward,
    onStepBack,
    isGenerating,
    maxSteps,
    currentStep,
    testInfo,
}: VisualizerControlsProps) {
    const t = useTranslations("Virtualizator");

    return (
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-sm flex flex-col gap-6">

            {/* Test Info Card with Overflow Fix */}
            {testInfo && (
                <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800/50 relative overflow-hidden">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse ring-4 ring-green-500/20"></div>
                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Active Session</span>
                    </div>
                    <div className="font-bold text-sm text-zinc-800 dark:text-zinc-100 break-all leading-tight mb-1">
                        {testInfo.owner} / <span className="text-blue-600 dark:text-blue-400">{testInfo.name}</span>
                    </div>
                    <div className="text-[10px] font-mono text-zinc-400">ID: {testInfo.id}</div>
                </div>
            )}

            <div className="space-y-5">
                {/* Repo Input */}
                <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                        {t("repo_label")}
                    </label>
                    <input
                        type="text"
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-zinc-900 dark:text-zinc-100 placeholder-zinc-400"
                        placeholder="username/repo..."
                    />
                </div>

                {/* Number Count Slider */}
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                            {t("count_label")}
                        </label>
                        <span className="bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-md text-xs font-mono font-bold text-zinc-600 dark:text-zinc-300">
                            {count}
                        </span>
                    </div>
                    <input
                        type="range"
                        min="3"
                        max="100"
                        value={count}
                        onChange={(e) => setCount(parseInt(e.target.value))}
                        className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-zinc-400 px-1">
                        <span>3</span>
                        <span>50</span>
                        <span>100</span>
                    </div>
                </div>

                {/* Generate Button */}
                <button
                    onClick={onGenerate}
                    disabled={isGenerating || !repoUrl}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] flex justify-center items-center gap-2"
                >
                    {isGenerating ? (
                        <span className="animate-pulse">Building & Testing...</span>
                    ) : (
                        <>
                            <Zap size={16} className="fill-white" />
                            {t("generate")}
                        </>
                    )}
                </button>
            </div>

            <div className="h-px bg-zinc-100 dark:bg-zinc-800 my-2" />

            {/* Playback Controls */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wide">{t("moves")}</span>
                        <span className="text-lg font-mono font-bold text-zinc-800 dark:text-white">
                            {currentStep} <span className="text-zinc-300 dark:text-zinc-700">/ {maxSteps}</span>
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                    <button
                        onClick={onReset}
                        className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors text-zinc-500 flex justify-center"
                        title={t("reset")}
                    >
                        <RotateCcw size={20} />
                    </button>
                    <button
                        onClick={onStepBack}
                        disabled={isPlaying || currentStep <= 0}
                        className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors disabled:opacity-30 text-zinc-600 dark:text-zinc-300 flex justify-center"
                        title={t("step_back")}
                    >
                        <SkipBack size={20} />
                    </button>
                    <button
                        onClick={onPlayPause}
                        disabled={maxSteps === 0}
                        className={`p-3 rounded-xl transition-all shadow-lg flex justify-center ${isPlaying
                                ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-white'
                                : 'bg-green-500 hover:bg-green-600 shadow-green-500/20 text-white'
                            } disabled:opacity-50 disabled:shadow-none disabled:bg-zinc-200`}
                        title={isPlaying ? t("pause") : t("play")}
                    >
                        {isPlaying ? <Pause size={20} className="fill-white" /> : <Play size={20} className="fill-white" />}
                    </button>
                    <button
                        onClick={onStepForward}
                        disabled={isPlaying || currentStep >= maxSteps}
                        className="p-3 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors disabled:opacity-30 text-zinc-600 dark:text-zinc-300 flex justify-center"
                        title={t("step_forward")}
                    >
                        <SkipForward size={20} />
                    </button>
                </div>

                {/* Speed Control */}
                <div className="space-y-2 pt-2">
                    <div className="flex justify-between">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">
                            {t("speed_label")}
                        </label>
                        <span className="text-xs font-mono font-bold text-zinc-500">{speed}x</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="20"
                        step="1"
                        value={speed}
                        onChange={(e) => setSpeed(parseInt(e.target.value))}
                        className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-500"
                    />
                </div>
            </div>
        </div>
    );
}
