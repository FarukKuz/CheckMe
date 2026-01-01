'use client';

interface LogicTest {
  input: string;
  expected: string;
  output: string;
  status: 'OK' | 'KO';
}

interface LogicTableProps {
  logicTests: LogicTest[];
}

export default function LogicTable({ logicTests }: LogicTableProps) {
  if (!logicTests || logicTests.length === 0) {
    return null;
  }

  return (
    <div className="w-full overflow-x-auto text-black dark:text-white">
      <div className="px-8 py-4 bg-zinc-50/30 dark:bg-zinc-800/20 border-b border-zinc-100 dark:border-zinc-800">
        <h3 className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
          Proje Testleri
        </h3>
      </div>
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
          {logicTests.map((lt, idx) => (
            <tr key={idx} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-800/30 transition-colors">
              <td className="px-8 py-4 font-mono text-xs text-zinc-600 dark:text-zinc-400 max-w-[250px]">
                <span className="block truncate" title={lt.input}>
                  {lt.input.length > 50 ? `${lt.input.substring(0, 50)}...` : lt.input}
                </span>
              </td>
              <td className="px-8 py-4 font-mono text-xs text-zinc-400 max-w-[200px]">
                <span className="block truncate" title={lt.expected}>{lt.expected}</span>
              </td>
              <td className="px-8 py-4 font-mono text-xs text-zinc-400 max-w-[250px]">
                <span className="block truncate" title={lt.output}>
                  {lt.output.length > 50 ? `${lt.output.substring(0, 50)}...` : lt.output}
                </span>
              </td>
              <td className="px-8 py-4 text-center">
                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold ${lt.status === 'OK'
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                  }`}>
                  {lt.status === 'OK' ? 'Doğru' : 'Yanlış'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
