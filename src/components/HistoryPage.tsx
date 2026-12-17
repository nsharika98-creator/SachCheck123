import { useState } from 'react';
import { History, Image as ImageIcon, MessageSquareText, Trash2 } from 'lucide-react';
import type { CheckLanguage, CheckResult, VerdictType } from '../types';
import { formatHistoryDate } from '../utils/history';
import { ResultCard } from './ResultCard';

interface HistoryPageProps {
  items: CheckResult[];
  onClearAll: () => void;
  onReplyGenerated: (checkId: string, reply: string, language: CheckLanguage) => void;
  onGoToCheck: () => void;
}

const VERDICT_BADGE_CLASS: Record<VerdictType, string> = {
  'Likely True': 'bg-emerald-100 text-emerald-900',
  Unverified: 'bg-amber-100 text-amber-950',
  'Likely False / Scam': 'bg-red-100 text-red-900',
};

export function HistoryPage({
  items,
  onClearAll,
  onReplyGenerated,
  onGoToCheck,
}: HistoryPageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id || null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedItem = items.find((item) => item.id === selectedId) || null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#075E54] sm:text-4xl">
            Recent History
          </h1>
          <p className="mt-1.5 text-lg text-slate-700">
            Your last 10 checks saved privately in this browser. Click any item to view its full result.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-2.5 text-base font-bold text-red-700 hover:bg-red-50 transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-5 w-5" aria-hidden="true" />
            <span>Clear history</span>
          </button>
        )}
      </div>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-history-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 id="clear-history-dialog-title" className="text-xl font-bold text-[#075E54]">
              Clear all saved checks?
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              This will remove all {items.length} saved checks from this browser. You cannot undo this action.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-5 py-2 text-base font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setSelectedId(null);
                  setConfirmOpen(false);
                }}
                className="min-h-[44px] rounded-xl bg-red-700 px-5 py-2 text-base font-bold text-white hover:bg-red-800 cursor-pointer"
              >
                Yes, clear history
              </button>
            </div>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <History className="mx-auto h-10 w-10 text-[#075E54]" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-bold text-[#075E54]">
            No saved checks yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-slate-600">
            When you check a WhatsApp message or photo, SachCheck keeps the last 10 results right here on your device.
          </p>
          <button
            type="button"
            onClick={onGoToCheck}
            className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#075E54] px-6 py-3 text-base font-bold text-white hover:bg-[#064e46] transition-colors cursor-pointer"
          >
            Check a message or image
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-3 lg:col-span-5">
            {items.map((item) => {
              const isSelected = item.id === selectedItem?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full items-start gap-4 rounded-2xl border p-4 text-left shadow-sm transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#075E54] bg-[#25D366]/10'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {item.type === 'image' && item.imageThumbnail ? (
                    <img
                      src={item.imageThumbnail}
                      alt="Checked image thumbnail"
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-xl border border-slate-200 object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#075E54] shrink-0">
                      {item.type === 'image' ? (
                        <ImageIcon className="h-6 w-6" aria-hidden="true" />
                      ) : (
                        <MessageSquareText className="h-6 w-6" aria-hidden="true" />
                      )}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`inline-flex rounded-lg px-2.5 py-0.5 text-sm font-bold ${VERDICT_BADGE_CLASS[item.verdict]}`}>
                        {item.verdict}
                      </span>
                      <span className="text-sm text-slate-500 capitalize">
                        {item.type}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-base font-medium text-slate-900">
                      {item.inputPreview}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 tabular-nums">
                      {formatHistoryDate(item.createdAt)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {selectedItem ? (
              <ResultCard
                result={selectedItem}
                onReplyGenerated={onReplyGenerated}
              />
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-base text-slate-600 shadow-sm">
                Select any check on the left to view its full verdict and Reply Helper.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
