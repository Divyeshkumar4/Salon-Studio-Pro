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
  Coins,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  Info,
  Percent,
  Layers,
  Sparkle,
  Ruler,
} from 'lucide-react';
import {
  calculateServiceEconomics,
  calculatePriceSuggestion,
  estimateServiceProductCost,
  inferServiceGender,
  isHairVariableService,
  getServiceLengthTiers,
  calculateServiceLengthMatrix,
  INDIAN_SALON_BENCHMARKS,
} from '../../utils/pricingCalculations';
import SmartPriceApply from '../SmartPriceApply';

export default function AddEditServiceModal({
  isOpen,
  onClose,
  onSave,
  onSaveProduct,
  serviceToEdit,
  salonData,
}) {
  const { products = [], staff = [], salonInfo = {}, services = [] } = salonData || {};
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

  // Gender Segmentation (Women or Men)
  const [gender, setGender] = useState(serviceToEdit?.gender === 'men' ? 'men' : 'women');

  // Hair Length Variable Matrix
  const [hasHairLengthMatrix, setHasHairLengthMatrix] = useState(
    Boolean(serviceToEdit?.hasHairLengthMatrix ?? serviceToEdit?.isVariableLength ?? false)
  );
  const [lengthTiers, setLengthTiers] = useState(
    serviceToEdit?.lengthTiers || getServiceLengthTiers(serviceToEdit, serviceToEdit?.currentMenuPrice || 300)
  );

  // Combo Package Builder State
  const [isCombo, setIsCombo] = useState(
    Boolean(serviceToEdit?.isCombo || (Array.isArray(serviceToEdit?.comboServiceIds) && serviceToEdit.comboServiceIds.length > 0))
  );
  const [comboServiceIds, setComboServiceIds] = useState(serviceToEdit?.comboServiceIds || []);
  const [comboDiscountPercent, setComboDiscountPercent] = useState(serviceToEdit?.comboDiscountPercent ?? 15);
  const [comboSearch, setComboSearch] = useState('');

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

  // Sync form when a different service is opened (modal stays mounted across opens)
  useEffect(() => {
    if (!isOpen) return;
    setName(serviceToEdit?.name || '');
    setCategory(serviceToEdit?.category || 'Hair');
    setDescription(serviceToEdit?.description || '');
    setDurationMinutes(serviceToEdit?.durationMinutes ?? 30);
    setHandsOnMinutes(
      serviceToEdit?.handsOnMinutes !== undefined ? serviceToEdit.handsOnMinutes : (serviceToEdit?.durationMinutes ?? 30)
    );
    setCurrentMenuPrice(serviceToEdit?.currentMenuPrice ?? 300);
    setTargetMarginPercent(serviceToEdit?.targetMarginPercent ?? salonInfo.defaultTargetMargin ?? 35);
    setPreferredStaffId(serviceToEdit?.preferredStaffId || salonInfo.defaultCostingStaffId || staff[0]?.id || 'blended');
    setMaterials(serviceToEdit?.materials || []);
    setGender(serviceToEdit?.gender === 'men' ? 'men' : 'women');
    const isVar = Boolean(serviceToEdit?.hasHairLengthMatrix ?? serviceToEdit?.isVariableLength ?? false);
    setHasHairLengthMatrix(isVar);
    const baseP = Number(serviceToEdit?.currentMenuPrice) || 300;
    setLengthTiers(serviceToEdit?.lengthTiers || getServiceLengthTiers(serviceToEdit, baseP));
    setIsCombo(Boolean(serviceToEdit?.isCombo || (Array.isArray(serviceToEdit?.comboServiceIds) && serviceToEdit.comboServiceIds.length > 0)));
    setComboServiceIds(serviceToEdit?.comboServiceIds || []);
    setComboDiscountPercent(serviceToEdit?.comboDiscountPercent ?? 15);
    setComboSearch('');
    setAutoSyncPrice(!serviceToEdit);
    setLocalAddedProducts([]);
    setIsAddIngredientModalOpen(false);
    setFormError('');
  }, [isOpen, serviceToEdit?.id]);

  // Handle Escape key to close modal (or submodal if open)
  useEffect(() => {
    if (!isOpen) return;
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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose, isAddIngredientModalOpen]);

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
  const [formError, setFormError] = useState('');
  const materialsEndRef = useRef(null);

  // Fast product lookup map
  const productMap = useMemo(() => {
    return new Map((allProducts || []).filter((p) => p && typeof p === 'object').map((p) => [p.id, p]));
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
    gender,
    hasHairLengthMatrix,
    lengthTiers,
    isCombo,
    comboServiceIds,
    comboDiscountPercent,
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
    gender,
    hasHairLengthMatrix,
    lengthTiers,
    isCombo,
    comboServiceIds,
    comboDiscountPercent,
    materials,
  ]);

  const benchmark = useMemo(() => {
    return estimateServiceProductCost({ name, category });
  }, [name, category]);

  const eco = useMemo(() => {
    return calculateServiceEconomics(simulatedService, salonData);
  }, [simulatedService, salonData]);

  const suggestion = useMemo(() => {
    try {
      return calculatePriceSuggestion(simulatedService, salonData, eco);
    } catch {
      return null;
    }
  }, [simulatedService, salonData, eco]);

  // Auto-sync price to recommended price when autoSyncPrice is active
  useEffect(() => {
    if (autoSyncPrice && eco?.recommendedPrice !== undefined && eco.recommendedPrice !== cleanPrice) {
      setCurrentMenuPrice(eco.recommendedPrice);
    }
  }, [autoSyncPrice, eco?.recommendedPrice, cleanPrice]);

  // Auto-populate materials from Indian Salon standard benchmarks for non-stylist owners
  const handleApplyBenchmarkRecipe = (customKey) => {
    const targetKey = customKey || benchmark?.benchmarkKey || 'haircut';
    const targetBench = INDIAN_SALON_BENCHMARKS[targetKey] || benchmark;
    if (!targetBench) return;

    const prodList = allProducts || [];
    const findProd = (predicate) => prodList.find(predicate);

    const newMaterials = [];

    if (targetKey === 'haircut' || targetKey === 'beard' || targetKey === 'threading') {
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables') || prodList[0];
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
      if (targetKey !== 'threading') {
        const serum = findProd((p) => p.id === 'prod-3' || p.category === 'Styling');
        if (serum) newMaterials.push({ productId: serum.id, quantity: 1 });
      }
    } else if (targetKey === 'wash') {
      const sh = findProd((p) => p.id === 'prod-1' || p.name?.toLowerCase().includes('shampoo')) || prodList[0];
      const cond = findProd((p) => p.id === 'prod-2' || p.name?.toLowerCase().includes('conditioner'));
      if (sh) newMaterials.push({ productId: sh.id, quantity: 30 });
      if (cond) newMaterials.push({ productId: cond.id, quantity: 15 });
    } else if (targetKey === 'color_root') {
      const col = findProd((p) => p.id === 'prod-4' || p.category === 'Hair Color') || prodList[0];
      const dev = findProd((p) => p.id === 'prod-5' || p.name?.toLowerCase().includes('developer'));
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (col) newMaterials.push({ productId: col.id, quantity: 30 });
      if (dev) newMaterials.push({ productId: dev.id, quantity: 30 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey === 'color_global') {
      const col = findProd((p) => p.id === 'prod-4' || p.category === 'Hair Color') || prodList[0];
      const dev = findProd((p) => p.id === 'prod-5' || p.name?.toLowerCase().includes('developer'));
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (col) newMaterials.push({ productId: col.id, quantity: 60 });
      if (dev) newMaterials.push({ productId: dev.id, quantity: 60 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey === 'hair_spa') {
      const spa = findProd((p) => p.id === 'prod-11' || p.name?.toLowerCase().includes('spa')) || prodList[0];
      const sh = findProd((p) => p.id === 'prod-1' || p.name?.toLowerCase().includes('shampoo'));
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (spa) newMaterials.push({ productId: spa.id, quantity: 60 });
      if (sh) newMaterials.push({ productId: sh.id, quantity: 20 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey === 'keratin') {
      const ker = findProd((p) => p.id === 'prod-7' || p.name?.toLowerCase().includes('keratin')) || prodList[0];
      const sh = findProd((p) => p.id === 'prod-1' || p.name?.toLowerCase().includes('shampoo'));
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (ker) newMaterials.push({ productId: ker.id, quantity: 60 });
      if (sh) newMaterials.push({ productId: sh.id, quantity: 30 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey === 'straightening') {
      const st = findProd((p) => p.id === 'prod-10' || p.name?.toLowerCase().includes('straightening')) || prodList[0];
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (st) newMaterials.push({ productId: st.id, quantity: 120 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey === 'botox') {
      const bot = findProd((p) => p.id === 'prod-8' || p.name?.toLowerCase().includes('botox')) || prodList[0];
      const sh = findProd((p) => p.id === 'prod-1' || p.name?.toLowerCase().includes('shampoo'));
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (bot) newMaterials.push({ productId: bot.id, quantity: 60 });
      if (sh) newMaterials.push({ productId: sh.id, quantity: 30 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey === 'facial') {
      const fac = findProd((p) => p.id === 'prod-14' || p.id === 'prod-13' || p.category === 'Skin & Facial') || prodList[0];
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (fac) newMaterials.push({ productId: fac.id, quantity: 1 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey === 'dtan') {
      const dt = findProd((p) => p.id === 'prod-15' || p.name?.toLowerCase().includes('d-tan')) || prodList[0];
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (dt) newMaterials.push({ productId: dt.id, quantity: 40 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else if (targetKey.startsWith('wax')) {
      const wax = findProd((p) => p.id === 'prod-17' || p.id === 'prod-18' || p.category === 'Waxing') || prodList[0];
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables');
      if (wax) newMaterials.push({ productId: wax.id, quantity: 60 });
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    } else {
      const disp = findProd((p) => p.id === 'prod-20' || p.category === 'Disposables') || prodList[0];
      if (disp) newMaterials.push({ productId: disp.id, quantity: 1 });
    }

    if (newMaterials.length > 0) {
      setMaterials(newMaterials);
    }
  };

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

  const handleQuickDuration = (mins) => {
    const targetDur = Math.max(1, Number(mins) || 30);
    const prevDur = Number(durationMinutes) || 30;
    const prevHands = handsOnMinutes === '' ? prevDur : Number(handsOnMinutes);
    setDurationMinutes(targetDur);
    // If hands-on matched full duration, keep them matching
    if (prevHands === prevDur || handsOnMinutes === '') {
      setHandsOnMinutes(targetDur);
    } else if (prevHands > targetDur) {
      setHandsOnMinutes(targetDur);
    }
  };

  const handleQuickMargin = (pct) => {
    setTargetMarginPercent(pct);
    setAutoSyncPrice(true);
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

    // Merge duplicate ingredient rows instead of double-counting cost.
    const qtyToAdd = Number(invQuantity);
    const existingIdx = materials.findIndex((m) => m.productId === invProductId);
    let nextMaterials;
    if (existingIdx >= 0) {
      nextMaterials = materials.map((m, i) =>
        i === existingIdx ? { ...m, quantity: (Number(m.quantity) || 0) + qtyToAdd } : m
      );
    } else {
      nextMaterials = [
        ...materials,
        { productId: invProductId, quantity: qtyToAdd },
      ];
    }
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
    if (Number(customPackSize) <= 0 || Number(customQuantity) <= 0) return;
    if (Number(customPackCost) < 0) return;

    const pSize = Math.max(0.1, Number(customPackSize) || 1);
    const pCost = Math.max(0, Number(customPackCost) || 0);
    const unitCost = pCost / pSize;
    const newProdId = `prod-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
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
    if (!name.trim()) {
      setFormError('Please enter a service name (e.g. Haircut, Facial).');
      return;
    }
    const durNum = Number(durationMinutes);
    if (!Number.isFinite(durNum) || durNum < 1 || durNum > 480) {
      setFormError('Chair time must be between 1 and 480 minutes.');
      return;
    }
    const priceNum = Number(currentMenuPrice);
    if (!Number.isFinite(priceNum) || priceNum < 0) {
      setFormError('Menu price cannot be negative.');
      return;
    }
    if (priceNum > 100000) {
      setFormError('Menu price looks unusually high — please double-check (max ₹1,00,000).');
      return;
    }

    const totalMins = Math.max(1, Math.round(durNum || 30));
    const rawHands = handsOnMinutes === '' ? totalMins : Number(handsOnMinutes);
    const handsOn = Math.min(totalMins, Math.max(0, Math.round(Number.isFinite(rawHands) ? rawHands : totalMins)));
    const menuPrice = Math.max(0, priceNum || 0);
    const margin = Math.max(5, Math.min(90, Number(targetMarginPercent) || 35));

    onSave({
      id: serviceToEdit?.id || `srv-${Date.now()}-${Math.floor(Math.random() * 100000)}`,
      name: name.trim().slice(0, 120),
      category: (category || '').trim().slice(0, 80) || 'General',
      description: (description || '').trim().slice(0, 500),
      durationMinutes: totalMins,
      handsOnMinutes: handsOn,
      currentMenuPrice: Math.round(menuPrice),
      targetMarginPercent: margin,
      preferredStaffId,
      gender,
      hasHairLengthMatrix,
      ...(hasHairLengthMatrix ? {
        lengthTiers: {
          short: Math.max(0, Number(lengthTiers.short) || Math.round(menuPrice)),
          medium: Math.max(0, Number(lengthTiers.medium) || Math.round(menuPrice * 1.3)),
          long: Math.max(0, Number(lengthTiers.long) || Math.round(menuPrice * 1.6)),
          extraLong: Math.max(0, Number(lengthTiers.extraLong) || Math.round(menuPrice * 1.9)),
        }
      } : {}),
      isCombo: Boolean(isCombo),
      ...(isCombo ? {
        comboServiceIds,
        comboDiscountPercent: Number(comboDiscountPercent) || 15,
      } : {}),
      materials: materials
        .filter((m) => m.productId && Number(m.quantity) > 0)
        .map((m) => ({
          productId: m.productId,
          quantity: Number(m.quantity),
        })),
    });
    onClose();
  };

  const isLoss = eco?.healthStatus === 'loss';
  const isLowMargin = eco?.healthStatus === 'low-margin';

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={serviceToEdit ? 'Edit salon service and unit economics' : 'Add new salon service'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto no-print"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#11131c] border border-white/[0.08] rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden my-auto max-h-[94dvh] lg:h-[92dvh] flex flex-col animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="p-3.5 sm:p-5 bg-[#0e1017] border-b border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-300 shrink-0">
              <Scissors className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-lg font-bold text-white truncate">
                  {serviceToEdit ? 'Edit Salon Service & Pricing' : 'Add New Salon Service'}
                </h3>
                {isLoss ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1 animate-pulse">
                    <AlertTriangle className="w-3 h-3 text-rose-400" />
                    Below Base Cost ({curr}{(eco.baseCost - cleanPrice).toFixed(0)} loss per visit)
                  </span>
                ) : isLowMargin ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-amber-400" />
                    Thin Margin ({eco.currentNetMarginPercent.toFixed(0)}% net)
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-400" />
                    Healthy Margin ({eco.currentNetMarginPercent.toFixed(0)}% net)
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate hidden sm:block">
                Time-Driven Activity-Based Costing &amp; Retained Margin Safeguard
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] transition min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 overflow-hidden min-h-0">
          {formError && (
            <div role="alert" className="mx-3 sm:mx-5 mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-xs text-rose-300">
              {formError}
            </div>
          )}
          <div className="p-3 sm:p-5 flex-1 overflow-y-auto lg:overflow-hidden min-h-0 space-y-5 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6">
            
            {/* LEFT COLUMN: Service Details, Timing, Staff & Recipe (7 cols on desktop) */}
            <div className="lg:col-span-7 space-y-4 lg:overflow-y-auto lg:h-full lg:pr-3 touch-scroll min-h-0">
              
              {/* Card 1: Service Identity */}
              <div className="bg-[#11131c] border border-white/[0.06] rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-inner">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Service Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Keratin Smoothing Treatment, Precision Haircut"
                      className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium text-slate-300 block">Category *</label>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) setCategory(e.target.value);
                        }}
                        className="text-[10px] bg-slate-800 text-gold-200 font-bold px-2 py-0.5 rounded-lg border border-slate-700 focus:outline-none cursor-pointer"
                        title="Pick existing category from menu"
                      >
                        <option value="" disabled>▼ Pick Existing</option>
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
                      placeholder="e.g. Hair, Facial & Skin"
                      className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 focus:ring-1 focus:ring-gold-500/30 text-white rounded-xl px-3.5 py-2.5 text-base sm:text-sm transition outline-none"
                    />
                    <datalist id="service-category-list">
                      {Array.from(new Set(['Hair', 'Hair Color', 'Hair Treatment', 'Facial & Skin', 'Waxing & Threading', 'Nails & Spa', ...(salonData?.services || []).map(s => s.category).filter(Boolean)])).sort().map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-400 block mb-1.5">Service Description & Styling Notes (Optional)</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Styling steps, client consultation notes, or aftercare instructions"
                    className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3.5 py-2 text-base sm:text-xs transition outline-none"
                  />
                </div>

                {/* Gender & Package Mode Selectors */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/[0.05]">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Target Client (Gender Segment)</label>
                    <div className="grid grid-cols-2 gap-1.5 bg-[#0e1017] p-1 rounded-xl border border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setGender('women')}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          gender === 'women'
                            ? 'bg-rose-500/30 text-rose-200 border border-rose-500/40 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>👩 Women</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('men')}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                          gender === 'men'
                            ? 'bg-blue-600/30 text-blue-200 border border-blue-500/40 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>👨 Men</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1.5">Service Structure</label>
                    <div className="grid grid-cols-2 gap-1 bg-[#0e1017] p-1 rounded-xl border border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setIsCombo(false)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer ${
                          !isCombo
                            ? 'bg-gold-500/20 text-gold-200 border border-gold-500/40 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Scissors className="w-3.5 h-3.5" />
                        <span>Single Service</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsCombo(true)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer ${
                          isCombo
                            ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>🎁 Combo Package</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Combo Package Builder Drawer */}
                {isCombo && (
                  <div className="p-3.5 rounded-2xl bg-[#0a0c12] border border-amber-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-amber-200 uppercase tracking-wider">
                          Bundled Services in Combo ({comboServiceIds.length} selected)
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        Select 2+ complementary services
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {services
                        .filter((s) => s?.id !== serviceToEdit?.id)
                        .map((srv) => {
                          const isSelected = comboServiceIds.includes(srv.id);
                          return (
                            <label
                              key={srv.id}
                              className={`flex items-center justify-between p-2 rounded-xl text-xs transition cursor-pointer select-none border ${
                                isSelected
                                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-100'
                                  : 'bg-[#11131c] border-white/[0.06] text-slate-400 hover:text-white'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => {
                                    if (isSelected) {
                                      setComboServiceIds(comboServiceIds.filter((id) => id !== srv.id));
                                    } else {
                                      setComboServiceIds([...comboServiceIds, srv.id]);
                                    }
                                  }}
                                  className="accent-gold-500 rounded"
                                />
                                <span className="truncate font-medium">{srv.name}</span>
                              </div>
                              <span className="font-mono text-slate-300 shrink-0 ml-2">
                                {curr}{srv.currentMenuPrice}
                              </span>
                            </label>
                          );
                        })}
                    </div>

                    {comboServiceIds.length > 0 && (() => {
                      const bundled = services.filter((s) => comboServiceIds.includes(s.id));
                      const totalOriginal = bundled.reduce((sum, s) => sum + (Number(s.currentMenuPrice) || 0), 0);
                      const combinedMins = bundled.reduce((sum, s) => sum + (Number(s.durationMinutes) || 30), 0);
                      const discountAmt = Math.round(totalOriginal * (comboDiscountPercent / 100));
                      const packagePrice = Math.max(0, totalOriginal - discountAmt);

                      return (
                        <div className="space-y-2 pt-2 border-t border-white/[0.08]">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400 font-medium">Bundle Discount: {comboDiscountPercent}% OFF</span>
                            <span className="text-gold-300 font-bold font-mono">Save {curr}{discountAmt}</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="40"
                            step="1"
                            value={comboDiscountPercent}
                            onChange={(e) => setComboDiscountPercent(Number(e.target.value) || 0)}
                            className="w-full accent-gold-500 cursor-pointer"
                          />
                          <div className="flex items-center justify-between text-xs pt-1">
                            <span className="text-slate-400">Sum: <span className="line-through">{curr}{totalOriginal}</span></span>
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentMenuPrice(packagePrice);
                                setDurationMinutes(combinedMins);
                                setHandsOnMinutes(Math.round(combinedMins * 0.85));
                                if (!description) {
                                  setDescription(`Combo: ${bundled.map((b) => b.name).join(' + ')} (Save ${curr}${discountAmt})`);
                                }
                              }}
                              className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 rounded-lg font-bold text-[11px] cursor-pointer"
                            >
                              Sync Combo Price ({curr}{packagePrice}) & Duration ({combinedMins}m)
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Card 2: Chair Timing & Stylist Allocation */}
              <div className="bg-[#11131c] border border-white/[0.06] rounded-2xl p-3.5 sm:p-4 space-y-3.5 shadow-inner">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gold-300" />
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Chair Occupancy & Stylist Hands-On Timing
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-300">
                    <strong className="text-gold-200">{totalMins}m</strong> Chair Occupancy • <strong className="text-amber-300">{handsOnMins}m</strong> Stylist Hands-On
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Chair Occupancy Duration */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300 block" title="Total client visit duration occupying a physical chair/station">
                        Total Chair Duration (mins) *
                      </label>
                      <span className="text-[10px] text-slate-400 font-mono">{durationMinutes} mins</span>
                    </div>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={durationMinutes}
                      onChange={(e) => handleDurationChange(e.target.value)}
                      onBlur={handleDurationBlur}
                      placeholder="30"
                      className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
                    />
                    
                    {/* Quick Duration Preset Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {[15, 30, 45, 60, 90, 120].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => handleQuickDuration(mins)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                            Number(durationMinutes) === mins
                              ? 'bg-gold-500/25 text-gold-200 border border-gold-500/30 shadow-sm'
                              : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.05]'
                          }`}
                        >
                          {mins}m
                        </button>
                      ))}
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      Facility rent, power, AC, and chair overhead allocate to the full {durationMinutes || 30}m chair duration.
                    </span>
                  </div>

                  {/* Hands-On Stylist Time */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-300 block truncate" title="Active hands-on time by stylist (cutting, applying). Remaining time is chemical processing/waiting.">
                        Stylist Hands-On Labor Time (mins) *
                      </label>
                      {Number(handsOnMinutes) !== Number(durationMinutes) && (
                        <button
                          type="button"
                          onClick={handleMatchChairTime}
                          className="text-[10px] text-gold-300 hover:text-gold-200 font-bold transition cursor-pointer shrink-0"
                          title="Set hands-on time equal to full chair time"
                        >
                          Match Chair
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
                      className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2 text-base sm:text-sm font-bold font-mono outline-none"
                    />
                    
                    {/* Quick Active Presets */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={handleMatchChairTime}
                        className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                          handsOnMins === totalMins
                            ? 'bg-gold-500/25 text-gold-200 border border-gold-500/40'
                            : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.05]'
                        }`}
                      >
                        100% Active Hands-On
                      </button>
                      {totalMins >= 60 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setHandsOnMinutes(Math.round(totalMins * 0.5))}
                            className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.05] transition cursor-pointer"
                          >
                            50% Active Hands-On
                          </button>
                          <button
                            type="button"
                            onClick={() => setHandsOnMinutes(Math.round(totalMins * 0.75))}
                            className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.05] transition cursor-pointer"
                          >
                            75% Active Hands-On
                          </button>
                        </>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 block">
                      {Number(handsOnMinutes) > Number(durationMinutes) ? (
                        <span className="text-amber-400 font-medium">⚠️ Hands-on exceeds chair time</span>
                      ) : totalMins > handsOnMins ? (
                        <span className="text-gold-300 font-medium">{totalMins - handsOnMins}m client processing/wait time (stylist free for another guest)</span>
                      ) : (
                        '100% active hands-on stylist labor'
                      )}
                    </span>
                  </div>
                </div>

                {/* Assigned Stylist & Commission */}
                <div className="pt-2 border-t border-white/[0.05] space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300 block flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      <span>Assigned Stylist Tier & Commission Rate</span>
                    </label>
                    <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                      {eco.commissionPercent}% Commission
                    </span>
                  </div>

                  <select
                    value={preferredStaffId}
                    onChange={(e) => setPreferredStaffId(e.target.value)}
                    className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2.5 text-base sm:text-xs outline-none cursor-pointer"
                  >
                    <option value="blended">
                      🌟 Salon Team Average ({eco.isBlendedLabor ? eco.commissionPercent.toFixed(1) : (staff.length > 0 ? (staff.reduce((sum, s) => sum + (Number(s.commissionPercent) || 0), 0) / staff.length).toFixed(1) : 0)}% comm)
                    </option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.commissionPercent || 0}% comm)
                      </option>
                    ))}
                  </select>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[#0e1017] p-2.5 rounded-xl border border-white/[0.04]">
                    <span className="text-slate-400">
                      Role: <strong className="text-slate-200 font-medium">{preferredStaffId === 'blended' ? 'Blended Salon Team' : staff.find((s) => s.id === preferredStaffId)?.role || 'Stylist'}</strong>
                    </span>
                    <span className="text-slate-400 font-mono">
                      Labor Rate: <strong className="text-amber-300">{curr}{(eco.laborMinuteRate ?? 0).toFixed(2)}/min</strong> • Commission: <strong className="text-amber-300">{eco.commissionPercent}%</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2.5: Hair Length Matrix Pricing (*) */}
              <div className="bg-[#11131c] border border-white/[0.06] rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-gold-300" />
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Hair Length Matrix Pricing (*)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !hasHairLengthMatrix;
                      setHasHairLengthMatrix(next);
                      if (next && (!lengthTiers.short || Number(lengthTiers.short) === 0)) {
                        const base = cleanPrice || 500;
                        setLengthTiers({
                          short: base,
                          medium: Math.round(base * 1.3),
                          long: Math.round(base * 1.6),
                        });
                      }
                    }}
                    className={`flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold transition cursor-pointer border ${
                      hasHairLengthMatrix
                        ? 'bg-gold-500/20 text-gold-200 border-gold-500/40'
                        : 'bg-white/[0.04] text-slate-400 border-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span>{hasHairLengthMatrix ? 'Matrix Active (*)' : 'Off (Flat Rate)'}</span>
                    <div
                      className={`w-3.5 h-3.5 rounded-full transition ${
                        hasHairLengthMatrix ? 'bg-gold-400 shadow-sm' : 'bg-slate-600'
                      }`}
                    />
                  </button>
                </div>

                {hasHairLengthMatrix ? (
                  <div className="space-y-3 pt-2 border-t border-white/[0.05]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-xs text-slate-400">
                        Prices scale across 4 hair length tiers based on chemical dosage and chair styling duration.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const draftService = {
                            id: serviceToEdit?.id || 'draft-service',
                            name: name || 'Service',
                            category: category || 'Hair',
                            durationMinutes: cleanDuration,
                            handsOnMinutes: handsOn,
                            currentMenuPrice: cleanPrice,
                            targetMarginPercent: margin,
                            preferredStaffId,
                            materials: materials
                              .filter((m) => m.productId && Number(m.quantity) > 0)
                              .map((m) => ({
                                productId: m.productId,
                                quantity: Number(m.quantity),
                              })),
                          };
                          const matrixResult = calculateServiceLengthMatrix(draftService, salonData);
                          if (matrixResult && matrixResult.tiers) {
                            setLengthTiers({
                              short: matrixResult.tiers.short,
                              medium: matrixResult.tiers.medium,
                              long: matrixResult.tiers.long,
                              extraLong: matrixResult.tiers.extraLong,
                            });
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-gold-500/15 hover:bg-gold-500/25 text-gold-300 border border-gold-500/35 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                        title="Calculate exact TDABC rates based on recipe, stylist minutes, and overhead"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-gold-400" />
                        <span>⚡ Calculate TDABC Rates</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                      {/* Short */}
                      <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.06]">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-slate-300">Short</span>
                          <span className="text-[10px] text-slate-500 font-mono">Chin/Bob</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-400">{curr}</span>
                          <input
                            type="number"
                            min="0"
                            value={lengthTiers.short ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLengthTiers((prev) => ({ ...prev, short: val }));
                            }}
                            className="w-full bg-transparent text-white font-mono font-bold text-sm outline-none"
                            placeholder={String(cleanPrice)}
                          />
                        </div>
                      </div>

                      {/* Medium */}
                      <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.06]">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-slate-300">Medium</span>
                          <span className="text-[10px] text-gold-300 font-mono">Shoulder</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-400">{curr}</span>
                          <input
                            type="number"
                            min="0"
                            value={lengthTiers.medium ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLengthTiers((prev) => ({ ...prev, medium: val }));
                            }}
                            className="w-full bg-transparent text-white font-mono font-bold text-sm outline-none"
                            placeholder={String(Math.round(cleanPrice * 1.3))}
                          />
                        </div>
                      </div>

                      {/* Long */}
                      <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.06]">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-slate-300">Long</span>
                          <span className="text-[10px] text-amber-300 font-mono">Mid-Back</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-400">{curr}</span>
                          <input
                            type="number"
                            min="0"
                            value={lengthTiers.long ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLengthTiers((prev) => ({ ...prev, long: val }));
                            }}
                            className="w-full bg-transparent text-white font-mono font-bold text-sm outline-none"
                            placeholder={String(Math.round(cleanPrice * 1.6))}
                          />
                        </div>
                      </div>

                      {/* Extra Long */}
                      <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.06]">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-bold text-slate-300">Extra Long</span>
                          <span className="text-[10px] text-rose-300 font-mono">Waist/Hip</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-400">{curr}</span>
                          <input
                            type="number"
                            min="0"
                            value={lengthTiers.extraLong ?? ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLengthTiers((prev) => ({ ...prev, extraLong: val }));
                            }}
                            className="w-full bg-transparent text-white font-mono font-bold text-sm outline-none"
                            placeholder={String(Math.round(cleanPrice * 1.9))}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs">
                      <span className="text-slate-400 font-mono text-[11px]">
                        Menu Card Preview: <strong className="text-gold-300">{curr}{lengthTiers.short || cleanPrice}*</strong>
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Thick hair quotes calculate automatically in the rate card (+15–30%)
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    Turn ON if this service varies by hair length (e.g. Haircut, Color, Spa, Straightening). When ON, the rate card displays an asterisk (*) with live length pricing.
                  </p>
                )}
              </div>

              {/* Card 3: Chemical & Consumables Recipe */}
              <div className="bg-[#11131c] border border-white/[0.06] rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-inner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-gold-300" />
                    <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Chemical Recipe & Consumables
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/[0.06] text-slate-300 border border-white/[0.06]">
                      {materials.length} {materials.length === 1 ? 'item' : 'items'} • {curr}{eco.productCost.toFixed(2)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenAddIngredientModal}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gold-500/10 hover:bg-gold-500/15 text-gold-200 border border-gold-500/25 text-xs font-semibold rounded-xl transition min-h-[36px] active:scale-95 cursor-pointer shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Product Ingredient</span>
                  </button>
                </div>

                {/* Indian Salon Standard Benchmark Assistant for Non-Salon Owners */}
                <div className="p-3 rounded-2xl bg-[#0a0c12] border border-gold-500/25 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-gold-400 shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gold-200">
                            Indian Salon Benchmark Assistant
                          </span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold bg-gold-500/15 text-gold-300 border border-gold-500/30">
                            Non-Stylist Guide
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Standard usage for <strong className="text-slate-200">{benchmark.label}</strong>: {benchmark.items} (approx <strong className="text-gold-300">{curr}{benchmark.typicalCost}</strong>)
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyBenchmarkRecipe()}
                      className="px-2.5 py-1.5 rounded-xl bg-gold-500/20 hover:bg-gold-500/30 text-gold-200 border border-gold-500/40 text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
                    >
                      ⚡ Auto-Apply Recipe
                    </button>
                  </div>

                  {/* Benchmark Quick Chips */}
                  <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/[0.04]">
                    <span className="text-[10px] text-slate-500 mr-1">Quick Benchmarks:</span>
                    {[
                      { key: 'haircut', label: '✂️ Disposables', cost: 20 },
                      { key: 'wash', label: '🧴 Hair Wash', cost: 40 },
                      { key: 'color_root', label: '🎨 Root Color', cost: 180 },
                      { key: 'hair_spa', label: '💆 Hair Spa', cost: 200 },
                      { key: 'keratin', label: '✨ Keratin/Botox', cost: 550 },
                      { key: 'facial', label: '🌿 Facial Kit', cost: 250 },
                      { key: 'wax_full_arms', label: '🍯 Lipo Wax', cost: 90 },
                    ].map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => handleApplyBenchmarkRecipe(chip.key)}
                        className="px-2 py-0.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/[0.06] text-[10px] font-medium transition cursor-pointer"
                        title={`Apply ${chip.label} (~${curr}${chip.cost})`}
                      >
                        {chip.label} ({curr}{chip.cost})
                      </button>
                    ))}
                  </div>
                </div>

                {materials.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-[#0e1017] border border-dashed border-white/[0.08] text-center text-xs text-slate-400 space-y-1">
                    <p className="font-medium text-slate-300">No chemical recipe attached to this service</p>
                    <p className="text-[11px] text-slate-500">
                      Pure labor & styling service without chemical consumption. Click "+ Add Product Ingredient" to attach color tubes, developer, treatments, or disposables.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {materials.map((mat, idx) => {
                      const selectedProd = productMap.get(mat.productId);
                      const itemCost = getMaterialCost(mat.productId, mat.quantity);
                      return (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row sm:items-center gap-2 bg-[#0e1017] p-2.5 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition"
                        >
                          {/* Product Selector */}
                          <select
                            value={mat.productId}
                            onChange={(e) => handleMaterialChange(idx, 'productId', e.target.value)}
                            className="w-full sm:flex-1 min-w-0 bg-[#11131c] border border-white/[0.08] rounded-xl px-3 py-2 text-base sm:text-xs text-white outline-none focus:border-gold-500"
                          >
                            {!allProducts.some((p) => p.id === mat.productId) && mat.productId && (
                              <option value={mat.productId}>Unknown Product ({mat.productId})</option>
                            )}
                            {(allProducts || []).filter((p) => p && typeof p === 'object').map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.unit || 'unit'} @ {curr}{(Number(p.costPerUnit) || 0).toFixed(2)})
                              </option>
                            ))}
                          </select>

                          {/* Quantity & Cost Controls */}
                          <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto shrink-0">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                step="any"
                                min="0"
                                value={mat.quantity}
                                onChange={(e) => handleMaterialChange(idx, 'quantity', e.target.value)}
                                className="w-20 bg-[#11131c] border border-white/[0.08] rounded-xl px-2.5 py-2 text-base sm:text-xs text-right text-white font-mono font-bold outline-none focus:border-gold-500"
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

            {/* RIGHT COLUMN: The Live Financial Command Center (5 cols on desktop) */}
            <div className="lg:col-span-5 space-y-4 lg:overflow-y-auto lg:h-full lg:pr-2 touch-scroll min-h-0">
              
              {/* Card A: Pricing & Margin Controller */}
              <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-4 sm:p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-gold-300" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Price & Margin Controller
                    </span>
                  </div>
                  
                  {/* Mode Toggle */}
                  <button
                    type="button"
                    onClick={toggleAutoPrice}
                    className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition cursor-pointer flex items-center gap-1 ${
                      autoSyncPrice
                        ? 'bg-gold-500/20 text-gold-200 border-gold-500/40 hover:bg-gold-500/30'
                        : 'bg-white/[0.05] text-slate-300 border-white/[0.08] hover:bg-white/[0.08]'
                    }`}
                    title={autoSyncPrice ? "Menu rate is locked to target margin (click to enter custom price)" : "Custom price set (click to lock to target margin)"}
                  >
                    {autoSyncPrice ? '⚡ Auto-Calculate' : '✏️ Custom Menu Price'}
                  </button>
                </div>

                {/* Selling Price Display & Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-300 block">Current Menu Rate ({curr})</label>
                    <span className="text-[10px] text-slate-400 font-mono">Client-Facing Rate</span>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-lg">
                      {curr}
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={currentMenuPrice}
                      onChange={(e) => handlePriceChange(e.target.value)}
                      onBlur={handlePriceBlur}
                      placeholder={String(eco.recommendedPrice || 0)}
                      className={`w-full bg-[#0e1017] border text-white rounded-xl pl-8 pr-4 py-2.5 text-xl sm:text-2xl font-black font-mono outline-none transition ${
                        isLoss
                          ? 'border-rose-500/80 bg-rose-500/[0.05] text-rose-300'
                           : autoSyncPrice
                           ? 'border-gold-500/50 focus:border-gold-500 text-gold-200'
                          : 'border-white/[0.08] focus:border-gold-500/50'
                      }`}
                    />
                  </div>

                  {/* Smart suggestion: guarded apply + why + phased path (replaces bare recommended + apply) */}
                  {suggestion ? (
                    <div className="mt-2 bg-[#0e1017] p-2.5 rounded-xl border border-white/[0.04]">
                      <SmartPriceApply
                        key={serviceToEdit?.id || 'new-service'}
                        suggestion={suggestion}
                        curr={curr}
                        onApply={(price) => {
                          setAutoSyncPrice(false);
                          setCurrentMenuPrice(price);
                        }}
                        layout="full"
                      />
                      {!autoSyncPrice && !suggestion.shouldShowApply && Number(currentMenuPrice) !== eco.recommendedPrice && (
                        <button
                          type="button"
                          onClick={handleApplyRecommended}
                          className="mt-1.5 text-[10px] px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-semibold transition cursor-pointer"
                          title="Force-set to the raw target price (overrides the smart guard)"
                        >
                          Force {curr}{eco.recommendedPrice}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] bg-[#0e1017] p-2 rounded-xl border border-white/[0.04]">
                      <span className="text-slate-400">
                        Target Safe Price: <strong className="text-gold-200 font-mono font-bold">{curr}{eco.recommendedPrice}</strong>
                      </span>
                      {!autoSyncPrice && Number(currentMenuPrice) !== eco.recommendedPrice && (
                        <button
                          type="button"
                          onClick={handleApplyRecommended}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-gold-500/20 hover:bg-gold-500/30 text-gold-200 border border-gold-500/40 font-bold transition cursor-pointer"
                        >
                          Set Safe Price {curr}{eco.recommendedPrice}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Target Profit Margin Controller */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300 block">Target Net Profit Margin (%)</label>
                    <span className="text-xs font-bold text-gold-200 font-mono">{targetMarginPercent}% Margin</span>
                  </div>

                  <input
                    type="number"
                    min="5"
                    max="90"
                    step="1"
                    value={targetMarginPercent}
                    onChange={(e) => handleMarginChange(e.target.value)}
                    onBlur={handleMarginBlur}
                    placeholder="35"
                    className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2 text-sm font-bold font-mono outline-none"
                  />

                  {/* Quick Margin Chips */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {[25, 30, 35, 40, 50].map((marginVal) => (
                      <button
                        key={marginVal}
                        type="button"
                        onClick={() => handleQuickMargin(marginVal)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                          Number(targetMarginPercent) === marginVal
                            ? 'bg-gold-500/25 text-gold-200 border border-gold-500/40 shadow-sm'
                            : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.05]'
                        }`}
                      >
                        {marginVal}%
                      </button>
                    ))}
                  </div>

                  <span className="text-[10px] text-slate-500 block leading-tight">
                    Safe Price = Base Floor ÷ (100% − {targetMarginPercent}% Target Margin − {eco.commissionPercent}% Commission)
                  </span>
                </div>
              </div>

              {/* Card B: TDABC 4-Pillar Cost Breakdown */}
              <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-3.5 sm:p-4 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Coins className="w-3.5 h-3.5 text-gold-300" />
                    <span>4-Pillar Cost Anatomy per Client</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Base Floor: <strong className="text-gold-200">{curr}{eco.baseCost.toFixed(1)}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {/* Creams & Products */}
                  <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.05]">
                    <span className="text-[10px] text-slate-400 font-medium block">Chemicals & Products</span>
                    <span className="text-sm font-bold text-white font-mono">{curr}{eco.productCost.toFixed(1)}</span>
                    <span className="text-[9px] text-slate-500 block mt-0.5 truncate">{materials.length} recipe items</span>
                  </div>

                  {/* Stylist Base Wage */}
                  <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.05]">
                    <span className="text-[10px] text-slate-400 font-medium block">Stylist Hands-On Labor</span>
                    <span className="text-sm font-bold text-white font-mono">{curr}{eco.laborCost.toFixed(1)}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5 truncate" title={`Direct labor minute rate: ${curr}${(eco.laborMinuteRate ?? 0).toFixed(2)}/min`}>
                      {handsOnMins}m @ <strong className="text-amber-400 font-mono">{curr}{(eco.laborMinuteRate ?? 0).toFixed(2)}/m</strong>
                    </span>
                  </div>

                  {/* Rent & Shop Bills */}
                  <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.05]">
                    <span className="text-[10px] text-slate-400 font-medium block">Facility & Chair Overhead</span>
                    <span className="text-sm font-bold text-white font-mono">{curr}{eco.overheadCost.toFixed(1)}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5 truncate" title={`Shop overhead rate: ${curr}${(eco.overheadMinuteRate ?? 0).toFixed(2)}/min`}>
                      {totalMins}m @ <strong className="text-gold-300 font-mono">{curr}{(eco.overheadMinuteRate ?? 0).toFixed(2)}/m</strong>
                    </span>
                  </div>

                  {/* Stylist Commission */}
                  <div className="p-2.5 rounded-xl bg-[#0e1017] border border-amber-500/20 bg-amber-500/[0.03]">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-amber-300 font-medium block">Stylist Commission</span>
                      <span className="text-[9px] font-bold text-amber-400 font-mono">
                        {eco.commissionPercent}%
                      </span>
                    </div>
                    <span className="text-sm font-bold text-slate-200 font-mono">{curr}{eco.currentCommissionAmt.toFixed(1)}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5 truncate">
                      Cut of {curr}{cleanPrice} menu rate
                    </span>
                  </div>
                </div>
              </div>

              {/* Card C: Cash Flow Waterfall & Salon Profit Kept */}
              <div className="bg-[#11131c] border border-white/[0.08] rounded-2xl p-3.5 sm:p-4 shadow-xl space-y-3">
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between items-center text-slate-400 text-[11px]">
                    <span>Base Floor Cost (Chemicals + Labor + Facility Overhead):</span>
                    <span className="text-slate-200">{curr}{eco.baseCost.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between items-center text-amber-400 text-[11px]">
                    <span>+ Stylist Commission ({eco.commissionPercent}% of menu rate):</span>
                    <span className="text-slate-200">+{curr}{eco.currentCommissionAmt.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400 text-[11px] pt-1 border-t border-white/[0.05]">
                    <span>= Total Salon Cost on this Appointment:</span>
                    <span className="text-white font-bold">{curr}{eco.totalCurrentCost.toFixed(1)}</span>
                  </div>
                </div>

                {/* Main Net Profit Result Card */}
                <div className={`p-3 rounded-xl border flex items-center justify-between ${
                  eco.currentNetProfit < 0
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                }`}>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold block text-slate-400">
                      Retained Net Profit per Visit
                    </span>
                    <span className="text-lg sm:text-xl font-black font-mono mt-0.5 block">
                      {eco.currentNetProfit >= 0 ? '+' : ''}{curr}{eco.currentNetProfit.toFixed(1)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`text-base sm:text-lg font-black font-mono ${
                      eco.currentNetProfit < 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}>
                      {eco.currentNetMarginPercent.toFixed(1)}%
                    </span>
                    <span className="text-[9px] text-slate-400 block">
                      {eco.currentNetProfit < 0 ? 'Operating below base cost' : 'Retained profit margin'}
                    </span>
                  </div>
                </div>

                {/* Stylist Total Earnings Summary */}
                <div className="p-2.5 rounded-xl bg-[#0e1017] border border-white/[0.04] flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">Stylist Total Appointment Earnings:</span>
                  <span className="font-mono text-amber-300 font-bold">
                    {curr}{(eco.laborCost + eco.currentCommissionAmt).toFixed(1)}{' '}
                    <span className="text-[9px] text-slate-400 font-normal">
                      ({curr}{eco.laborCost.toFixed(0)} wage + {curr}{eco.currentCommissionAmt.toFixed(0)} comm)
                    </span>
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Modal Footer / Sticky Action Bar on Mobile */}
          <div className="p-3 sm:p-4 bg-[#0e1017] border-t border-white/[0.06] flex items-center justify-between gap-3 shrink-0">
            {/* Quick Live Recap (Left) */}
            <div className="min-w-0 flex items-center gap-2">
              <span className="text-xs text-slate-400 hidden sm:inline">Menu Price:</span>
              <span className="text-sm sm:text-base font-black text-white font-mono">{curr}{cleanPrice}</span>
              <span className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-md ${
                eco.currentNetProfit < 0
                  ? 'bg-rose-500/20 text-rose-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}>
                {eco.currentNetProfit >= 0 ? '+' : ''}{curr}{eco.currentNetProfit.toFixed(0)} ({eco.currentNetMarginPercent.toFixed(0)}%)
              </span>
            </div>

            {/* Action Buttons (Right) */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 sm:px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white text-xs sm:text-sm font-semibold rounded-xl min-h-[40px] flex items-center justify-center transition border border-white/[0.06] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 sm:px-6 py-2 bg-gold-500 hover:bg-gold-400 text-[#08090c] text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-black/50 min-h-[40px] flex items-center justify-center transition cursor-pointer active:scale-95"
              >
                Save Service & Economics
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Empty Window Dialog for Adding New Ingredient */}
      {isAddIngredientModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddIngredientModalOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Add Chemical Ingredient or Consumable"
          className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#11131c] border border-white/[0.12] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-[#0e1017] border-b border-white/[0.06] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gold-500/10 border border-gold-500/25 flex items-center justify-center text-gold-300">
                  <FlaskConical className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-white">Add Chemical Ingredient or Consumable</h4>
                  <p className="text-[11px] text-slate-400">Select an existing product from salon inventory or define a brand-new chemical</p>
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
              <div className="flex rounded-xl bg-[#0e1017] p-1 border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setIngredientAddMode('inventory')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    ingredientAddMode === 'inventory'
                      ? 'bg-gold-500/15 text-gold-200 border border-gold-500/25'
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
                      ? 'bg-gold-500/15 text-gold-200 border border-gold-500/25'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  <span>Create Brand-New Product</span>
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
                      className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2.5 text-sm outline-none cursor-pointer"
                    >
                      <option value="">-- Choose a product or consumable from inventory --</option>
                      {(allProducts || []).filter((p) => p && typeof p === 'object').map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.unit || 'unit'} @ {curr}{(Number(p.costPerUnit) || 0).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>

                  {invProductId && (
                    <div className="p-3 rounded-xl bg-[#0e1017] border border-white/[0.06] flex items-center justify-between text-xs">
                      <div>
                        <span className="text-white font-semibold block">{productMap.get(invProductId)?.name}</span>
                        <span className="text-[11px] text-slate-400">
                          {productMap.get(invProductId)?.brand} • {productMap.get(invProductId)?.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-amber-300 font-mono font-bold block">
                          {curr}{(Number(productMap.get(invProductId)?.costPerUnit) || 0).toFixed(2)} / {productMap.get(invProductId)?.unit || 'unit'}
                        </span>
                        <span className="text-[10px] text-slate-500">+{productMap.get(invProductId)?.wastagePercent || 0}% wastage buffer</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">
                      Quantity Consumed per Service *
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={invQuantity}
                        onChange={(e) => setInvQuantity(e.target.value)}
                        placeholder="e.g. 15"
                        className="flex-1 bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2.5 text-sm font-mono font-bold outline-none"
                      />
                      <span className="px-3 py-2.5 rounded-xl bg-white/[0.04] text-xs font-mono font-semibold text-slate-300 border border-white/[0.06]">
                        {invProductId ? productMap.get(invProductId)?.unit || 'qty' : 'unit'}
                      </span>
                    </div>
                  </div>

                  {invProductId && Number(invQuantity) > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs">
                      <span className="text-emerald-300 font-medium">Product Recipe Cost Added:</span>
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
                      className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2.5 text-sm outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Brand / Supplier</label>
                      <input
                        type="text"
                        value={customBrand}
                        onChange={(e) => setCustomBrand(e.target.value)}
                        placeholder="e.g. L'Oréal, Matrix"
                        className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2 text-sm outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Category</label>
                      <select
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2 text-xs outline-none cursor-pointer"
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
                        className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-2.5 py-2 text-xs font-mono outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Measurement Unit</label>
                      <select
                        value={customUnit}
                        onChange={(e) => setCustomUnit(e.target.value)}
                        className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-2 py-2 text-xs outline-none cursor-pointer"
                      >
                        <option value="ml">ml (liquid)</option>
                        <option value="g">g (cream/powder)</option>
                        <option value="units">units / kit</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-400 block mb-1.5">Pack Purchase Cost ({curr}) *</label>
                      <input
                        type="number"
                        min="0"
                        value={customPackCost}
                        onChange={(e) => setCustomPackCost(e.target.value)}
                        placeholder="e.g. 1500"
                        className="w-full bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-2.5 py-2 text-xs font-mono outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-400 block mb-1.5">Quantity Consumed per Service *</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={customQuantity}
                        onChange={(e) => setCustomQuantity(e.target.value)}
                        placeholder="e.g. 20"
                        className="flex-1 bg-[#0e1017] border border-white/[0.08] focus:border-gold-500/50 text-white rounded-xl px-3 py-2 text-sm font-mono font-bold outline-none"
                      />
                      <span className="px-3 py-2 rounded-xl bg-white/[0.04] text-xs font-mono font-semibold text-slate-300 border border-white/[0.06]">
                        {customUnit}
                      </span>
                    </div>
                  </div>

                  {Number(customPackSize) > 0 && Number(customPackCost) > 0 && (
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-between text-xs">
                      <span className="text-slate-400">Calculated Unit Cost:</span>
                      <span className="text-amber-300 font-mono font-bold">
                        {curr}{(Number(customPackCost) / Number(customPackSize)).toFixed(2)} / {customUnit}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Window Footer */}
            <div className="p-4 sm:p-5 bg-[#0e1017] border-t border-white/[0.06] flex items-center justify-end gap-2.5 shrink-0">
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
                      : 'bg-gold-500 hover:bg-gold-400 text-[#08090c] shadow-black/50'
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
                      : 'bg-gold-500 hover:bg-gold-400 text-[#08090c] shadow-black/50'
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
