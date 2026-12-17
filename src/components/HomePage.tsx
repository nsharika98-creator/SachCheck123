import { ArrowRight, Image as ImageIcon, MessageSquareText, ShieldCheck } from 'lucide-react';
import type { CheckMode, PageName } from '../types';

interface HomePageProps {
  onStartCheck: (mode: CheckMode) => void;
  onNavigate: (page: PageName) => void;
}

export function HomePage({ onStartCheck, onNavigate }: HomePageProps) {
  return (
    <div className="space-y-12">
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12 lg:p-14">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-base font-bold text-[#075E54]">
            SachCheck
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#075E54] sm:text-5xl text-balance">
            Check before you forward
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-700 sm:text-xl">
            Fake news, banking scams, and edited photos spread fast in family WhatsApp groups.
            Pause for 10 seconds to spot red flags and send a polite, helpful reply.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              type="button"
              onClick={() => onStartCheck('message')}
              className="inline-flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl bg-[#075E54] px-7 py-4 text-lg font-bold text-white shadow-sm hover:bg-[#064e46] active:scale-[0.98] transition-all sm:w-auto whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075E54]"
            >
              <MessageSquareText className="h-6 w-6 text-[#25D366]" aria-hidden="true" />
              <span>Check a Message</span>
            </button>

            <button
              type="button"
              onClick={() => onStartCheck('image')}
              className="inline-flex min-h-[56px] w-full items-center justify-center gap-3 rounded-2xl border-2 border-[#075E54] bg-[#25D366]/15 px-7 py-4 text-lg font-bold text-[#075E54] shadow-sm hover:bg-[#25D366]/25 active:scale-[0.98] transition-all sm:w-auto whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075E54]"
            >
              <ImageIcon className="h-6 w-6 text-[#075E54]" aria-hidden="true" />
              <span>Check an Image</span>
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="home-highlights-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="home-highlights-heading" className="text-2xl font-bold text-[#075E54]">
              Built for parents, grandparents, and students
            </h2>
            <p className="mt-1 text-base text-slate-600">
              No login required. Clear traffic-light verdicts and simple steps anyone can follow.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="inline-flex items-center gap-1.5 text-base font-semibold text-[#075E54] hover:underline underline-offset-4 self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Read spotting tips</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-[#075E54]">
              01. Paste any forward
            </h3>
            <p className="mt-2.5 text-base leading-relaxed text-slate-700">
              Spot urgency traps, fake lottery prizes, suspicious bank KYC links, and unverified medical cures in English, Telugu, or Hindi.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold text-[#075E54]">
              02. Inspect photos safely
            </h3>
            <p className="mt-2.5 text-base leading-relaxed text-slate-700">
              Upload screenshots or viral photos to look for editing clues and learn how to reverse-search them with Google Lens.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#25D366] shrink-0" aria-hidden="true" />
              <h3 className="text-xl font-bold text-[#075E54]">
                03. Reply without conflict
              </h3>
            </div>
            <p className="mt-2.5 text-base leading-relaxed text-slate-700">
              Use the Reply Helper to copy a warm, respectful 2–3 sentence message back to your family WhatsApp group.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
