import { useState } from 'react';
import {
  Search,
  Minus,
  Plus,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  X,
  Wheat,
  Droplets,
  Flame,
  Box,
} from 'lucide-react';
import { InventoryItem } from '../types';
import { formatQuantity } from '../utils/format';

type InventoryFilter = 'all' | 'low' | 'reordered';

interface InventoryScreenProps {
  items: InventoryItem[];
  onAdjustQuantity: (itemId: string, delta: number) => void;
  onToggleReordered: (itemId: string) => void;
  onRestockItem: (itemId: string) => void;
}

function getCategoryIcon(category: InventoryItem['category']) {
  switch (category) {
    case 'Grains & Dal':
      return Wheat;
    case 'Oils & Dairy':
      return Droplets;
    case 'Spices & Produce':
      return Flame;
    default:
      return Box;
  }
}

export function InventoryScreen({
  items,
  onAdjustQuantity,
  onToggleReordered,
  onRestockItem,
}: InventoryScreenProps) {
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bannerImgFailed, setBannerImgFailed] = useState(false);

  const lowStockCount = items.filter((i) => i.quantity <= i.reorderLevel).length;
  const reorderedCount = items.filter((i) => i.reordered).length;
  const healthyCount = items.length - lowStockCount;
  const pantryHealthPct = items.length > 0 ? Math.round((healthyCount / items.length) * 100) : 100;

  const filteredItems = items.filter((item) => {
    if (filter === 'low' && item.quantity > item.reorderLevel) return false;
    if (filter === 'reordered' && !item.reordered) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.supplier.toLowerCase().includes(q)
    );
  });

  const filters: { id: InventoryFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All Items', count: items.length },
    { id: 'low', label: 'Low Stock', count: lowStockCount },
    { id: 'reordered', label: 'Reordered', count: reorderedCount },
  ];

  return (
    <div className="space-y-6">
      {/* Artisanal Pantry Editorial Banner */}
      <header className="relative overflow-hidden rounded-3xl border border-[#EAE0D2] shadow-[0_10px_32px_rgba(43,43,43,0.1)] bg-[#262019]">
        {!bannerImgFailed && (
          <img
            src="/images/pantry-spices.jpg"
            alt="Organized Indian kitchen pantry jars with toor dal, basmati rice, and spices"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1A2920]/94 via-[#233328]/84 to-[#2E2318]/68"
          aria-hidden="true"
        />

        <div className="relative p-5 sm:p-7 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold text-[#F9B462]">
              Grains · Oils · Fresh Produce · Packaging
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Kitchen Inventory
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1.5 max-w-lg">
              Tap + or – after prep batches to keep stock accurate and flag reorders before ingredients run low.
            </p>
          </div>

          <div className="glass-dark rounded-2xl p-4 min-w-[240px] space-y-2.5">
            <div className="flex items-center justify-between text-xs text-white/90 tabular-nums">
              <span>Pantry Stock Health</span>
              <span className="font-bold text-[#F9B462]">{pantryHealthPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                style={{ width: `${pantryHealthPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#F28C28] to-[#52B77E] transition-all duration-300"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-white/85 tabular-nums">
              <span>{lowStockCount} low stock</span>
              <span>·</span>
              <span>{reorderedCount} reordered</span>
              <span>·</span>
              <span>{items.length} total</span>
            </div>
          </div>
        </div>
      </header>

      {/* Filter & Search Bar */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mb-1"
          role="tablist"
          aria-label="Filter inventory"
        >
          {filters.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#1F5E3B] to-[#28784C] text-white shadow-xs'
                    : 'bg-[#FFF8EE] text-[#665E55] hover:text-[#2B2B2B] hover:bg-[#F6ECDC]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-white/85' : 'text-[#665E55]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-[#665E55] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ingredient, category, or supplier..."
            aria-label="Search ingredients"
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl border border-[#EAE0D2] bg-[#FFF8EE]/60 text-sm text-[#2B2B2B] placeholder:text-[#665E55]/75 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="min-w-[36px] min-h-[36px] rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#665E55] hover:bg-[#F6ECDC] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Inventory Pantry Card Grid */}
      {filteredItems.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="text-base font-bold text-[#2B2B2B]">
            {filter === 'low' ? 'No low-stock items right now' : 'No ingredients matched'}
          </p>
          <p className="text-sm text-[#665E55] mt-1">
            {filter === 'low'
              ? 'Everything in the Satz kitchen is above its reorder level.'
              : 'Clear your search or switch back to All Items.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[44px] px-5 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-sm font-semibold text-[#2B2B2B] cursor-pointer"
          >
            View All Ingredients
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const isLow = item.quantity <= item.reorderLevel;
            const maxScale = Math.max(item.reorderLevel * 2.5, item.quantity);
            const stockRatio = Math.min(100, Math.round((item.quantity / maxScale) * 100));
            const reorderMarkerPct = Math.round((item.reorderLevel / maxScale) * 100);
            const CatIcon = getCategoryIcon(item.category);

            return (
              <article
                key={item.id}
                className={`card-interactive p-5 flex flex-col justify-between gap-4 ${
                  isLow && !item.reordered
                    ? 'bg-gradient-to-b from-[#FFFDFD] to-[#FCECEB]/35 border-[#E6B8B3]'
                    : ''
                }`}
              >
                {/* Header & Status */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isLow && !item.reordered
                            ? 'bg-[#FCECEB] text-[#C0392B]'
                            : item.reordered
                              ? 'bg-[#FEF3E6] text-[#D97718]'
                              : 'bg-[#EAF4EE] text-[#1F5E3B]'
                        }`}
                      >
                        <CatIcon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-[#2B2B2B] leading-snug">
                          {item.name}
                        </h2>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#665E55]">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.supplier}</span>
                        </div>
                      </div>
                    </div>

                    {isLow ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                          item.reordered ? 'text-[#D97718]' : 'text-[#C0392B]'
                        }`}
                      >
                        {item.reordered ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5" />
                            Reordered
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Low stock
                          </>
                        )}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F5E3B] whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        In stock
                      </span>
                    )}
                  </div>

                  {/* Stock Progress Meter with Reorder Level Marker */}
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between text-xs mb-1.5 tabular-nums">
                      <span className="text-[#665E55]">
                        Reorder level: {formatQuantity(item.reorderLevel)} {item.unit}
                      </span>
                      <span
                        className={`font-bold ${
                          isLow ? 'text-[#C0392B]' : 'text-[#1F5E3B]'
                        }`}
                      >
                        {formatQuantity(item.quantity)} {item.unit} available
                      </span>
                    </div>
                    <div className="relative h-2.5 w-full rounded-full bg-[#F6ECDC] overflow-hidden">
                      <div
                        style={{ width: `${Math.max(6, stockRatio)}%` }}
                        className={`h-full rounded-full transition-all duration-300 ${
                          isLow
                            ? item.reordered
                              ? 'bg-gradient-to-r from-[#F28C28] to-[#F6B162]'
                              : 'bg-gradient-to-r from-[#C0392B] to-[#DF5E50]'
                            : 'bg-gradient-to-r from-[#1F5E3B] to-[#328A59]'
                        }`}
                      />
                      <div
                        style={{ left: `${reorderMarkerPct}%` }}
                        title={`Reorder threshold: ${item.reorderLevel} ${item.unit}`}
                        className="absolute top-0 bottom-0 w-0.5 bg-[#2B2B2B]/40"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                {/* Controls Row: Quantity Stepper + Reorder Action */}
                <div className="pt-3.5 border-t border-[#EFE4D6] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAdjustQuantity(item.id, -item.step)}
                      disabled={item.quantity <= 0}
                      aria-label={`Decrease ${item.name} by ${item.step} ${item.unit}`}
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-[#EAE0D2] bg-[#FFF8EE] hover:bg-[#F6ECDC] disabled:opacity-40 flex items-center justify-center text-[#2B2B2B] active:scale-95 transition cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>

                    <div className="min-w-[76px] text-center">
                      <span
                        className={`text-lg font-bold tabular-nums ${
                          isLow ? 'text-[#C0392B]' : 'text-[#2B2B2B]'
                        }`}
                      >
                        {formatQuantity(item.quantity)}
                      </span>
                      <span className="text-xs font-medium text-[#665E55] ml-1">
                        {item.unit}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAdjustQuantity(item.id, item.step)}
                      aria-label={`Increase ${item.name} by ${item.step} ${item.unit}`}
                      className="min-w-[44px] min-h-[44px] rounded-xl border border-[#EAE0D2] bg-[#FFF8EE] hover:bg-[#F6ECDC] flex items-center justify-center text-[#2B2B2B] active:scale-95 transition cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {item.reordered ? (
                    <button
                      type="button"
                      onClick={() => onRestockItem(item.id)}
                      className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#1F5E3B] to-[#28784C] hover:from-[#17472C] hover:to-[#1F5E3B] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Stock Received
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onToggleReordered(item.id)}
                      className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                        isLow
                          ? 'bg-gradient-to-r from-[#F28C28] to-[#E07A18] hover:from-[#DF7B19] hover:to-[#CC6A10] text-white shadow-[0_6px_16px_rgba(242,140,40,0.28)]'
                          : 'border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-[#2B2B2B]'
                      }`}
                    >
                      <RefreshCw className="w-4 h-4" />
                      Mark Reordered
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
