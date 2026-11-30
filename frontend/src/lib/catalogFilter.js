/**
 * lib/catalogFilter.js
 * Reliable & Strict Catalog Filtering for Ventora
 */

const normalizeText = value =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\bt\s+shirts?\b/g, 'tshirt')
    .replace(/[^a-z0-9\u0980-\u09ff\s]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const canonicalWord = word => {
  if (!word) return '';

  if (word === 'men' || word === 'mens' || word === 'man') return 'men';
  if (word === 'women' || word === 'womens' || word === 'woman') return 'women';
  if (
    word === 'kids' ||
    word === 'kid' ||
    word === 'children' ||
    word === 'child'
  ) {
    return 'kid';
  }
  if (word === 'hoodies' || word === 'hoodie') return 'hoodie';
  if (word === 'sweatshirts' || word === 'sweatshirt') return 'sweatshirt';
  if (word === 'tshirts' || word === 'tshirt') return 'tshirt';
  if (word === 'shirts' || word === 'shirt') return 'shirt';
  if (word === 'sweaters' || word === 'sweater') return 'sweater';
  if (word === 'jackets' || word === 'jacket') return 'jacket';
  if (word === 'pants' || word === 'pant') return 'pant';
  if (word === 'trousers' || word === 'trouser') return 'trouser';
  if (word === 'jeans' || word === 'jean') return 'jean';
  if (word === 'panjabis' || word === 'panjabi') return 'panjabi';
  if (word === 'polos' || word === 'polo') return 'polo';
  if (word === 'accessories' || word === 'accessory') return 'accessory';

  if (word.endsWith('ies') && word.length > 4) {
    return `${word.slice(0, -3)}y`;
  }
  if (
    word.endsWith('ches') ||
    word.endsWith('shes') ||
    word.endsWith('xes') ||
    word.endsWith('ses')
  ) {
    return word.slice(0, -2);
  }
  if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) {
    return word.slice(0, -1);
  }

  return word;
};

const toWordArray = value => {
  const normalized = normalizeText(value);
  if (!normalized) return [];
  return normalized.split(' ').map(canonicalWord).filter(Boolean);
};

const collectLabels = (input, depth = 0) => {
  if (input === null || input === undefined || depth > 4) return [];

  if (typeof input === 'string' || typeof input === 'number') {
    const trimmed = String(input).trim();
    return trimmed ? [trimmed] : [];
  }

  if (Array.isArray(input)) {
    return input.flatMap(item => collectLabels(item, depth + 1));
  }

  if (typeof input === 'object') {
    const preferredKeys = [
      'name',
      'slug',
      'title',
      'label',
      'subSection',
      'subCategory',
      'subcategory',
      'value'
    ];
    const result = [];

    for (const key of preferredKeys) {
      if (input[key] !== undefined && input[key] !== null) {
        result.push(...collectLabels(input[key], depth + 1));
      }
    }

    return result;
  }

  return [];
};

const isWordMatch = (candidateWord, targetWord) => {
  if (!candidateWord || !targetWord) return false;
  if (candidateWord === targetWord) return true;

  // "men" এবং "women" যেন কখনো পরস্পরের সাথে না মেলে
  if (targetWord === 'men') {
    return candidateWord === 'men';
  }
  if (targetWord === 'women') {
    return candidateWord === 'women';
  }

  return (
    canonicalWord(candidateWord) === canonicalWord(targetWord) ||
    candidateWord.includes(targetWord) ||
    targetWord.includes(candidateWord)
  );
};

const matchesAnyLabel = (labels, targetRaw) => {
  const targetWords = toWordArray(targetRaw);
  if (targetWords.length === 0) return true;

  return labels.some(label => {
    const candidateWords = toWordArray(label);
    if (candidateWords.length === 0) return false;

    return targetWords.every(tw =>
      candidateWords.some(cw => isWordMatch(cw, tw))
    );
  });
};

const getCategoryLabels = product => {
  const raw = [
    product?.category,
    product?.mainCategory,
    product?.parentCategory,
    product?.section
  ].flatMap(item => collectLabels(item));
  return Array.from(new Set(raw));
};

const getSubSectionLabels = product => {
  const raw = [
    product?.subSection,
    product?.subsection,
    product?.subCategory,
    product?.subcategory,
    product?.sub_category,
    product?.sub
  ].flatMap(item => collectLabels(item));
  return Array.from(new Set(raw));
};

const getTagLabels = product => {
  const raw = [
    product?.tags,
    product?.tag,
    product?.collection,
    product?.badge
  ].flatMap(item => {
    if (typeof item === 'string' && item.includes(',')) {
      return item
        .split(',')
        .map(part => part.trim())
        .filter(Boolean);
    }
    return collectLabels(item);
  });
  return Array.from(new Set(raw));
};

export function matchesCategory(product, targetCategoryRaw) {
  if (!product) return false;
  const target = String(targetCategoryRaw || '').trim();
  if (!target) return true;

  const categoryLabels = getCategoryLabels(product);
  if (matchesAnyLabel(categoryLabels, target)) {
    return true;
  }

  const subLabels = getSubSectionLabels(product);
  if (matchesAnyLabel(subLabels, target)) {
    return true;
  }

  return false;
}

export function matchesSubCategory(product, targetSubRaw) {
  if (!product) return false;
  const target = String(targetSubRaw || '').trim();
  if (!target) return true;

  // ১. Sub-Section / Sub-Category ফিল্ডে ম্যাচ করলে
  const subLabels = getSubSectionLabels(product);
  if (subLabels.length > 0 && matchesAnyLabel(subLabels, target)) {
    return true;
  }

  // ২. Tags ফিল্ডে ম্যাচ করলে
  const tagLabels = getTagLabels(product);
  if (tagLabels.length > 0 && matchesAnyLabel(tagLabels, target)) {
    return true;
  }

  // ৩. প্রোডাক্টের name, slug বা title-এ ম্যাচ করলে
  const nameLabels = collectLabels([
    product?.name,
    product?.slug,
    product?.title
  ]);
  if (matchesAnyLabel(nameLabels, target)) {
    return true;
  }

  return false;
}

export function buildShopUrl(params = {}) {
  const searchParams = new URLSearchParams();

  if (params.category && String(params.category).trim()) {
    searchParams.set('category', String(params.category).trim());
  }
  if (params.sub && String(params.sub).trim()) {
    searchParams.set('sub', String(params.sub).trim());
  }
  if (params.tag && String(params.tag).trim()) {
    searchParams.set('tag', String(params.tag).trim());
  }
  if (params.search && String(params.search).trim()) {
    searchParams.set('search', String(params.search).trim());
  }
  if (params.sale === true || params.sale === 'true') {
    searchParams.set('sale', 'true');
  }
  if (params.sort && String(params.sort).trim() && params.sort !== 'default') {
    searchParams.set('sort', String(params.sort).trim());
  }

  const queryString = searchParams.toString();
  return queryString ? `/shop?${queryString}` : '/shop';
}

export function filterProductsList(products = [], filters = {}) {
  if (!Array.isArray(products)) return [];

  const targetCategory = String(filters.category || '').trim();
  const targetSub = String(filters.sub || '').trim();
  const targetTag = String(filters.tag || '').trim();
  const targetSearch = normalizeText(filters.search || '');
  const targetSale = filters.sale === true || filters.sale === 'true';
  const hasSectionFilter = Boolean(targetCategory || targetSub);

  const filtered = products.filter(product => {
    if (!product) return false;

    if (hasSectionFilter && Boolean(product?.exclusiveToShop)) {
      return false;
    }

    if (targetCategory && !matchesCategory(product, targetCategory)) {
      return false;
    }

    if (targetSub && !matchesSubCategory(product, targetSub)) {
      return false;
    }

    if (targetTag) {
      const tagLabels = getTagLabels(product);
      if (!matchesAnyLabel(tagLabels, targetTag)) {
        return false;
      }
    }

    if (targetSale) {
      const regularPrice = Number(product?.price ?? 0);
      const discountPrice = Number(product?.discountPrice ?? 0);
      const salePrice = Number(product?.salePrice ?? 0);

      const isDiscounted =
        Boolean(product?.onSale) ||
        Boolean(product?.isSale) ||
        (discountPrice > 0 &&
          (regularPrice <= 0 || discountPrice < regularPrice)) ||
        (salePrice > 0 && (regularPrice <= 0 || salePrice < regularPrice));

      if (!isDiscounted) return false;
    }

    if (targetSearch) {
      const searchCorpus = [
        ...collectLabels([product?.name, product?.slug, product?.title]),
        ...collectLabels(product?.description),
        ...collectLabels(product?.sku),
        ...collectLabels(product?.brand),
        ...getCategoryLabels(product),
        ...getSubSectionLabels(product),
        ...getTagLabels(product)
      ]
        .map(normalizeText)
        .join(' ');

      const searchTokens = targetSearch.split(' ').filter(Boolean);
      const matchedSearch =
        searchCorpus.includes(targetSearch) ||
        searchTokens.every(token => searchCorpus.includes(token));

      if (!matchedSearch) return false;
    }

    return true;
  });

  const sortMode = filters.sort || 'default';
  const sortedList = [...filtered];

  const getPriceValue = item => {
    const regular = Number(item?.price ?? 0);
    const discount = Number(item?.discountPrice ?? 0);
    const sale = Number(item?.salePrice ?? 0);
    if (discount > 0 && (regular <= 0 || discount < regular)) return discount;
    if (sale > 0 && (regular <= 0 || sale < regular)) return sale;
    return regular;
  };

  if (sortMode === 'price-asc') {
    sortedList.sort((a, b) => getPriceValue(a) - getPriceValue(b));
  } else if (sortMode === 'price-desc') {
    sortedList.sort((a, b) => getPriceValue(b) - getPriceValue(a));
  } else if (sortMode === 'newest') {
    sortedList.sort(
      (a, b) =>
        new Date(b?.createdAt || 0).getTime() -
        new Date(a?.createdAt || 0).getTime()
    );
  }

  return sortedList;
}
