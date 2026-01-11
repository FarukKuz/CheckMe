'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface TestCase {
  name: string;
  status: 'OK' | 'KO' | 'MOK';
  input?: string;
  expected: string;
  output: string;
  description?: string;
}

interface LogicTest {
  test_name?: string;
  input?: string;
  expected: string;
  output: string;
  status: 'OK' | 'KO' | 'MOK' | 'TIMEOUT' | 'CRASH';
  cases?: TestCase[];
  raw_output?: string;
  error_type?: string;
}

interface LogicTableProps {
  logicTests: LogicTest[];
  isLoading?: boolean;
}

export default function LogicTable({ logicTests, isLoading = false }: LogicTableProps) {
  const [expandedTexts, setExpandedTexts] = useState<Set<string>>(new Set());
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set());

  const toggleSection = (idx: number) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  if (!logicTests || logicTests.length === 0) {
    return null;
  }

  const toggleText = (id: string) => {
    setExpandedTexts(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OK':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold border"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.25)',
              color: '#34d399',
              borderColor: 'rgba(16, 185, 129, 0.4)'
            }}
          >
            <div className="size-1.5 rounded-full bg-emerald-400" />
            PASS
          </span>
        );
      case 'KO':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold border"
            style={{
              backgroundColor: 'rgba(244, 63, 94, 0.2)',
              color: '#fb7185',
              borderColor: 'rgba(244, 63, 94, 0.3)'
            }}
          >
            <div className="size-1.5 rounded-full bg-rose-400" />
            FAIL
          </span>
        );
      case 'MOK':
        return (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold border"
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
              color: '#60a5fa',
              borderColor: 'rgba(59, 130, 246, 0.3)'
            }}
          >
            <div className="size-1.5 rounded-full bg-blue-400" />
            MOK
          </span>
        );
      case 'CRASH':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold bg-purple-500/15 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400 border border-purple-500/20 dark:border-purple-500/20">
            CRASH
          </span>
        );
      case 'TIMEOUT':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:bg-amber-500/10 dark:text-amber-500 border border-amber-500/20 dark:border-amber-500/20">
            TIMEOUT
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold bg-zinc-400/10 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-400/20 dark:border-zinc-700">
            {status}
          </span>
        );
    }
  };

  const renderExpandableText = (text: string | undefined, id: string) => {
    if (!text) {
      return (
        <button
          type="button"
          className="inline-flex items-center justify-center size-5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px] font-bold border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-default border-dashed"
          title="Input unavailable"
        >
          ?
        </button>
      );
    }
    if (text.length <= 40) return <code className="font-mono text-xs text-zinc-600 dark:text-zinc-300">{text}</code>;

    const isExpanded = expandedTexts.has(id);

    return (
      <div>
        <code className="block bg-zinc-100 dark:bg-zinc-900 rounded px-2 py-1 font-mono text-xs text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 break-all">
          {isExpanded ? text : text.substring(0, 40) + '...'}
        </code>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); toggleText(id); }}
          className="mt-1 text-[10px] font-bold text-blue-500 hover:text-blue-600"
        >
          {isExpanded ? 'Show Less' : 'Show More'}
        </button>
      </div>
    );
  };

  return (
    <div className="w-full text-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="text-zinc-900 dark:text-zinc-100 font-bold text-lg">Test Cases</h3>
        <div className="flex gap-2 text-sm">
          <div className="flex items-center gap-2 px-2 py-1 bg-zinc-100/50 dark:bg-zinc-900/50 rounded-md border border-zinc-200/50 dark:border-zinc-800">
            <div className="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400"></div>
            <span className="text-zinc-600 dark:text-zinc-400 text-xs font-medium">Pass</span>
          </div>
          <div className="flex items-center gap-2 px-2 py-1 bg-zinc-100/50 dark:bg-zinc-900/50 rounded-md border border-zinc-200/50 dark:border-zinc-800">
            <div className="size-1.5 rounded-full bg-rose-500 dark:bg-rose-400"></div>
            <span className="text-zinc-600 dark:text-zinc-400 text-xs font-medium">Fail</span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-sm">
        <table className="w-full text-left border-collapse">
          <tbody className="text-sm">
            {logicTests.map((lt, idx) => {
              const hasCases = lt.cases && lt.cases.length > 0;
              const displayName = lt.test_name || `Test ${idx + 1}`;
              const uniqueId = `row-${idx}`;

              if (hasCases) {
                const isExpanded = expandedSections.has(idx);
                const passedCount = lt.cases!.filter(c => c.status === 'OK' || c.status === 'MOK').length;
                const allPassed = passedCount === lt.cases!.length;

                return (
                  <React.Fragment key={idx}>
                    <tr
                      key={`header-${idx}`}
                      className={`cursor-pointer transition-colors ${idx > 0 ? 'border-t border-zinc-100 dark:border-zinc-700' : ''
                        } hover:bg-zinc-50 dark:hover:bg-zinc-800 ${isExpanded ? 'bg-zinc-50 dark:bg-zinc-800' : ''
                        }`}
                      onClick={() => toggleSection(idx)}
                    >
                      <td colSpan={5} className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {isExpanded ? (
                              <ChevronDown className="size-4 text-zinc-400" />
                            ) : (
                              <ChevronRight className="size-4 text-zinc-400" />
                            )}
                            <span className="font-semibold text-zinc-700 dark:text-zinc-200 text-sm group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">{displayName}</span>
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${allPassed ? 'bg-emerald-500/20 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'}`}>
                              {passedCount}/{lt.cases!.length}
                            </span>
                          </div>
                          {allPassed ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-500 dark:text-emerald-400">
                              OK
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-500 dark:text-rose-400">
                              KO
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                    {/* Column Headers - Shown only when expanded */}
                    {isExpanded && (
                      <tr className="bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px] uppercase tracking-wider font-medium">
                        <td className="px-3 py-2 pl-10 w-24">#</td>
                        <td className="px-3 py-2">Input / Args</td>
                        <td className="px-3 py-2 w-[18%]">Expected</td>
                        <td className="px-3 py-2 w-[18%]">Actual</td>
                        <td className="px-3 py-2 w-20 text-center">Status</td>
                      </tr>
                    )}
                    {isExpanded && lt.cases!.map((c, cIdx) => (
                      <tr key={`${idx}-${cIdx}`} className="hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors border-t border-zinc-100 dark:border-zinc-700">
                        <td className="px-3 py-2.5 pl-10 text-xs font-mono text-zinc-500 dark:text-zinc-500 w-24">
                          {c.name.replace('test_', '')}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                          {renderExpandableText((c as any).input || c.description, `${uniqueId}-${cIdx}-input`)}
                        </td>
                        <td className="px-3 py-2.5 w-[18%]">
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{c.expected || '-'}</span>
                        </td>
                        <td className="px-3 py-2.5 w-[18%]">
                          <span className={`font-mono text-xs ${c.status === 'OK' || c.status === 'MOK' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {c.output || '-'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 w-20 text-center">
                          {getStatusBadge(c.status)}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              }

              return (
                <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">{displayName}</td>
                  <td className="p-3">{renderExpandableText(lt.input, `${uniqueId}-input`)}</td>
                  <td className="p-3">
                    <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{lt.expected}</span>
                  </td>
                  <td className="p-3">
                    <span className={`font-mono text-xs ${lt.status === 'OK' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {lt.output}
                    </span>
                  </td>
                  <td className="p-3 text-center">{getStatusBadge(lt.status)}</td>
                  <td className="p-3 text-xs font-mono text-zinc-500 dark:text-zinc-500">{lt.error_type || '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
