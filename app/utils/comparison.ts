/**
 * Product Comparison Utility
 * Helps users compare products across different platforms
 */

export interface ComparableProduct {
  id: string;
  platform: string;
  title: string;
  price: number;
  originalPrice: number;
  delivery: string;
  deliveryType: 'quick' | 'standard';
  inStock: boolean;
  url?: string | null;
}

export interface ComparisonResult {
  cheapest: ComparableProduct | null;
  fastest: ComparableProduct | null;
  bestValue: ComparableProduct | null;
  priceRange: {
    min: number;
    max: number;
    difference: number;
  };
  recommendations: Array<{
    type: 'cheapest' | 'fastest' | 'best_value';
    product: ComparableProduct;
    reason: string;
  }>;
}

/**
 * Compare products across platforms
 */
export function compareProducts(products: ComparableProduct[]): ComparisonResult {
  if (products.length === 0) {
    return {
      cheapest: null,
      fastest: null,
      bestValue: null,
      priceRange: { min: 0, max: 0, difference: 0 },
      recommendations: [],
    };
  }

  const inStockProducts = products.filter(p => p.inStock);
  
  if (inStockProducts.length === 0) {
    return {
      cheapest: null,
      fastest: null,
      bestValue: null,
      priceRange: { min: 0, max: 0, difference: 0 },
      recommendations: [],
    };
  }

  // Find cheapest
  const cheapest = inStockProducts.reduce((min, p) => 
    p.price < min.price ? p : min
  );

  // Find fastest delivery (simplified - assumes "X mins" format for quick delivery)
  const fastest = inStockProducts.reduce((fast, p) => {
    const fastTime = extractDeliveryTime(fast.delivery);
    const pTime = extractDeliveryTime(p.delivery);
    return pTime < fastTime ? p : fast;
  });

  // Calculate discount percentage for best value
  const productsWithDiscount = inStockProducts.map(p => ({
    ...p,
    discountPercent: p.originalPrice > 0 
      ? ((p.originalPrice - p.price) / p.originalPrice) * 100 
      : 0,
  }));

  // Best value considers both price and discount
  const bestValue = productsWithDiscount.reduce((best, p) => {
    const bestScore = calculateValueScore(best);
    const pScore = calculateValueScore(p);
    return pScore > bestScore ? p : best;
  });

  // Calculate price range
  const prices = inStockProducts.map(p => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  // Generate recommendations
  const recommendations: ComparisonResult['recommendations'] = [];

  if (cheapest) {
    const savings = maxPrice - cheapest.price;
    recommendations.push({
      type: 'cheapest',
      product: cheapest,
      reason: `Save ₹${savings.toFixed(2)} compared to highest price`,
    });
  }

  if (fastest && fastest !== cheapest) {
    recommendations.push({
      type: 'fastest',
      product: fastest,
      reason: `Fastest delivery: ${fastest.delivery}`,
    });
  }

  if (bestValue && bestValue !== cheapest && bestValue !== fastest) {
    const discount = productsWithDiscount.find(p => p.id === bestValue.id)?.discountPercent || 0;
    recommendations.push({
      type: 'best_value',
      product: bestValue,
      reason: discount > 0 
        ? `${discount.toFixed(0)}% off with good delivery time`
        : 'Best balance of price and delivery',
    });
  }

  return {
    cheapest,
    fastest,
    bestValue,
    priceRange: {
      min: minPrice,
      max: maxPrice,
      difference: maxPrice - minPrice,
    },
    recommendations,
  };
}

/**
 * Extract delivery time in minutes from delivery string
 */
function extractDeliveryTime(delivery: string): number {
  const match = delivery.match(/(\d+)\s*(min|mins|minute|minutes|h|hr|hrs|hours?)/i);
  if (!match) {
    return 999; // Default to high value if can't parse
  }

  const value = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();

  // Convert hours to minutes
  if (unit.startsWith('h')) {
    return value * 60;
  }

  return value;
}

/**
 * Calculate value score (higher is better)
 * Considers price, discount, and delivery speed
 */
function calculateValueScore(product: ComparableProduct & { discountPercent?: number }): number {
  const discount = product.discountPercent || 0;
  
  // Lower price is better (invert the score)
  const priceScore = 1000 / (product.price || 1);
  
  // Higher discount is better
  const discountScore = discount * 2;
  
  // Faster delivery is better
  const deliveryTime = extractDeliveryTime(product.delivery);
  const deliveryScore = 1000 / (deliveryTime || 1);

  return priceScore + discountScore + deliveryScore;
}

/**
 * Group products by platform for comparison view
 */
export function groupByPlatform(products: ComparableProduct[]): Record<string, ComparableProduct[]> {
  return products.reduce((groups, product) => {
    const platform = product.platform.toLowerCase();
    if (!groups[platform]) {
      groups[platform] = [];
    }
    groups[platform].push(product);
    return groups;
  }, {} as Record<string, ComparableProduct[]>);
}

/**
 * Sort products by various criteria
 */
export function sortProducts(
  products: ComparableProduct[],
  criteria: 'price_asc' | 'price_desc' | 'delivery' | 'platform'
): ComparableProduct[] {
  const sorted = [...products];

  switch (criteria) {
    case 'price_asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price_desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'delivery':
      return sorted.sort((a, b) => 
        extractDeliveryTime(a.delivery) - extractDeliveryTime(b.delivery)
      );
    case 'platform':
      return sorted.sort((a, b) => a.platform.localeCompare(b.platform));
    default:
      return sorted;
  }
}

/**
 * Filter products by availability and other criteria
 */
export function filterProducts(
  products: ComparableProduct[],
  filters: {
    inStockOnly?: boolean;
    quickDeliveryOnly?: boolean;
    maxPrice?: number;
    platforms?: string[];
  }
): ComparableProduct[] {
  return products.filter(product => {
    if (filters.inStockOnly && !product.inStock) {
      return false;
    }

    if (filters.quickDeliveryOnly && product.deliveryType !== 'quick') {
      return false;
    }

    if (filters.maxPrice && product.price > filters.maxPrice) {
      return false;
    }

    if (filters.platforms && filters.platforms.length > 0) {
      const platformLower = product.platform.toLowerCase();
      if (!filters.platforms.some(p => p.toLowerCase() === platformLower)) {
        return false;
      }
    }

    return true;
  });
}
