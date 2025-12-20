'use client';
import { useTranslations } from 'next-intl';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // Animasyonlar eklendi
import { 
  CheckCircle2, XCircle, Github, LayoutDashboard, Box, 
  ChevronRight, RefreshCcw, User, Terminal as TerminalIcon 
} from 'lucide-react';

const STEP_LABELS: Record<number, string> = {
  1: "Clone", 2: "Makefile", 3: "Rules", 4: "Flags", 5: "Build", 6: "Relink"
};

export default function HomePage() {
  const t = useTranslations('Index');
  const [url, setUrl] = useState('');
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>(["Waiting for command..."]);
  const terminalEndRef = useRef<null | HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLogs]);

  const addLog = (msg: string) => {
    setTerminalLogs(prev => [...prev, msg]);
  };

  const handleStartTest = async () => {
    if (!url) return;
    setLoading(true);
    setTerminalLogs([]); 
    
    // Gerçek terminal simülasyonu logları
    addLog(`➜  ~ git clone ${url}`);
    addLog("Cloning into 'push_swap'...");
    
    try {
      const response = await fetch('http://127.0.0.1:8000/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo_url: url }),
      });

      addLog("➜  push_swap git:(main) make");
      addLog("cc -Wall -Wextra -Werror -c *.c");
      addLog("cc -o push_swap *.o");
      addLog("➜  push_swap git:(main) ./push_swap 3 2 1");

      const data = await response.json();
      const urlParts = url.replace("https://github.com/", "").split("/");
      const owner = urlParts[0] || "Unknown";
      const repoName = data.result.project || urlParts[1] || "Unknown Project";

      addLog("OK! Test cycle completed.");

      const newTest = {
        id: data.test_id,
        owner: owner.toUpperCase(),
        name: repoName,
        repoUrl: url,
        status: data.result.status,
        standardChecks: data.steps || [],
        logicTests: data.logicTests || []
      };

      // Yeni testi listenin başına ekle (Framer Motion ile aşağı kayacak)
      setTests([newTest, ...tests]);
      setUrl('');
    } catch (error) {
      addLog("!! ERROR: Connection failed. Check Docker status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F8F9FB] dark:bg-black overflow-hidden font-sans">
      
      {/* TOP TABBAR (Senin Kodunla Aynı) */}
      <header className="w-full h-16 border-b bg-white dark:bg-zinc-900 flex items-center px-8 justify-between shrink-0 shadow-sm z-50">
        <div className="flex gap-12 items-center h-full">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black italic">C</div>
                <span className="font-black text-xl tracking-tighter text-zinc-800 dark:text-white">CHECKME.</span>
            </div>
            <nav className="flex gap-8 h-full">
                <button className="flex items-center gap-2 px-1 border-b-2 border-blue-600 text-blue-600 font-bold text-sm h-full">
                    <LayoutDashboard size={18} /> Dashboard
                </button>
                <button className="flex items-center gap-2 px-1 text-zinc-400 hover:text-zinc-600 text-sm font-medium h-full">
                    <Box size={18} /> Virtualizator
                </button>
            </nav>
        </div>
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-[11px] font-bold">
            <a href="/tr" className="px-3 py-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg transition-all">TR</a>
            <a href="/en" className="px-3 py-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg transition-all">EN</a>
        </div>
      </header>

      <div className="flex flex-1 w-full overflow-hidden">
        
        {/* SIDEBAR & TERMINAL */}
        <aside className="w-96 border-r bg-white dark:bg-zinc-900 p-8 flex flex-col gap-6 shrink-0 shadow-sm overflow-hidden">
          <div className="flex-1 space-y-6 overflow-y-auto">
            <div className="space-y-2">
                <h3 className="text-[11px] font-bold text-zinc-400 uppercase tracking-[2px]">{t('new_evaluation')}</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">Repo linkini girin ve süreci terminalden izleyin.</p>
            </div>
            <div className="space-y-4">
                <div className="relative group">
                    <Github className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input 
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 text-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-inner text-black dark:text-white"
                        placeholder="Github Link..."
                    />
                </div>
                <button 
                    onClick={handleStartTest}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                >
                    {loading ? <RefreshCcw className="animate-spin" size={18} /> : t('start_test')}
                </button>
            </div>

            {/* GERÇEKÇİ TERMINAL */}
            <div className="mt-8 flex-1 flex flex-col min-h-0 bg-[#0D1117] rounded-2xl border border-zinc-800 overflow-hidden shadow-2xl">
                <div className="bg-zinc-800/50 px-4 py-2 flex items-center gap-2 border-b border-zinc-800">
                    <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                        <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                    </div>
                    <TerminalIcon size={12} className="text-zinc-500 ml-2" />
                    <span className="text-[10px] text-zinc-400 font-mono italic">zsh — 80x24</span>
                </div>
                <div className="flex-1 p-4 font-mono text-[11px] overflow-y-auto leading-relaxed">
                    {terminalLogs.map((log, i) => (
                        <div key={i} className="mb-1 animate-in fade-in duration-300">
                            {log.startsWith('➜') ? (
                              <>
                                <span className="text-[#27C93F]">➜</span>
                                <span className="text-[#3391CC] ml-2">~</span>
                                <span className="text-white ml-2">{log.substring(4)}</span>
                              </>
                            ) : (
                              <span className="text-zinc-400">{log}</span>
                            )}
                        </div>
                    ))}
                    <div ref={terminalEndRef} />
                </div>
            </div>
          </div>
        </aside>

        {/* MAIN DASHBOARD */}
        <main className="flex-1 p-10 overflow-y-auto bg-[#F8F9FB] dark:bg-black custom-scrollbar">
          <AnimatePresence initial={false}>
          {tests.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-zinc-400 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[40px] bg-white dark:bg-zinc-900/20"
            >
                <Github size={40} className="mb-4 opacity-20 text-zinc-500" />
                <p className="font-medium">{t('waiting_repo')}</p>
            </motion.div>
          ) : (
            tests.map((test, tIdx) => (
               <motion.div 
                 key={test.id}
                 initial={{ opacity: 0, y: -40, scale: 0.98 }}
                 animate={{ opacity: 1, y: 0, scale: 1 }}
                 transition={{ duration: 0.4, ease: "easeOut" }}
                 className="mb-10 w-full border border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white dark:bg-zinc-900 shadow-sm overflow-hidden"
               >
                   
                   {/* Repo Header */}
                   <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-800/20 flex justify-between items-center text-black dark:text-white">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white dark:bg-zinc-800 rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-700 flex items-center justify-center">
                                <User className="text-blue-500" size={24} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold uppercase tracking-wider mb-1">
                                    <span>{test.owner}</span>
                                    <ChevronRight size={12} />
                                    <span>{test.name}</span>
                                </div>
                                <h2 className="text-xl font-black leading-none tracking-tight">ID: {test.id}</h2>
                            </div>
                        </div>
                        <div className={`px-5 py-2 rounded-xl text-xs font-black tracking-[2px] text-white ${test.status === 'SUCCESS' ? 'bg-green-600 shadow-lg shadow-green-500/20' : 'bg-red-600 shadow-lg shadow-red-500/20'}`}>
                            {test.status}
                        </div>
                   </div>

                   {/* Step Badges - SIRAYLA OLUŞAN ANİMASYON */}
                   <div className="px-8 py-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 bg-white dark:bg-zinc-900 border-b border-zinc-50 dark:border-zinc-800 text-black dark:text-white">
                        {test.standardChecks.map((step, sIdx) => (
                            <motion.div 
                                key={step.id} 
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.1 * sIdx + 0.3 }} // 0.3sn sonra sırayla başla
                                className="flex flex-col gap-3 bg-zinc-50/50 dark:bg-zinc-800/30 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-800 hover:border-blue-500/30 transition-colors"
                            >
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">STEP {step.id}</span>
                                    {step.status === 'OK' ? <CheckCircle2 size={16} className="text-green-500" /> : <XCircle size={16} className="text-red-500" />}
                                </div>
                                <span className="text-sm font-bold">{STEP_LABELS[step.id]}</span>
                            </motion.div>
                        ))}
                   </div>

                   {/* Logic Table (Senin Kodun) */}
                   <div className="w-full overflow-x-auto text-black dark:text-white">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-zinc-50/50 dark:bg-zinc-800/50 text-zinc-400 font-bold border-b border-zinc-100 dark:border-zinc-800">
                                <tr>
                                    <th className="px-8 py-4 uppercase text-[10px] tracking-widest">Input</th>
                                    <th className="px-8 py-4 uppercase text-[10px] tracking-widest">Expected</th>
                                    <th className="px-8 py-4 uppercase text-[10px] tracking-widest">Output</th>
                                    <th className="px-8 py-4 text-center uppercase text-[10px] tracking-widest">Result</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
                                {test.logicTests.map((lt: any, idx: number) => (
                                    <tr key={idx} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-800/30 transition-colors">
                                        <td className="px-8 py-4 font-mono text-xs text-zinc-600 dark:text-zinc-400 truncate max-w-[200px]">{lt.input}</td>
                                        <td className="px-8 py-4 font-mono text-xs text-zinc-400 truncate max-w-[200px]">{lt.expected}</td>
                                        <td className="px-8 py-4 font-mono text-xs text-zinc-400 truncate max-w-[200px]">{lt.output}</td>
                                        <td className="px-8 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-bold ${lt.status === 'OK' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {lt.status === 'OK' ? 'PASSED' : 'FAILED'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                   </div>
               </motion.div>
            ))
          )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}