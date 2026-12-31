import type {
  PestCategory,
  PreventionCategory,
  PreventionFrequency,
  RiskLevel,
  Season,
  SightingStatus,
  TreatmentMethod,
  TreatmentStatus,
} from '@shared/types';

export function formatCurrency(amount: number, currency = 'USD'): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const date = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeDate(iso: string | null | undefined): string {
  if (!iso) return 'Never';
  const target = iso.length === 10 ? new Date(`${iso}T12:00:00`) : new Date(iso);
  const now = new Date();
  const diffDays = Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1 && diffDays < 30) return `In ${diffDays} days`;
  if (diffDays < -1 && diffDays > -30) return `${Math.abs(diffDays)} days ago`;
  return formatDate(iso);
}

export function formatLabel(raw: string): string {
  return raw
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

export const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  critical: 'Critical',
};

export const STATUS_LABELS: Record<SightingStatus, string> = {
  open: 'Open',
  investigating: 'Investigating',
  treating: 'Treating',
  resolved: 'Resolved',
};

export const PEST_CATEGORY_LABELS: Record<PestCategory, string> = {
  insect: 'Insect',
  rodent: 'Rodent',
  arachnid: 'Arachnid',
  wood_destroying: 'Wood-Destroying',
  pantry: 'Pantry & Fabric',
  flying: 'Flying',
};

export const TREATMENT_METHOD_LABELS: Record<TreatmentMethod, string> = {
  eco_natural: 'Eco / Natural',
  trap_mechanical: 'Trap / Mechanical',
  bait_gel: 'Bait / Gel',
  spray_chemical: 'Spray / Chemical',
  exclusion_sealing: 'Exclusion / Sealing',
  professional: 'Professional',
};

export const TREATMENT_STATUS_LABELS: Record<TreatmentStatus, string> = {
  planned: 'Planned',
  active: 'Active',
  completed: 'Completed',
  discontinued: 'Discontinued',
};

export const PREVENTION_CATEGORY_LABELS: Record<PreventionCategory, string> = {
  sanitation: 'Sanitation',
  exclusion: 'Exclusion',
  moisture: 'Moisture',
  storage: 'Storage',
  exterior: 'Exterior',
  monitoring: 'Monitoring',
};

export const FREQUENCY_LABELS: Record<PreventionFrequency, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  seasonal: 'Seasonal',
  annual: 'Annual',
  once: 'One-Time',
};

export const SEASON_LABELS: Record<Season, string> = {
  spring: 'Spring',
  summer: 'Summer',
  fall: 'Fall',
  winter: 'Winter',
  year_round: 'Year-Round',
};
