import type { RiskLevel, SightingStatus, TreatmentStatus } from '@shared/types';
import { Loader2, X } from 'lucide-react';
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { RISK_LABELS, STATUS_LABELS, TREATMENT_STATUS_LABELS } from '../../lib/format';

export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white border border-[#E4E7E0] rounded-2xl shadow-[0_1px_2px_rgba(23,33,28,0.03)] ${className}`}
    >
      {children}
    </div>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}) {
  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-[#1B4332] text-white hover:bg-[#23533D] border border-transparent shadow-xs',
    secondary: 'bg-white text-[#17211C] hover:bg-[#F3F5F1] border border-[#D7DDD3]',
    danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent',
    ghost: 'bg-transparent text-[#4B5850] hover:bg-[#EFF2EC] hover:text-[#17211C] border border-transparent',
  };
  const sizes: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
    md: 'px-4 py-2 text-sm rounded-xl gap-2',
  };
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function Badge({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const map: Record<RiskLevel, string> = {
    low: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
    moderate: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
    high: 'bg-orange-50 text-orange-800 ring-1 ring-orange-200/80',
    critical: 'bg-red-50 text-red-700 ring-1 ring-red-200/80',
  };
  return <Badge className={map[level]}>{RISK_LABELS[level]}</Badge>;
}

export function SightingStatusBadge({ status }: { status: SightingStatus }) {
  const map: Record<SightingStatus, string> = {
    open: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/80',
    investigating: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80',
    treating: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200/80',
    resolved: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80',
  };
  return <Badge className={map[status]}>{STATUS_LABELS[status]}</Badge>;
}

export function TreatmentStatusBadge({ status }: { status: TreatmentStatus }) {
  const map: Record<TreatmentStatus, string> = {
    planned: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
    active: 'bg-[#EFF6F2] text-[#1B4332] ring-1 ring-[#B2D7C2]',
    completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    discontinued: 'bg-stone-100 text-stone-600 ring-1 ring-stone-200',
  };
  return <Badge className={map[status]}>{TREATMENT_STATUS_LABELS[status]}</Badge>;
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#17211C]">{title}</h1>
        {subtitle && <p className="text-sm text-[#5B6860] mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  tone?: 'default' | 'good' | 'warn' | 'danger';
}) {
  const iconTone =
    tone === 'good'
      ? 'bg-emerald-50 text-emerald-700'
      : tone === 'warn'
        ? 'bg-amber-50 text-amber-700'
        : tone === 'danger'
          ? 'bg-red-50 text-red-700'
          : 'bg-[#EFF6F2] text-[#1B4332]';
  return (
    <Card className="p-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-[#66736B]">{label}</p>
        <p className="text-2xl font-bold text-[#17211C] mt-1.5 tabular-nums">{value}</p>
        {sub && <p className="text-xs text-[#5B6860] mt-1 truncate">{sub}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconTone}`}>
        {icon}
      </div>
    </Card>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-[#EFF6F2] text-[#2D6A4F] flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#17211C]">{title}</h3>
      <p className="text-sm text-[#5B6860] mt-1 max-w-md">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}

export function Spinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-[#5B6860] gap-2.5">
      <Loader2 className="w-6 h-6 animate-spin text-[#2D6A4F]" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-[#3D4B43] mb-1.5">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      {children}
      {hint && <span className="block text-[11px] text-[#6B7870] mt-1">{hint}</span>}
    </label>
  );
}

const inputBase =
  'w-full rounded-xl border border-[#D7DDD3] bg-white px-3 py-2 text-sm text-[#17211C] placeholder:text-[#8B978F] focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]/25 focus:border-[#2D6A4F] transition-colors';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${inputBase} ${className}`} {...props} />;
}

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={`${inputBase} ${className}`} {...props} />;
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${inputBase} min-h-[84px] resize-y ${className}`} {...props} />;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  size = 'lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  size?: 'md' | 'lg' | 'xl';
}) {
  if (!open) return null;
  const maxW = size === 'md' ? 'max-w-md' : size === 'xl' ? 'max-w-3xl' : 'max-w-xl';
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#142019]/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-white border border-[#E4E7E0] rounded-2xl shadow-xl w-full ${maxW} max-h-[90vh] flex flex-col overflow-hidden`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#EAEDE7]">
          <div>
            <h2 className="text-lg font-semibold text-[#17211C]">{title}</h2>
            {subtitle && <p className="text-xs text-[#5B6860] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5B6860] hover:bg-[#F2F4F0] hover:text-[#17211C] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  danger = true,
  loading = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="md">
      <p className="text-sm text-[#4A5850] leading-relaxed">{description}</p>
      <div className="flex items-center justify-end gap-2 mt-6">
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
