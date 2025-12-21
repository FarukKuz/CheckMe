"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Toaster, toast } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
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

    // Test/Repo Info
    const [testInfo, setTestInfo] = useState<{ owner?: string, name?: string, id?: string } | null>(null);

    // Constants for visualization
    const [maxVal, setMaxVal] = useState(100);
    const [minVal, setMinVal] = useState(0);

    const handleGenerateAndRun = async () => {
        // (Keep existing logic - omitted for brevity in thought process but will include in write)
        // Copying logic from previous step
        if (!repoUrl) {
            toast.error("Please enter a repository (owner/repo)");
            return;
        }

        // 1. URL/Input Parsing
        let finalUrl = repoUrl.trim();
        let owner = "Unknown";
        let name = "Project";

        if (!finalUrl.startsWith("http")) {
            // Assume owner/repo format
            if (finalUrl.includes("/")) {
                const parts = finalUrl.split("/");
                owner = parts[0];
                name = parts[1];
                finalUrl = `https://github.com/${finalUrl}`;
            } else {
                name = finalUrl;
                finalUrl = `https://github.com/${finalUrl}`;
            }
        } else {
            // Extract info from URL
            const parts = finalUrl.replace("https://github.com/", "").split("/");
            if (parts.length >= 2) {
                owner = parts[0];
                name = parts[1];
            }
        }

        setIsGenerating(true);
        logic.setIsPlaying(false);

        try {
            // 2. Generate Numbers
            const genRes = await fetch(`http://localhost:8000/test/generate/${count}`);
            if (!genRes.ok) throw new Error("Failed to generate numbers");
            const genData = await genRes.json();
            const numbersStr = genData.numbers;
            const numbersArr = numbersStr.split(" ").map(Number);

            setMaxVal(Math.max(...numbersArr));
            setMinVal(Math.min(...numbersArr));

            // 3. Clone & Compile
            const testRes = await fetch("http://localhost:8000/test", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ repo_url: finalUrl })
            });

            if (!testRes.ok) throw new Error("Backend connection failed during clone");
            const testData = await testRes.json();

            if (testData.result && testData.result.status === "FAILURE") {
                const failStep = testData.steps.find((s: any) => s.status !== "OK");
                throw new Error(failStep ? failStep.msg : "Clone/Compile Failed");
            }

            const testId = testData.test_id;
            // FIX: git_manager clones to /app/storage/{test_id}/{project_name}
            // 'name' is extracted from the repo URL earlier
            const repoPath = `/app/storage/${testId}/${name}`;

            setTestInfo({
                owner: owner.toUpperCase(),
                name: name.toUpperCase(),
                id: testId
            });

            // 4. Run Custom Test
            const runRes = await fetch("http://localhost:8000/test/custom", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    repo_path: repoPath,
                    numbers: numbersStr,
                    test_name: "virtualizator_run"
                })
            });

            if (!runRes.ok) throw new Error("Backend connection failed during exec");
            const runData = await runRes.json();

            if (!runData.success) {
                if (runData.result && runData.result.output && (runData.result.moves > 0 || runData.result.output.length > 5)) {
                    toast.warning(`Algorithm failed or unsorted (Status: ${runData.result.status}), but visualizing moves.`);
                } else {
                    throw new Error(runData.result ? (runData.result.stderr || "Execution Error") : "Unknown Error");
                }
            }

            const rawOutput = runData.result.output;
            const movesList = rawOutput.trim().split("\n")
                .map((m: string) => m.trim())
                .filter((m: string) => m && m.length < 5);

            logic.initialize(numbersArr, movesList);
            toast.success(`Loaded ${movesList.length} moves!`);

        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "Operation failed");
        } finally {
            setIsGenerating(false);
        }
    }

    return (
        <div className="flex flex-col h-screen w-screen bg-[#F8F9FB] dark:bg-black overflow-hidden font-sans text-black dark:text-white">
            <Navbar />

            <div className="flex flex-1 w-full overflow-hidden">

                {/* Reusing Sidebar with custom children */}
                <Sidebar
                    showDefaultInput={false} // We provide our own inputs via VisualizerControls
                    titleKey="Virtualizator"
                    descKey="Repo linkini girin, sayı adedini seçin ve algoritmanızı görselleştirin."
                >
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
                        testInfo={testInfo}
                    />
                </Sidebar>

                {/* Main Scrolling Area - Only Visualization */}
                <main className="flex-1 p-10 overflow-y-auto bg-[#F8F9FB] dark:bg-black custom-scrollbar">
                    <div className="max-w-6xl mx-auto space-y-8 h-full flex flex-col justify-center">
                        <StackVisualizer
                            stackA={logic.stackA}
                            stackB={logic.stackB}
                            maxVal={maxVal}
                            minVal={minVal}
                        />

                        {/* Moves Log at bottom */}
                        <div className="bg-white rounded-xl shadow-sm dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 h-32 overflow-y-auto font-mono text-xs text-zinc-500 flex flex-wrap content-start gap-2">
                            {logic.moves.map((m, i) => (
                                <span
                                    key={i}
                                    className={`px-2 py-1 rounded transition-colors ${i === logic.currentStep - 1
                                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-bold border border-blue-200 dark:border-blue-800'
                                        : 'bg-zinc-50 dark:bg-zinc-800/50 text-zinc-400'
                                        }`}
                                >
                                    {m}
                                </span>
                            ))}
                            {logic.moves.length === 0 && <span className="text-zinc-300 italic">No moves loaded yet.</span>}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
