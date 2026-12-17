import { ExternalLink, PhoneCall } from 'lucide-react';
import { LEARN_TIPS, TRUSTED_FACT_CHECKERS } from '../data/samples';

export function LearnPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#075E54] sm:text-4xl">
          Learn to Spot Fake Forwards
        </h1>
        <p className="mt-2 text-lg leading-relaxed text-slate-700">
          Six simple habits to protect yourself and your family before tapping Forward.
        </p>
      </div>

      <section aria-labelledby="tips-heading">
        <h2 id="tips-heading" className="sr-only">
          Six tips on spotting fake forwards
        </h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {LEARN_TIPS.map((tip) => (
            <div
              key={tip.number}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-bold text-[#075E54] tabular-nums">
                Tip {tip.number}
              </p>
              <h3 className="mt-2 text-xl font-bold text-[#075E54]">
                {tip.title}
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-slate-700">
                {tip.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="fact-checkers-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 id="fact-checkers-heading" className="text-2xl font-bold text-[#075E54]">
          Trusted Indian Fact-Checkers
        </h2>
        <p className="mt-1.5 text-base text-slate-600">
          Double-check viral claims with these verified Indian newsrooms and official portals.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {TRUSTED_FACT_CHECKERS.map((checker) => (
            <a
              key={checker.name}
              href={checker.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-5 hover:border-[#075E54] hover:bg-emerald-50/40 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-[#075E54] group-hover:underline underline-offset-4">
                    {checker.name}
                  </h3>
                  <ExternalLink className="h-4 w-4 text-slate-500 group-hover:text-[#075E54] shrink-0" aria-hidden="true" />
                </div>
                <p className="mt-2 text-base leading-relaxed text-slate-700">
                  {checker.focus}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="cybercrime-help-heading"
        className="rounded-2xl border border-red-200 bg-red-50/80 p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-white p-3 text-red-700 shadow-xs border border-red-100 shrink-0">
              <PhoneCall className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <h2 id="cybercrime-help-heading" className="text-xl font-extrabold text-red-900 sm:text-2xl">
                Lost money to a scam? Call 1930 or visit cybercrime.gov.in
              </h2>
              <p className="mt-1.5 text-base leading-relaxed text-red-950">
                Report financial cyber fraud right away—acting quickly improves the chance of freezing stolen funds.
              </p>
            </div>
          </div>

          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-base font-bold text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Visit cybercrime.gov.in</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
