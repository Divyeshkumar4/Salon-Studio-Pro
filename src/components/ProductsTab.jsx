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
} from 'lucide-react';

export default function ProductsTab({
  salonData,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
}) {
  const { salonInfo, products } = salonData;
  const curr = salonInfo.currency || '₹';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(products.map((p) => p.category || 'General'));
    return ['all', ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(query) ||
          (p.brand || '').toLowerCase().includes(query) ||
          (p.category || '').toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xl shadow-black/20 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white tracking-tight">
              Chemicals & Consumables Inventory (COGS)
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Raw material catalog with pack purchase prices, net volume, unit cost per ml/g, and wastage buffers for recipes.
          </p>
        </div>
        <button
          onClick={onAddProduct}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-rose-950/40 w-full sm:w-auto shrink-0 min-h-[42px] active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search chemical, brand, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-10 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30 transition shadow-inner min-h-[42px]"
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

        <div className="flex items-center gap-1.5 overflow-x-auto touch-scroll scrollbar-none pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 min-h-[32px] ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-950/40'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800/80'
              }`}
            >
              {cat === 'all' ? 'All Inventory' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
        <div className="overflow-x-auto touch-scroll">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-950/90 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3.5 px-4 sticky left-0 bg-slate-950 z-20 shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[200px]">Product Name & Brand</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Category</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Pack Size</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Pack Cost</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap text-amber-400">Cost Per Unit</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Wastage %</th>
                <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 bg-slate-900/40">
                    <p className="font-semibold text-sm">No chemicals or products found matching your criteria.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('all');
                      }}
                      className="mt-3 text-xs text-rose-400 hover:underline font-bold cursor-pointer"
                    >
                      Reset all filters
                    </button>
                  </td>
                </tr>
              ) : filteredProducts.map((product) => {
                const costPerUnit = Number(product.costPerUnit) || 0;
                const packCost = Number(product.packCost) || 0;

                return (
                  <tr key={product.id} className="hover:bg-slate-800/40 transition-colors group">
                    <td className="py-3.5 px-4 sticky left-0 bg-slate-900/95 group-hover:bg-slate-850 z-10 shadow-[2px_0_8px_rgba(0,0,0,0.6)] min-w-[200px]">
                      <div className="font-bold text-slate-100">{product.name}</div>
                      <div className="text-[11px] text-slate-400 font-medium mt-0.5">{product.brand || 'Generic'}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700/50">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono whitespace-nowrap">
                      {product.packSize} {product.unit}
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-white font-mono whitespace-nowrap">
                      {curr}{packCost.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-amber-400 font-mono whitespace-nowrap">
                      {curr}{costPerUnit.toFixed(2)}
                      <span className="text-[11px] text-slate-400 font-normal ml-1">/{product.unit}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-300 font-mono whitespace-nowrap">
                      {product.wastagePercent || 0}%
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditProduct(product)}
                          className="p-2 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/50 min-h-[34px] min-w-[34px] flex items-center justify-center"
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteProduct(product.id, product.name)}
                          className="p-2 rounded-lg bg-slate-800/90 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition border border-slate-700/50 min-h-[34px] min-w-[34px] flex items-center justify-center cursor-pointer"
                          title="Delete product"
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
    </div>
  );
}
