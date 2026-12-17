import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircleHeart,
  SearchCheck,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import type { CheckLanguage, CheckResult, ConfidenceLevel, VerdictType } from '../types';

interface ResultCardProps {
  result: CheckResult;
  onReplyGenerated: (checkId: string, reply: string, language: CheckLanguage) => void;
}

const VERDICT_THEME: Record<
  VerdictType,
  {
    surface: string;
    badge: string;
    iconColor: string;
  }
> = {
  'Likely True': {
    surface: 'border-emerald-200 bg-emerald-50/70',
    badge: 'bg-emerald-700 text-white',
    iconColor: 'text-emerald-700',
  },
  Unverified: {
    surface: 'border-amber-200 bg-amber-50/80',
    badge: 'bg-amber-600 text-white',
    iconColor: 'text-amber-700',
  },
  'Likely False / Scam': {
    surface: 'border-red-200 bg-red-50/80',
    badge: 'bg-red-700 text-white',
    iconColor: 'text-red-700',
  },
};

const CONFIDENCE_TEXT: Record<ConfidenceLevel, string> = {
  Low: 'Low confidence',
  Medium: 'Medium confidence',
  High: 'High confidence',
};

const LANGUAGES: CheckLanguage[] = ['English', 'Telugu', 'Hindi'];

export function ResultCard({ result, onReplyGenerated }: ResultCardProps) {
  const [replyLang, setReplyLang] = useState<CheckLanguage>(result.language);
  const [replyText, setReplyText] = useState<string>(result.reply || '');
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyError, setReplyError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReplyLang(result.language);
    setReplyText(result.reply || '');
    setReplyError('');
    setCopied(false);
  }, [result.id, result.language, result.reply]);

  const theme = VERDICT_THEME[result.verdict];

  const renderVerdictIcon = () => {
    if (result.verdict === 'Likely True') {
      return <ShieldCheck className={`h-8 w-8 shrink-0 ${theme.iconColor}`} aria-hidden="true" />;
    }
    if (result.verdict === 'Unverified') {
      return <AlertTriangle className={`h-8 w-8 shrink-0 ${theme.iconColor}`} aria-hidden="true" />;
    }
    return <ShieldAlert className={`h-8 w-8 shrink-0 ${theme.iconColor}`} aria-hidden="true" />;
  };

  const handleGenerateReply = async (targetLanguage: CheckLanguage = replyLang) => {
    setReplyLoading(true);
    setReplyError('');
    setCopied(false);
    try {
      const response = await fetch('/api/reply-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verdict: result.verdict,
          summary: result.summary,
          language: targetLanguage,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not generate a polite reply right now.');
      }
      setReplyText(data.reply);
      onReplyGenerated(result.id, data.reply, targetLanguage);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setReplyLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!replyText) return;
    try {
      await navigator.clipboard.writeText(replyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = replyText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <article
      aria-live="polite"
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className={`rounded-2xl border p-5 sm:p-6 ${theme.surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-2 shadow-xs border border-black/5">
              {renderVerdictIcon()}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`inline-flex items-center rounded-lg px-3.5 py-1.5 text-base font-bold ${theme.badge}`}>
                {result.verdict}
              </span>
              <span className="text-base font-semibold text-slate-700">
                Confidence: {result.confidence}
              </span>
            </div>
          </div>

          <span className="text-sm font-medium text-slate-600">
            {CONFIDENCE_TEXT[result.confidence]} · {result.language}
          </span>
        </div>

        <p className="mt-4 text-lg leading-relaxed text-slate-900">
          {result.summary}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
          <h3 className="text-lg font-bold text-[#075E54]">
            Red flags we noticed
          </h3>
          <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-slate-800">
            {result.red_flags.map((flag, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="mt-2 h-2 w-2 rounded-full bg-[#075E54] shrink-0" aria-hidden="true" />
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5">
          <h3 className="flex items-center gap-2 text-lg font-bold text-[#075E54]">
            <SearchCheck className="h-5 w-5 text-[#075E54] shrink-0" aria-hidden="true" />
            <span>How to verify</span>
          </h3>
          <ul className="mt-3 space-y-2.5 text-base leading-relaxed text-slate-800">
            {result.how_to_verify.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 text-[#075E54] shrink-0" aria-hidden="true" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-2xl border border-emerald-200 bg-[#25D366]/10 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-[#075E54]">
              <MessageCircleHeart className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Reply Helper</span>
            </h3>
            <p className="mt-1 text-base text-slate-700">
              Generate a short, polite reply (2–3 sentences) to send back to your WhatsApp group.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor={`reply-lang-${result.id}`} className="sr-only">
              Reply language
            </label>
            <select
              id={`reply-lang-${result.id}`}
              value={replyLang}
              onChange={(e) => {
                const nextLang = e.target.value as CheckLanguage;
                setReplyLang(nextLang);
                if (replyText) {
                  void handleGenerateReply(nextLang);
                }
              }}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base font-medium text-slate-900 focus:border-[#075E54] focus:outline-none"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void handleGenerateReply(replyLang)}
              disabled={replyLoading}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#075E54] px-5 py-2.5 text-base font-semibold text-white hover:bg-[#064e46] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {replyLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Writing...</span>
                </>
              ) : (
                <span>Reply Helper</span>
              )}
            </button>
          </div>
        </div>

        {replyError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-base text-red-800">
            {replyError}
          </div>
        )}

        {replyText && (
          <div className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-white p-4 sm:p-5">
            <p className="text-lg leading-relaxed text-slate-900 whitespace-pre-line">
              {replyText}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#25D366] px-5 py-2 text-base font-bold text-[#075E54] hover:brightness-95 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-5 w-5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-5 w-5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4 text-base">
        <p className="flex items-start gap-2 font-semibold text-[#075E54]">
          <ShieldOff className="mt-1 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>Share safely: Never forward a message or photo until it has been verified.</span>
        </p>
        <p className="text-sm leading-relaxed text-slate-600">
          AI can make mistakes. SachCheck is a helper, not a final judge. Confirm with a trusted fact-checker.
        </p>
      </div>
    </article>
  );
}
