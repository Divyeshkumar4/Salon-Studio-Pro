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
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2.5">
            <FlaskConical className="w-5 h-5 text-rose-500" />
            <span>Chemicals & Consumables Inventory (COGS)</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Raw material catalog with pack purchase prices, net volume, unit cost per ml/g, and wastage buffers.
          </p>
        </div>
        <button
          onClick={onAddProduct}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs sm:text-sm rounded-xl transition shadow-lg shadow-rose-950/40 w-full sm:w-auto shrink-0 min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search chemical, brand, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto touch-scroll scrollbar-none pb-1 w-full sm:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition shrink-0 ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
            >
              {cat === 'all' ? 'All Inventory' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto touch-scroll">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-950/70 border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4 sticky left-0 bg-slate-950/95 z-10 shadow-[2px_0_6px_rgba(0,0,0,0.6)]">Product Name & Brand</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Pack Size</th>
                <th className="py-3.5 px-4 text-right">Pack Purchase Cost</th>
                <th className="py-3.5 px-4 text-right">Cost Per Unit (ml/g)</th>
                <th className="py-3.5 px-4 text-center">Wastage %</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredProducts.map((product) => {
                const costPerUnit = Number(product.costPerUnit) || 0;
                const packCost = Number(product.packCost) || 0;

                return (
                  <tr key={product.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 sticky left-0 bg-slate-900/95 z-10 shadow-[2px_0_6px_rgba(0,0,0,0.6)]">
                      <div className="font-semibold text-slate-100">{product.name}</div>
                      <div className="text-xs text-slate-400">{product.brand || 'Generic'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700 whitespace-nowrap">
                        {product.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-mono whitespace-nowrap">
                      {product.packSize} {product.unit}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-white font-mono whitespace-nowrap">
                      {curr}{packCost.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-amber-400 font-mono whitespace-nowrap">
                      {curr}{costPerUnit.toFixed(2)}
                      <span className="text-[11px] text-slate-400 font-normal ml-1">/{product.unit}</span>
                    </td>
                    <td className="py-3.5 px-4 text-center text-slate-400 whitespace-nowrap">
                      {product.wastagePercent || 0}%
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditProduct(product)}
                          className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteProduct(product.id)}
                          className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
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
