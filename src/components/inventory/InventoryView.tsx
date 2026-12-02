import React, { useState, useMemo, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  Plus,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownLeft,
  Layers,
  Edit2,
  X,
  History,
  Trash2,
  Eye,
  CheckCircle2,
  Download,
  ChevronLeft,
  ChevronRight,
  Box,
  Percent,
  Check,
  FileSpreadsheet,
  Upload,
  AlertCircle,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { useApp, formatINR, calculateSalePrice } from '../../context/AppContext';
import { Product, InventoryCategory } from '../../types';
import {
  PageHeader,
  KpiCard,
  StatusBadge,
  FilterBar,
  Modal,
  EmptyState,
  corpCardClass,
  corpSubtleClass,
  corpInputClass,
  corpSelectClass,
  corpLabelClass,
  corpPrimaryBtnClass,
  corpSecondaryBtnClass,
  corpDangerBtnClass,
  corpTableWrapClass,
  corpTableHeadClass,
  corpTableRowClass,
} from '../ui';

export const InventoryView: React.FC = () => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    deleteMultipleProducts,
    toggleProductStatus,
    adjustProductStock,
    bulkImportProducts,
    stockLogs,
    exportToCSV,
    syncStatus,
    lastSyncedAt,
    setActiveTab,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [makeFilter, setMakeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<
    'name' | 'purchasePrice' | 'salePrice' | 'margin' | 'stock' | 'updated'
  >('updated');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);

  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(new Set());

  const [importError, setImportError] = useState<string | null>(null);
  const [importValidationErrors, setImportValidationErrors] = useState<string[]>([]);
  const [pendingImportRows, setPendingImportRows] = useState<
    Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]
  >([]);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<{
    productName: string;
    make: string;
    category: InventoryCategory;
    purchasePrice: number;
    margin: number;
    salePrice: number;
    autoCalculateSalePrice: boolean;
    stock: number;
    minStockAlert: number;
    unit: string;
    status: 'Active' | 'Inactive';
    specifications: string;
    location: string;
    supplier: string;
    barcode: string;
  }>({
    productName: '',
    make: 'INVT',
    category: 'VFD',
    purchasePrice: 32000,
    margin: 10,
    salePrice: 35200,
    autoCalculateSalePrice: true,
    stock: 10,
    minStockAlert: 5,
    unit: 'Nos',
    status: 'Active',
    specifications: '',
    location: 'Main Warehouse',
    supplier: 'INVT Power Solutions',
    barcode: '',
  });

  const [stockLogType, setStockLogType] = useState<'Stock In' | 'Stock Out'>('Stock In');
  const [stockQuantity, setStockQuantity] = useState(5);
  const [stockRefNo, setStockRefNo] = useState(`PO-${Date.now().toString().slice(-6)}`);
  const [stockNotes, setStockNotes] = useState('Stock inventory restock');

  const allCategories: InventoryCategory[] = [
    'VFD',
    'Solar Panel',
    'Installation',
    'Inverters',
    'Solar Panels',
    'Batteries',
    'Wires',
    'MCB',
    'Structure',
    'Tools',
    'Earthing',
    'Lighting Protection',
  ];

  const uniqueMakes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.make) set.add(p.make.trim());
    });
    return Array.from(set).sort();
  }, [products]);

  const handlePurchasePriceChange = (newPrice: number) => {
    setFormData((prev) => {
      const p = Math.max(0, newPrice);
      const s = prev.autoCalculateSalePrice
        ? calculateSalePrice(p, prev.margin)
        : prev.salePrice;
      return { ...prev, purchasePrice: p, salePrice: s };
    });
  };

  const handleMarginChange = (newMargin: number) => {
    setFormData((prev) => {
      const m = Number(newMargin) || 0;
      const s = prev.autoCalculateSalePrice
        ? calculateSalePrice(prev.purchasePrice, m)
        : prev.salePrice;
      return { ...prev, margin: m, salePrice: s };
    });
  };

  const handleSalePriceChange = (newSalePrice: number) => {
    setFormData((prev) => ({
      ...prev,
      salePrice: Math.max(0, newSalePrice),
      autoCalculateSalePrice: false,
    }));
  };

  const handleToggleAutoCalculate = () => {
    setFormData((prev) => {
      const nextAuto = !prev.autoCalculateSalePrice;
      const nextSale = nextAuto
        ? calculateSalePrice(prev.purchasePrice, prev.margin)
        : prev.salePrice;
      return { ...prev, autoCalculateSalePrice: nextAuto, salePrice: nextSale };
    });
  };

  const openAddModal = () => {
    setFormData({
      productName: '',
      make: 'UBSW',
      category: 'Installation',
      purchasePrice: 1000,
      margin: 10,
      salePrice: 1100,
      autoCalculateSalePrice: true,
      stock: 25,
      minStockAlert: 5,
      unit: 'Nos',
      status: 'Active',
      specifications: 'Standard quality installation hardware',
      location: 'Warehouse Rack A2',
      supplier: 'Upadhyay Brother Solar Works',
      barcode: `890${Math.floor(100000000 + Math.random() * 900000000)}`,
    });
    setAddModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setSelectedProduct(p);
    setFormData({
      productName: p.productName || p.name,
      make: p.make || p.brand || 'UBSW',
      category: (p.category as InventoryCategory) || 'Installation',
      purchasePrice: p.purchasePrice,
      margin: p.margin ?? 10,
      salePrice: p.salePrice,
      autoCalculateSalePrice: p.autoCalculateSalePrice !== false,
      stock: p.stock,
      minStockAlert: p.minStockAlert || 5,
      unit: p.unit || 'Nos',
      status: p.status || 'Active',
      specifications: p.specifications || '',
      location: p.location || 'Warehouse Main',
      supplier: p.supplier || p.make || 'UBSW',
      barcode: p.barcode || `890${Date.now().toString().slice(-9)}`,
    });
    setEditModalOpen(true);
  };

  const openStockModal = (p: Product) => {
    setSelectedProduct(p);
    setStockLogType('Stock In');
    setStockQuantity(10);
    setStockRefNo(`PO-${Date.now().toString().slice(-6)}`);
    setStockNotes(`Restocked ${p.productName}`);
    setStockModalOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productName.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const created = await addProduct(formData);
      setAddModalOpen(false);
      showToast(`Added ${created.productName} to Product Master.`, 'success');
    } catch (err) {
      showToast('Failed to add product', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setIsSubmitting(true);
    try {
      await updateProduct(selectedProduct.id, formData);
      setEditModalOpen(false);
      showToast(`Updated product ${formData.productName}.`, 'success');
    } catch (err) {
      showToast('Failed to update product', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedProduct) return;
    setIsSubmitting(true);
    try {
      await deleteProduct(selectedProduct.id);
      setSelectedProductIds((prev) => {
        const next = new Set(prev);
        next.delete(selectedProduct.id);
        return next;
      });
      setDeleteModalOpen(false);
      showToast(`Deleted ${selectedProduct.productName} from database.`, 'info');
    } catch (err) {
      showToast('Failed to delete product', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProducts = useMemo(() => {
    return products
      .filter((item) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
          !query ||
          item.productName?.toLowerCase().includes(query) ||
          item.name?.toLowerCase().includes(query) ||
          item.make?.toLowerCase().includes(query) ||
          item.category?.toLowerCase().includes(query) ||
          item.id?.toLowerCase().includes(query) ||
          item.barcode?.includes(query);

        const matchesCategory =
          categoryFilter === 'ALL' ||
          item.category?.toLowerCase() === categoryFilter.toLowerCase();

        const matchesMake =
          makeFilter === 'ALL' ||
          item.make?.toLowerCase() === makeFilter.toLowerCase();

        const matchesStatus =
          statusFilter === 'ALL' ||
          (statusFilter === 'Active' && item.status !== 'Inactive') ||
          (statusFilter === 'Inactive' && item.status === 'Inactive') ||
          (statusFilter === 'LowStock' && item.stock <= (item.minStockAlert || 5)) ||
          (statusFilter === 'OutOfStock' && item.stock === 0);

        return matchesSearch && matchesCategory && matchesMake && matchesStatus;
      })
      .sort((a, b) => {
        let valA: any = a.productName;
        let valB: any = b.productName;

        if (sortBy === 'purchasePrice') {
          valA = a.purchasePrice;
          valB = b.purchasePrice;
        } else if (sortBy === 'salePrice') {
          valA = a.salePrice;
          valB = b.salePrice;
        } else if (sortBy === 'margin') {
          valA = a.margin ?? 10;
          valB = b.margin ?? 10;
        } else if (sortBy === 'stock') {
          valA = a.stock;
          valB = b.stock;
        } else if (sortBy === 'updated') {
          valA = a.updatedAt || a.lastUpdated || '';
          valB = b.updatedAt || b.lastUpdated || '';
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [products, searchTerm, categoryFilter, makeFilter, statusFilter, sortBy, sortOrder]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleToggleSelectRow = (id: string) => {
    setSelectedProductIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAllOnPage = () => {
    if (paginatedProducts.length === 0) return;
    const allOnPageSelected = paginatedProducts.every((p) =>
      selectedProductIds.has(p.id)
    );
    setSelectedProductIds((prev) => {
      const next = new Set(prev);
      if (allOnPageSelected) {
        paginatedProducts.forEach((p) => next.delete(p.id));
      } else {
        paginatedProducts.forEach((p) => next.add(p.id));
      }
      return next;
    });
  };

  const handleSelectAllFiltered = () => {
    if (filteredProducts.length === 0) return;
    const allFilteredSelected = filteredProducts.every((p) =>
      selectedProductIds.has(p.id)
    );
    if (allFilteredSelected) {
      setSelectedProductIds(new Set());
    } else {
      setSelectedProductIds(new Set(filteredProducts.map((p) => p.id)));
    }
  };

  const handleClearSelection = () => {
    setSelectedProductIds(new Set());
  };

  const handleBulkDeleteConfirm = async () => {
    if (selectedProductIds.size === 0) return;
    setIsSubmitting(true);
    try {
      const idsToDelete = Array.from(selectedProductIds);
      const count = await deleteMultipleProducts(idsToDelete);
      setSelectedProductIds(new Set());
      setBulkDeleteModalOpen(false);
      showToast(`Successfully deleted ${count} products from inventory.`, 'success');
    } catch (err) {
      showToast('Failed to delete selected products', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (p: Product) => {
    try {
      await toggleProductStatus(p.id);
      showToast(
        `Product marked as ${p.status === 'Active' ? 'Inactive' : 'Active'}`,
        'info'
      );
    } catch (err) {
      showToast('Failed to toggle status', 'error');
    }
  };

  const handleStockAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setIsSubmitting(true);
    try {
      await adjustProductStock(
        selectedProduct.id,
        stockQuantity,
        stockLogType,
        stockRefNo,
        stockNotes
      );
      setStockModalOpen(false);
      showToast(
        `Recorded ${stockLogType} of ${stockQuantity} ${selectedProduct.unit} for ${selectedProduct.productName}`,
        'success'
      );
    } catch (err) {
      showToast('Failed to adjust stock', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadTemplate = () => {
    try {
      const headers = [
        [
          'Category',
          'Product Name / Model',
          'Price (₹)',
          'Margin',
          'Sale Price',
          'GST',
          'Make',
          'HSN / SAC CODE',
        ],
      ];
      const ws = XLSX.utils.aoa_to_sheet(headers);
      ws['!cols'] = [
        { wch: 18 },
        { wch: 32 },
        { wch: 15 },
        { wch: 12 },
        { wch: 15 },
        { wch: 12 },
        { wch: 18 },
        { wch: 18 },
      ];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Inventory Template');
      XLSX.writeFile(wb, 'Inventory_Template.xlsx');
      showToast('Downloaded Inventory_Template.xlsx successfully.', 'success');
    } catch (err: any) {
      showToast(`Failed to generate template: ${err?.message}`, 'error');
    }
  };

  const handleTriggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const buffer = evt.target?.result as ArrayBuffer;
        const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];

        if (!firstSheetName) {
          setImportError('The Excel file contains no valid sheets.');
          setImportValidationErrors([]);
          setPendingImportRows([]);
          setImportModalOpen(true);
          return;
        }

        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: '',
          blankrows: false,
        });

        if (!rawRows || rawRows.length === 0) {
          setImportError('The selected Excel file is empty.');
          setImportValidationErrors([]);
          setPendingImportRows([]);
          setImportModalOpen(true);
          return;
        }

        const headerRow = (rawRows[0] || []).map((h: any) =>
          String(h || '').trim().toLowerCase()
        );

        const findColIndex = (aliases: string[]) => {
          return headerRow.findIndex((h: string) =>
            aliases.some(
              (alias) =>
                h === alias.toLowerCase() || h.includes(alias.toLowerCase())
            )
          );
        };

        const categoryIdx = findColIndex(['category']);
        const nameIdx = findColIndex([
          'product name / model',
          'product name',
          'product_name',
          'model',
          'item name',
        ]);
        const priceIdx = findColIndex([
          'price (₹)',
          'price(₹)',
          'purchase price',
          'price',
          'rate',
          'unit price',
        ]);
        const marginIdx = findColIndex([
          'margin',
          'margin %',
          'margin(%)',
          'profit margin',
        ]);
        const salePriceIdx = findColIndex([
          'sale price',
          'sale price (₹)',
          'selling price',
          'selling_price',
          'mrp',
        ]);
        const gstIdx = findColIndex(['gst', 'gst %', 'gst(%)', 'tax', 'tax %']);
        const makeIdx = findColIndex([
          'make',
          'brand',
          'company',
          'manufacturer',
        ]);
        const hsnIdx = findColIndex([
          'hsn / sac code',
          'hsn/sac code',
          'hsn / sac',
          'hsn/sac',
          'hsn code',
          'hsn',
          'sac code',
          'sac',
        ]);

        const missingHeaders: string[] = [];
        if (categoryIdx === -1) missingHeaders.push('Category');
        if (nameIdx === -1) missingHeaders.push('Product Name / Model');
        if (priceIdx === -1) missingHeaders.push('Price (₹)');
        if (marginIdx === -1) missingHeaders.push('Margin');
        if (salePriceIdx === -1) missingHeaders.push('Sale Price');
        if (gstIdx === -1) missingHeaders.push('GST');
        if (makeIdx === -1) missingHeaders.push('Make');

        if (missingHeaders.length > 0) {
          setImportError(
            `Invalid Excel column structure. Missing required column(s): ${missingHeaders.join(
              ', '
            )}. Please use "Excel Template" for the expected schema.`
          );
          setImportValidationErrors([]);
          setPendingImportRows([]);
          setImportModalOpen(true);
          return;
        }

        const errors: string[] = [];
        const parsedProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] =
          [];

        for (let r = 1; r < rawRows.length; r++) {
          const row = rawRows[r];
          const rowNum = r + 1;

          if (
            !row ||
            row.every(
              (val: any) =>
                val === undefined || val === null || String(val).trim() === ''
            )
          ) {
            continue;
          }

          const rawCategory = String(row[categoryIdx] || '').trim();
          const rawName = String(row[nameIdx] || '').trim();
          const rawPrice = String(row[priceIdx] || '').trim();
          const rawMargin = String(row[marginIdx] || '').trim();
          const rawSalePrice = String(row[salePriceIdx] || '').trim();
          const rawGst = String(row[gstIdx] || '').trim();
          const rawMake = String(row[makeIdx] || '').trim();
          const rawHsn = hsnIdx !== -1 ? String(row[hsnIdx] || '').trim() : '';

          if (!rawCategory) {
            errors.push(`Row ${rowNum}: Category cannot be empty.`);
          }
          if (!rawName) {
            errors.push(`Row ${rowNum}: Product Name / Model cannot be empty.`);
          }

          const cleanPriceStr = rawPrice.replace(/[₹,\s]/g, '');
          const parsedPrice = parseFloat(cleanPriceStr);
          if (!rawPrice || isNaN(parsedPrice) || parsedPrice < 0) {
            errors.push(
              `Row ${rowNum}: Price "${rawPrice || 'EMPTY'}" must be a valid positive number.`
            );
          }

          const cleanMarginStr = rawMargin.replace(/[%,\s]/g, '');
          const parsedMargin = cleanMarginStr ? parseFloat(cleanMarginStr) : 10;
          if (rawMargin && isNaN(parsedMargin)) {
            errors.push(
              `Row ${rowNum}: Margin "${rawMargin}" must be a valid number or percentage.`
            );
          }

          const cleanSalePriceStr = rawSalePrice.replace(/[₹,\s]/g, '');
          let parsedSalePrice = cleanSalePriceStr
            ? parseFloat(cleanSalePriceStr)
            : 0;
          if (rawSalePrice && (isNaN(parsedSalePrice) || parsedSalePrice < 0)) {
            errors.push(
              `Row ${rowNum}: Sale Price "${rawSalePrice}" must be a valid positive number.`
            );
          } else if (!parsedSalePrice && !isNaN(parsedPrice)) {
            parsedSalePrice = calculateSalePrice(parsedPrice, parsedMargin || 10);
          }

          const cleanGstStr = rawGst.replace(/[%,\s]/g, '');
          const parsedGst = cleanGstStr ? parseFloat(cleanGstStr) : 18;
          if (rawGst && isNaN(parsedGst)) {
            errors.push(
              `Row ${rowNum}: GST "${rawGst}" must be a valid number or percentage.`
            );
          }

          if (errors.length === 0) {
            parsedProducts.push({
              category: (rawCategory as InventoryCategory) || 'General',
              productName: rawName,
              name: rawName,
              model: rawName,
              make: rawMake || 'UBSW',
              brand: rawMake || 'UBSW',
              hsnCode:
                rawHsn ||
                (rawCategory.toLowerCase().includes('panel')
                  ? '8541'
                  : rawCategory.toLowerCase().includes('inverter')
                  ? '8504'
                  : '8504'),
              purchasePrice: isNaN(parsedPrice) ? 0 : parsedPrice,
              unitPrice: isNaN(parsedPrice) ? 0 : parsedPrice,
              margin: parsedMargin || 10,
              salePrice: parsedSalePrice,
              sellingPrice: parsedSalePrice,
              gstPercent: parsedGst,
              gst: `${parsedGst}%`,
              stock: 0,
              currentStock: 0,
              minStockAlert: 5,
              unit: 'Nos',
              status: 'Active',
              autoCalculateSalePrice: true,
              specifications: 'Imported via Excel catalog',
              supplier: rawMake || 'UBSW',
              location: 'Warehouse Main',
            });
          }
        }

        if (errors.length > 0) {
          setImportValidationErrors(errors);
          setPendingImportRows([]);
          setImportError(null);
          setImportModalOpen(true);
          return;
        }

        if (parsedProducts.length === 0) {
          setImportError('No product rows were found in the file to import.');
          setImportValidationErrors([]);
          setPendingImportRows([]);
          setImportModalOpen(true);
          return;
        }

        setPendingImportRows(parsedProducts);
        setImportValidationErrors([]);
        setImportError(null);
        setImportModalOpen(true);
      } catch (err: any) {
        setImportError(
          `Failed to process Excel file: ${err?.message || 'Unknown error'}`
        );
        setImportValidationErrors([]);
        setPendingImportRows([]);
        setImportModalOpen(true);
      }
    };

    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const handleConfirmImport = async () => {
    if (pendingImportRows.length === 0) return;
    setIsSubmitting(true);
    try {
      const count = await bulkImportProducts(pendingImportRows);
      showToast(`Successfully imported ${count} products into Inventory.`, 'success');
      setImportModalOpen(false);
      setPendingImportRows([]);
      setCurrentPage(1);
    } catch (err: any) {
      showToast(`Failed to import products: ${err?.message}`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const rows = products.map((item) => ({
      'Product ID': item.id,
      'Product Name / Model': item.productName || item.name,
      Category: item.category,
      'Make / Brand': item.make || item.brand,
      'Purchase Price (₹)': item.purchasePrice,
      'Margin (%)': item.margin ?? 10,
      'Sale Price (₹)': item.salePrice,
      'GST (%)': item.gstPercent ?? 18,
      'Current Stock': item.stock,
      Unit: item.unit,
      Status: item.status || 'Active',
      'Min Stock Alert': item.minStockAlert,
      Supplier: item.supplier || item.make,
      Location: item.location,
      Barcode: item.barcode,
      'Last Updated': item.lastUpdated || item.updatedAt?.split('T')[0],
    }));
    exportToCSV('Inventory_Product_Catalog', rows);
    showToast('Exported Inventory catalog dataset to CSV', 'success');
  };

  const totalItemsCount = products.length;
  const activeItemsCount = products.filter((p) => p.status !== 'Inactive').length;
  const lowStockCount = products.filter(
    (i) => i.stock > 0 && i.stock <= (i.minStockAlert || 5)
  ).length;
  const outOfStockCount = products.filter((i) => i.stock === 0).length;
  const totalValuation = products.reduce(
    (acc, i) => acc + (i.stock || 0) * (i.purchasePrice || 0),
    0
  );

  return (
    <div id="inventory-master-view" className="space-y-5">
      {toastMessage && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border backdrop-blur-md shadow-[0_12px_32px_rgba(32,40,58,0.16)] flex items-center gap-2.5 text-xs font-semibold ${
            toastType === 'success'
              ? 'bg-[#FFFFFF]/95 dark:bg-[#242C3E]/95 border-[#55AFA5]/40 text-[#278269] dark:text-[#70C6B8]'
              : toastType === 'error'
              ? 'bg-[#FFFFFF]/95 dark:bg-[#242C3E]/95 border-[#D14D58]/40 text-[#C43E4A] dark:text-[#F07882]'
              : 'bg-[#FFFFFF]/95 dark:bg-[#242C3E]/95 border-[#20283A]/12 dark:border-white/12 text-[#20283A] dark:text-[#F2F4FA]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".xlsx, .xls"
        className="hidden"
      />

      <PageHeader
        section="Catalog & Warehouse"
        title="Inventory & Product Master"
        subtitle="Single source of truth for pricing, margins, and real-time stock across quotations and invoices."
        badge={
          <StatusBadge
            variant={
              syncStatus === 'connected'
                ? 'success'
                : syncStatus === 'syncing'
                ? 'warning'
                : 'neutral'
            }
          >
            <span className="capitalize">{syncStatus}</span>
            {lastSyncedAt && (
              <span className="opacity-75 hidden sm:inline">• {lastSyncedAt}</span>
            )}
          </StatusBadge>
        }
        actions={
          <>
            <button
              id="btn-download-template"
              type="button"
              onClick={handleDownloadTemplate}
              className={corpSecondaryBtnClass}
              title="Download blank Excel spreadsheet template with required columns"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Template</span>
            </button>
            <button
              id="btn-import-excel"
              type="button"
              onClick={handleTriggerFileInput}
              className={corpSecondaryBtnClass}
              title="Import products from Excel (.xlsx, .xls)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Import Excel</span>
            </button>
            <button
              id="btn-stock-history"
              type="button"
              onClick={() => setHistoryModalOpen(true)}
              className={corpSecondaryBtnClass}
            >
              <History className="w-3.5 h-3.5" />
              <span>Logs</span>
            </button>
            <button
              id="btn-export-csv"
              type="button"
              onClick={handleExportCSV}
              className={corpSecondaryBtnClass}
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>
            <button
              id="btn-goto-purchases"
              type="button"
              onClick={() => setActiveTab('purchases')}
              className={corpSecondaryBtnClass}
            >
              <ShoppingCart className="w-3.5 h-3.5 text-[#6575D8] dark:text-[#929FFF]" />
              <span>Purchases</span>
            </button>
            <button
              id="btn-add-product"
              type="button"
              onClick={openAddModal}
              className={corpPrimaryBtnClass}
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </>
        }
      />

      {(lowStockCount > 0 || outOfStockCount > 0) && (
        <div className="px-4 py-3 rounded-2xl bg-[#FEF5E4]/85 dark:bg-[#E8B054]/12 border border-[#C98218]/25 dark:border-[#E8B054]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2.5 text-[#20283A] dark:text-[#F2F4FA]">
            <AlertTriangle className="w-4 h-4 text-[#B67312] dark:text-[#E8B054] shrink-0" />
            <span>
              <strong>Inventory Alert:</strong>{' '}
              <span className="font-semibold text-[#B67312] dark:text-[#E8B054]">
                {lowStockCount} items
              </span>{' '}
              are low on stock and{' '}
              <span className="font-semibold text-[#C43E4A] dark:text-[#F07882]">
                {outOfStockCount} items
              </span>{' '}
              are out of stock.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setStatusFilter(statusFilter === 'LowStock' ? 'ALL' : 'LowStock')
            }
            className={corpSecondaryBtnClass}
          >
            {statusFilter === 'LowStock' ? 'Show All' : 'Filter Low Stock'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Catalog Products"
          value={totalItemsCount}
          tone="indigo"
          icon={<Box className="w-4 h-4" />}
          subtext={`${activeItemsCount} active for billing`}
        />
        <KpiCard
          label="Low Stock Warnings"
          value={lowStockCount}
          tone="warning"
          icon={<AlertTriangle className="w-4 h-4" />}
          subtext="Below minimum buffer"
        />
        <KpiCard
          label="Out of Stock"
          value={outOfStockCount}
          tone="danger"
          icon={<X className="w-4 h-4" />}
          subtext="Needs replenishment"
        />
        <KpiCard
          label="Inventory Valuation"
          value={formatINR(totalValuation)}
          tone="success"
          icon={<TrendingUp className="w-4 h-4" />}
          subtext="At purchase rate"
        />
      </div>

      <FilterBar
        searchQuery={searchTerm}
        onSearchChange={(val) => {
          setSearchTerm(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search product / model, make, category, barcode..."
      >
        <select
          id="select-category-filter"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setCurrentPage(1);
          }}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="ALL">All Categories</option>
          <option value="VFD">VFD</option>
          <option value="Solar Panel">Solar Panel</option>
          <option value="Installation">Installation</option>
          <option value="Inverters">Inverters</option>
          <option value="Batteries">Batteries</option>
          <option value="Wires">Wires</option>
          <option value="Structure">Structure</option>
        </select>

        <select
          id="select-make-filter"
          value={makeFilter}
          onChange={(e) => {
            setMakeFilter(e.target.value);
            setCurrentPage(1);
          }}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="ALL">All Makes</option>
          {uniqueMakes.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          id="select-status-filter"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="ALL">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="LowStock">Low Stock</option>
          <option value="OutOfStock">Out of Stock</option>
        </select>

        <select
          id="select-sort-by"
          value={`${sortBy}-${sortOrder}`}
          onChange={(e) => {
            const [field, order] = e.target.value.split('-');
            setSortBy(field as any);
            setSortOrder(order as any);
          }}
          className={`${corpSelectClass} !w-auto text-xs py-2`}
        >
          <option value="updated-desc">Recently Updated</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="purchasePrice-asc">Purchase Price (Low to High)</option>
          <option value="purchasePrice-desc">Purchase Price (High to Low)</option>
          <option value="salePrice-asc">Sale Price (Low to High)</option>
          <option value="salePrice-desc">Sale Price (High to Low)</option>
          <option value="margin-desc">Margin (Highest %)</option>
          <option value="stock-desc">Stock (Highest)</option>
          <option value="stock-asc">Stock (Lowest)</option>
        </select>
      </FilterBar>

      {selectedProductIds.size > 0 && (
        <div className={`${corpSubtleClass} px-4 py-3 flex flex-wrap items-center justify-between gap-3`}>
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <StatusBadge variant="indigo">
              {selectedProductIds.size} Selected
            </StatusBadge>
            <span className="font-medium text-[#20283A] dark:text-[#F2F4FA]">
              {selectedProductIds.size === filteredProducts.length
                ? `All ${filteredProducts.length} filtered items selected`
                : `${selectedProductIds.size} of ${filteredProducts.length} items selected`}
            </span>
            {filteredProducts.length > selectedProductIds.size && (
              <button
                type="button"
                onClick={handleSelectAllFiltered}
                className="text-xs font-semibold text-[#6575D8] dark:text-[#929FFF] hover:underline cursor-pointer"
              >
                Select all {filteredProducts.length} items
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearSelection}
              className={corpSecondaryBtnClass}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setBulkDeleteModalOpen(true)}
              className={corpDangerBtnClass}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedProductIds.size})</span>
            </button>
          </div>
        </div>
      )}

      {/* Product Master Table (Desktop) */}
      <div className="hidden md:block">
        <div className={corpTableWrapClass}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className={corpTableHeadClass}>
                <tr>
                  <th className="p-3.5 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        paginatedProducts.length > 0 &&
                        paginatedProducts.every((p) => selectedProductIds.has(p.id))
                      }
                      onChange={handleToggleSelectAllOnPage}
                      className="w-4 h-4 rounded accent-[#6575D8] dark:accent-[#929FFF] cursor-pointer"
                      title="Select / deselect all visible on this page"
                    />
                  </th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Product Name / Model</th>
                  <th className="p-3.5">Make</th>
                  <th className="p-3.5 text-right">Purchase Price</th>
                  <th className="p-3.5 text-center">Margin</th>
                  <th className="p-3.5 text-right">Sale Price</th>
                  <th className="p-3.5 text-center">Stock</th>
                  <th className="p-3.5 text-center">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={10}>
                      <EmptyState
                        icon={<Box className="w-5 h-5" />}
                        title="No inventory records found"
                        description="Add products manually or import an Excel catalog spreadsheet."
                        action={
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={openAddModal}
                              className={corpPrimaryBtnClass}
                            >
                              Add Product
                            </button>
                            <button
                              type="button"
                              onClick={handleTriggerFileInput}
                              className={corpSecondaryBtnClass}
                            >
                              Import Excel
                            </button>
                          </div>
                        }
                      />
                    </td>
                  </tr>
                ) : paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={10}>
                      <EmptyState
                        compact
                        icon={<Box className="w-5 h-5" />}
                        title="No products match the current filters"
                      />
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map((p) => {
                    const isLow = p.stock > 0 && p.stock <= (p.minStockAlert || 5);
                    const isOut = p.stock === 0;
                    const isActive = p.status !== 'Inactive';
                    const isSelected = selectedProductIds.has(p.id);

                    return (
                      <tr
                        key={p.id}
                        className={`${corpTableRowClass} ${
                          isSelected
                            ? 'bg-[#E9EAFE]/55 dark:bg-[#929FFF]/12'
                            : !isActive
                            ? 'opacity-60'
                            : ''
                        }`}
                      >
                        <td className="p-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelectRow(p.id)}
                            className="w-4 h-4 rounded accent-[#6575D8] dark:accent-[#929FFF] cursor-pointer"
                          />
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          <StatusBadge variant="neutral">{p.category}</StatusBadge>
                        </td>

                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                              {p.productName || p.name}
                            </span>
                            {p.isDefaultProduct && (
                              <StatusBadge variant="indigo">Core</StatusBadge>
                            )}
                          </div>
                          {p.specifications && (
                            <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] truncate max-w-xs">
                              {p.specifications}
                            </p>
                          )}
                        </td>

                        <td className="p-3.5 whitespace-nowrap">
                          <StatusBadge variant="indigo">
                            {p.make || p.brand || 'UBSW'}
                          </StatusBadge>
                        </td>

                        <td className="p-3.5 text-right font-medium text-[#748096] dark:text-[#A2ABC0] whitespace-nowrap tabular-nums">
                          {formatINR(p.purchasePrice)}
                        </td>

                        <td className="p-3.5 text-center whitespace-nowrap tabular-nums font-medium text-[#20283A] dark:text-[#F2F4FA]">
                          {p.margin ?? 10}%
                        </td>

                        <td className="p-3.5 text-right font-semibold text-[#278269] dark:text-[#70C6B8] whitespace-nowrap tabular-nums">
                          {formatINR(p.salePrice)}
                        </td>

                        <td className="p-3.5 text-center whitespace-nowrap">
                          <span
                            className={`font-semibold tabular-nums ${
                              isOut
                                ? 'text-[#C43E4A] dark:text-[#F07882]'
                                : isLow
                                ? 'text-[#B67312] dark:text-[#E8B054]'
                                : 'text-[#20283A] dark:text-[#F2F4FA]'
                            }`}
                          >
                            {p.stock}
                          </span>{' '}
                          <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                            {p.unit || 'Nos'}
                          </span>
                        </td>

                        <td className="p-3.5 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(p)}
                            title="Click to toggle Active / Inactive"
                            className="cursor-pointer"
                          >
                            <StatusBadge
                              variant={
                                !isActive
                                  ? 'neutral'
                                  : isOut
                                  ? 'danger'
                                  : isLow
                                  ? 'warning'
                                  : 'success'
                              }
                            >
                              {isActive
                                ? isOut
                                  ? 'Out of Stock'
                                  : isLow
                                  ? 'Low Stock'
                                  : 'Active'
                                : 'Inactive'}
                            </StatusBadge>
                          </button>
                        </td>

                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openStockModal(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E9EDF5] dark:bg-[#1A2030] hover:bg-[#6575D8] hover:text-white dark:hover:bg-[#929FFF] dark:hover:text-[#141824] text-[#20283A] dark:text-[#F2F4FA] font-semibold text-[11px] border border-[#20283A]/10 dark:border-white/10 transition-colors cursor-pointer"
                              title="Adjust Stock Quantity"
                            >
                              <Layers className="w-3 h-3" />
                              <span>Stock</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProduct(p);
                                setViewModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-[#748096] hover:text-[#20283A] dark:text-[#A2ABC0] dark:hover:text-[#F2F4FA] hover:bg-[#E9EDF5] dark:hover:bg-[#2E3850] transition-colors cursor-pointer"
                              title="View Specifications"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="p-1.5 rounded-lg text-[#748096] hover:text-[#6575D8] dark:text-[#A2ABC0] dark:hover:text-[#929FFF] hover:bg-[#E9EAFE]/70 dark:hover:bg-[#929FFF]/15 transition-colors cursor-pointer"
                              title="Edit Master Product"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedProduct(p);
                                setDeleteModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-[#748096] hover:text-[#C43E4A] dark:text-[#A2ABC0] dark:hover:text-[#F07882] hover:bg-[#D14D58]/10 transition-colors cursor-pointer"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="px-4 py-3 bg-[#F3F5F9]/80 dark:bg-[#1A2030]/80 border-t border-[#20283A]/8 dark:border-white/10 flex items-center justify-between text-xs">
              <span className="text-[#748096] dark:text-[#A2ABC0] tabular-nums">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of{' '}
                {filteredProducts.length} products
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className={`${corpSecondaryBtnClass} !p-1.5`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className={`${corpSecondaryBtnClass} !p-1.5`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {paginatedProducts.length === 0 ? (
          <div className={corpCardClass}>
            <EmptyState
              compact
              icon={<Box className="w-5 h-5" />}
              title="No products found"
            />
          </div>
        ) : (
          paginatedProducts.map((p) => {
            const isLow = p.stock > 0 && p.stock <= (p.minStockAlert || 5);
            const isOut = p.stock === 0;
            const isActive = p.status !== 'Inactive';
            return (
              <div key={p.id} className={`${corpCardClass} p-4 space-y-3`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <StatusBadge variant="neutral">{p.category}</StatusBadge>
                      <StatusBadge variant="indigo">
                        {p.make || p.brand || 'UBSW'}
                      </StatusBadge>
                    </div>
                    <p className="text-sm font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                      {p.productName || p.name}
                    </p>
                  </div>
                  <StatusBadge
                    variant={
                      !isActive
                        ? 'neutral'
                        : isOut
                        ? 'danger'
                        : isLow
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {isActive
                      ? isOut
                        ? 'Out of Stock'
                        : isLow
                        ? 'Low Stock'
                        : 'Active'
                      : 'Inactive'}
                  </StatusBadge>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs tabular-nums pt-2 border-t border-[#20283A]/8 dark:border-white/10">
                  <div>
                    <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] block">
                      Purchase
                    </span>
                    <span className="font-medium">{formatINR(p.purchasePrice)}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] block">
                      Sale ({p.margin ?? 10}%)
                    </span>
                    <span className="font-semibold text-[#278269] dark:text-[#70C6B8]">
                      {formatINR(p.salePrice)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] block">
                      Stock
                    </span>
                    <span className="font-semibold">
                      {p.stock} {p.unit || 'Nos'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#20283A]/8 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => openStockModal(p)}
                    className={`${corpSecondaryBtnClass} !py-1.5 !px-2.5 text-xs`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Stock</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className={`${corpSecondaryBtnClass} !py-1.5 !px-2.5 text-xs`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                </div>
              </div>
            );
          })
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className={corpSecondaryBtnClass}
            >
              Previous
            </button>
            <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
              Page {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className={corpSecondaryBtnClass}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      <Modal
        isOpen={addModalOpen || editModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          setEditModalOpen(false);
        }}
        title={addModalOpen ? 'Add Master Product' : 'Edit Master Product'}
        subtitle="Configure purchase pricing, margin calculations, stock units, and make"
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setAddModalOpen(false);
                setEditModalOpen(false);
              }}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="product-master-form"
              disabled={isSubmitting}
              className={corpPrimaryBtnClass}
            >
              {isSubmitting
                ? 'Saving...'
                : addModalOpen
                ? 'Create Product'
                : 'Save Changes'}
            </button>
          </>
        }
      >
        <form
          id="product-master-form"
          onSubmit={addModalOpen ? handleAddSubmit : handleEditSubmit}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className={corpLabelClass}>Product Name / Model *</label>
              <input
                type="text"
                required
                value={formData.productName}
                onChange={(e) =>
                  setFormData({ ...formData, productName: e.target.value })
                }
                placeholder="e.g. INVT VFD 30 HP or UTL TOPCON 227W 12V"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Make / Brand *</label>
              <input
                type="text"
                required
                value={formData.make}
                onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                placeholder="e.g. INVT, UTL, UBSW"
                className={corpInputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={corpLabelClass}>Category *</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    category: e.target.value as InventoryCategory,
                  })
                }
                className={corpSelectClass}
              >
                {allCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Unit of Measure *</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className={corpSelectClass}
              >
                <option value="Nos">Nos (Number)</option>
                <option value="Pcs">Pcs (Pieces)</option>
                <option value="Set">Set</option>
                <option value="FT">FT (Feet)</option>
                <option value="Lot">Lot</option>
                <option value="Mtr">Mtr (Meters)</option>
                <option value="Kg">Kg</option>
                <option value="Box">Box</option>
              </select>
            </div>

            <div>
              <label className={corpLabelClass}>Product Status</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as 'Active' | 'Inactive',
                  })
                }
                className={corpSelectClass}
              >
                <option value="Active">Active (Available for Invoices)</option>
                <option value="Inactive">Inactive (Archived)</option>
              </select>
            </div>
          </div>

          <div className={`${corpSubtleClass} p-4 space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                <Percent className="w-4 h-4 text-[#6575D8] dark:text-[#929FFF]" />
                <span>Automated Real-Time Pricing Engine</span>
              </div>
              <button
                type="button"
                onClick={handleToggleAutoCalculate}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  formData.autoCalculateSalePrice
                    ? 'bg-[#278269] text-white border-[#278269]'
                    : 'bg-[#FFFFFF] dark:bg-[#242C3E] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/12 dark:border-white/12'
                }`}
              >
                {formData.autoCalculateSalePrice ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Auto-Calc On</span>
                  </>
                ) : (
                  <span>Manual Override</span>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={corpLabelClass}>Purchase Price (₹) *</label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  required
                  value={formData.purchasePrice}
                  onChange={(e) =>
                    handlePurchasePriceChange(Number(e.target.value))
                  }
                  className={`${corpInputClass} font-semibold tabular-nums`}
                />
              </div>
              <div>
                <label className={corpLabelClass}>Margin (%) *</label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  required
                  value={formData.margin}
                  onChange={(e) => handleMarginChange(Number(e.target.value))}
                  className={`${corpInputClass} font-semibold tabular-nums`}
                />
              </div>
              <div>
                <label className={corpLabelClass}>Sale Price (₹)</label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  required
                  value={formData.salePrice}
                  onChange={(e) => handleSalePriceChange(Number(e.target.value))}
                  className={`${corpInputClass} font-semibold tabular-nums text-[#278269] dark:text-[#70C6B8]`}
                />
              </div>
            </div>

            <div className="text-[11px] text-[#748096] dark:text-[#A2ABC0] flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#20283A]/10 dark:border-white/10">
              <span>
                Formula: <strong>Sale Price = Purchase Price × (1 + Margin / 100)</strong>
              </span>
              <span className="font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                Gross Profit: {formatINR(formData.salePrice - formData.purchasePrice)} /{' '}
                {formData.unit}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={corpLabelClass}>Current Stock Quantity</label>
              <input
                type="number"
                min={0}
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: Number(e.target.value) })
                }
                className={`${corpInputClass} font-semibold tabular-nums`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Minimum Stock Alert Threshold</label>
              <input
                type="number"
                min={1}
                value={formData.minStockAlert}
                onChange={(e) =>
                  setFormData({ ...formData, minStockAlert: Number(e.target.value) })
                }
                className={`${corpInputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Storage Location / Bin</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                placeholder="e.g. Main Warehouse A1"
                className={corpInputClass}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Supplier / Vendor</label>
              <input
                type="text"
                value={formData.supplier}
                onChange={(e) =>
                  setFormData({ ...formData, supplier: e.target.value })
                }
                placeholder="e.g. UTL Solar Energies"
                className={corpInputClass}
              />
            </div>
          </div>

          <div>
            <label className={corpLabelClass}>
              Product Specifications / Technical Description
            </label>
            <textarea
              rows={2}
              value={formData.specifications}
              onChange={(e) =>
                setFormData({ ...formData, specifications: e.target.value })
              }
              placeholder="e.g. 25HP heavy-duty pump controller, 3-phase IP54 enclosure"
              className={corpInputClass}
            />
          </div>
        </form>
      </Modal>

      {/* QUICK STOCK ADJUSTMENT MODAL */}
      <Modal
        isOpen={stockModalOpen && Boolean(selectedProduct)}
        onClose={() => setStockModalOpen(false)}
        title="Quick Stock Adjustment"
        subtitle={selectedProduct?.productName}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setStockModalOpen(false)}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="stock-adjust-form"
              disabled={isSubmitting}
              className={corpPrimaryBtnClass}
            >
              {isSubmitting ? 'Updating...' : 'Commit Stock Movement'}
            </button>
          </>
        }
      >
        {selectedProduct && (
          <form
            id="stock-adjust-form"
            onSubmit={handleStockAdjustSubmit}
            className="space-y-4"
          >
            <div className={`${corpSubtleClass} p-3.5 flex items-center justify-between`}>
              <div>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Current Stock
                </p>
                <p className="text-lg font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                  {selectedProduct.stock} {selectedProduct.unit}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Sale Price
                </p>
                <p className="text-lg font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                  {formatINR(selectedProduct.salePrice)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStockLogType('Stock In')}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  stockLogType === 'Stock In'
                    ? 'bg-[#278269] text-white border-[#278269]'
                    : 'bg-[#FFFFFF] dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/12 dark:border-white/12'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>Stock In (+)</span>
              </button>
              <button
                type="button"
                onClick={() => setStockLogType('Stock Out')}
                className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  stockLogType === 'Stock Out'
                    ? 'bg-[#D14D58] text-white border-[#D14D58]'
                    : 'bg-[#FFFFFF] dark:bg-[#1A2030] text-[#748096] dark:text-[#A2ABC0] border-[#20283A]/12 dark:border-white/12'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Stock Out (-)</span>
              </button>
            </div>

            <div>
              <label className={corpLabelClass}>
                Adjustment Quantity ({selectedProduct.unit}) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                className={`${corpInputClass} font-semibold tabular-nums`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>
                Reference / PO / Invoice Number
              </label>
              <input
                type="text"
                required
                value={stockRefNo}
                onChange={(e) => setStockRefNo(e.target.value)}
                className={`${corpInputClass} font-mono`}
              />
            </div>

            <div>
              <label className={corpLabelClass}>Reason / Notes</label>
              <textarea
                rows={2}
                value={stockNotes}
                onChange={(e) => setStockNotes(e.target.value)}
                className={corpInputClass}
              />
            </div>
          </form>
        )}
      </Modal>

      {/* VIEW PRODUCT SPECIFICATIONS MODAL */}
      <Modal
        isOpen={viewModalOpen && Boolean(selectedProduct)}
        onClose={() => setViewModalOpen(false)}
        title={selectedProduct?.productName || 'Product Specifications'}
        subtitle={selectedProduct?.category}
        maxWidthClass="max-w-lg"
        footer={
          selectedProduct && (
            <>
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className={corpSecondaryBtnClass}
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewModalOpen(false);
                  openEditModal(selectedProduct);
                }}
                className={corpPrimaryBtnClass}
              >
                Edit Product
              </button>
            </>
          )
        }
      >
        {selectedProduct && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className={`${corpSubtleClass} p-3`}>
                <p className="text-[#748096] dark:text-[#A2ABC0] text-[11px]">
                  Make / Brand
                </p>
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] text-sm mt-0.5">
                  {selectedProduct.make}
                </p>
              </div>
              <div className={`${corpSubtleClass} p-3`}>
                <p className="text-[#748096] dark:text-[#A2ABC0] text-[11px]">
                  Product Code / SKU
                </p>
                <p className="font-mono font-semibold text-[#6575D8] dark:text-[#929FFF] mt-0.5">
                  {selectedProduct.id}
                </p>
              </div>
            </div>

            <div className={`${corpSubtleClass} p-4 space-y-2`}>
              <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                Commercial Pricing Details
              </p>
              <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                <span>Purchase Price:</span>
                <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] tabular-nums">
                  {formatINR(selectedProduct.purchasePrice)}
                </span>
              </div>
              <div className="flex justify-between text-[#748096] dark:text-[#A2ABC0]">
                <span>Applied Margin:</span>
                <span className="font-semibold text-[#278269] dark:text-[#70C6B8]">
                  {selectedProduct.margin ?? 10}%
                </span>
              </div>
              <div className="flex justify-between font-semibold text-sm text-[#278269] dark:text-[#70C6B8] pt-2 border-t border-[#20283A]/10 dark:border-white/10 tabular-nums">
                <span>Selling / Invoice Rate:</span>
                <span>{formatINR(selectedProduct.salePrice)}</span>
              </div>
            </div>

            {selectedProduct.specifications && (
              <div className="space-y-1">
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  Technical Specifications
                </p>
                <p className={`${corpSubtleClass} p-3 text-[#748096] dark:text-[#A2ABC0] leading-relaxed`}>
                  {selectedProduct.specifications}
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Warehouse Location
                </p>
                <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedProduct.location || 'Warehouse Main'}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                  Barcode / SKU
                </p>
                <p className="font-mono font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                  {selectedProduct.barcode || 'N/A'}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* DELETE CONFIRMATION MODAL (SINGLE) */}
      <Modal
        isOpen={deleteModalOpen && Boolean(selectedProduct)}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Product?"
        maxWidthClass="max-w-sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(false)}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleDeleteConfirm}
              className={corpDangerBtnClass}
            >
              {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </>
        }
      >
        {selectedProduct && (
          <p className="text-xs text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
            Are you sure you want to permanently delete{' '}
            <strong className="text-[#20283A] dark:text-[#F2F4FA]">
              {selectedProduct.productName}
            </strong>{' '}
            ({selectedProduct.id}) from Firestore?
          </p>
        )}
      </Modal>

      {/* BULK DELETE CONFIRMATION MODAL */}
      <Modal
        isOpen={bulkDeleteModalOpen && selectedProductIds.size > 0}
        onClose={() => setBulkDeleteModalOpen(false)}
        title={`Delete ${selectedProductIds.size} Selected ${
          selectedProductIds.size === 1 ? 'Product' : 'Products'
        }?`}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setBulkDeleteModalOpen(false)}
              className={corpSecondaryBtnClass}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleBulkDeleteConfirm}
              className={corpDangerBtnClass}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>
                {isSubmitting
                  ? 'Deleting...'
                  : `Delete ${selectedProductIds.size} Items`}
              </span>
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <p className="text-[#748096] dark:text-[#A2ABC0] leading-relaxed">
            Are you sure you want to permanently delete{' '}
            <strong>{selectedProductIds.size}</strong> inventory records? This
            action cannot be undone.
          </p>
          <div className={`${corpSubtleClass} max-h-40 overflow-y-auto p-3 divide-y divide-[#20283A]/8 dark:divide-white/10`}>
            {products
              .filter((p) => selectedProductIds.has(p.id))
              .slice(0, 6)
              .map((p) => (
                <div
                  key={p.id}
                  className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <span className="font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                    {p.productName || p.name}
                  </span>
                  <span className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-mono shrink-0">
                    {p.category} | {formatINR(p.salePrice)}
                  </span>
                </div>
              ))}
            {selectedProductIds.size > 6 && (
              <p className="py-1.5 text-center text-[11px] text-[#748096] dark:text-[#A2ABC0] italic">
                ...and {selectedProductIds.size - 6} more items
              </p>
            )}
          </div>
        </div>
      </Modal>

      {/* STOCK MOVEMENT HISTORY MODAL */}
      <Modal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        title="Stock Movement Audit Logs"
        subtitle="History of material shipments, dispatches, and manual adjustments"
        maxWidthClass="max-w-2xl"
      >
        {stockLogs.length === 0 ? (
          <EmptyState
            compact
            icon={<History className="w-5 h-5" />}
            title="No stock movements recorded yet"
          />
        ) : (
          <div className="space-y-2.5 max-h-[65vh] overflow-y-auto">
            {stockLogs.map((log) => (
              <div
                key={log.id}
                className={`${corpSubtleClass} p-3.5 flex items-center justify-between gap-3 text-xs`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
                      log.type === 'Stock In'
                        ? 'bg-[#E3F3F0] dark:bg-[#70C6B8]/15 text-[#278269] dark:text-[#70C6B8] border-[#55AFA5]/30'
                        : 'bg-[#FDECEE] dark:bg-[#F07882]/15 text-[#C43E4A] dark:text-[#F07882] border-[#D14D58]/25'
                    }`}
                  >
                    {log.type === 'Stock In' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-[#20283A] dark:text-[#F2F4FA] truncate">
                      {log.itemName}
                    </p>
                    <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0]">
                      Ref: {log.refNo} • {log.notes || 'Routine stock movement'}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p
                    className={`font-semibold text-sm tabular-nums ${
                      log.type === 'Stock In' ? 'text-[#278269] dark:text-[#70C6B8]' : 'text-[#C43E4A] dark:text-[#F07882]'
                    }`}
                  >
                    {log.type === 'Stock In' ? '+' : '-'}
                    {log.quantity}
                  </p>
                  <p className="text-[11px] text-[#748096] dark:text-[#A2ABC0] font-mono">
                    {log.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* EXCEL IMPORT PREVIEW & VALIDATION MODAL */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => {
          setImportModalOpen(false);
          setPendingImportRows([]);
          setImportValidationErrors([]);
          setImportError(null);
        }}
        title="Import Excel Catalog"
        subtitle="Validate headers, verify item rows, and synchronize with Firestore"
        maxWidthClass="max-w-4xl"
        footer={
          <div className="w-full flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className={corpSecondaryBtnClass}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Template</span>
            </button>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setImportModalOpen(false);
                  setPendingImportRows([]);
                  setImportValidationErrors([]);
                  setImportError(null);
                }}
                className={corpSecondaryBtnClass}
              >
                Cancel
              </button>
              {pendingImportRows.length > 0 && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmImport}
                  className={corpPrimaryBtnClass}
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? 'Importing...'
                      : `Import ${pendingImportRows.length} Products`}
                  </span>
                </button>
              )}
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          {importError && (
            <div className="p-4 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 text-[#C43E4A] dark:text-[#F07882] text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Excel Import Failed</span>
              </div>
              <p>{importError}</p>
            </div>
          )}

          {importValidationErrors.length > 0 && (
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-[#D14D58]/10 border border-[#D14D58]/25 flex items-center justify-between text-xs font-semibold text-[#C43E4A] dark:text-[#F07882]">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Validation Errors ({importValidationErrors.length} issues found)
                  </span>
                </div>
                <span className="text-[11px] font-normal">
                  Fix rows and re-upload
                </span>
              </div>
              <div
                className={`${corpSubtleClass} max-h-56 overflow-y-auto p-3 text-xs text-[#C43E4A] dark:text-[#F07882] space-y-1 font-mono`}
              >
                {importValidationErrors.map((err, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span>•</span>
                    <span>{err}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pendingImportRows.length > 0 && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#E3F3F0] dark:bg-[#70C6B8]/15 border border-[#55AFA5]/30 flex items-center justify-between text-xs text-[#278269] dark:text-[#70C6B8] font-semibold">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Ready to Import {pendingImportRows.length} Products</span>
                </div>
                <span className="text-[11px] font-normal">
                  All rows validated
                </span>
              </div>

              <div className={`${corpTableWrapClass} max-h-72 overflow-y-auto`}>
                <table className="w-full text-left text-xs border-collapse">
                  <thead className={`${corpTableHeadClass} sticky top-0`}>
                    <tr>
                      <th className="p-2.5">Category</th>
                      <th className="p-2.5">Product Name / Model</th>
                      <th className="p-2.5">Make</th>
                      <th className="p-2.5 text-right">Price</th>
                      <th className="p-2.5 text-center">Margin</th>
                      <th className="p-2.5 text-right">Sale Price</th>
                      <th className="p-2.5 text-center">GST</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingImportRows.map((item, idx) => (
                      <tr key={idx} className={corpTableRowClass}>
                        <td className="p-2.5 font-medium">{item.category}</td>
                        <td className="p-2.5 font-semibold text-[#20283A] dark:text-[#F2F4FA]">
                          {item.productName}
                        </td>
                        <td className="p-2.5 text-[#748096] dark:text-[#A2ABC0]">
                          {item.make}
                        </td>
                        <td className="p-2.5 text-right font-mono font-semibold tabular-nums">
                          ₹{Number(item.purchasePrice || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="p-2.5 text-center font-mono text-[#278269] dark:text-[#70C6B8] font-semibold">
                          {item.margin}%
                        </td>
                        <td className="p-2.5 text-right font-mono font-semibold text-[#278269] dark:text-[#70C6B8] tabular-nums">
                          ₹{Number(item.salePrice || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="p-2.5 text-center font-mono">
                          {item.gst || `${item.gstPercent}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
