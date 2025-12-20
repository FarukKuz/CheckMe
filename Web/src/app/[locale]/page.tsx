'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

// Python'dan gelecek 6 adımı temsil eden isimler
const STEP_LABELS: Record<number, string> = {
  1: "Clone",
  2: "Makefile",
  3: "Rules",
  4: "Flags",
  5: "Build",
  6: "Relink"
};

type TestStep = { id: number; status: 'OK' | 'KO'; msg?: string };
type TestResult = {
  id: string;
  name: string;
  repoUrl: string;
  status: 'SUCCESS' | 'FAILURE';
  steps: TestStep[];
};

const TestBadge = ({ id, status, msg }: { id: number; status: 'OK' | 'KO'; msg?: string }) => (
  <div 
    title={msg || STEP_LABELS[id]} 
    className={`flex flex-col items-center min-w-[55px] p-2 rounded border transition-all hover:scale-105 cursor-help ${
      status === 'OK' 
      ? 'bg-green-50 border-green-200 text-green-700 shadow-sm' 
      : 'bg-red-50 border-red-200 text-red-700 shadow-sm'
    }`}
  >
    <span className="text-[9px] font-bold uppercase opacity-60 leading-none mb-1">
      {STEP_LABELS[id] || id}
    </span>
    <span className="text-[12px] font-black leading-none">{status}</span>
  </div>
);

export default function HomePage() {
  const t = useTranslations('Index');
  const [url, setUrl] = useState('');
  const [tests, setTests] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleStartTest = async () => {
    if (!url) return;
    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo_url: url }),
      });

      const data = await response.json();
      
      const newTest: TestResult = {
        id: data.test_id,
        name: data.result.project || "Project",
        repoUrl: url,
        status: data.result.status,
        steps: data.steps // Python'dan gelen 6 adım buraya düşecek
      };

      setTests([newTest, ...tests]);
      setUrl('');
    } catch (error) {
      console.error("Connection Error:", error);
      alert("Tester is offline!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* SIDEBAR */}
      <aside className="w-80 border-r bg-white dark:bg-zinc-900 p-6 flex flex-col gap-8 shadow-sm">
        <div className="text-2xl font-black tracking-tighter text-blue-600 italic">CHECKME.</div>
        
        <div className="space-y-4">
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
            Push_Swap Evaluation
          </label>
          <div className="space-y-2">
            <input 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full p-3 text-sm rounded-lg border bg-zinc-50 dark:bg-zinc-800 outline-none focus:ring-2 focus:ring-blue-500 transition-all text-black dark:text-white"
              placeholder={t('placeholder')}
              disabled={loading}
            />
            <button 
              onClick={handleStartTest}
              disabled={loading}
              className={`w-full text-white p-3 rounded-lg font-bold transition-all shadow-lg ${
                loading ? 'bg-zinc-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:scale-95 shadow-blue-500/20'
              }`}
            >
              {loading ? 'Testing...' : t('start_test')}
            </button>
          </div>
        </div>

        <nav className="mt-auto flex justify-between border-t pt-4">
          <div className="flex gap-4">
            <a href="/tr" className="text-xs font-bold hover:text-blue-600">TR</a>
            <a href="/en" className="text-xs font-bold hover:text-blue-600">EN</a>
          </div>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-10 overflow-y-auto bg-zinc-50 dark:bg-black">
        <div className="flex justify-between items-end mb-8">
            <div>
                <h2 className="text-2xl font-bold">Test Dashboard</h2>
                <p className="text-zinc-500 text-sm mt-1 text-black dark:text-white">
                    Detailed analysis of Makefile, Compilation, and Relink rules.
                </p>
            </div>
            <div className="text-xs text-zinc-400 font-mono">
                Environment: Docker (Alpine/Debian)
            </div>
        </div>
        
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-zinc-50 dark:bg-zinc-800 border-b text-zinc-400">
              <tr>
                <th className="p-4 text-xs font-bold uppercase">Project Info</th>
                <th className="p-4 text-xs font-bold uppercase text-center">Standard 42 Checks</th>
                <th className="p-4 text-xs font-bold uppercase text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-zinc-800 text-black dark:text-white">
              {tests.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-20 text-center text-zinc-400 italic">
                    {loading ? "Initializing environment and cloning..." : "Enter a repository URL to start the automated evaluation."}
                  </td>
                </tr>
              ) : (
                tests.map((test) => (
                  <tr key={test.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-blue-600">#{test.id} - {test.name}</div>
                      <div className="text-[10px] text-zinc-400 truncate max-w-[200px] mt-1">{test.repoUrl}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-3 justify-center">
                        {test.steps.map((step) => (
                          <TestBadge key={step.id} id={step.id} status={step.status} msg={step.msg} />
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest ${
                        test.status === 'SUCCESS' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                      }`}>
                        {test.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}