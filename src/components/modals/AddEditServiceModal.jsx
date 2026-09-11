import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  FlaskConical,
  Scissors,
  Clock,
  Sparkles,
  Check,
  AlertTriangle,
  TrendingUp,
  Users,
  PackagePlus,
} from 'lucide-react';
import { calculateServiceEconomics } from '../../utils/pricingCalculations';

export default function AddEditServiceModal({
  isOpen,
  onClose,
  onSave,
  onSaveProduct,
  serviceToEdit,
  salonData,
}) {
  if (!isOpen) return null;

  const { products = [], staff = [], salonInfo = {} } = salonData || {};
  const curr = salonInfo.currency || '₹';

  const [name, setName] = useState(serviceToEdit?.name || '');
  const [category, setCategory] = useState(serviceToEdit?.category || 'Hair');
  const [description, setDescription] = useState(serviceToEdit?.description || '');
  const [durationMinutes, setDurationMinutes] = useState(serviceToEdit?.durationMinutes || 30);
  const [handsOnMinutes, setHandsOnMinutes] = useState(
    serviceToEdit?.handsOnMinutes !== undefined ? serviceToEdit.handsOnMinutes : (serviceToEdit?.durationMinutes || 30)
  );
  const [currentMenuPrice, setCurrentMenuPrice] = useState(
    serviceToEdit?.currentMenuPrice !== undefined ? serviceToEdit.currentMenuPrice : 300
  );
  const [targetMarginPercent, setTargetMarginPercent] = useState(
    serviceToEdit?.targetMarginPercent || salonInfo.defaultTargetMargin || 35
  );
  const [preferredStaffId, setPreferredStaffId] = useState(
    serviceToEdit?.preferredStaffId || salonInfo.defaultCostingStaffId || staff[0]?.id || 'blended'
  );
  const [materials, setMaterials] = useState(serviceToEdit?.materials || []);

  // Track newly created custom products locally so they appear immediately before re-render
  const [localAddedProducts, setLocalAddedProducts] = useState([]);

  // Merge salonData products with any locally created products in this session
  const allProducts = useMemo(() => {
    const map = new Map();
    (products || []).forEach((p) => map.set(p.id, p));
    localAddedProducts.forEach((p) => map.set(p.id, p));
    return Array.from(map.values());
  }, [products, localAddedProducts]);

  // Dedicated "Add Ingredient" Window State (opens completely empty)
  const [isAddIngredientModalOpen, setIsAddIngredientModalOpen] = useState(false);
  const [ingredientAddMode, setIngredientAddMode] = useState('inventory'); // 'inventory' | 'custom'

  // Handle Escape key to close modal (or submodal if open)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isAddIngredientModalOpen) {
          setIsAddIngredientModalOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isAddIngredientModalOpen]);

  // Inventory selection state (starts empty)
  const [invProductId, setInvProductId] = useState('');
  const [invQuantity, setInvQuantity] = useState('');

  // Custom product creation state (starts empty)
  const [customName, setCustomName] = useState('');
  const [customBrand, setCustomBrand] = useState('');
  const [customCategory, setCustomCategory] = useState('Hair Care');
  const [customPackSize, setCustomPackSize] = useState('');
  const [customUnit, setCustomUnit] = useState('ml');
  const [customPackCost, setCustomPackCost] = useState('');
  const [customWastage, setCustomWastage] = useState(5);
  const [customQuantity, setCustomQuantity] = useState('');

  // autoSyncPrice: when true, price is automatically driven by margin and costs.
  // If editing an existing service, default to false to preserve current menu price until adjusted.
  // If creating a new service, default to true.
  const [autoSyncPrice, setAutoSyncPrice] = useState(!serviceToEdit);
  const materialsEndRef = useRef(null);

  // Fast product lookup map
  const productMap = useMemo(() => {
    return new Map(allProducts.map((p) => [p.id, p]));
  }, [allProducts]);

  // Compute live TDABC Service Economics for current inputs
  const totalMins = Number(durationMinutes) > 0 ? Number(durationMinutes) : 30;
  const rawHands = handsOnMinutes === '' ? totalMins : Number(handsOnMinutes);
  const handsOnMins = Math.min(totalMins, Math.max(0, Number.isFinite(rawHands) ? rawHands : totalMins));
  const cleanPrice = Math.max(0, Number(currentMenuPrice) || 0);
  const cleanMargin = Math.max(5, Math.min(90, Number(targetMarginPercent) || 35));

  const simulatedService = useMemo(() => ({
    id: serviceToEdit?.id || 'temp-service',
    name: name || 'New Service',
    category: category || 'General',
    description,
    durationMinutes: totalMins,
    handsOnMinutes: handsOnMins,
    currentMenuPrice: cleanPrice,
    targetMarginPercent: cleanMargin,
    preferredStaffId,
    materials: materials.map((m) => ({
      productId: m.productId,
      quantity: Math.max(0, Number(m.quantity) || 0),
    })),
  }), [
    serviceToEdit?.id,
    name,
    category,
    description,
    totalMins,
    handsOnMins,
    cleanPrice,
    cleanMargin,
    preferredStaffId,
    materials,
  ]);

  const eco = useMemo(() => {
    return calculateServiceEconomics(simulatedService, salonData);
  }, [simulatedService, salonData]);

  // Auto-sync price to recommended price when autoSyncPrice is active
  useEffect(() => {
    if (autoSyncPrice && eco?.recommendedPrice !== undefined && eco.recommendedPrice !== cleanPrice) {
      setCurrentMenuPrice(eco.recommendedPrice);
    }
  }, [autoSyncPrice, eco?.recommendedPrice, cleanPrice]);

  // Calculate individual material line-item cost (including product wastage)
  const getMaterialCost = (productId, quantity) => {
    const prod = productMap.get(productId);
    if (!prod) return 0;
    const qty = Math.max(0, Number(quantity) || 0);
    const unitCost = Math.max(0, Number(prod.costPerUnit) || 0);
    const wastageMultiplier = 1 + Math.max(0, Number(prod.wastagePercent) || 0) / 100;
    return qty * unitCost * wastageMultiplier;
  };

  // Smart default quantity based on product unit
  const getDefaultQuantity = (product) => {
    if (!product) return 1;
    const unit = (product.unit || '').toLowerCase();
    if (['units', 'pcs', 'ampoule', 'kit', 'strip', 'cap', 'pair'].includes(unit)) {
      return 1;
    }
    if (['ml', 'g', 'gram'].includes(unit)) {
      return 10;
    }
    return 1;
  };

  // Handlers for Timing & Financials - completely decoupled & clearable
  const handleDurationChange = (val) => {
    setDurationMinutes(val);
  };

  const handleDurationBlur = () => {
    const num = Number(durationMinutes);
    if (!durationMinutes || isNaN(num) || num < 1) {
      setDurationMinutes(30);
    } else {
      setDurationMinutes(Math.round(num));
    }
  };

  const handleHandsOnChange = (val) => {
    setHandsOnMinutes(val);
  };

  const handleHandsOnBlur = () => {
    const dur = Math.max(1, Number(durationMinutes) || 30);
    const num = Number(handsOnMinutes);
    if (handsOnMinutes === '' || isNaN(num) || num < 0) {
      setHandsOnMinutes(dur);
    } else {
      setHandsOnMinutes(Math.round(num));
    }
  };

  const handleMatchChairTime = () => {
    const dur = Math.max(1, Number(durationMinutes) || 30);
    setHandsOnMinutes(dur);
  };

  const handleMarginChange = (val) => {
    setTargetMarginPercent(val);
    if (val !== '' && !isNaN(Number(val))) {
      setAutoSyncPrice(true);
    }
  };

  const handleMarginBlur = () => {
    const num = Number(targetMarginPercent);
    if (targetMarginPercent === '' || isNaN(num) || num < 5) {
      setTargetMarginPercent(salonInfo.defaultTargetMargin || 35);
    } else if (num > 90) {
      setTargetMarginPercent(90);
    } else {
      setTargetMarginPercent(Math.round(num));
    }
  };

  const handlePriceChange = (val) => {
    setCurrentMenuPrice(val);
    setAutoSyncPrice(false);
  };

  const handlePriceBlur = () => {
    if (currentMenuPrice === '' || isNaN(Number(currentMenuPrice))) {
      setCurrentMenuPrice(eco?.recommendedPrice || 0);
    }
  };

  const toggleAutoPrice = () => {
    if (!autoSyncPrice) {
      setAutoSyncPrice(true);
      if (eco?.recommendedPrice !== undefined) {
        setCurrentMenuPrice(eco.recommendedPrice);
      }
    } else {
      setAutoSyncPrice(false);
    }
  };

  const handleApplyRecommended = () => {
    setCurrentMenuPrice(eco.recommendedPrice);
    setAutoSyncPrice(true);
  };

  // Handlers for Chemical & Consumable Recipe
  // Open the Add Ingredient Window with completely clean/empty inputs
  const handleOpenAddIngredientModal = () => {
    setInvProductId('');
    setInvQuantity('');
    setCustomName('');
    setCustomBrand('');
    setCustomCategory('Hair Care');
    setCustomPackSize('');
    setCustomUnit('ml');
    setCustomPackCost('');
    setCustomWastage(5);
    setCustomQuantity('');
    setIngredientAddMode('inventory');
    setIsAddIngredientModalOpen(true);
  };

  const handleConfirmAddFromInventory = (e) => {
    e?.preventDefault();
    if (!invProductId || !Number(invQuantity) || Number(invQuantity) <= 0) return;

    const nextMaterials = [
      ...materials,
      { productId: invProductId, quantity: Number(invQuantity) },
    ];
    setMaterials(nextMaterials);
    setIsAddIngredientModalOpen(false);

    if (autoSyncPrice) {
      const updatedSim = {
        ...simulatedService,
        materials: nextMaterials.map((m) => ({
          productId: m.productId,
          quantity: Math.max(0, Number(m.quantity) || 0),
        })),
      };
      const updatedEco = calculateServiceEconomics(updatedSim, salonData);
      if (updatedEco?.recommendedPrice !== undefined) {
        setCurrentMenuPrice(updatedEco.recommendedPrice);
      }
    }

    setTimeout(() => {
      materialsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleConfirmAddCustomProduct = (e) => {
    e?.preventDefault();
    if (!customName.trim() || !Number(customPackSize) || !Number(customQuantity)) return;

    const pSize = Math.max(1, Number(customPackSize) || 1);
    const pCost = Math.max(0, Number(customPackCost) || 0);
    const unitCost = pCost / pSize;
    const newProdId = `prod-${Date.now()}`;
    const newProd = {
      id: newProdId,
      name: customName.trim(),
      brand: customBrand.trim() || 'Generic',
      category: customCategory.trim() || 'General',
      packSize: pSize,
      unit: customUnit || 'ml',
      packCost: pCost,
      costPerUnit: Number(unitCost.toFixed(2)),
      wastagePercent: Number(customWastage) || 0,
    };

    onSaveProduct?.(newProd);
    setLocalAddedProducts((prev) => [...prev, newProd]);

    const nextMaterials = [
      ...materials,
      { productId: newProdId, quantity: Math.max(0.1, Number(customQuantity) || 1) },
    ];
    setMaterials(nextMaterials);
    setIsAddIngredientModalOpen(false);

    if (autoSyncPrice) {
      const updatedSim = {
        ...simulatedService,
        materials: nextMaterials.map((m) => ({
          productId: m.productId,
          quantity: Math.max(0, Number(m.quantity) || 0),
        })),
      };
      const updatedEco = calculateServiceEconomics(updatedSim, salonData);
      if (updatedEco?.recommendedPrice !== undefined) {
        setCurrentMenuPrice(updatedEco.recommendedPrice);
      }
    }

    setTimeout(() => {
      materialsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleRemoveMaterial = (index) => {
    const nextMaterials = materials.filter((_, i) => i !== index);
    setMaterials(nextMaterials);

    // Automatically recalculate recommended price and adjust current price as per margin %
    const updatedSim = {
      ...simulatedService,
      materials: nextMaterials.map((m) => ({
        productId: m.productId,
        quantity: Math.max(0, Number(m.quantity) || 0),
      })),
    };
    const updatedEco = calculateServiceEconomics(updatedSim, salonData);
    if (updatedEco?.recommendedPrice !== undefined) {
      setCurrentMenuPrice(updatedEco.recommendedPrice);
      setAutoSyncPrice(true);
    }
  };

  const handleMaterialChange = (index, field, value) => {
    const updated = [...materials];
    if (field === 'productId') {
      const selectedProd = productMap.get(value);
      const oldProd = productMap.get(updated[index].productId);
      let nextQty = updated[index].quantity;
      if (selectedProd && oldProd) {
        const oldIsCount = ['units', 'pcs', 'ampoule', 'kit'].includes((oldProd.unit || '').toLowerCase());
        const newIsCount = ['units', 'pcs', 'ampoule', 'kit'].includes((selectedProd.unit || '').toLowerCase());
        if (oldIsCount !== newIsCount) {
          nextQty = getDefaultQuantity(selectedProd);
        }
      }
      updated[index] = { ...updated[index], productId: value, quantity: nextQty };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setMaterials(updated);

    if (autoSyncPrice && field === 'quantity') {
      const updatedSim = {
        ...simulatedService,
        materials: updated.map((m) => ({
          productId: m.productId,
          quantity: Math.max(0, Number(m.quantity) || 0),
        })),
      };
      const updatedEco = calculateServiceEconomics(updatedSim, salonData);
      if (updatedEco?.recommendedPrice !== undefined) {
        setCurrentMenuPrice(updatedEco.recommendedPrice);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const totalMins = Math.max(1, Math.round(Number(durationMinutes) || 30));
    const rawHands = handsOnMinutes === '' ? totalMins : Number(handsOnMinutes);
    const handsOn = Math.min(totalMins, Math.max(0, Math.round(Number.isFinite(rawHands) ? rawHands : totalMins)));
    const menuPrice = Math.max(0, Number(currentMenuPrice) || 0);
    const margin = Math.max(5, Math.min(90, Number(targetMarginPercent) || 35));

    onSave({
      id: serviceToEdit?.id || `srv-${Date.now()}`,
      name: name.trim(),
      category: category.trim() || 'General',
      description: description.trim(),
      durationMinutes: totalMins,
      handsOnMinutes: handsOn,
      currentMenuPrice: menuPrice,
      targetMarginPercent: margin,
      preferredStaffId,
      materials: materials
        .filter((m) => m.productId && Number(m.quantity) > 0)
        .map((m) => ({
          productId: m.productId,
          quantity: Number(m.quantity),
        })),
    });
    onClose();
  };

  const isLoss = eco.healthStatus === 'loss';
  const isLowMargin = eco.healthStatus === 'low-margin';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#0D1424] border border-white/[0.08] rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#0B101D] border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {serviceToEdit ? 'Edit Salon Service' : 'Add New Salon Service'}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Configure chair timing, consumables recipe, and pricing margins
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 overflow-hidden min-h-0">
          <div className="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto touch-scroll">
            {/* Identity Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-400 block mb-1.5">Service Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Keratin Smooth, Bridal Makeup"
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-400 block">Category *</label>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setCategory(e.target.value);
                  }}
                  className="text-[11px] bg-slate-800 text-amber-300 font-bold px-2 py-0.5 rounded-lg border border-slate-700 focus:outline-none cursor-pointer"
                  title="Pick existing category"
                >
                  <option value="" disabled>
                    ▼ Pick Category
                  </option>
                  {Array.from(new Set(['Hair', 'Hair Color', 'Hair Treatment', 'Facial & Skin', 'Waxing & Threading', 'Nails & Spa', ...(salonData?.services || []).map(s => s.category).filter(Boolean)])).sort().map((cat) => (
                    <option key={cat} value={cat} className="bg-slate-900 text-white">
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                list="service-category-list"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Hair, Hair Color, Facial, Waxing"
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
              />
              <datalist id="service-category-list">
                {Array.from(new Set(['Hair', 'Hair Color', 'Hair Treatment', 'Facial & Skin', 'Waxing & Threading', 'Nails & Spa', ...(salonData?.services || []).map(s => s.category).filter(Boolean)])).sort().map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-400 block mb-1.5">Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short client notes, technique summary or steps"
              className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
            />
          </div>

          {/* Timing & Financials Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {/* Chair Time */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-400 block">Chair Time (m)</label>
                <Clock className="w-3 h-3 text-slate-500" />
              </div>
              <input
                type="number"
                min="1"
                step="1"
                value={durationMinutes}
                onChange={(e) => handleDurationChange(e.target.value)}
                onBlur={handleDurationBlur}
                placeholder="30"
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
              />
              <span className="text-[10px] text-slate-500 block mt-1">Total chair occupancy</span>
            </div>

            {/* Hands-On Time */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  className="text-xs font-medium text-slate-400 block truncate"
                  title="Stylist hands-on time (cutting, application). Remaining time is processing/waiting."
                >
                  Hands-On (m)
                </label>
                {Number(handsOnMinutes) !== Number(durationMinutes) && (
                  <button
                    type="button"
                    onClick={handleMatchChairTime}
                    className="text-[9px] text-rose-400 hover:text-rose-300 font-bold transition cursor-pointer shrink-0"
                    title="Match total chair time (100% active stylist)"
                  >
                    Full
                  </button>
                )}
              </div>
              <input
                type="number"
                min="0"
                step="1"
                value={handsOnMinutes}
                onChange={(e) => handleHandsOnChange(e.target.value)}
                onBlur={handleHandsOnBlur}
                placeholder={String(durationMinutes || 30)}
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
              />
              <span className="text-[10px] text-slate-500 block mt-1">
                {Number(handsOnMinutes) > Number(durationMinutes) ? (
                  <span className="text-amber-400 font-medium">⚠️ Exceeds chair time</span>
                ) : totalMins > handsOnMins ? (
                  `${totalMins - handsOnMins}m wait/proc`
                ) : (
                  '100% active stylist'
                )}
              </span>
            </div>

            {/* Margin % */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-400 block">Margin %</label>
                <span className="text-[10px] text-rose-400 font-semibold font-mono">{targetMarginPercent}%</span>
              </div>
              <input
                type="number"
                min="5"
                max="85"
                step="1"
                value={targetMarginPercent}
                onChange={(e) => handleMarginChange(e.target.value)}
                onBlur={handleMarginBlur}
                placeholder="35"
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
              />
              <span className="text-[10px] text-slate-500 block mt-1">Target profit margin</span>
            </div>

            {/* Price */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-400 block">Price ({curr})</label>
                <button
                  type="button"
                  onClick={toggleAutoPrice}
                  className={`text-[9px] px-1.5 py-0.5 rounded font-bold border transition cursor-pointer flex items-center gap-0.5 ${
                    autoSyncPrice
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/30 hover:bg-amber-500/30'
                  }`}
                  title={autoSyncPrice ? "Price locked to target margin (click to set custom price)" : "Custom price set (click to lock to target margin)"}
                >
                  {autoSyncPrice ? '⚡ Auto' : '✏️ Custom'}
                </button>
              </div>
              <input
                type="number"
                min="0"
                step="1"
                value={currentMenuPrice}
                onChange={(e) => handlePriceChange(e.target.value)}
                onBlur={handlePriceBlur}
                placeholder={String(eco.recommendedPrice || 0)}
                className={`w-full bg-[#060911] border text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none transition ${
                  isLoss
                    ? 'border-rose-500/80 bg-rose-500/[0.05] text-rose-300'
                    : autoSyncPrice
                    ? 'border-emerald-500/50 focus:border-emerald-500'
                    : 'border-white/[0.08] focus:border-rose-500/80'
                }`}
              />
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[10px] text-slate-500">Rec: {curr}{eco.recommendedPrice}</span>
                {!autoSyncPrice && Number(currentMenuPrice) !== eco.recommendedPrice && (
                  <button
                    type="button"
                    onClick={handleApplyRecommended}
                    className="text-[10px] text-rose-400 hover:text-rose-300 font-bold underline cursor-pointer"
                    title="Reset to recommended price for target margin"
                  >
                    Use Rec
                  </button>
                )}
              </div>
            </div>

            {/* Assigned Stylist */}
            <div className="col-span-2 sm:col-span-1 md:col-span-1">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-400 block">Assigned Stylist</label>
                <Users className="w-3 h-3 text-slate-500" />
              </div>
              <select
                value={preferredStaffId}
                onChange={(e) => setPreferredStaffId(e.target.value)}
                className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-2 py-2 text-base sm:text-xs outline-none cursor-pointer"
              >
                <option value="blended">🌟 Team Avg</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <span className="text-[10px] text-slate-500 block mt-1 truncate">
                {preferredStaffId === 'blended'
                  ? 'Blended salon rate'
                  : staff.find((s) => s.id === preferredStaffId)?.role || 'Stylist'}
              </span>
            </div>
          </div>

          {/* Live TDABC Economic Metrics HUD */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#080E1C] border border-white/[0.08] shadow-inner space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Live TDABC Cost & Margin Engine</span>
              </span>
              {isLoss ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1 animate-pulse">
                  <AlertTriangle className="w-3 h-3 text-rose-400" />
                  Below Cost ({curr}{(eco.baseCost - cleanPrice).toFixed(0)} loss)
                </span>
              ) : isLowMargin ? (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-amber-400" />
                  Thin Margin ({eco.currentNetMarginPercent.toFixed(0)}%)
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" />
                  Profitable ({eco.currentNetMarginPercent.toFixed(0)}% margin)
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Product Cost */}
              <div className="p-2.5 rounded-xl bg-[#050811] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 font-medium block">Creams & Products</span>
                <span className="text-sm font-bold text-white font-mono">{curr}{eco.productCost.toFixed(1)}</span>
                <span className="text-[9px] text-slate-500 block">{materials.length} items in recipe</span>
              </div>

              {/* Labor Cost with Stylist Per-Minute Rate */}
              <div className="p-2.5 rounded-xl bg-[#050811] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 font-medium block">Stylist Direct Pay</span>
                <span className="text-sm font-bold text-white font-mono">{curr}{eco.laborCost.toFixed(1)}</span>
                <span className="text-[9px] text-slate-400 block mt-0.5" title={`Direct labor minute rate: ${curr}${(eco.laborMinuteRate ?? 0).toFixed(2)}/min`}>
                  {handsOnMins}m @ <strong className="text-amber-400 font-mono font-semibold">{curr}{(eco.laborMinuteRate ?? (eco.laborCost / (handsOnMins || 1))).toFixed(2)}/min</strong>
                </span>
              </div>

              {/* Overhead Cost with Facility Per-Minute Rate */}
              <div className="p-2.5 rounded-xl bg-[#050811] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 font-medium block">Rent & Shop Bills</span>
                <span className="text-sm font-bold text-white font-mono">{curr}{eco.overheadCost.toFixed(1)}</span>
                <span className="text-[9px] text-slate-400 block mt-0.5" title={`Facility overhead minute rate: ${curr}${(eco.overheadMinuteRate ?? 0).toFixed(2)}/min`}>
                  {totalMins}m @ <strong className="text-sky-400 font-mono font-semibold">{curr}{(eco.overheadMinuteRate ?? (eco.overheadCost / (totalMins || 1))).toFixed(2)}/min</strong>
                </span>
              </div>

              {/* Break-Even Floor */}
              <div className="p-2.5 rounded-xl bg-[#050811] border border-amber-500/20 bg-amber-500/[0.03]">
                <span className="text-[10px] text-amber-300/80 font-medium block">Break-Even Floor</span>
                <span className="text-sm font-black text-amber-300 font-mono">{curr}{eco.baseCost.toFixed(1)}</span>
                <span className="text-[9px] text-slate-500 block">Absolute zero-loss cost</span>
              </div>
            </div>

            {/* Live Profit Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/[0.05] text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-[11px]">Recommended ({targetMarginPercent}% target):</span>
                <span className="font-bold text-white font-mono text-xs">{curr}{eco.recommendedPrice}</span>
                {Number(currentMenuPrice) !== eco.recommendedPrice && (
                  <button
                    type="button"
                    onClick={handleApplyRecommended}
                    className="px-2 py-0.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    Apply {curr}{eco.recommendedPrice}
                  </button>
                )}
              </div>

              <div className="text-[11px]">
                <span className="text-slate-400">Net Take-Home at {curr}{currentMenuPrice}: </span>
                <span
                  className={`font-mono font-bold ${
                    eco.currentNetProfit < 0 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {eco.currentNetProfit >= 0 ? '+' : ''}{curr}{eco.currentNetProfit.toFixed(1)} ({eco.currentNetMarginPercent.toFixed(0)}%)
                </span>
              </div>
            </div>
          </div>

          {/* Chemical & Consumables Recipe Builder */}
          <div className="pt-4 border-t border-white/[0.06] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <FlaskConical className="w-4 h-4 text-rose-400" />
                  <span>Chemical & Consumable Recipe</span>
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/[0.06] text-slate-300 border border-white/[0.06]">
                  {materials.length} {materials.length === 1 ? 'item' : 'items'} • {curr}{eco.productCost.toFixed(2)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleOpenAddIngredientModal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold rounded-xl transition min-h-[36px] active:scale-95 cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Ingredient</span>
              </button>
            </div>

            {materials.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#060911]/60 border border-dashed border-white/[0.08] text-center text-xs text-slate-400 space-y-1">
                <p className="font-medium text-slate-300">No product ingredients added</p>
                <p className="text-[11px] text-slate-500">
                  Pure labor service (standard haircut / blowdry). Click "+ Add Ingredient" if creams, dyes, or disposables are consumed.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {materials.map((mat, idx) => {
                  const selectedProd = productMap.get(mat.productId);
                  const itemCost = getMaterialCost(mat.productId, mat.quantity);
                  return (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 bg-[#060911] p-2.5 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition"
                    >
                      {/* Product Selector */}
                      <select
                        value={mat.productId}
                        onChange={(e) => handleMaterialChange(idx, 'productId', e.target.value)}
                        className="w-full sm:flex-1 min-w-0 bg-[#0D1424] border border-white/[0.08] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none focus:border-rose-500"
                      >
                        {!allProducts.some((p) => p.id === mat.productId) && mat.productId && (
                          <option value={mat.productId}>Unknown Product ({mat.productId})</option>
                        )}
                        {allProducts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.unit} @ {curr}{p.costPerUnit.toFixed(2)})
                          </option>
                        ))}
                      </select>

                      {/* Quantity, Cost & Delete Controls */}
                      <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto shrink-0">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            value={mat.quantity}
                            onChange={(e) => handleMaterialChange(idx, 'quantity', e.target.value)}
                            className="w-20 bg-[#0D1424] border border-white/[0.08] rounded-xl px-2.5 py-2 text-base sm:text-xs text-right text-white font-mono font-bold outline-none focus:border-rose-500"
                            placeholder="Qty"
                          />
                          <span className="text-[11px] text-slate-400 min-w-[32px] font-mono">
                            {selectedProd?.unit || 'qty'}
                          </span>
                        </div>

                        <div
                          className="shrink-0 px-2.5 py-1.5 rounded-lg bg-white/[0.04] text-[11px] font-mono font-bold text-slate-300 min-w-[70px] text-right border border-white/[0.04]"
                          title="Calculated ingredient cost including wastage"
                        >
                          {curr}{itemCost.toFixed(2)}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveMaterial(idx)}
                          className="p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition shrink-0 cursor-pointer"
                          aria-label="Remove ingredient"
                          title="Remove ingredient"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                <div ref={materialsEndRef} />
              </div>
            )}
          </div>
          </div>

          {/* Sticky Modal Footer */}
          <div className="p-4 sm:p-5 bg-[#0B101D] border-t border-white/[0.06] flex flex-wrap items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl min-h-[44px] flex items-center justify-center transition border border-white/[0.06] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-initial px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-rose-950/60 min-h-[44px] flex items-center justify-center transition cursor-pointer"
            >
              Save Service
            </button>
          </div>
        </form>
      </div>

      {/* Empty Window Dialog for Adding New Ingredient */}
      {isAddIngredientModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddIngredientModalOpen(false);
          }}
          className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0D1424] border border-white/[0.12] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-[#0B101D] border-b border-white/[0.06] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
                  <FlaskConical className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-white">Add Ingredient to Recipe</h4>
                  <p className="text-[11px] text-slate-400">Select an existing inventory product or create a brand new one</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddIngredientModalOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="px-4 pt-4 sm:px-5 shrink-0">
              <div className="flex rounded-xl bg-[#060911] p-1 border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIngredientAddMode('inventory')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    ingredientAddMode === 'inventory'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>From Salon Inventory</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIngredientAddMode('custom')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    ingredientAddMode === 'custom'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  <span>Create Brand New Product</span>
                </button>
              </div>
            </div>

            {/* Window Body */}
            <div className="p-4 sm:p-5 space-y-4 flex-1 overflow-y-auto">
              {ingredientAddMode === 'inventory' ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">
                      Select Product / Consumable *
                    </label>
                    <select
                      value={invProductId}
                      onChange={(e) => {
                        const pid = e.target.value;
                        setInvProductId(pid);
                        const prod = productMap.get(pid);
                        if (prod && !invQuantity) {
                          setInvQuantity(getDefaultQuantity(prod));
                        }
                      }}
                      className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2.5 text-sm outline-none cursor-pointer"
                    >
                      <option value="">-- Choose an ingredient / consumable --</option>
                      {allProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.unit} @ {curr}{p.costPerUnit.toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {invProductId && (
                    <div className="p-3 rounded-xl bg-[#060911] border border-white/[0.06] flex items-center justify-between text-xs">
                      <div>
                        <span className="text-white font-semibold block">{productMap.get(invProductId)?.name}</span>
                        <span className="text-[11px] text-slate-400">
                          {productMap.get(invProductId)?.brand} • {productMap.get(invProductId)?.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-amber-300 font-mono font-bold block">
                          {curr}{productMap.get(invProductId)?.costPerUnit.toFixed(2)} / {productMap.get(invProductId)?.unit}
                        </span>
                        <span className="text-[10px] text-slate-500">+{productMap.get(invProductId)?.wastagePercent || 0}% wastage</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">
                      Quantity Used in Service *
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={invQuantity}
                        onChange={(e) => setInvQuantity(e.target.value)}
                        placeholder="e.g. 15"
                        className="flex-1 bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2.5 text-sm font-mono font-bold outline-none"
                      />
                      <span className="px-3 py-2.5 rounded-xl bg-white/[0.04] text-xs font-mono font-semibold text-slate-300 border border-white/[0.06]">
                        {invProductId ? productMap.get(invProductId)?.unit || 'qty' : 'unit'}
                      </span>
                    </div>
                  </div>

                  {invProductId && Number(invQuantity) > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs">
                      <span className="text-emerald-300 font-medium">Added to Service Cost:</span>
                      <span className="text-emerald-300 font-mono font-bold text-sm">
                        {curr}{getMaterialCost(invProductId, invQuantity).toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3.5 text-xs">
                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">Product Name *</label>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="e.g. Keratin Smoothing Infusion"
                      className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2.5 text-sm outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Brand</label>
                      <input
                        type="text"
                        value={customBrand}
                        onChange={(e) => setCustomBrand(e.target.value)}
                        placeholder="e.g. L'Oréal, Matrix"
                        className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-sm outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Category</label>
                      <select
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-xs outline-none cursor-pointer"
                      >
                        <option value="Hair Care">Hair Care</option>
                        <option value="Hair Color">Hair Color</option>
                        <option value="Chemical Treatment">Chemical Treatment</option>
                        <option value="Skin & Facial">Skin & Facial</option>
                        <option value="Waxing">Waxing</option>
                        <option value="Disposables">Disposables</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Pack Size *</label>
                      <input
                        type="number"
                        min="1"
                        value={customPackSize}
                        onChange={(e) => setCustomPackSize(e.target.value)}
                        placeholder="e.g. 500"
                        className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-2.5 py-2 text-xs font-mono outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Unit</label>
                      <select
                        value={customUnit}
                        onChange={(e) => setCustomUnit(e.target.value)}
                        className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-2 py-2 text-xs outline-none cursor-pointer"
                      >
                        <option value="ml">ml (liquid)</option>
                        <option value="g">g (cream/powder)</option>
                        <option value="units">units / kit</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Pack Cost ({curr}) *</label>
                      <input
                        type="number"
                        min="0"
                        value={customPackCost}
                        onChange={(e) => setCustomPackCost(e.target.value)}
                        placeholder="e.g. 1500"
                        className="w-full bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-2.5 py-2 text-xs font-mono outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">Quantity Used in Service *</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={customQuantity}
                        onChange={(e) => setCustomQuantity(e.target.value)}
                        placeholder="e.g. 20"
                        className="flex-1 bg-[#060911] border border-white/[0.08] focus:border-rose-500/80 text-white rounded-xl px-3 py-2 text-sm font-mono font-bold outline-none"
                      />
                      <span className="px-3 py-2 rounded-xl bg-white/[0.04] text-xs font-mono font-semibold text-slate-300 border border-white/[0.06]">
                        {customUnit}
                      </span>
                    </div>
                  </div>

                  {Number(customPackSize) > 0 && Number(customPackCost) > 0 && (
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between text-xs">
                      <span className="text-slate-400">Unit Cost:</span>
                      <span className="text-amber-300 font-mono font-bold">
                        {curr}{(Number(customPackCost) / Number(customPackSize)).toFixed(2)} / {customUnit}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Window Footer */}
            <div className="p-4 sm:p-5 bg-[#0B101D] border-t border-white/[0.06] flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsAddIngredientModalOpen(false)}
                className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>

              {ingredientAddMode === 'inventory' ? (
                <button
                  type="button"
                  disabled={!invProductId || !Number(invQuantity) || Number(invQuantity) <= 0}
                  onClick={handleConfirmAddFromInventory}
                  className={`px-5 py-2 text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer ${
                    !invProductId || !Number(invQuantity) || Number(invQuantity) <= 0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                      : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white shadow-rose-950/60'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Service Recipe</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!customName.trim() || !Number(customPackSize) || !Number(customQuantity)}
                  onClick={handleConfirmAddCustomProduct}
                  className={`px-5 py-2 text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer ${
                    !customName.trim() || !Number(customPackSize) || !Number(customQuantity)
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                      : 'bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-white shadow-rose-950/60'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create & Add to Recipe</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
