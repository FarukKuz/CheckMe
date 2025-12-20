import { useTranslations } from 'next-intl';

export default function HomePage() {
  const t = useTranslations('Index');

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-4">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black tracking-tighter bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">
          CHECKME
        </h1>
        <p className="text-zinc-500 text-lg max-w-md mx-auto font-medium">
          {t('welcome')}
        </p>
      </div>
      
      <div className="w-full max-w-xl flex flex-col md:flex-row gap-3 bg-white dark:bg-zinc-900 p-2 rounded-2xl shadow-2xl border border-zinc-100 dark:border-zinc-800">
        <input 
          type="text" 
          placeholder={t('placeholder')}
          className="flex-1 p-4 rounded-xl bg-transparent outline-none text-black dark:text-white"
        />
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold transition-all transform active:scale-95 shadow-lg shadow-blue-500/20">
          {t('start_test')}
        </button>
      </div>

      <div className="w-full max-w-4xl mt-12 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 shadow-sm">
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/50 font-bold text-xs tracking-widest text-zinc-400 uppercase">
          Recent Project Tests
        </div>
        <div className="p-12 text-center text-zinc-400 italic text-sm">
          No tests found. Enter a GitHub URL to start testing your 42 project.
        </div>
      </div>
    </div>
  );
}