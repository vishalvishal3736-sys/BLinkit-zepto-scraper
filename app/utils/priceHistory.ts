/**
 * Price History Tracking Utility
 * Tracks product prices over time and provides analytics
 */

export interface PricePoint {
  date: string;
  price: number;
  platform: string;
}

export interface ProductPriceHistory {
  productId: string;
  title: string;
  currentPrice: number;
  lowestPrice: number;
  highestPrice: number;
  averagePrice: number;
  pricePoints: PricePoint[];
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

/**
 * Calculate price statistics from historical data
 */
export function calculatePriceStats(pricePoints: PricePoint[]): {
  lowest: number;
  highest: number;
  average: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
} {
  if (pricePoints.length === 0) {
    return {
      lowest: 0,
      highest: 0,
      average: 0,
      trend: 'stable',
      trendPercentage: 0,
    };
  }

  const prices = pricePoints.map(p => p.price);
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const average = prices.reduce((sum, p) => sum + p, 0) / prices.length;

  // Calculate trend (compare last 3 days average to previous 3 days)
  let trend: 'up' | 'down' | 'stable' = 'stable';
  let trendPercentage = 0;

  if (pricePoints.length >= 6) {
    const recent = pricePoints.slice(-3);
    const previous = pricePoints.slice(-6, -3);
    
    const recentAvg = recent.reduce((sum, p) => sum + p.price, 0) / recent.length;
    const previousAvg = previous.reduce((sum, p) => sum + p.price, 0) / previous.length;
    
    if (previousAvg > 0) {
      trendPercentage = ((recentAvg - previousAvg) / previousAvg) * 100;
      
      if (trendPercentage > 2) {
        trend = 'up';
      } else if (trendPercentage < -2) {
        trend = 'down';
      }
    }
  } else if (pricePoints.length >= 2) {
    const firstPrice = pricePoints[0].price;
    const lastPrice = pricePoints[pricePoints.length - 1].price;
    
    if (firstPrice > 0) {
      trendPercentage = ((lastPrice - firstPrice) / firstPrice) * 100;
      
      if (trendPercentage > 2) {
        trend = 'up';
      } else if (trendPercentage < -2) {
        trend = 'down';
      }
    }
  }

  return { lowest, highest, average, trend, trendPercentage };
}

/**
 * Generate mock price history for demonstration
 */
export function generateMockPriceHistory(
  productId: string,
  title: string,
  currentPrice: number,
  days: number = 30
): ProductPriceHistory {
  const pricePoints: PricePoint[] = [];
  const now = new Date();
  
  // Generate price points going back in time
  let basePrice = currentPrice * (0.9 + Math.random() * 0.2);
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Add some randomness to price
    const variation = (Math.random() - 0.5) * 0.1;
    const price = basePrice * (1 + variation);
    
    pricePoints.push({
      date: date.toISOString().split('T')[0],
      price: parseFloat(price.toFixed(2)),
      platform: 'zepto',
    });
    
    // Update base price for next iteration
    basePrice = price;
  }

  // Ensure last point matches current price
  pricePoints[pricePoints.length - 1].price = currentPrice;

  const stats = calculatePriceStats(pricePoints);

  return {
    productId,
    title,
    currentPrice,
    lowestPrice: stats.lowest,
    highestPrice: stats.highest,
    averagePrice: parseFloat(stats.average.toFixed(2)),
    pricePoints,
    trend: stats.trend,
    trendPercentage: parseFloat(stats.trendPercentage.toFixed(2)),
  };
}

/**
 * Determine if now is a good time to buy based on price history
 */
export function isGoodTimeToBuy(history: ProductPriceHistory): {
  recommendation: 'buy' | 'wait' | 'neutral';
  reason: string;
  confidence: number;
} {
  const { currentPrice, lowestPrice, highestPrice, trend, trendPercentage } = history;
  
  // Calculate position in price range
  const range = highestPrice - lowestPrice;
  const positionInRange = range > 0 ? (currentPrice - lowestPrice) / range : 0.5;
  
  if (positionInRange <= 0.2) {
    return {
      recommendation: 'buy',
      reason: 'Price is near the lowest point in the last 30 days',
      confidence: 0.9,
    };
  }
  
  if (trend === 'down' && trendPercentage < -5) {
    return {
      recommendation: 'wait',
      reason: 'Price is trending down significantly',
      confidence: 0.7,
    };
  }
  
  if (trend === 'up' && trendPercentage > 5) {
    return {
      recommendation: 'buy',
      reason: 'Price is trending up, buy before it increases further',
      confidence: 0.7,
    };
  }
  
  if (positionInRange >= 0.8) {
    return {
      recommendation: 'wait',
      reason: 'Price is near the highest point in the last 30 days',
      confidence: 0.8,
    };
  }
  
  return {
    recommendation: 'neutral',
    reason: 'Price is at a normal level',
    confidence: 0.5,
  };
}

/**
 * Format price trend for display
 */
export function formatPriceTrend(trend: 'up' | 'down' | 'stable', percentage: number): {
  icon: string;
  text: string;
  color: 'green' | 'red' | 'gray';
} {
  if (trend === 'down') {
    return {
      icon: '↓',
      text: `${Math.abs(percentage).toFixed(1)}%`,
      color: 'green',
    };
  }
  
  if (trend === 'up') {
    return {
      icon: '↑',
      text: `${percentage.toFixed(1)}%`,
      color: 'red',
    };
  }
  
  return {
    icon: '→',
    text: `${Math.abs(percentage).toFixed(1)}%`,
    color: 'gray',
  };
}
