// Display formatting only. No figure is calculated here.

import type {Condition, DeviceClass, OperatingSystem} from '@mvi/contracts';

const gbpWhole = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  maximumFractionDigits: 0,
});
const gbpPence = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** GBP with thousands separators; pence only when there are any. */
export function formatGbp(amount: number): string {
  const wholePounds = Math.round(amount * 100) % 100 === 0;
  return (wholePounds ? gbpWhole : gbpPence).format(amount);
}

/** A number with thousands separators, rounded for display. */
export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** Storage as marketed: 512GB, 1TB, 2TB. */
export function formatStorage(gb: number): string {
  return gb >= 1000 && gb % 1000 === 0 ? `${gb / 1000}TB` : `${gb}GB`;
}

export function formatPercent(value: number, decimals = 1): string {
  return `${formatNumber(value, decimals)}%`;
}

const CONDITION_LABELS: Readonly<Record<Condition, string>> = {
  new: 'New',
  'apple-refurbished': 'Apple refurbished',
  'third-party-refurbished': 'Third-party refurbished',
};

export function conditionLabel(condition: Condition): string {
  return CONDITION_LABELS[condition];
}

const DEVICE_CLASS_LABELS: Readonly<Record<DeviceClass, string>> = {
  mac: 'Mac',
  'laptop-pc': 'PC laptop',
  'desktop-pc': 'Desktop or mini PC',
  server: 'Server',
};

export function deviceClassLabel(deviceClass: DeviceClass): string {
  return DEVICE_CLASS_LABELS[deviceClass];
}

const OS_LABELS: Readonly<Record<OperatingSystem, string>> = {
  macos: 'macOS',
  windows: 'Windows',
  linux: 'Linux',
  none: 'No OS',
};

export function osLabel(os: OperatingSystem): string {
  return OS_LABELS[os];
}

/** Whole days from one YYYY-MM-DD date to another. */
export function daysBetween(from: string, to: string): number {
  const milliseconds =
    Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
  return Math.round(milliseconds / 86_400_000);
}

/** Days after collection before the home page warns: one weekly cycle plus a day. */
export const STALE_AFTER_DAYS = 8;

/** Whether a snapshot collected on `date` is stale on `today` (both YYYY-MM-DD). */
export function isStale(date: string, today: string): boolean {
  return daysBetween(date, today) > STALE_AFTER_DAYS;
}

/** Today's date as YYYY-MM-DD, in UTC. Used at build time only. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The price change as readers see it, in text so it never relies on colour. */
export function changeLabel(summary: {
  readonly status: 'only' | 'new' | 'returned' | 'down' | 'up' | 'same';
  readonly changeGbp: number | null;
}): string {
  switch (summary.status) {
    case 'only':
      return '';
    case 'new':
      return 'New';
    case 'returned':
      return 'Back';
    case 'same':
      return 'No change';
    case 'down':
    case 'up': {
      const change = summary.changeGbp ?? 0;
      return `${change < 0 ? '-' : '+'}${formatGbp(Math.abs(change))}`;
    }
  }
}

/**
 * A model class as readers see it: "Up to 32B", or the smallest class
 * ("below 7B") with a capital and no "Up to".
 */
export function llmClassText(modelClass: string, smallest: string): string {
  return modelClass === smallest
    ? `${modelClass.charAt(0).toUpperCase()}${modelClass.slice(1)}`
    : `Up to ${modelClass}`;
}

/** "£230 less than new (15%)", or "£40 more than new (3%)". */
export function savingLabel(saving: {
  readonly savingGbp: number;
  readonly savingPercent: number;
}): string {
  const amount = formatGbp(Math.abs(saving.savingGbp));
  const percent = `${Math.round(Math.abs(saving.savingPercent))}%`;
  return saving.savingGbp >= 0
    ? `${amount} less than new (${percent})`
    : `${amount} more than new (${percent})`;
}

/** Names the reference price behind a saving. */
export function savingReference(saving: {
  readonly referenceGbp: number;
  readonly source: 'new-listing' | 'stated-original';
}): string {
  return saving.source === 'new-listing'
    ? `against the cheapest new listing at ${formatGbp(saving.referenceGbp)} in this snapshot`
    : `against the seller's stated original price of ${formatGbp(saving.referenceGbp)}`;
}
