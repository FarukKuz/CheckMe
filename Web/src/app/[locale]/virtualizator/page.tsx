"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Toaster, toast } from "sonner";
import VisualizerControls from "@/components/Virtualizator/VisualizerControls";
import StackVisualizer from "@/components/Virtualizator/StackVisualizer";
import { usePushSwap } from "@/components/Virtualizator/usePushSwap";

export default function VirtualizatorPage() {
    const t = useTranslations("Virtualizator");
    const logic = usePushSwap();

    // User Inputs
    const [repoUrl, setRepoUrl] = useState("");
    const [count, setCount] = useState(10);
    const [isGenerating, setIsGenerating] = useState(false);

    // Constants for visualization
    const [maxVal, setMaxVal] = useState(100);
    const [minVal, setMinVal] = useState(0);

    const handleGenerate = async () => {
        setIsGenerating(true);
        logic.setIsPlaying(false);

        try {
            // 1. Generate Numbers
            const genRes = await fetch(`http://localhost:8000/test/generate/${count}`);
            if (!genRes.ok) throw new Error("Failed to generate numbers");
            const genData = await genRes.json();
            const numbersStr = genData.numbers;
            const numbersArr = numbersStr.split(" ").map(Number);

            // Set min/max for visualization scaling
            setMaxVal(Math.max(...numbersArr));
            setMinVal(Math.min(...numbersArr));

            // 2. Run Algorithm
            const customRes = await fetch("http://localhost:8000/test/custom", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    repo_path: "temp_repo", // Backend might expect this, but for custom test with URL input we might need a different flow or first clone. 
                    // WAIT: The backend requires a cloned repo path. 
                    // If the user enters a URL, we first need to clone it or reuse an existing test ID.
                    // This is a missing piece in the requirements. 
                    // For now, let's assume the user has run a test before OR we need to trigger a quick clone/test first.

                    // Workaround: We will use the 'repo_url' to trigger a clone if we don't have a path.
                    // Actually, let's check the API again. POST /test returns a test_id.
                    // We shoud probably call POST /test first to get a test_id and path.
                })
            });

            // Let's refine the flow later. For now, assuming we use the existing logical testers.

        } catch (error) {
            toast.error("Error occurred");
            console.error(error);
        } finally {
            setIsGenerating(false);
        }
    };

    // CORRECT FLOW IMPLEMENTATION:
    const handleGenerateAndRun = async () => {
        if (!repoUrl) {
            toast.error("Please enter a repository URL");
            return;
        }

        setIsGenerating(true);
        logic.setIsPlaying(false);

        try {
            // 1. Generate Numbers
            const genRes = await fetch(`http://localhost:8000/test/generate/${count}`);
            const genData = await genRes.json();
            const numbersStr = genData.numbers;
            const numbersArr = numbersStr.split(" ").map(Number);

            setMaxVal(Math.max(...numbersArr));
            setMinVal(Math.min(...numbersArr));

            // 2. Clone & Compile (using the /test endpoint)
            // This ensures we have a valid repo path
            const testRes = await fetch("http://localhost:8000/test", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ repo_url: repoUrl })
            });

            if (!testRes.ok) throw new Error("Failed to clone/compile repository");
            const testData = await testRes.json();
            const testId = testData.test_id;
            const repoPath = `/app/storage/${testId}`; // Based on backend logic

            // 3. Run Custom Test with generated numbers
            const runRes = await fetch("http://localhost:8000/test/custom", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    repo_path: repoPath,
                    numbers: numbersStr,
                    test_name: "virtualizator_run"
                })
            });

            if (!runRes.ok) throw new Error("Failed to run push_swap");
            const runData = await runRes.json();

            if (!runData.success) {
                toast.error("push_swap failed: " + (runData.result.stderr || "Unknown error"));
                return;
            }

            const rawOutput = runData.result.output;
            // Parse moves (split by newline, trim)
            const movesList = rawOutput.trim().split("\n").map(((m: string) => m.trim())).filter((m: string) => m);

            // Initialize Visualization
            logic.initialize(numbersArr, movesList);
            toast.success(`Loaded ${movesList.length} moves!`);

        } catch (err) {
            console.error(err);
            toast.error("Operation failed. Check console.");
        } finally {
            setIsGenerating(false);
        }
    }

    return (
        <div className="min-h-screen bg-black text-white p-8 font-sans">
            <Toaster richColors position="top-right" />

            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                        {t("title")}
                    </h1>
                    <p className="text-gray-400 mt-2">
                        Visualize your sorting algorithm in real-time.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Left Panel: Controls */}
                    <div className="lg:col-span-1">
                        <VisualizerControls
                            repoUrl={repoUrl}
                            setRepoUrl={setRepoUrl}
                            count={count}
                            setCount={setCount}
                            speed={logic.speed}
                            setSpeed={logic.setSpeed}
                            onGenerate={handleGenerateAndRun}
                            isPlaying={logic.isPlaying}
                            onPlayPause={() => logic.setIsPlaying(!logic.isPlaying)}
                            onReset={logic.reset}
                            onStepForward={logic.stepForward}
                            onStepBack={logic.stepBack}
                            isGenerating={isGenerating}
                            maxSteps={logic.moves.length}
                            currentStep={logic.currentStep}
                        />
                    </div>

                    {/* Right Panel: Visualization */}
                    <div className="lg:col-span-3 space-y-4">
                        <StackVisualizer
                            stackA={logic.stackA}
                            stackB={logic.stackB}
                            maxVal={maxVal}
                            minVal={minVal}
                        />

                        {/* Moves Log (Optional) */}
                        <div className="bg-white/5 rounded-lg p-4 h-32 overflow-y-auto font-mono text-xs text-gray-400 flex flex-wrap content-start gap-2">
                            {logic.moves.map((m, i) => (
                                <span
                                    key={i}
                                    className={`px-2 py-1 rounded ${i === logic.currentStep - 1 ? 'bg-green-500/20 text-green-400' : 'bg-white/5'}`}
                                >
                                    {m}
                                </span>
                            ))}
                            {logic.moves.length === 0 && <span>No moves loaded yet.</span>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
