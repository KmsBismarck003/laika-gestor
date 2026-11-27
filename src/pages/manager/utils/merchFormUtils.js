/**
 * Utilidades puras y contratos del formulario de Mercancía Oficial (laika-gestor).
 */

export const QUICK_CATEGORIES = [
  'Ropa',
  'Vasos y Termos',
  'Accesorios',
  'Souvenirs',
  'Coleccionables'
];

export const QUICK_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const INITIAL_MERCH_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '',
  category: '',
  image_url: '',
  event_id: '',
  max_per_person: '5',
  delivery_pickup: true,
  delivery_home: false
};

export const parseImageList = (rawImageUrl) => {
  if (!rawImageUrl) return [];
  return String(rawImageUrl)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

export const generateCartesian = (attributesList = []) => {
  const filtered = attributesList.filter((a) => a.name.trim() && a.values.trim());
  if (filtered.length === 0) return [];

  let results = [{}];
  for (const attr of filtered) {
    const nextResults = [];
    const valuesArray = attr.values
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    for (const res of results) {
      for (const val of valuesArray) {
        nextResults.push({
          ...res,
          [attr.name.toLowerCase().trim()]: val
        });
      }
    }
    results = nextResults;
  }
  return results;
};

export const normalizeMerchToForm = (item) => {
  if (!item) {
    return {
      formData: { ...INITIAL_MERCH_FORM },
      formAttributes: [{ name: '', values: '' }],
      variants: [],
      uploadType: 'file'
    };
  }

  const rawAttrs = item.attributesSchema || item.attributes_schema;
  const attrs = [];
  if (rawAttrs && typeof rawAttrs === 'object') {
    Object.entries(rawAttrs).forEach(([name, values]) => {
      const valStr = Array.isArray(values) ? values.join(', ') : String(values);
      attrs.push({ name, values: valStr });
    });
  }

  const populatedVariants = Array.isArray(item.variants)
    ? item.variants.map((v) => ({
        id: v.id,
        sku: v.sku || '',
        price: v.price != null ? String(v.price) : '',
        stock: v.stock != null ? String(v.stock) : '',
        attributes: v.attributes || {}
      }))
    : [];

  const rawImg = item.imageUrl || item.image_url || '';
  const eventIdVal = item.eventId || item.event_id || item.event?.id || '';
  const rawDelivery = item.deliveryMethods || item.delivery_methods || [];

  return {
    formData: {
      name: item.name || '',
      description: item.description || '',
      price:
        item.variants?.[0]?.price != null
          ? String(item.variants[0].price)
          : item.price != null
            ? String(item.price)
            : '',
      stock:
        item.variants?.[0]?.stock != null
          ? String(item.variants[0].stock)
          : item.stock != null
            ? String(item.stock)
            : '',
      category: item.category || '',
      image_url: rawImg,
      event_id: eventIdVal ? String(eventIdVal) : '',
      max_per_person: String(item.maxPerPerson || item.max_per_person || '5'),
      delivery_pickup: Array.isArray(rawDelivery)
        ? rawDelivery.includes('PICKUP_AT_EVENT')
        : true,
      delivery_home: Array.isArray(rawDelivery)
        ? rawDelivery.includes('HOME_DELIVERY')
        : false
    },
    formAttributes: attrs.length > 0 ? attrs : [{ name: '', values: '' }],
    variants: populatedVariants,
    uploadType: rawImg ? 'url' : 'file'
  };
};

export const buildMerchPayload = ({ formData, formAttributes, variants }) => {
  let parsedAttributes = null;
  const validAttrs = formAttributes.filter((a) => a.name.trim() && a.values.trim());
  if (validAttrs.length > 0) {
    parsedAttributes = {};
    validAttrs.forEach((a) => {
      parsedAttributes[a.name.toLowerCase().trim()] = a.values
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
    });
  }

  let payloadVariants = [];
  if (variants.length > 0) {
    payloadVariants = variants.map((v) => ({
      ...(v.id ? { id: v.id } : {}),
      sku: v.sku || `SKU-${Date.now()}`,
      price: parseFloat(v.price) || 0,
      stock: parseInt(v.stock, 10) || 0,
      attributes: v.attributes && Object.keys(v.attributes).length > 0 ? v.attributes : null
    }));
  } else {
    payloadVariants = [
      {
        sku: `SKU-${Date.now()}`,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock, 10) || 0,
        attributes: null
      }
    ];
  }

  const dMethods = [];
  if (formData.delivery_pickup) dMethods.push('PICKUP_AT_EVENT');
  if (formData.delivery_home) dMethods.push('HOME_DELIVERY');

  const eventIdNum = parseInt(formData.event_id, 10);
  const maxPerPersonNum = parseInt(formData.max_per_person, 10) || 5;

  return {
    name: formData.name.trim(),
    description: formData.description.trim(),
    image_url: formData.image_url,
    imageUrl: formData.image_url,
    category: formData.category.trim() || 'General',
    event_id: eventIdNum,
    eventId: eventIdNum,
    max_per_person: maxPerPersonNum,
    maxPerPerson: maxPerPersonNum,
    delivery_methods: dMethods,
    deliveryMethods: dMethods,
    attributes_schema: parsedAttributes,
    attributesSchema: parsedAttributes,
    variants: payloadVariants
  };
};

export const computePreviewSummary = (formData, variants) => {
  const images = parseImageList(formData.image_url);
  const hasVariants = variants.length > 0;
  const prices = hasVariants
    ? variants.map((v) => parseFloat(v.price)).filter((n) => !Number.isNaN(n) && n >= 0)
    : [];
  const basePrice = parseFloat(formData.price) || 0;
  const displayPrice = prices.length > 0 ? Math.min(...prices) : basePrice;

  const totalStock = hasVariants
    ? variants.reduce((sum, v) => sum + (parseInt(v.stock, 10) || 0), 0)
    : parseInt(formData.stock, 10) || 0;

  const activeSizes = variants
    .map((v) => v.attributes?.talla)
    .filter(Boolean);

  return {
    images,
    primaryImage: images[0] || '',
    displayPrice,
    totalStock,
    activeSizes: Array.from(new Set(activeSizes))
  };
};

