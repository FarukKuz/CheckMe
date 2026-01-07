'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface TestCase {
  name: string;
  status: 'OK' | 'KO' | 'MOK';
  expected: string;
  output: string;
  description?: string;
}

interface LogicTest {
  test_name?: string;
  input?: string;
  expected: string;
  output: string;
  status: 'OK' | 'KO' | 'MOK';
  cases?: TestCase[];
}

interface LogicTableProps {
  logicTests: LogicTest[];
  isLoading?: boolean;
}

export default function LogicTable({ logicTests, isLoading = false }: LogicTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  if (!logicTests || logicTests.length === 0) {
    return null;
  }

  const toggleRow = (idx: number) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const hasExpandable = logicTests.some(lt => lt.cases && lt.cases.length > 0);

  const getStatusColor = (status: string) => {
    if (status === 'OK') return 'text-green-600 dark:text-green-400';
    if (status === 'MOK') return 'text-cyan-600 dark:text-cyan-400';
    return 'text-red-600 dark:text-red-400';
  };

  const renderDetailCell = (cases: TestCase[] | undefined) => {
    if (!cases || cases.length === 0) return null;
    return (
      <div className="flex flex-wrap gap-1.5">
        {cases.map((c, i) => (
          <span
            key={i}
            className={`text-[11px] font-mono font-semibold ${getStatusColor(c.status)}`}
          >
            {c.name.replace('test_', '')}.{c.status}
          </span>
        ))}
      </div>
    );
  };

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
            <th className="px-8 py-4 uppercase text-[10px] tracking-widest">Test Name</th>
            <th className="px-8 py-4 uppercase text-[10px] tracking-widest">Detail</th>
            <th className="px-8 py-4 text-center uppercase text-[10px] tracking-widest">Result</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {logicTests.map((lt, idx) => {
            const isExpanded = expandedRows.has(idx);
            const hasCases = lt.cases && lt.cases.length > 0;
            const displayName = lt.test_name || lt.input || `Test ${idx + 1}`;

            return (
              <>
                <tr
                  key={idx}
                  className={`hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors ${hasCases ? 'cursor-pointer' : ''}`}
                  onClick={() => hasCases && toggleRow(idx)}
                >
                  <td className="px-8 py-4 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                    <div className="flex items-center gap-2">
                      {hasCases && (
                        <span className="text-zinc-400 dark:text-zinc-500">
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </span>
                      )}
                      <span className="font-semibold">{displayName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4 max-w-[500px]">
                    {renderDetailCell(lt.cases)}
                  </td>
                  <td className="px-8 py-4 text-center">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${lt.status === 'OK' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                      : lt.status === 'MOK' ? 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300'
                        : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
                      }`}>
                      {lt.status === 'KO' ? '✗' : '✓'}
                    </span>
                  </td>
                </tr>
                {isExpanded && hasCases && lt.cases!.map((c, cIdx) => (
                  <tr
                    key={`${idx}-${cIdx}`}
                    className="bg-zinc-50 dark:bg-zinc-800/30"
                  >
                    <td colSpan={2} className="px-8 py-3 pl-14 font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
                      <div className="flex items-start gap-2">
                        <span className="text-zinc-300 dark:text-zinc-600 shrink-0">└</span>
                        <span title={c.description || c.name}>
                          {c.description || c.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold ${c.status === 'OK' ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300'
                        : c.status === 'MOK' ? 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300'
                          : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
                        }`}>
                        {c.status === 'KO' ? '✗' : '✓'}
                      </span>
                    </td>
                  </tr>
                ))}
              </>
            );
          })}
          {isLoading && (
            <tr className="animate-pulse">
              <td className="px-8 py-4">
                <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-28"></div>
              </td>
              <td className="px-8 py-4">
                <div className="flex gap-2">
                  <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-10"></div>
                  <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-10"></div>
                  <div className="h-4 bg-zinc-200 dark:bg-zinc-700 rounded w-10"></div>
                </div>
              </td>
              <td className="px-8 py-4 text-center">
                <div className="h-6 bg-zinc-200 dark:bg-zinc-700 rounded w-8 mx-auto"></div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
