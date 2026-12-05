import { AlertCircle, ShieldCheck } from 'lucide-react';
import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onShowIntro: () => void;
}

export function Footer({ onNavigate, onShowIntro }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* AI Limitations Notice */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-navy-900" aria-hidden="true" />
            <div>
              <h2 className="text-xs sm:text-sm font-semibold text-navy-900">
                AI Limitations &amp; Verification Notice
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                SATARK Nepal uses automated AI text analysis and local URL/number checks to
                highlight scam signals. Automated checks can make mistakes and do not query telecom
                registries or live blocklists—always verify directly with your bank, wallet
                provider, or Nepal Police before acting.
              </p>
            </div>
          </div>
        </div>

        {/* Footer Links & Summary */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-2 text-base font-bold text-navy-900">
              <ShieldCheck className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
              <span>SATARK Nepal</span>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm font-medium text-teal-700">
              Stay Alert. Stay Safe.
            </p>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-600">
              A Nepal-focused digital safety platform helping individuals and families verify
              suspicious messages, links, and numbers safely.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-navy-900">Navigation</h3>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs sm:text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('checker')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Scam Checker
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('check-trust')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Check Before You Trust
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('awareness')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Scam Awareness
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('community-talk')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Community Talk
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('report')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Scam Reports
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('resources')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Safety Resources
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex min-h-[34px] items-center hover:text-navy-900 hover:underline cursor-pointer"
                >
                  About SATARK
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-navy-900">Emergency &amp; Verification</h3>
            <dl className="mt-2 space-y-2 text-xs text-slate-600">
              <div>
                <dt className="font-medium text-slate-800">Nepal Police Emergency</dt>
                <dd className="leading-relaxed text-slate-600">
                  Call{' '}
                  <a href="tel:100" className="font-mono font-semibold text-navy-900 underline">
                    100
                  </a>{' '}
                  for urgent police assistance.
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-800">Bank or Digital Wallet</dt>
                <dd className="leading-relaxed text-slate-600">
                  Use the phone number on your debit card or inside your official installed app.
                </dd>
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-0.5">
                <button
                  type="button"
                  onClick={() => onNavigate('get-help')}
                  className="inline-flex min-h-[34px] items-center text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline cursor-pointer"
                >
                  I&apos;ve Been Scammed — Get Help →
                </button>
                <button
                  type="button"
                  onClick={onShowIntro}
                  className="inline-flex min-h-[34px] items-center text-xs font-medium text-slate-500 hover:text-navy-900 hover:underline cursor-pointer"
                >
                  Welcome screen
                </button>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SATARK Nepal. Public-interest digital safety education.</p>
          <p>No account required · Never share OTPs, MPINs, or passwords</p>
        </div>
      </div>
    </footer>
  );
}
