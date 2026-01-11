'use client';
import { LayoutDashboard, Box, Sun, Moon } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from '@/components/ThemeProvider';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  // Aktif dil kontrolü için yardımcı fonksiyon
  const isActive = (locale: string) => pathname.includes(`/${locale}`);

  return (
    <header className="w-full h-16 border-b bg-white dark:bg-zinc-900 flex items-center px-8 justify-between shrink-0 shadow-sm z-50">
      <div className="flex gap-12 items-center h-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-black italic">C</div>
          <span className="font-black text-xl tracking-tighter text-zinc-800 dark:text-white">CHECKME.</span>
        </div>

        <nav className="flex gap-8 h-full">
          <Link href={`/${pathname.split('/')[1] || 'en'}`} className={`flex items-center gap-2 px-1 border-b-2 font-bold text-sm h-full transition-all ${pathname === '/' || pathname.endsWith('/en') || pathname.endsWith('/tr') ? 'border-blue-600 text-blue-600' : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'}`}>
            <LayoutDashboard size={18} /> Dashboard
          </Link>
          <Link href={`/${pathname.split('/')[1] || 'en'}/visualizer`} className={`flex items-center gap-2 px-1 border-b-2 font-bold text-sm h-full transition-all ${pathname.includes('/visualizer') ? 'border-blue-600 text-blue-600' : 'border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'}`}>
            <Box size={18} /> Visualizer
          </Link>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        {/* Tema Seçici */}
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl shadow-inner border border-zinc-200/50 dark:border-zinc-700/50">
          <button
            onClick={() => setTheme('light')}
            className={`p-1.5 rounded-lg transition-all duration-200 ${theme === 'light'
              ? 'bg-white dark:bg-zinc-700 text-amber-500 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
              }`}
            title="Aydınlık Mod"
          >
            <Sun size={16} />
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`p-1.5 rounded-lg transition-all duration-200 ${theme === 'dark'
              ? 'bg-white dark:bg-zinc-700 text-blue-500 shadow-sm'
              : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200'
              }`}
            title="Koyu Mod"
          >
            <Moon size={16} />
          </button>
        </div>

        {/* Dil Seçici */}
        <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-xl text-[11px] font-bold shadow-inner border border-zinc-200/50 dark:border-zinc-700/50">
          <button
            onClick={() => {
              const newPath = pathname.replace(/^\/(tr|en)/, '/tr');
              router.push(newPath);
            }}
            className={`px-3 py-1.5 rounded-lg transition-all duration-200 ${isActive('tr')
              ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
          >
            TR
          </button>
          <button
            onClick={() => {
              const newPath = pathname.replace(/^\/(tr|en)/, '/en');
              router.push(newPath);
            }}
            className={`px-3 py-1.5 rounded-lg transition-all duration-200 ${isActive('en')
              ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
          >
            EN
          </button>
        </div>
      </div>
    </header>
  );
}

