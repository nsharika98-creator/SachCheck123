import { Users } from 'lucide-react';

export function AboutPage() {
  const members = [
    '[Member 1 Name — Role]',
    '[Member 2 Name — Role]',
    '[Member 3 Name — Role]',
    '[Member 4 Name — Role]',
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-[#075E54] sm:text-4xl">
          About SachCheck
        </h1>
        <p className="mt-2 text-lg text-slate-700">
          Built to make family WhatsApp groups safer and kinder.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-[#075E54]">The Problem</h2>
        <p className="mt-3 text-lg leading-relaxed text-slate-700">
          Every day, fake health remedies, urgent bank KYC scams, and edited or AI-generated photos spread rapidly across family and community WhatsApp groups. Well-meaning relatives often forward them in seconds out of care or fear—without an easy, gentle way to double-check first.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-[#075E54]">How It Works in 3 Steps</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <p className="text-sm font-bold text-[#075E54]">Step 1</p>
            <h3 className="mt-1.5 text-xl font-bold text-[#075E54]">Paste or Upload</h3>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              Paste a forwarded WhatsApp message or upload a suspicious photo or screenshot, and pick English, Telugu, or Hindi.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <p className="text-sm font-bold text-[#075E54]">Step 2</p>
            <h3 className="mt-1.5 text-xl font-bold text-[#075E54]">Review Red Flags</h3>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              See a clear traffic-light verdict, simple red flags we noticed, and practical steps to verify with trusted fact-checkers.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <p className="text-sm font-bold text-[#075E54]">Step 3</p>
            <h3 className="mt-1.5 text-xl font-bold text-[#075E54]">Reply Politely</h3>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              Tap Reply Helper to copy a warm, respectful 2–3 sentence message you can share back to the group without embarrassing anyone.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-[#075E54] shrink-0" aria-hidden="true" />
          <h2 className="text-2xl font-bold text-[#075E54]">Team: [Team Name]</h2>
        </div>
        <p className="mt-2 text-base text-slate-600">
          Created for Mind to Web Hackathon 2026. Replace the placeholders below with your team details before presenting.
        </p>

        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {members.map((member, idx) => (
            <li
              key={idx}
              className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3.5 text-base font-semibold text-slate-800"
            >
              {member}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
