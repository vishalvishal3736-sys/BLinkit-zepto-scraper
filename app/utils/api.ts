/**
 * API utilities for making requests to the PriceTrack backend.
 * Includes error handling, retries, and timeout management.
 */

import { Platform } from 'react-native';

// Use environment variable or default based on platform
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 
  (Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000');

const DEFAULT_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000', 10);

export interface ProductResult {
  title: string;
  price: number;
  original_price: number;
  in_stock: boolean;
  delivery: string;
  url: string | null;
}

export interface PlatformData {
  platform: string;
  query: string;
  pincode: string;
  results: ProductResult[];
}

export interface SearchResponse {
  query: string;
  pincode: string;
  platforms: {
    amazon?: PlatformData;
    zepto?: PlatformData;
    blinkit?: PlatformData;
  };
  aggregated_count: number;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

/**
 * Custom error class for API errors
 */
export class ApiRequestError extends Error {
  status?: number;
  code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Create an AbortController with timeout
 */
function createTimeoutController(timeoutMs: number = DEFAULT_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  return { controller, timeoutId };
}

/**
 * Fetch with timeout and retry logic
 */
async function fetchWithRetry<T>(
  url: string,
  options: RequestInit = {},
  retries: number = 2,
  timeoutMs: number = DEFAULT_TIMEOUT
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const { controller, timeoutId } = createTimeoutController(timeoutMs);
      
      try {
        const response = await fetch(url, {
          ...options,
          signal: controller.signal,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new ApiRequestError(
            `HTTP ${response.status}: ${response.statusText}`,
            response.status
          );
        }

        const data = await response.json();
        return data as T;
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Don't retry on client errors (4xx)
      if (lastError instanceof ApiRequestError && 
          lastError.status && 
          lastError.status >= 400 && 
          lastError.status < 500) {
        break;
      }

      // Wait before retrying (exponential backoff)
      if (attempt < retries) {
        const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new ApiRequestError('Request failed after retries');
}

/**
 * Search for products across all platforms
 */
export async function searchProducts(
  query: string,
  pincode: string
): Promise<SearchResponse> {
  if (!query.trim()) {
    throw new ApiRequestError('Search query cannot be empty');
  }

  if (!pincode || pincode.length < 5) {
    throw new ApiRequestError('Invalid pincode');
  }

  const url = `${API_BASE_URL}/api/search?query=${encodeURIComponent(
    query.trim()
  )}&pincode=${encodeURIComponent(pincode)}`;

  try {
    const data = await fetchWithRetry<SearchResponse>(url);
    return data;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }
    
    // Network error or other issue
    throw new ApiRequestError(
      'Failed to connect to server. Please check your internet connection.',
      undefined,
      'NETWORK_ERROR'
    );
  }
}

/**
 * Health check endpoint
 */
export async function checkHealth(): Promise<{ status: string }> {
  try {
    const data = await fetchWithRetry<{ status: string }>(
      `${API_BASE_URL}/health`,
      {},
      1,
      5000
    );
    return data;
  } catch {
    throw new ApiRequestError(
      'Backend service is unavailable',
      undefined,
      'SERVICE_UNAVAILABLE'
    );
  }
}

/**
 * Get platform-specific configuration
 */
export const PLATFORM_CONFIG = {
  amazon: {
    name: 'Amazon',
    letter: 'A',
    bgColor: '#1e293b',
    deliveryType: 'standard' as const,
    subtitle: 'Amazon Fresh',
  },
  zepto: {
    name: 'Zepto',
    letter: 'Z',
    bgColor: '#4a148c',
    deliveryType: 'quick' as const,
    subtitle: 'Zepto • Groceries',
  },
  blinkit: {
    name: 'Blinkit',
    letter: 'B',
    bgColor: '#ecc94b',
    deliveryType: 'quick' as const,
    subtitle: 'Blinkit • Groceries',
  },
} as const;

export type PlatformKey = keyof typeof PLATFORM_CONFIG;
