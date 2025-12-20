'use client';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

// OK/KO kutucukları için küçük bir yardımcı component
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
  
  // Örnek veri: Gelecekte Python'dan gelecek
  const mockTests = [
    {
      id: "1",
      name: "libft",
      status: "SUCCESS",
      steps: [
        {id: 1, status: 'OK'}, {id: 2, status: 'OK'}, {id: 3, status: 'OK'},
        {id: 4, status: 'OK'}, {id: 5, status: 'OK'}
      ]
    },
    {
      id: "2",
      name: "get_next_line",
      status: "FAILURE",
      steps: [
        {id: 1, status: 'OK'}, {id: 2, status: 'KO'}, {id: 3, status: 'OK'}
      ]
    }
  ];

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
              className="w-full p-3 text-sm rounded-lg border bg-zinc-50 dark:bg-zinc-800 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder={t('placeholder')}
            />
            <button className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-500/20">
              {t('start_test')}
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
            <thead className="bg-zinc-50 dark:bg-zinc-800 border-b">
              <tr>
                <th className="p-4 text-xs font-bold text-zinc-400 uppercase">Project</th>
                <th className="p-4 text-xs font-bold text-zinc-400 uppercase">Step-by-Step Tests</th>
                <th className="p-4 text-xs font-bold text-zinc-400 uppercase text-right">Final</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {mockTests.map((test) => (
                <tr key={test.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                  <td className="p-4 font-bold">{test.name}</td>
                  <td className="p-4">
                    <div className="flex gap-2 flex-wrap">
                      {test.steps.map((step) => (
                        <TestBadge key={step.id} id={step.id} status={step.status as 'OK' | 'KO'} />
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
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}