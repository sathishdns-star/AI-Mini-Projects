import { useState } from 'react';
import {
  Search,
  Minus,
  Plus,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  X,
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

export function InventoryScreen({
  items,
  onAdjustQuantity,
  onToggleReordered,
  onRestockItem,
}: InventoryScreenProps) {
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const lowStockCount = items.filter((i) => i.quantity <= i.reorderLevel).length;
  const reorderedCount = items.filter((i) => i.reordered).length;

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
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2B2B2B]">Kitchen Inventory</h1>
          <p className="text-sm text-[#665E55] mt-1">
            Adjust daily stock with + / – buttons and flag low ingredients before they run out.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm tabular-nums">
          <span>
            <span className="text-[#665E55]">Tracked: </span>
            <strong className="text-[#2B2B2B]">{items.length}</strong>
          </span>
          <span>
            <span className="text-[#665E55]">Low stock: </span>
            <strong className={lowStockCount > 0 ? 'text-[#C0392B]' : 'text-[#1F5E3B]'}>
              {lowStockCount}
            </strong>
          </span>
          <span>
            <span className="text-[#665E55]">Reordered: </span>
            <strong className="text-[#D97718]">{reorderedCount}</strong>
          </span>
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
                className={`min-h-[44px] px-4 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#1F5E3B] text-white'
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
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl border border-[#EAE0D2] bg-[#FFF8EE]/50 text-sm text-[#2B2B2B] placeholder:text-[#665E55]/75 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F28C28]"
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

      {/* Inventory List */}
      {filteredItems.length === 0 ? (
        <div className="card-surface p-10 text-center">
          <p className="text-base font-semibold text-[#2B2B2B]">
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
            className="mt-4 min-h-[44px] px-5 rounded-xl border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-sm font-medium text-[#2B2B2B] cursor-pointer"
          >
            View All Ingredients
          </button>
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="divide-y divide-[#EFE4D6]">
            {filteredItems.map((item) => {
              const isLow = item.quantity <= item.reorderLevel;
              const stockRatio = Math.min(100, Math.round((item.quantity / (item.reorderLevel * 2)) * 100));

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                    isLow && !item.reordered ? 'bg-[#FCECEB]/35' : 'bg-white'
                  }`}
                >
                  {/* Ingredient Info + Stock Bar */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="text-base font-semibold text-[#2B2B2B]">{item.name}</h2>
                      {isLow ? (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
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
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F5E3B]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          In stock
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#665E55]">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Reorder at {formatQuantity(item.reorderLevel)} {item.unit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.supplier}</span>
                    </div>

                    {/* Visual Stock Meter */}
                    <div className="mt-3 max-w-sm">
                      <div className="h-2 w-full rounded-full bg-[#F6ECDC] overflow-hidden">
                        <div
                          style={{ width: `${Math.max(6, stockRatio)}%` }}
                          className={`h-full rounded-full transition-all duration-300 ${
                            isLow
                              ? item.reordered
                                ? 'bg-[#F28C28]'
                                : 'bg-[#C0392B]'
                              : 'bg-[#1F5E3B]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper + Reorder Action */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-3 shrink-0">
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

                      <div className="min-w-[82px] text-center">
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
                        className="min-h-[44px] px-4 rounded-xl bg-[#1F5E3B] hover:bg-[#17472C] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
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
                            ? 'bg-[#F28C28] hover:bg-[#D97718] text-white shadow-xs'
                            : 'border border-[#EAE0D2] bg-white hover:bg-[#FFF8EE] text-[#2B2B2B]'
                        }`}
                      >
                        <RefreshCw className="w-4 h-4" />
                        Mark Reordered
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
