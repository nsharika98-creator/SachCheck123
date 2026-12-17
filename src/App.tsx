import { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { CheckPage } from './components/CheckPage';
import { Header } from './components/Header';
import { HistoryPage } from './components/HistoryPage';
import { HomePage } from './components/HomePage';
import { LearnPage } from './components/LearnPage';
import type { CheckLanguage, CheckMode, CheckResult, PageName } from './types';
import { loadCheckHistory, saveCheckHistory } from './utils/history';

export default function App() {
  const [activePage, setActivePage] = useState<PageName>('home');
  const [checkMode, setCheckMode] = useState<CheckMode>('message');
  const [activeResult, setActiveResult] = useState<CheckResult | null>(null);
  const [history, setHistory] = useState<CheckResult[]>(() => loadCheckHistory());

  useEffect(() => {
    saveCheckHistory(history);
  }, [history]);

  const navigateTo = (page: PageName) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartCheck = (mode: CheckMode) => {
    setCheckMode(mode);
    navigateTo('check');
  };

  const handleResultReady = (result: CheckResult) => {
    setActiveResult(result);
    setHistory((prev) => [result, ...prev.filter((item) => item.id !== result.id)].slice(0, 10));
  };

  const handleReplyGenerated = (checkId: string, reply: string, language: CheckLanguage) => {
    setActiveResult((prev) =>
      prev && prev.id === checkId ? { ...prev, reply, language } : prev
    );
    setHistory((prev) =>
      prev.map((item) => (item.id === checkId ? { ...item, reply, language } : item))
    );
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveCheckHistory([]);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Header
        activePage={activePage}
        onNavigate={navigateTo}
        onQuickCheck={() => {
          setActiveResult(null);
          handleStartCheck('message');
        }}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {activePage === 'home' && (
          <HomePage onStartCheck={handleStartCheck} onNavigate={navigateTo} />
        )}

        {activePage === 'check' && (
          <CheckPage
            mode={checkMode}
            onModeChange={setCheckMode}
            activeResult={activeResult}
            onResultReady={handleResultReady}
            onReplyGenerated={handleReplyGenerated}
          />
        )}

        {activePage === 'learn' && <LearnPage />}

        {activePage === 'history' && (
          <HistoryPage
            items={history}
            onClearAll={handleClearHistory}
            onReplyGenerated={handleReplyGenerated}
            onGoToCheck={() => handleStartCheck('message')}
          />
        )}

        {activePage === 'about' && <AboutPage />}
      </main>

      <footer className="border-t border-slate-200 bg-slate-50/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-sm text-slate-600 sm:flex-row sm:px-6 sm:text-left">
          <p className="font-semibold text-[#075E54]">
            SachCheck — Check before you forward
          </p>
          <p>
            Demo project for Mind to Web Hackathon 2026. Sample examples are fictional.
          </p>
        </div>
      </footer>
    </div>
  );
}
