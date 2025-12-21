"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from "lucide-react";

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
}: VisualizerControlsProps) {
  const t = useTranslations("Virtualizator");

  return (
    <div className="bg-white/5 p-6 rounded-xl border border-white/10 space-y-6">
      <div className="space-y-4">
        {/* Repo Input */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">
            {t("repo_label")}
          </label>
          <input
            type="text"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500/50"
            placeholder="https://github.com/user/push_swap"
          />
        </div>

        {/* Number Count */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">
            {t("count_label")}: {count}
          </label>
          <input
            type="range"
            min="3"
            max="100"
            value={count}
            onChange={(e) => setCount(parseInt(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>3</span>
            <span>50</span>
            <span>100</span>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={onGenerate}
          disabled={isGenerating || !repoUrl}
          className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-black font-medium py-2 rounded transition-colors"
        >
          {isGenerating ? "Processing..." : t("generate")}
        </button>
      </div>

      <div className="h-px bg-white/10 my-4" />

      {/* Playback Controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-300">
                {t("moves")}: {currentStep} / {maxSteps}
            </span>
          <div className="flex gap-2">
            <button
              onClick={onReset}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              title={t("reset")}
            >
              <RotateCcw size={18} />
            </button>
            <button
              onClick={onStepBack}
              disabled={isPlaying || currentStep <= 0}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-30"
              title={t("step_back")}
            >
              <SkipBack size={18} />
            </button>
            <button
              onClick={onPlayPause}
              disabled={maxSteps === 0}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-30"
              title={isPlaying ? t("pause") : t("play")}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              onClick={onStepForward}
              disabled={isPlaying || currentStep >= maxSteps}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-30"
              title={t("step_forward")}
            >
              <SkipForward size={18} />
            </button>
          </div>
        </div>

        {/* Speed Control */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">
            {t("speed_label")}: {speed}x
          </label>
          <input
            type="range"
            min="1"
            max="20" // Speed up to 20x
            step="1"
            value={speed}
            onChange={(e) => setSpeed(parseInt(e.target.value))}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
