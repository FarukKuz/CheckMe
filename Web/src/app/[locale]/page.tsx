'use client';

import { useTranslations } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import { Github } from 'lucide-react';
import { toast } from 'sonner';
import { useTestStore } from '../../store/testStore';

import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import TestCard from '../../components/dashboard/TestCard';
import SkeletonCard from '../../components/dashboard/SkeletonCard';

export default function HomePage() {
  const t = useTranslations('Index');

  const {
    url, setUrl,
    project, setProject,
    tests, setTests, addTest,
    currentTest, setCurrentTest, updateCurrentTest,
    loading, setLoading
  } = useTestStore();

  const addLog = (msg: string) => {
  };

  const handleStartTest = async () => {
    if (!url) {
      toast.error('Please enter a GitHub URL or username/repo');
      return;
    }

    let finalUrl = url.trim();
    if (!finalUrl.startsWith('http')) {
      finalUrl = `https://github.com/${finalUrl}`;
    }

    setLoading(true);
    // setTerminalLogs([]);
    setCurrentTest(null);

    addLog(`➜  ~ git clone ${finalUrl}`);
    addLog(`Cloning into '${project}'...`);

    const urlParts = finalUrl.replace("https://github.com/", "").split("/");
    const owner = urlParts[0] || "Unknown";
    const repoName = urlParts[1] || project;

    if (project === 'libft') {
      const newTest = {
        id: 'streaming',
        owner: owner.toUpperCase(),
        name: 'LIBFT',
        repoUrl: finalUrl,
        status: 'RUNNING',
        standardChecks: [],
        logicTests: []
      };
      setCurrentTest(newTest);

      try {
        const response = await fetch('http://127.0.0.1:8000/test/libft/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ repo_url: finalUrl }),
        });

        if (!response.ok || !response.body) throw new Error("Backend connection failed");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === 'start') {
                addLog(`➜  Test ID: ${data.test_id}`);
                updateCurrentTest((prev: any) => ({ ...prev, id: data.test_id }));
              } else if (data.type === 'step') {
                addLog(`[${data.status}] Step ${data.id}`);
                updateCurrentTest((prev: any) => ({
                  ...prev,
                  standardChecks: [...(prev?.standardChecks || []), data]
                }));
              } else if (data.type === 'test') {
                const caseResults = (data.cases || [])
                  .map((c: any) => `${c.name.replace('test_', '')}.${c.status}`)
                  .join(' ');
                addLog(`${data.function}: ${caseResults || `${data.passed}/${data.total}`}`);
                updateCurrentTest((prev: any) => ({
                  ...prev,
                  logicTests: [...(prev?.logicTests || []), {
                    test_name: data.function,
                    expected: `${data.total} tests`,
                    output: `${data.passed}/${data.total}`,
                    status: data.status,
                    cases: data.cases || [],
                    raw_output: data.raw_output || ''
                  }]
                }));
              } else if (data.type === 'complete') {
                addLog(`✓ Complete: ${data.passed}/${data.total} (${data.pass_rate.toFixed(1)}%)`);
                updateCurrentTest((prev: any) => ({
                  ...prev,
                  status: data.passed === data.total ? 'SUCCESS' : 'PARTIAL'
                }));
                toast.success(`Evaluation complete: ${data.pass_rate.toFixed(1)}%`);
              } else if (data.type === 'error') {
                addLog(`!! ERROR: ${data.message}`);
                toast.error(data.message);
              }
            } catch (e) { /* skip malformed JSON */ }
          }
        }

        if (currentTest) {
          addTest(currentTest);
          setCurrentTest(null);
        }
      } catch (error) {
        addLog("!! ERROR: Connection failed.");
        toast.error('Connection error');
      } finally {
        setLoading(false);
      }
    } else {
      try {
        const response = await fetch('http://127.0.0.1:8000/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ repo_url: finalUrl }),
        });

        if (!response.ok) throw new Error("Backend connection failed");

        addLog("➜  push_swap git:(main) make");
        addLog("cc -Wall -Wextra -Werror -c *.c");

        const data = await response.json();
        addLog("OK! Test cycle completed.");
        toast.success(`Evaluation complete: ${data.result.project || 'push_swap'}`);

        const newTest = {
          id: data.test_id,
          owner: owner.toUpperCase(),
          name: (data.result.project || repoName).toUpperCase(),
          repoUrl: finalUrl,
          status: data.result.status,
          standardChecks: data.steps || [],
          logicTests: data.logicTests || []
        };

        setTests([newTest, ...tests]);
        setUrl('');
      } catch (error) {
        addLog("!! ERROR: Connection failed.");
        toast.error('Connection error');
      } finally {
        setLoading(false);
      }
    }
  };

  // Calculate stats
  const activeTests = currentTest ? [currentTest] : tests;
  const latestTest = activeTests.length > 0 ? activeTests[0] : null;

  let stats = null;
  if (latestTest && latestTest.logicTests) {
    const total = latestTest.logicTests.length;
    const passed = latestTest.logicTests.filter((t: any) => t.status === 'OK').length;
    const failed = latestTest.logicTests.filter((t: any) => t.status === 'KO').length;
    const crashed = latestTest.logicTests.filter((t: any) => t.status === 'CRASH' || t.status === 'TIMEOUT').length; // Assuming TIMEOUT counts as crash/error for stats or separate
    const score = total > 0 ? (passed / total) * 100 : 0;

    stats = {
      score,
      total,
      passed,
      failed,
      crashed
    };
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F8F9FB] dark:bg-black overflow-hidden font-sans text-black dark:text-white">

      <Navbar />

      <div className="flex flex-1 w-full overflow-hidden">

        <Sidebar
          url={url}
          setUrl={setUrl}
          project={project}
          setProject={setProject}
          loading={loading}
          onStart={handleStartTest}
          stats={stats}
        // terminalLogs={terminalLogs}
        // terminalEndRef={terminalEndRef}
        />

        <main className="flex-1 p-10 overflow-y-auto bg-[#F8F9FB] dark:bg-black custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {/* Streaming sırasında canlı test kartı göster */}
            {currentTest && (
              <motion.div
                key="streaming"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <TestCard test={currentTest} />
              </motion.div>
            )}

            {tests.length === 0 && !loading && !currentTest ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-zinc-400 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[40px] bg-white dark:bg-zinc-900/20"
              >
                <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-900 rounded-3xl flex items-center justify-center mb-6 shadow-inner text-zinc-300">
                  <Github size={40} className="opacity-20" />
                </div>
                <p className="font-medium text-lg italic tracking-tight text-zinc-400">
                  {t('waiting_repo')}
                </p>
              </motion.div>
            ) : (
              tests.map((test) => (
                <TestCard key={test.id} test={test} />
              ))
            )}
          </AnimatePresence>
        </main>

      </div>
    </div>
  );
}