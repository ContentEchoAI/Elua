'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  findServiceTrade,
  tradesByCategory,
  type ServiceTrade,
} from '@/lib/serviceTrades';

type TradeSelection = {
  tradeId: string;
  tradeOther: string;
  businessType: string;
};

export function TradePicker({
  tradeId,
  tradeOther,
  onChange,
}: {
  tradeId: string;
  tradeOther: string;
  onChange: (next: TradeSelection) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = tradeId && tradeId !== 'other' ? findServiceTrade(tradeId) : undefined;
  const selectedLabel =
    tradeId === 'other'
      ? tradeOther.trim() || 'Other'
      : selected?.label || '';

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tradesByCategory()
      .map((group) => ({
        category: group.category,
        trades: needle
          ? group.trades.filter((trade) => tradeMatches(trade, needle))
          : group.trades,
      }))
      .filter((group) => group.trades.length > 0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;

    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (trade: ServiceTrade) => {
    onChange({
      tradeId: trade.id,
      tradeOther: '',
      businessType: trade.label,
    });
    setOpen(false);
    setQuery('');
  };

  const chooseOther = () => {
    onChange({
      tradeId: 'other',
      tradeOther,
      businessType: tradeOther,
    });
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={rootRef} id="trade-picker" className="relative">
      <label
        htmlFor={`${listId}-search`}
        className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#8A9A98]"
      >
        Your trade
      </label>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#27404A] bg-[#0B1518] px-3 py-2.5 text-left text-sm text-[#EDF1EF] outline-none focus:border-[#F2705B]"
      >
        <span className={selectedLabel ? '' : 'text-[#8A9A98]'}>
          {selectedLabel || 'Search trades, or choose Other'}
        </span>
        <span className="text-xs text-[#A8B5B2]">{open ? 'Close' : 'Browse'}</span>
      </button>

      {open && (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-[#27404A] bg-[#0B1518] shadow-xl shadow-black/40">
          <div className="border-b border-[#1E3238] p-2">
            <input
              id={`${listId}-search`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search landscaping, barber, HVAC..."
              className="w-full rounded-xl border border-[#27404A] bg-[#092B33] px-3 py-2 text-sm text-[#EDF1EF] outline-none placeholder:text-[#8A9A98] focus:border-[#F2705B]"
              autoFocus
            />
          </div>
          <div
            id={listId}
            role="listbox"
            aria-label="Trades"
            className="max-h-72 overflow-y-auto p-2"
          >
            {groups.length === 0 && (
              <p className="px-2 py-3 text-sm text-[#A8B5B2]">
                No matches. Choose Other and type your trade.
              </p>
            )}
            {groups.map((group) => (
              <div key={group.category} className="mb-2">
                <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#F2705B]">
                  {group.category}
                </p>
                {group.trades.map((trade) => {
                  const active = trade.id === tradeId;
                  return (
                    <button
                      key={trade.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => choose(trade)}
                      className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm ${
                        active
                          ? 'bg-[#F2705B] text-white'
                          : 'text-[#EDF1EF] hover:bg-white/5'
                      }`}
                    >
                      {trade.label}
                    </button>
                  );
                })}
              </div>
            ))}
            <div className="mt-1 border-t border-[#1E3238] pt-2">
              <button
                type="button"
                role="option"
                aria-selected={tradeId === 'other'}
                onClick={chooseOther}
                className={`block w-full rounded-lg px-2 py-1.5 text-left text-sm ${
                  tradeId === 'other'
                    ? 'bg-[#F2705B] text-white'
                    : 'text-[#EDF1EF] hover:bg-white/5'
                }`}
              >
                Other
              </button>
            </div>
          </div>
        </div>
      )}

      {tradeId === 'other' && (
        <input
          value={tradeOther}
          onChange={(event) =>
            onChange({
              tradeId: 'other',
              tradeOther: event.target.value,
              businessType: event.target.value,
            })
          }
          placeholder="Type your trade, for example chimney sweep"
          className="mt-2 w-full rounded-xl border border-[#27404A] bg-[#0B1518] px-3 py-2 text-sm text-[#EDF1EF] outline-none placeholder:text-[#8A9A98] focus:border-[#F2705B]"
        />
      )}
      <p className="mt-2 text-xs leading-relaxed text-[#8A9A98]">
        Elua writes the caption, call to action, DM reply, and hashtags in this
        trade&apos;s language, plus versions to paste on Google Business Profile,
        Nextdoor, and TikTok. Any service business fits.
      </p>
    </div>
  );
}

function tradeMatches(trade: ServiceTrade, needle: string): boolean {
  const haystack = [trade.label, trade.category, ...trade.aliases]
    .join(' ')
    .toLowerCase();
  return haystack.includes(needle);
}
