/**
 * Search History Utility
 * Manages search history with AsyncStorage
 */

import { Platform } from 'react-native';

export interface SearchHistoryItem {
  id: string;
  query: string;
  timestamp: number;
  pincode?: string;
  resultCount?: number;
}

const STORAGE_KEY = '@pricetrack_search_history';
const MAX_HISTORY_ITEMS = 20;

// Mock AsyncStorage for now (will be replaced with real implementation)
const mockStorage = new Map<string, string>();

const AsyncStorage = Platform.OS === 'web' 
  ? {
      getItem: async (key: string) => localStorage.getItem(key),
      setItem: async (key: string, value: string) => localStorage.setItem(key, value),
      removeItem: async (key: string) => localStorage.removeItem(key),
    }
  : {
      getItem: async (key: string) => {
        // In production, use @react-native-async-storage/async-storage
        return mockStorage.get(key) || null;
      },
      setItem: async (key: string, value: string) => {
        mockStorage.set(key, value);
      },
      removeItem: async (key: string) => {
        mockStorage.delete(key);
      },
    };

/**
 * Get search history from storage
 */
export async function getSearchHistory(): Promise<SearchHistoryItem[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }
    const items = JSON.parse(data) as SearchHistoryItem[];
    return items.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error('Failed to load search history:', error);
    return [];
  }
}

/**
 * Add a search to history
 */
export async function addToSearchHistory(
  query: string,
  pincode?: string,
  resultCount?: number
): Promise<void> {
  try {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      return;
    }

    const history = await getSearchHistory();
    
    // Remove existing entry with same query (case-insensitive)
    const filtered = history.filter(
      item => item.query.toLowerCase() !== trimmedQuery.toLowerCase()
    );

    // Create new entry
    const newItem: SearchHistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      query: trimmedQuery,
      timestamp: Date.now(),
      pincode,
      resultCount,
    };

    // Add to beginning and limit size
    const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save search history:', error);
  }
}

/**
 * Remove a specific search from history
 */
export async function removeFromSearchHistory(id: string): Promise<void> {
  try {
    const history = await getSearchHistory();
    const updated = history.filter(item => item.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to remove from search history:', error);
  }
}

/**
 * Clear all search history
 */
export async function clearSearchHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear search history:', error);
  }
}

/**
 * Get recent searches (for autocomplete suggestions)
 */
export async function getRecentSearches(limit: number = 5): Promise<string[]> {
  const history = await getSearchHistory();
  return history.slice(0, limit).map(item => item.query);
}

/**
 * Search history by query (for autocomplete)
 */
export async function searchHistory(query: string): Promise<SearchHistoryItem[]> {
  const history = await getSearchHistory();
  const trimmedQuery = query.trim().toLowerCase();
  
  if (!trimmedQuery) {
    return history.slice(0, 10);
  }
  
  return history.filter(item => 
    item.query.toLowerCase().includes(trimmedQuery)
  ).slice(0, 10);
}

/**
 * Format timestamp for display
 */
export function formatSearchTimestamp(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) {
    return 'Just now';
  } else if (minutes < 60) {
    return `${minutes}m ago`;
  } else if (hours < 24) {
    return `${hours}h ago`;
  } else if (days < 7) {
    return `${days}d ago`;
  } else {
    return new Date(timestamp).toLocaleDateString();
  }
}
