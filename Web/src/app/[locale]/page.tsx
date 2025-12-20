'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

// Tip tanımlamaları
type TestStep = { id: number; status: 'OK' | 'KO' };
type TestResult = {
  id: string;
  name: string;
  repoUrl: string;
  status: 'SUCCESS' | 'FAILURE' | 'PENDING';
  steps: TestStep[];
};

const TestBadge = ({ id, status }: { id: number; status: 'OK' | 'KO' }) => (
  <div className={`flex flex-col items-center p-1 rounded border ${
    status === 'OK' 
    ? 'bg-green-50 border-green-200 text-green-700' 
    : 'bg-red-50 border-red-200 text-red-700'
  }`}>
    <span className="text-[10px] font-mono leading-none">{id}</span>
    <span className="text-[12px] font-black leading-none">{status}</span>
  </div>
);

export default function HomePage() {
  const t = useTranslations('Index');
  const [url, setUrl] = useState('');
  // mockTests yerine gerçek state kullanıyoruz
  const [tests, setTests] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleStartTest = async () => {
    if (!url) return;
    setLoading(true);

    try {
      // FastAPI (Python) konteynerine istek atıyoruz
      const response = await fetch('http://localhost:8000/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo_url: url }),
      });

      const data = await response.json();
      
      // Python'dan gelen cevabı tabloya ekliyoruz
      const newTest: TestResult = {
        id: data.test_id,
        name: data.result.project || "Unknown Project",
        repoUrl: url,
        status: data.result.status, // SUCCESS veya FAILURE
        steps: [
          { 
            id: 1, 
            status: data.result.status === "SUCCESS" ? 'OK' : 'KO' 
          } // 1. adım her zaman 'Klonlama' olsun
        ]
      };

      setTests([newTest, ...tests]);
      setUrl('');
    } catch (error) {
      console.error("Bağlantı Hatası:", error);
      alert("Tester (Python) aktif değil veya ulaşılamıyor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* SIDEBAR */}
      <aside className="w-80 border-r bg-white dark:bg-zinc-900 p-6 flex flex-col gap-8 shadow-sm">
        <div className="text-2xl font-black tracking-tighter text-blue-600">CHECKME.</div>
        
        <div className="space-y-4">
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
            Submit New Project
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
      <main className="flex-1 p-10 overflow-y-auto">
        <h2 className="text-2xl font-bold mb-8">Test Dashboard</h2>
        
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-zinc-50 dark:bg-zinc-800 border-b text-zinc-400">
              <tr>
                <th className="p-4 text-xs font-bold uppercase">Project</th>
                <th className="p-4 text-xs font-bold uppercase">Step-by-Step Tests</th>
                <th className="p-4 text-xs font-bold uppercase text-right">Final</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-zinc-800 text-black dark:text-white">
              {tests.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-20 text-center text-zinc-400 italic">
                    {loading ? "Test is starting, please wait..." : "No tests performed yet. Enter a URL to start."}
                  </td>
                </tr>
              ) : (
                tests.map((test) => (
                  <tr key={test.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="p-4">
                      <div className="font-bold">{test.name}</div>
                      <div className="text-[10px] text-zinc-400 truncate max-w-[150px]">{test.repoUrl}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2 flex-wrap">
                        {test.steps.map((step) => (
                          <TestBadge key={step.id} id={step.id} status={step.status} />
                        ))}
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black ${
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