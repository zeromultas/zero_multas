import React from 'react';
import { ExternalLink, AlertTriangle, Clock, CheckCircle2, HelpCircle } from 'lucide-react';
import type { DeadlineInfo } from '../utils/dates';

export const BrandLogo: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div className="flex items-center gap-2.5">
    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1A88E5] to-[#0D5EA8] flex items-center justify-center shadow-sm shrink-0">
      <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none" aria-hidden="true">
        <path
          d="M20 4L33 9V19C33 27.5 27.5 33.8 20 36.5C12.5 33.8 7 27.5 7 19V9L20 4Z"
          fill="#FFFFFF"
        />
        <path d="M18 12.5H22L26 30H14L18 12.5Z" fill="#1479D1" />
        <rect x="19.3" y="14.5" width="1.4" height="3.2" rx="0.7" fill="#FFFFFF" />
        <rect x="19.2" y="19.5" width="1.6" height="3.8" rx="0.8" fill="#FFFFFF" />
        <rect x="19.1" y="25" width="1.8" height="4.2" rx="0.9" fill="#FFFFFF" />
      </svg>
    </div>
    <div className="leading-tight">
      <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1479D1]">
        Protocolo
      </span>
      <span
        className={`font-display font-extrabold text-[#0B2A4A] tracking-tight ${
          compact ? 'text-base' : 'text-lg'
        }`}
      >
        Zero Multas
      </span>
    </div>
  </div>
);

export const DocumentMiniSvg: React.FC<{ accent?: string }> = ({ accent = '#1479D1' }) => (
  <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0" fill="none" aria-hidden="true">
    <rect x="7" y="4" width="34" height="40" rx="7" fill="#EEF6FF" stroke={accent} strokeWidth="2" />
    <rect x="13" y="12" width="16" height="3.5" rx="1.75" fill={accent} />
    <rect x="13" y="20" width="22" height="2.8" rx="1.4" fill="#94B8DC" />
    <rect x="13" y="26" width="18" height="2.8" rx="1.4" fill="#94B8DC" />
    <rect x="13" y="32" width="12" height="2.8" rx="1.4" fill="#94B8DC" />
  </svg>
);

export const DeadlineBadge: React.FC<{ info: DeadlineInfo }> = ({ info }) => {
  const styles = {
    expired: 'bg-red-50 text-[#D92D20] border-red-200',
    urgent: 'bg-red-50 text-[#D92D20] border-red-200',
    warning: 'bg-amber-50 text-[#D97706] border-amber-200',
    ok: 'bg-emerald-50 text-[#159947] border-emerald-200',
    none: 'bg-slate-100 text-[#5B7183] border-slate-200',
  }[info.urgency];

  const Icon =
    info.urgency === 'expired' || info.urgency === 'urgent'
      ? AlertTriangle
      : info.urgency === 'warning'
        ? Clock
        : info.urgency === 'ok'
          ? CheckCircle2
          : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${styles}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{info.label}</span>
    </span>
  );
};

export const ExternalOfficialLink: React.FC<{
  href: string;
  label: string;
  sublabel?: string;
  className?: string;
}> = ({ href, label, sublabel, className = '' }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#D6E4F0] bg-white hover:border-[#1479D1] hover:bg-[#F7FBFF] transition ${className}`}
  >
    <div className="min-w-0">
      <div className="font-semibold text-sm text-[#0B2A4A]">{label}</div>
      {sublabel && <div className="text-xs text-[#5B7183] mt-0.5">{sublabel}</div>}
      <div className="text-[11px] text-[#1479D1] mt-1 font-medium">
        Abre site oficial de terceiro em nova aba
      </div>
    </div>
    <ExternalLink className="w-4 h-4 text-[#1479D1] shrink-0" />
  </a>
);
