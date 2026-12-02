'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { formatPrice } from '@/lib/formatPrice';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  ImagePlus,
  Sparkles,
  X,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Bold,
  List,
  ListOrdered,
  Table as TableIcon,
  Eye,
  Layers
} from 'lucide-react';
import Toast from '@/components/Toast';

const MAX_IMAGES = 8;
const NAV_STORAGE_KEY = 'ventora_nav_config_v1';
const SUBCATS_STORAGE_KEY = 'ventora_custom_subcategories_v1';

const DEFAULT_SUBS_BY_CATEGORY = {
  men: [
    'Half Sleeve T-shirt',
    'Full Sleeve T-shirt',
    'Polo T-shirt',
    'Shirt',
    'Panjabi',
    'Hoodie',
    'Jacket',
    'Sweatshirt',
    'Comfy Trouser',
    'Sports Trouser',
    'Jeans',
    'Joggers',
    'Cargo Pants',
    'Chino Pants',
    'Shorts',
    'Pajama',
    'Face Mask',
    'Underwear',
    'Socks',
    'Wallet',
    'Belt',
    'Cap'
  ],
  women: ['Kurtis', 'Tops', 'Dresses', 'Scarves', 'Cardigans'],
  accessories: ['Face Mask', 'Socks', 'Wallet', 'Belt', 'Cap', 'Sunglasses']
};

const normalizeKey = text =>
  String(text || '')
    .trim()
    .toLowerCase();

const getCategorySubSections = (
  categoryName,
  categoryId,
  navConfig,
  customSubs
) => {
  const catLower = normalizeKey(categoryName);
  if (!catLower && !categoryId) return [];

  const result = [];
  const addUnique = title => {
    const clean = String(title || '').trim();
    if (
      clean &&
      !result.some(existing => normalizeKey(existing) === normalizeKey(clean))
    ) {
      result.push(clean);
    }
  };

  // 1. From Nav Config (groups[].items[] & subItems[]) matching the selected category label
  const topLinks = Array.isArray(navConfig?.topLinks) ? navConfig.topLinks : [];
  topLinks.forEach(link => {
    const linkLabelLower = normalizeKey(link?.label);
    const linkHref = String(link?.href || '').toLowerCase();
    const matchesCategory =
      (catLower && linkLabelLower === catLower) ||
      (catLower && linkHref.includes(`category=${encodeURIComponent(categoryName).toLowerCase()}`));

    if (matchesCategory) {
      (link?.groups || []).forEach(grp => {
        (grp?.items || []).forEach(item => addUnique(item?.title || item?.label));
      });
      (link?.subItems || []).forEach(sub => addUnique(sub?.title || sub?.label));
    }
  });

  // 2. From Custom Sub-categories created in Admin Categories matching selected category
  (Array.isArray(customSubs) ? customSubs : []).forEach(sub => {
    const matchesById = categoryId && String(sub?.parentId || '') === String(categoryId);
    const matchesByName = catLower && normalizeKey(sub?.parentName) === catLower;
    if (matchesById || matchesByName) {
      addUnique(sub?.name);
    }
  });

  // 3. Fallback defaults only if selected category matches known default category keys
  if (result.length === 0 && DEFAULT_SUBS_BY_CATEGORY[catLower]) {
    DEFAULT_SUBS_BY_CATEGORY[catLower].forEach(addUnique);
  }

  return result;
};

const slugify = text =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

const generateSkuCode = (name = '', brand = 'VNT') => {
  const brandCode =
    String(brand || 'VNT')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 3) || 'VNT';
  const nameWords = String(name || 'PRD')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const nameCode =
    nameWords
      .slice(0, 2)
      .map(w =>
        w
          .replace(/[^a-zA-Z0-9]/g, '')
          .charAt(0)
          .toUpperCase()
      )
      .join('')
      .padEnd(2, 'X') || 'PR';
  const randNum = Math.floor(100 + Math.random() * 900);
  return `${brandCode}-${nameCode}-${randNum}`;
};

const stripHtml = html =>
  String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function sanitizeEditorHtml(rawHtml = '') {
  if (typeof window === 'undefined') return String(rawHtml || '');

  const container = document.createElement('div');
  container.innerHTML = String(rawHtml || '');

  const allowedTags = new Set([
    'P',
    'BR',
    'B',
    'STRONG',
    'I',
    'EM',
    'U',
    'UL',
    'OL',
    'LI',
    'TABLE',
    'THEAD',
    'TBODY',
    'TR',
    'TH',
    'TD'
  ]);

  const cleanNode = node => {
    if (node.nodeType === Node.TEXT_NODE) return;

    if (node.nodeType !== Node.ELEMENT_NODE) {
      node.remove();
      return;
    }

    const tagName = node.tagName.toUpperCase();

    if (!allowedTags.has(tagName)) {
      const parent = node.parentNode;
      if (!parent) return;

      const needsBreak = [
        'DIV',
        'SECTION',
        'ARTICLE',
        'HEADER',
        'BLOCKQUOTE'
      ].includes(tagName);
      Array.from(node.childNodes).forEach(child => {
        cleanNode(child);
        parent.insertBefore(child, node);
      });
      if (needsBreak) {
        parent.insertBefore(document.createElement('br'), node);
      }
      parent.removeChild(node);
      return;
    }

    Array.from(node.attributes).forEach(attr => {
      const attrName = attr.name.toLowerCase();
      const keepAttr =
        (tagName === 'TD' || tagName === 'TH') &&
        (attrName === 'colspan' || attrName === 'rowspan');
      if (!keepAttr) {
        node.removeAttribute(attr.name);
      }
    });

    Array.from(node.childNodes).forEach(cleanNode);
  };

  Array.from(container.childNodes).forEach(cleanNode);
  return container.innerHTML.trim();
}

const compressImageFile = (file, maxWidth = 900, quality = 0.72) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = event => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(event.target?.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

function TagChipInput({
  label,
  tags,
  onChange,
  placeholder,
  badgeStyle = 'default'
}) {
  const [inputVal, setInputVal] = useState('');

  const addTag = raw => {
    const parts = String(raw || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    const existingLower = new Set(tags.map(t => t.toLowerCase()));
    const next = [...tags];
    parts.forEach(item => {
      if (!existingLower.has(item.toLowerCase())) {
        existingLower.add(item.toLowerCase());
        next.push(item);
      }
    });
    onChange(next);
    setInputVal('');
  };

  const removeTag = idx => {
    onChange(tags.filter((_, i) => i !== idx));
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === 'Backspace' && !inputVal && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#30251f]">
        {label}
      </label>
      <div className="min-h-[44px] w-full px-2.5 py-1.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] focus-within:bg-white focus-within:border-[#a93226] flex flex-wrap items-center gap-1.5">
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
              badgeStyle === 'color'
                ? 'bg-[#30251f] text-[#f5eee4]'
                : badgeStyle === 'tag'
                  ? 'bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9]'
                  : 'bg-[#faf6f0] text-[#30251f] border border-[#e6d7c3]'
            }`}
          >
            <span>{tag}</span>
            <button
              type="button"
              onClick={() => removeTag(idx)}
              aria-label={`Remove ${tag}`}
              className="hover:text-[#a93226] leading-none"
            >
              ×
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            if (inputVal.trim()) addTag(inputVal);
          }}
          placeholder={tags.length === 0 ? placeholder : 'Type & Enter...'}
          className="flex-1 min-w-[110px] bg-transparent text-sm text-[#30251f] outline-none py-1 px-1"
        />
      </div>
      <p className="text-[11px] text-[#7c675a]">
        Press <span className="font-semibold">Enter</span> or{' '}
        <span className="font-semibold">,</span> to add
      </p>
    </div>
  );
}

function RichDescriptionEditor({ value, onChange }) {
  const editorRef = useRef(null);
  const isInternalChange = useRef(false);

  useEffect(() => {
    if (!editorRef.current) return;
    if (isInternalChange.current) {
      isInternalChange.current = false;
      return;
    }
    if (editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const execCmd = command => {
    editorRef.current?.focus();
    document.execCommand(command, false, null);
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(sanitizeEditorHtml(editorRef.current.innerHTML));
    }
  };

  const insertSizeChart = () => {
    editorRef.current?.focus();
    const chartHtml = `<div class="my-2 overflow-x-auto"><table border="1" cellpadding="6" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:12px;"><thead><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr></thead><tbody><tr><td>S</td><td>38</td><td>27</td></tr><tr><td>M</td><td>40</td><td>28</td></tr><tr><td>L</td><td>42</td><td>29</td></tr><tr><td>XL</td><td>44</td><td>30</td></tr></tbody></table></div><p><br/></p>`;
    document.execCommand('insertHTML', false, chartHtml);
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(sanitizeEditorHtml(editorRef.current.innerHTML));
    }
  };

  const handlePaste = e => {
    e.preventDefault();
    const clipboardData = e.clipboardData || window.clipboardData;
    const htmlData = clipboardData?.getData('text/html');
    const textData = clipboardData?.getData('text/plain') || '';

    const cleanContent = htmlData
      ? sanitizeEditorHtml(htmlData)
      : textData
          .split(/\n+/)
          .filter(line => line.trim())
          .map(line => `<p>${line.trim()}</p>`)
          .join('');

    document.execCommand('insertHTML', false, cleanContent);
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(sanitizeEditorHtml(editorRef.current.innerHTML));
    }
  };

  const handleInput = () => {
    if (!editorRef.current) return;
    isInternalChange.current = true;
    onChange(editorRef.current.innerHTML);
  };

  return (
    <div className="border border-[#decbb3] rounded-2xl overflow-hidden bg-[#faf9f7] focus-within:bg-white focus-within:border-[#a93226]">
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-[#faf6f0] border-b border-[#e6d7c3]">
        <button
          type="button"
          onClick={() => execCmd('bold')}
          title="Bold"
          className="p-1.5 rounded-lg text-[#30251f] hover:bg-white border border-transparent hover:border-[#e6d7c3]"
        >
          <Bold size={15} />
        </button>
        <button
          type="button"
          onClick={() => execCmd('insertUnorderedList')}
          title="Bullet List"
          className="p-1.5 rounded-lg text-[#30251f] hover:bg-white border border-transparent hover:border-[#e6d7c3]"
        >
          <List size={15} />
        </button>
        <button
          type="button"
          onClick={() => execCmd('insertOrderedList')}
          title="Numbered List"
          className="p-1.5 rounded-lg text-[#30251f] hover:bg-white border border-transparent hover:border-[#e6d7c3]"
        >
          <ListOrdered size={15} />
        </button>
        <button
          type="button"
          onClick={insertSizeChart}
          title="Insert Size Chart"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] hover:bg-[#fbe5e1] text-[11px] font-bold"
        >
          <TableIcon size={13} /> Size Chart
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onPaste={handlePaste}
        data-placeholder="Write fabric details, fit notes, care instructions, or insert a size chart..."
        className="min-h-[130px] max-h-[280px] overflow-y-auto px-4 py-3 text-sm text-[#30251f] outline-none [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-[#decbb3] [&_th]:bg-[#faf6f0] [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-[#e6d7c3] [&_td]:px-2.5 [&_td]:py-1.5 empty:before:content-[attr(data-placeholder)] empty:before:text-[#9c897c]"
      />
    </div>
  );
}

export default function AddProductPage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [navConfig, setNavConfig] = useState(null);
  const [customSubs, setCustomSubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [toastType, setToastType] = useState('success');

  const [seoOpen, setSeoOpen] = useState(false);
  const [seoSlugEdited, setSeoSlugEdited] = useState(false);
  const [seoTitleEdited, setSeoTitleEdited] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    wholesalePrice: '',
    category: '',
    subCategory: '',
    exclusiveToShop: false,
    brand: 'Ventora',
    sku: '',
    stock: '10',
    status: 'active',
    isFeatured: false,
    tags: [],
    seoTitle: '',
    seoSlug: '',
    seoDescription: '',
    images: [''],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Espresso', 'Sand', 'Crimson']
  });

  const [variantMatrix, setVariantMatrix] = useState({});

  const triggerToast = (msg, type = 'success') => {
    setToastMsg(msg);
    setToastType(type);
    setShowToast(true);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data?.success) {
          setCategories(res.data.categories || []);
          if (res.data.categories?.length > 0) {
            setFormData(prev => ({
              ...prev,
              category: prev.category || res.data.categories[0]._id
            }));
          }
        }
      } catch {
        setCategories([]);
      }
    };
    fetchCategories();

    const syncTaxonomySources = () => {
      try {
        const rawNav = localStorage.getItem(NAV_STORAGE_KEY);
        setNavConfig(rawNav ? JSON.parse(rawNav) : null);
      } catch {
        setNavConfig(null);
      }
      try {
        const rawSubs = localStorage.getItem(SUBCATS_STORAGE_KEY);
        const parsedSubs = rawSubs ? JSON.parse(rawSubs) : [];
        setCustomSubs(Array.isArray(parsedSubs) ? parsedSubs : []);
      } catch {
        setCustomSubs([]);
      }
    };

    syncTaxonomySources();
    window.addEventListener('ventora-nav-updated', syncTaxonomySources);
    window.addEventListener('storage', syncTaxonomySources);

    return () => {
      window.removeEventListener('ventora-nav-updated', syncTaxonomySources);
      window.removeEventListener('storage', syncTaxonomySources);
    };
  }, []);

  const selectedCategoryObj = useMemo(
    () => categories.find(c => String(c._id) === String(formData.category)) || null,
    [categories, formData.category]
  );

  const selectedCategoryName = selectedCategoryObj?.name || '';

  const categorySubSections = useMemo(
    () =>
      getCategorySubSections(
        selectedCategoryName,
        formData.category,
        navConfig,
        customSubs
      ),
    [selectedCategoryName, formData.category, navConfig, customSubs]
  );

  const handleCategoryChange = e => {
    const nextCategoryId = e.target.value;
    const nextCatObj =
      categories.find(c => String(c._id) === String(nextCategoryId)) || null;
    const nextCategoryName = nextCatObj?.name || '';
    const nextAllowedSubs = getCategorySubSections(
      nextCategoryName,
      nextCategoryId,
      navConfig,
      customSubs
    );

    setFormData(prev => {
      const currentSubLower = normalizeKey(prev.subCategory);
      const keepSub =
        currentSubLower &&
        nextAllowedSubs.some(sub => normalizeKey(sub) === currentSubLower);
      return {
        ...prev,
        category: nextCategoryId,
        subCategory: keepSub ? prev.subCategory : ''
      };
    });
  };

  const handleNameChange = value => {
    setFormData(prev => {
      const nextSlug = seoSlugEdited ? prev.seoSlug : slugify(value);
      const nextSeoTitle = seoTitleEdited
        ? prev.seoTitle
        : value.trim()
          ? `${value.trim()} | ${prev.brand || 'Ventora'}`
          : '';
      return {
        ...prev,
        name: value,
        seoSlug: nextSlug,
        seoTitle: nextSeoTitle
      };
    });
  };

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    if (name === 'category') {
      handleCategoryChange(e);
      return;
    }
    if (name === 'name') {
      handleNameChange(value);
      return;
    }
    if (name === 'seoSlug') {
      setSeoSlugEdited(true);
    }
    if (name === 'seoTitle') {
      setSeoTitleEdited(true);
    }
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleGenerateSku = () => {
    const code = generateSkuCode(formData.name, formData.brand);
    setFormData(prev => ({ ...prev, sku: code }));
  };

  const variantRows = useMemo(() => {
    const sizeList = formData.sizes.length > 0 ? formData.sizes : ['Default'];
    const colorList =
      formData.colors.length > 0 ? formData.colors : ['Default'];
    const baseSku =
      formData.sku.trim() || generateSkuCode(formData.name, formData.brand);
    const defaultPerVariantStock = Math.max(
      0,
      Math.floor(
        (Number(formData.stock) || 0) / (sizeList.length * colorList.length)
      )
    );

    const rows = [];
    sizeList.forEach(size => {
      colorList.forEach(color => {
        const key = `${size}__${color}`;
        const saved = variantMatrix[key];
        const autoSku = `${baseSku}-${slugify(size).toUpperCase() || 'STD'}-${
          slugify(color).toUpperCase().slice(0, 3) || 'CLR'
        }`;
        rows.push({
          key,
          size,
          color,
          stock:
            saved?.stock !== undefined ? saved.stock : defaultPerVariantStock,
          sku: saved?.sku !== undefined ? saved.sku : autoSku
        });
      });
    });
    return rows;
  }, [
    formData.sizes,
    formData.colors,
    formData.sku,
    formData.name,
    formData.brand,
    formData.stock,
    variantMatrix
  ]);

  const showVariantTable =
    formData.sizes.length > 0 || formData.colors.length > 0;

  const handleVariantFieldChange = (row, field, val) => {
    const baseSku =
      formData.sku.trim() || generateSkuCode(formData.name, formData.brand);
    const autoSku = `${baseSku}-${slugify(row.size).toUpperCase() || 'STD'}-${
      slugify(row.color).toUpperCase().slice(0, 3) || 'CLR'
    }`;

    setVariantMatrix(prev => {
      const current = prev[row.key] || {
        stock: row.stock,
        sku: row.sku || autoSku
      };
      const next = {
        ...prev,
        [row.key]: {
          ...current,
          [field]: field === 'stock' ? Math.max(0, Number(val) || 0) : val
        }
      };

      if (field === 'stock') {
        const totalStock = Object.values(next).reduce(
          (sum, item) => sum + (Number(item?.stock) || 0),
          0
        );
        setFormData(f => ({ ...f, stock: String(totalStock) }));
      }
      return next;
    });
  };

  const pricingStats = useMemo(() => {
    const regular = Number(formData.price) || 0;
    const sale = Number(formData.discountPrice) || 0;
    const wholesale = Number(formData.wholesalePrice) || 0;

    const effectivePrice = sale > 0 && sale < regular ? sale : regular;
    const discountPercent =
      regular > 0 && sale > 0 && sale < regular
        ? Math.round(((regular - sale) / regular) * 100)
        : 0;

    const profitAmount = wholesale > 0 ? effectivePrice - wholesale : null;
    const marginPercent =
      wholesale > 0 && effectivePrice > 0
        ? Math.round(((effectivePrice - wholesale) / effectivePrice) * 100)
        : null;

    return {
      regular,
      sale,
      wholesale,
      effectivePrice,
      discountPercent,
      profitAmount,
      marginPercent
    };
  }, [formData.price, formData.discountPrice, formData.wholesalePrice]);

  const handleImageUrlChange = (index, value) => {
    const nextImages = [...formData.images];
    nextImages[index] = value;
    setFormData(prev => ({ ...prev, images: nextImages }));
  };

  const addImageSlot = () => {
    setFormData(prev => {
      if (prev.images.length >= MAX_IMAGES) return prev;
      return { ...prev, images: [...prev.images, ''] };
    });
  };

  const removeImageSlot = index => {
    setFormData(prev => {
      if (prev.images.length <= 1) return { ...prev, images: [''] };
      return {
        ...prev,
        images: prev.images.filter((_, idx) => idx !== index)
      };
    });
  };

  const handleLocalFilesUpload = async e => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      const existingNonEmpty = formData.images.filter(img => img.trim() !== '');
      const remainingSlots = MAX_IMAGES - existingNonEmpty.length;

      if (remainingSlots <= 0) {
        triggerToast(
          `Maximum ${MAX_IMAGES} images allowed per product`,
          'error'
        );
        return;
      }

      const selectedFiles = files.slice(0, remainingSlots);
      const compressedUrls = await Promise.all(
        selectedFiles.map(file => compressImageFile(file))
      );
      const cleanUrls = compressedUrls.filter(Boolean);
      const merged = [...existingNonEmpty, ...cleanUrls];

      setFormData(prev => ({
        ...prev,
        images: merged.length > 0 ? merged : ['']
      }));

      triggerToast(
        files.length > remainingSlots
          ? `Added ${cleanUrls.length} image(s) (limit ${MAX_IMAGES})`
          : `${cleanUrls.length} local image(s) added`,
        'success'
      );
    } catch {
      triggerToast('Failed to process selected image(s)', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const cleanedDescription = sanitizeEditorHtml(formData.description);
    if (!stripHtml(cleanedDescription)) {
      triggerToast('Please enter a product description', 'error');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const cleanSubCategory = formData.subCategory.trim();
      const totalStock = showVariantTable
        ? variantRows.reduce((sum, r) => sum + (Number(r.stock) || 0), 0)
        : Number(formData.stock) || 0;

      const variantsPayload = showVariantTable
        ? variantRows.map(r => ({
            size: r.size,
            color: r.color,
            stock: Number(r.stock) || 0,
            sku: r.sku
          }))
        : [];

      const payload = {
        ...formData,
        description: cleanedDescription,
        subCategory: cleanSubCategory,
        exclusiveToShop: Boolean(formData.exclusiveToShop),
        price: Number(formData.price),
        discountPrice: Number(formData.discountPrice) || 0,
        wholesalePrice: Number(formData.wholesalePrice) || 0,
        stock: totalStock,
        variants: variantsPayload,
        images: formData.images.filter(img => img.trim() !== ''),
        sizes: formData.sizes,
        colors: formData.colors,
        tags: formData.tags,
        seoSlug: formData.seoSlug || slugify(formData.name),
        seoTitle:
          formData.seoTitle ||
          `${formData.name} | ${formData.brand || 'Ventora'}`
      };

      const { data } = await api.post('/products', payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      const createdId = data?.product?._id || data?._id;
      if (createdId) {
        try {
          const savedFeatured = JSON.parse(
            localStorage.getItem('ventora_featured_products') || '{}'
          );
          savedFeatured[createdId] = Boolean(formData.isFeatured);
          localStorage.setItem(
            'ventora_featured_products',
            JSON.stringify(savedFeatured)
          );
        } catch {
          // ignore storage error
        }
      }

      triggerToast('Product published successfully!', 'success');
      setTimeout(() => router.push('/admin/products'), 1100);
    } catch (error) {
      const serverMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Failed to add product';
      triggerToast(serverMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const activeImages = formData.images.filter(img => img.trim() !== '');

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/admin/products"
          className="p-2.5 bg-white rounded-xl border border-[#e6d7c3] hover:bg-[#faf6f0] text-[#30251f]"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#a93226]">
            <Sparkles size={12} /> Catalog Builder
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#30251f]">
            Add New Product
          </h1>
          <p className="text-xs sm:text-sm text-[#7c675a]">
            Upload multiple local images, manage variant stock, pricing margin &
            SEO
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-10 gap-6 items-start"
      >
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2.5">
              Basic Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Waffle Raglan Sweatshirt"
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#30251f]">
                    SKU Code
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateSku}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#a93226] hover:underline"
                  >
                    <RefreshCw size={11} /> Generate
                  </button>
                </div>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="VNT-WR-001"
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-mono uppercase text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Description *
              </label>
              <RichDescriptionEditor
                value={formData.description}
                onChange={html =>
                  setFormData(prev => ({ ...prev, description: html }))
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                  Brand
                </label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                  Total Stock Quantity *
                </label>
                <input
                  type="number"
                  name="stock"
                  required
                  min="0"
                  value={
                    showVariantTable
                      ? variantRows.reduce(
                          (sum, r) => sum + (Number(r.stock) || 0),
                          0
                        )
                      : formData.stock
                  }
                  onChange={handleChange}
                  readOnly={showVariantTable}
                  className={`w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl text-sm text-[#30251f] outline-none ${
                    showVariantTable
                      ? 'bg-[#faf6f0] font-semibold cursor-not-allowed'
                      : 'bg-[#faf9f7] focus:bg-white focus:border-[#a93226]'
                  }`}
                />
                {showVariantTable && (
                  <p className="text-[11px] text-[#7c675a] mt-1">
                    Auto-calculated from variant table below
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e6d8] pb-2.5">
              <h2 className="text-base font-bold text-[#30251f]">
                Pricing & Margin
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                {pricingStats.discountPercent > 0 && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9]">
                    {pricingStats.discountPercent}% OFF
                  </span>
                )}
                {pricingStats.marginPercent !== null && (
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                      pricingStats.profitAmount >= 0
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    Margin: {pricingStats.marginPercent}% (৳
                    {formatPrice(pricingStats.profitAmount)})
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                  Regular Price (৳) *
                </label>
                <input
                  type="number"
                  name="price"
                  required
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="1450"
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                  Sale Price (৳)
                </label>
                <input
                  type="number"
                  name="discountPrice"
                  min="0"
                  value={formData.discountPrice}
                  onChange={handleChange}
                  placeholder="1250"
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                  Wholesale Price (৳)
                </label>
                <input
                  type="number"
                  name="wholesalePrice"
                  min="0"
                  value={formData.wholesalePrice}
                  onChange={handleChange}
                  placeholder="980"
                  className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e6d8] pb-2.5">
              <div>
                <h2 className="text-base font-bold text-[#30251f]">
                  Product Images ({activeImages.length}/{MAX_IMAGES})
                </h2>
                <p className="text-xs text-[#7c675a]">
                  Upload from device or paste image URLs
                </p>
              </div>

              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#fdf2f0] text-[#a93226] border border-[#f3cfc9] hover:bg-[#fbe5e1] text-xs font-bold transition-colors">
                <ImagePlus size={15} />
                Upload Multiple Images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleLocalFilesUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-2.5">
              {formData.images.map((img, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={img}
                    onChange={e => handleImageUrlChange(index, e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                    placeholder="https://example.com/image.jpg or uploaded image"
                  />
                  <button
                    type="button"
                    onClick={() => removeImageSlot(index)}
                    title="Remove image"
                    className="p-2.5 text-[#a93226] hover:bg-[#fdf2f0] rounded-xl border border-[#e6d7c3]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {formData.images.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={addImageSlot}
                className="text-xs sm:text-sm text-[#30251f] font-semibold inline-flex items-center gap-1.5 hover:text-[#a93226]"
              >
                <Plus size={16} /> Add Another Image Slot
              </button>
            )}

            {activeImages.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
                {formData.images.map((src, idx) =>
                  src.trim() ? (
                    <div
                      key={idx}
                      className="relative aspect-square rounded-2xl overflow-hidden border border-[#e6d7c3] bg-[#faf6f0]"
                    >
                      <img
                        src={src}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImageSlot(idx)}
                        title="Remove image"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#30251f]/80 text-white flex items-center justify-center hover:bg-[#a93226]"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ) : null
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold text-[#30251f] border-b border-[#f0e6d8] pb-2.5">
              Variants & Inventory Matrix
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <TagChipInput
                label="Sizes"
                tags={formData.sizes}
                onChange={next =>
                  setFormData(prev => ({ ...prev, sizes: next }))
                }
                placeholder="e.g. XL"
              />

              <TagChipInput
                label="Colors"
                tags={formData.colors}
                onChange={next =>
                  setFormData(prev => ({ ...prev, colors: next }))
                }
                placeholder="e.g. Espresso"
                badgeStyle="color"
              />

              <TagChipInput
                label="Tags"
                tags={formData.tags}
                onChange={next =>
                  setFormData(prev => ({ ...prev, tags: next }))
                }
                placeholder="e.g. winter"
                badgeStyle="tag"
              />
            </div>

            {showVariantTable && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7c675a]">
                    Variant-wise Stock & SKU ({variantRows.length})
                  </p>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-[#e6d7c3]">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#faf6f0] text-[#30251f] border-b border-[#e6d7c3]">
                        <th className="py-2.5 px-3 font-bold">Size</th>
                        <th className="py-2.5 px-3 font-bold">Color</th>
                        <th className="py-2.5 px-3 font-bold">Stock</th>
                        <th className="py-2.5 px-3 font-bold">Variant SKU</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f0e6d8] bg-white">
                      {variantRows.map(row => (
                        <tr key={row.key}>
                          <td className="py-2 px-3 font-semibold text-[#30251f]">
                            {row.size}
                          </td>
                          <td className="py-2 px-3 text-[#6b584c]">
                            {row.color}
                          </td>
                          <td className="py-2 px-3 w-28">
                            <input
                              type="number"
                              min="0"
                              value={row.stock}
                              onChange={e =>
                                handleVariantFieldChange(
                                  row,
                                  'stock',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 border border-[#decbb3] rounded-lg bg-[#faf9f7] text-xs font-semibold text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                            />
                          </td>
                          <td className="py-2 px-3">
                            <input
                              type="text"
                              value={row.sku}
                              onChange={e =>
                                handleVariantFieldChange(
                                  row,
                                  'sku',
                                  e.target.value
                                )
                              }
                              className="w-full px-2.5 py-1.5 border border-[#decbb3] rounded-lg bg-[#faf9f7] text-xs font-mono uppercase text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] overflow-hidden">
            <button
              type="button"
              onClick={() => setSeoOpen(prev => !prev)}
              className="w-full px-5 sm:px-6 py-4 flex items-center justify-between text-left hover:bg-[#faf6f0]/60 transition-colors"
            >
              <div>
                <h2 className="text-base font-bold text-[#30251f]">
                  SEO Meta Settings
                </h2>
                <p className="text-xs text-[#7c675a]">
                  Auto-generated slug & meta title (click to expand)
                </p>
              </div>
              {seoOpen ? (
                <ChevronUp size={18} className="text-[#30251f]" />
              ) : (
                <ChevronDown size={18} className="text-[#30251f]" />
              )}
            </button>

            {seoOpen && (
              <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-[#f0e6d8] grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    name="seoTitle"
                    value={formData.seoTitle}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    name="seoSlug"
                    value={formData.seoSlug}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm font-mono text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                    Meta Description
                  </label>
                  <textarea
                    rows="2"
                    name="seoDescription"
                    value={formData.seoDescription}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#30251f] flex items-center gap-2 border-b border-[#f0e6d8] pb-2.5">
              <Layers size={16} className="text-[#a93226]" /> Publishing &
              Taxonomy
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30251f] mb-1.5">
                Category *
              </label>
              <select
                name="category"
                required
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#30251f]">
                  Sub-Section
                </label>
                {selectedCategoryName && (
                  <span className="text-[10px] font-semibold text-[#7c675a]">
                    {selectedCategoryName} ({categorySubSections.length})
                  </span>
                )}
              </div>

              <input
                type="text"
                name="subCategory"
                list="add-product-sub-suggestions"
                value={formData.subCategory}
                onChange={handleChange}
                placeholder={
                  categorySubSections.length > 0
                    ? `Select or type ${selectedCategoryName} sub-section`
                    : 'Type sub-section name'
                }
                className="w-full px-3.5 py-2.5 border border-[#decbb3] rounded-xl bg-[#faf9f7] text-sm text-[#30251f] focus:bg-white focus:border-[#a93226] outline-none"
              />
              <datalist id="add-product-sub-suggestions">
                {categorySubSections.map(sub => (
                  <option key={sub} value={sub} />
                ))}
              </datalist>

              {categorySubSections.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {categorySubSections.map(sub => {
                    const isSelected =
                      normalizeKey(formData.subCategory) === normalizeKey(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() =>
                          setFormData(prev => ({
                            ...prev,
                            subCategory: isSelected ? '' : sub
                          }))
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                          isSelected
                            ? 'bg-[#a93226] text-white border-[#a93226]'
                            : 'bg-[#faf6f0] text-[#30251f] border-[#e6d7c3] hover:border-[#a93226] hover:text-[#a93226]'
                        }`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-[#30251f] cursor-pointer">
                <span>Featured Product</span>
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="rounded border-[#decbb3] text-[#a93226] focus:ring-[#a93226]"
                />
              </label>

              <label className="flex items-start gap-2 text-xs font-medium text-[#6b584c] cursor-pointer">
                <input
                  type="checkbox"
                  name="exclusiveToShop"
                  checked={formData.exclusiveToShop}
                  onChange={handleChange}
                  className="mt-0.5 rounded border-[#decbb3] text-[#a93226] focus:ring-[#a93226]"
                />
                <span>Show only in All Shop (/shop)</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#a93226] to-[#e34b3d] text-white py-3 rounded-xl font-semibold shadow-lg shadow-red-500/20 hover:from-[#8f251c] hover:to-[#ca382d] transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2 text-sm"
            >
              <Save size={17} /> {loading ? 'Publishing...' : 'Publish Product'}
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-[#e6d7c3] shadow-[0_14px_40px_rgba(80,45,30,0.07)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7c675a] inline-flex items-center gap-1.5">
                <Eye size={14} className="text-[#a93226]" /> Live Card Preview
              </span>
              {pricingStats.discountPercent > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#a93226] text-white">
                  -{pricingStats.discountPercent}%
                </span>
              )}
            </div>

            <div className="aspect-square rounded-2xl bg-[#faf6f0] border border-[#e6d7c3] overflow-hidden flex items-center justify-center">
              {activeImages[0] ? (
                <img
                  src={activeImages[0]}
                  alt={formData.name || 'Product preview'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xs text-[#9c897c]">No image</span>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7c675a]">
                {selectedCategoryName || 'Category'}
                {formData.subCategory ? ` • ${formData.subCategory}` : ''}
              </p>
              <h3 className="text-sm font-bold text-[#30251f] line-clamp-1">
                {formData.name || 'Untitled Product'}
              </h3>

              <div className="flex items-center gap-2 pt-0.5">
                {pricingStats.discountPercent > 0 ? (
                  <>
                    <span className="text-sm font-bold text-[#a93226]">
                      ৳{formatPrice(pricingStats.sale)}
                    </span>
                    <span className="text-xs text-[#9c897c] line-through">
                      ৳{formatPrice(pricingStats.regular)}
                    </span>
                  </>
                ) : (
                  <span className="text-sm font-bold text-[#30251f]">
                    ৳{formatPrice(pricingStats.regular)}
                  </span>
                )}
              </div>

              {formData.sizes.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {formData.sizes.slice(0, 5).map(sz => (
                    <span
                      key={sz}
                      className="px-1.5 py-0.5 text-[10px] font-semibold rounded border border-[#e6d7c3] bg-[#faf6f0] text-[#30251f]"
                    >
                      {sz}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </form>

      {showToast && (
        <Toast
          message={toastMsg}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}

