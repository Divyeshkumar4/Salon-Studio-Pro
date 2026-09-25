import React, { useState, useMemo } from 'react';
import {
  FlaskConical,
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  Layers,
  Sparkles,
  Percent,
  X,
  LayoutGrid,
  Table as TableIcon,
} from 'lucide-react';

function ProductMobileCard({
  product,
  curr,
  costPerUnit,
  packCost,
  onEditProduct,
  onDeleteProduct,
  onDeleteWithWarning,
}) {
  return (
    <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-4 shadow-lg flex flex-col gap-3">
      {/* Header: Name, Brand, Category & Actions */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h4 className="font-bold text-white text-sm sm:text-base leading-snug break-words">
            {product.name}
          </h4>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="text-xs text-slate-400 font-medium">
              {product.brand || 'Generic'}
            </span>
            <span className="text-slate-600">•</span>
            <span className="px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700/50">
              {product.category}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onEditProduct(product)}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition min-h-[36px] min-w-[36px] flex items-center justify-center border border-slate-700/50 active:scale-95"
            title="Edit product details, pack size, and unit cost"
            aria-label={`Edit ${product.name}`}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => (onDeleteWithWarning ? onDeleteWithWarning(product) : onDeleteProduct(product.id, product.name))}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition min-h-[36px] min-w-[36px] flex items-center justify-center border border-slate-700/50 active:scale-95 cursor-pointer"
            title="Remove product from inventory"
            aria-label={`Delete ${product.name}`}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Pricing & Specification Grid */}
      <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-white/[0.08] bg-[#0e1017] rounded-xl p-2.5">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Package Size</span>
          <span className="text-xs sm:text-sm font-black text-slate-200 font-mono block truncate">
            {product.packSize} {product.unit}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            {curr}{packCost.toLocaleString('en-IN')}
          </span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Unit Cost</span>
          <span className="text-xs sm:text-sm font-black text-white font-mono tabular-nums block">
            {curr}{costPerUnit.toFixed(2)}
          </span>
          <span className="text-[10px] text-slate-400 font-normal">/{product.unit}</span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Wastage Buffer</span>
          <span className="text-xs sm:text-sm font-black text-slate-300 font-mono block">
            {product.wastagePercent || 0}%
          </span>
          <span className="text-[10px] text-slate-500 font-normal">spill allowance</span>
        </div>
      </div>
    </div>
  );
}

export default function ProductsTab({
  salonData,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
}) {
  const { salonInfo = {}, products = [], services = [] } = salonData || {};
  const curr = salonInfo.currency || '₹';
  const recipeUseCount = (id) => (services || []).filter((s) => (s.materials || []).some((m) => m.productId === id)).length;
  const handleDeleteWithWarning = (product) => {
    const n = recipeUseCount(product.id);
    onDeleteProduct(product.id, `${product.name}${n > 0 ? ` (used in ${n} recipe${n === 1 ? '' : 's'} — service chemical costs will decrease)` : ''}`);
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState('auto'); // 'auto' (cards on mobile, table on desktop), 'cards', 'table'

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return (products || []).filter((p) => {
      if (selectedCategory !== 'all' && (p.category || 'General') !== selectedCategory) return false;
      if (searchQuery) {
        const query = searchQuery.trim().toLowerCase();
        if (query) {
          return (
            String(p.name || '').toLowerCase().includes(query) ||
            (p.brand || '').toLowerCase().includes(query) ||
            (p.category || '').toLowerCase().includes(query)
          );
        }
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-4 sm:p-6 shadow-xl shadow-black/20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <p className="h-kicker"><span className="h-kicker__index">01</span> Chemical & consumable inventory</p>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight">
              Products & Consumables Library
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Professional chemical inventory tracking container sizes, purchase costs, per-gram/ml recipe rates, and wastage buffers.
          </p>
        </div>
        <button
          onClick={onAddProduct}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] border border-gold-500 font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-black/40 w-full sm:w-auto shrink-0 min-h-[40px] active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search, View Mode & Category Filter */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search chemical library by product, brand, or category..."
              aria-label="Search products by name, brand, or category"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0e1017] border border-white/[0.08] rounded-xl pl-10 pr-10 py-2 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 transition shadow-inner min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 cursor-pointer"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* View Mode Switcher: Auto + Cards + Table */}
          <div className="flex items-center bg-[#0e1017] border border-white/[0.08] rounded-xl p-0.5 shrink-0" role="group" aria-label="Product view mode">
            <button
              type="button"
              onClick={() => setViewMode('auto')}
              aria-pressed={viewMode === 'auto'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition min-h-[40px] ${
                viewMode === 'auto'
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Auto View (cards on mobile, table on desktop)"
            >
              <span className="hidden sm:inline">Auto</span>
              <span className="sm:hidden">Auto</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition min-h-[40px] ${
                viewMode === 'cards'
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Cards View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition min-h-[40px] ${
                viewMode === 'table'
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Table View"
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Table</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto touch-scroll scrollbar-none pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 min-h-[32px] ${
                selectedCategory === cat
                  ? 'bg-gold-500 text-[#08090c] border border-gold-500 shadow-md shadow-black/40'
                  : 'bg-[#0e1017] text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-white/[0.08]'
              }`}
            >
              {cat === 'all' ? 'All Inventory' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Display (Cards or Table) */}
      {filteredProducts.length === 0 ? (
        <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-12 text-center text-slate-400">
          <p className="font-semibold text-sm">{(products || []).length === 0 ? 'No chemical products added yet — add hair colors, developer, treatments, and disposables to calculate true service costs.' : `No chemicals or products found${searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}.`}</p>
          <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="text-xs text-gold-300 hover:underline font-bold cursor-pointer"
            >
              Reset All Filters
            </button>
            {(products || []).length === 0 && (
              <button
                type="button"
                onClick={onAddProduct}
                className="text-xs px-3 py-1.5 bg-gold-500 hover:bg-gold-400 text-[#08090c] font-bold rounded-lg"
              >
                + Add First Product
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Mobile Cards View (Rendered on mobile when auto, or always if cards mode) */}
          {(viewMode === 'cards' || viewMode === 'auto') && (
            <div className={`grid grid-cols-1 gap-3 ${viewMode === 'auto' ? 'sm:hidden' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
              {filteredProducts.map((product) => {
                const costPerUnit = Number(product.costPerUnit) || 0;
                const packCost = Number(product.packCost) || 0;

                return (
                  <ProductMobileCard
                    key={product.id}
                    product={product}
                    curr={curr}
                    costPerUnit={costPerUnit}
                    packCost={packCost}
                    onEditProduct={onEditProduct}
                    onDeleteProduct={onDeleteProduct}
                    onDeleteWithWarning={handleDeleteWithWarning}
                  />
                );
              })}
            </div>
          )}

          {/* Table View (Rendered on desktop when auto, or always if table mode) */}
          {(viewMode === 'table' || viewMode === 'auto') && (
            <div className={`bg-[#11131c] border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl shadow-black/20 ${viewMode === 'auto' ? 'hidden sm:block' : 'block'}`}>
              {/* Horizontal Scroll Hint Banner for Mobile if in explicit table view */}
              <div className="sm:hidden px-3.5 py-2 bg-[#0e1017] text-slate-400 text-xs flex items-center justify-between border-b border-white/[0.08]">
                <span>Scroll horizontally to view container sizes, pack costs, and unit rates</span>
                <span className="text-gold-300 font-bold font-mono">7 Columns</span>
              </div>

              <div className="overflow-x-auto touch-scroll">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#0e1017] border-b border-white/[0.08] text-slate-400 text-[11px] uppercase tracking-wider font-bold">
                    <tr>
                      <th className="py-2.5 px-3 sm:py-3.5 sm:px-4 sm:sticky sm:left-0 bg-[#0e1017] z-20 sm:shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[130px] sm:min-w-[190px]">
                        Product & Brand
                      </th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 whitespace-nowrap">Category</th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 whitespace-nowrap">Package Size</th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right whitespace-nowrap">Pack Cost</th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right whitespace-nowrap text-white">Unit Cost</th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-center whitespace-nowrap">Wastage Buffer</th>
                      <th className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredProducts.map((product) => {
                      const costPerUnit = Number(product.costPerUnit) || 0;
                      const packCost = Number(product.packCost) || 0;

                      return (
                        <tr key={product.id} className="hover:bg-slate-800/40 transition-colors group">
                          <td className="py-2.5 px-3 sm:py-3.5 sm:px-4 sm:sticky sm:left-0 bg-[#11131c]/95 group-hover:bg-slate-800/95 z-10 sm:shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[130px] sm:min-w-[190px]">
                            <div className="font-bold text-slate-100 text-xs sm:text-sm">{product.name}</div>
                            <div className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5">{product.brand || 'Generic'}</div>
                          </td>
                          <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700/50">
                              {product.category}
                            </span>
                          </td>
                          <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-slate-300 font-mono whitespace-nowrap text-xs sm:text-sm">
                            {product.packSize} {product.unit}
                          </td>
                          <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right font-black text-white font-mono whitespace-nowrap text-xs sm:text-sm">
                            {curr}{packCost.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right font-black text-white font-mono tabular-nums whitespace-nowrap text-xs sm:text-sm">
                            {curr}{costPerUnit.toFixed(2)}
                            <span className="text-[10px] sm:text-[11px] text-slate-400 font-normal ml-1">/{product.unit}</span>
                          </td>
                          <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-center text-slate-300 font-mono whitespace-nowrap text-xs sm:text-sm">
                            {product.wastagePercent || 0}%
                          </td>
                          <td className="py-2.5 px-2.5 sm:py-3.5 sm:px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => onEditProduct(product)}
                                className="p-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/50 min-h-[34px] min-w-[34px] flex items-center justify-center active:scale-95"
                                title="Edit product details, pack size, and unit cost"
                                aria-label={`Edit ${product.name}`}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteWithWarning(product)}
                                className="p-2 rounded-lg bg-slate-800/90 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition border border-slate-700/50 min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer active:scale-95"
                                title="Remove product from inventory"
                                aria-label={`Delete ${product.name}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
