"use client";

import React from "react";

interface StackVisualizerProps {
    stackA: number[];
    stackB: number[];
    maxVal: number;
    minVal: number;
}

export default function StackVisualizer({
    stackA,
    stackB,
    maxVal,
    minVal,
}: StackVisualizerProps) {
    // Helper to normalize height
    const getHeight = (val: number) => {
        if (maxVal === minVal) return 100;
        // Normalize between 10% and 100% height
        return 10 + ((val - minVal) / (maxVal - minVal)) * 90;
    };

    // Helper to get color based on value (gradient effect)
    const getColor = (val: number) => {
        // Simple hue rotation based on value
        if (maxVal === minVal) return "hsl(140, 70%, 50%)";
        const ratio = (val - minVal) / (maxVal - minVal);
        const hue = 240 - (ratio * 120); // Blue (240) to Green (120)
        return `hsl(${hue}, 70%, 60%)`;
    };

    return (
        <div className="grid grid-cols-2 gap-4 h-[500px] bg-black/40 rounded-xl p-4 border border-white/5">
            {/* Stack A */}
            <div className="flex flex-col">
                <div className="text-center text-gray-400 text-sm mb-2 font-mono">STACK A ({stackA.length})</div>
                <div className="flex-1 border-r border-white/10 pr-2 flex items-end justify-center gap-[2px]">
                    {stackA.map((val, idx) => (
                        <div
                            key={`a-${idx}`}
                            style={{
                                height: `${getHeight(val)}%`,
                                backgroundColor: getColor(val),
                                width: stackA.length > 50 ? '4px' : '20px'
                            }}
                            className="rounded-t-sm transition-all duration-200"
                            title={val.toString()}
                        />
                    ))}
                    {stackA.length === 0 && <div className="text-gray-600 text-xs self-center">Empty</div>}
                </div>
            </div>

            {/* Stack B */}
            <div className="flex flex-col">
                <div className="text-center text-gray-400 text-sm mb-2 font-mono">STACK B ({stackB.length})</div>
                <div className="flex-1 pl-2 flex items-end justify-center gap-[2px]">
                    {stackB.map((val, idx) => (
                        <div
                            key={`b-${idx}`}
                            style={{
                                height: `${getHeight(val)}%`,
                                backgroundColor: getColor(val),
                                width: stackB.length > 50 ? '4px' : '20px'
                            }}
                            className="rounded-t-sm transition-all duration-200 opacity-80"
                            title={val.toString()}
                        />
                    ))}
                    {stackB.length === 0 && <div className="text-gray-600 text-xs self-center">Empty</div>}
                </div>
            </div>
        </div>
    );
}
