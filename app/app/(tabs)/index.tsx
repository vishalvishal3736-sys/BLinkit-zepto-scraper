import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppColors, Colors } from '@/constants/theme';
import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  ActivityIndicator,
} from 'react-native';

const API_BASE = 'http://192.168.0.221:8000';
const DEFAULT_PINCODE = '110001';

const PLATFORM_CONFIG: Record<
  string,
  { platform: string; platformLetter: string; platformBg: string; subtitle: string; deliveryType: 'quick' | 'standard' }
> = {
  amazon: { platform: 'Amazon', platformLetter: 'A', platformBg: AppColors.amazon, subtitle: 'Amazon Fresh', deliveryType: 'standard' },
  zepto: { platform: 'Zepto', platformLetter: 'Z', platformBg: AppColors.zepto, subtitle: 'Zepto • Groceries', deliveryType: 'quick' },
  blinkit: { platform: 'Blinkit', platformLetter: 'B', platformBg: AppColors.blinkit, subtitle: 'Blinkit • Groceries', deliveryType: 'quick' },
};

const PLACEHOLDER_IMAGE = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBZjOBXc7ReYHpDNoAkFR97JNxsP3wJCjq8xU0zJFJie-1300Ka4PGbziMqf6BNyJ-S4vmNRQOij3gYfT-PpDBN2nKuY8yvJ-5I7MqkOJZ3pw_0npbS4F19g-dhEfYEmAuZIAgGgZ26f7cWwFFc0GNIIhvvx0ViHKTvifWmjVpvs88x_5xqkTcQZUMtN8AYqjaipllPVFWkht8V7xEQ1UH63F1-rFzDcVcWNOTe2w_xr1n7zzCkScw1kRkcoTj45i_geCFETnv3NtQ';

type ApiResultItem = {
  title: string;
  price: number;
  original_price: number;
  in_stock: boolean;
  delivery: string;
  url: string | null;
};

type CardItem = {
  id: string;
  platform: string;
  platformLetter: string;
  platformBg: string;
  title: string;
  subtitle: string;
  imageUri: string;
  delivery: string;
  deliveryType: 'quick' | 'standard';
  price: string;
  originalPrice: string;
  badge: string | null;
  inStock: boolean;
};

function mapApiResponseToCards(data: {
  platforms: {
    amazon?: { results: ApiResultItem[] };
    zepto?: { results: ApiResultItem[] };
    blinkit?: { results: ApiResultItem[] };
  };
}): CardItem[] {
  const cards: CardItem[] = [];
  let id = 0;
  const platforms = [
    { key: 'amazon' as const, results: data.platforms.amazon?.results ?? [] },
    { key: 'zepto' as const, results: data.platforms.zepto?.results ?? [] },
    { key: 'blinkit' as const, results: data.platforms.blinkit?.results ?? [] },
  ];
  for (const { key, results } of platforms) {
    const config = PLATFORM_CONFIG[key];
    for (const r of results) {
      const orig = r.original_price ?? r.price;
      const pct = orig > 0 ? Math.round(((orig - r.price) / orig) * 100) : 0;
      cards.push({
        id: `card-${++id}`,
        platform: config.platform,
        platformLetter: config.platformLetter,
        platformBg: config.platformBg,
        title: r.title,
        subtitle: config.subtitle,
        imageUri: PLACEHOLDER_IMAGE,
        delivery: r.delivery ?? '',
        deliveryType: config.deliveryType,
        price: `₹${r.price}`,
        originalPrice: `₹${orig}`,
        badge: pct > 0 ? `${pct}% OFF` : null,
        inStock: r.in_stock,
      });
    }
  }
  return cards;
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const isDark = colorScheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  const [searchQuery, setSearchQuery] = useState('Maggi 400g');
  const [isLoading, setIsLoading] = useState(true);
  const [productCards, setProductCards] = useState<CardItem[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setSearchError(null);
    try {
      const url = `${API_BASE}/api/search?query=${encodeURIComponent(searchQuery.trim())}&pincode=${DEFAULT_PINCODE}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Search failed: ${res.status}`);
      const data = await res.json();
      setProductCards(mapApiResponseToCards(data));
    } catch (e) {
      setSearchError(e instanceof Error ? e.message : 'Search failed');
      setProductCards([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchResults();
  }, []);

  const openLocationModal = useCallback(() => {
    router.push('/location-modal');
  }, [router]);

  const openRedirectModal = useCallback(() => {
    router.push('/redirect-modal');
  }, [router]);

  const handleSearchSubmit = useCallback(() => {
    fetchResults();
  }, [fetchResults]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDark ? AppColors.slate900 : '#fff', borderBottomColor: isDark ? AppColors.slate800 : AppColors.slate100 }]}>
        {/* Status bar placeholder */}
        <View style={styles.statusBar}>
          <Text style={[styles.statusBarText, { color: isDark ? AppColors.slate100 : AppColors.slate900 }]}>9:41</Text>
          <View style={styles.statusBarIcons}>
            <Text style={styles.statusIcon}>📶</Text>
            <Text style={styles.statusIcon}>📡</Text>
            <Text style={styles.statusIcon}>🔋</Text>
          </View>
        </View>
        {/* Search row */}
        <View style={styles.searchRow}>
          <View style={[styles.searchInputWrap, { backgroundColor: isDark ? AppColors.slate800 : AppColors.slate100 }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInput, { color: isDark ? AppColors.slate100 : AppColors.slate900 }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search products..."
              placeholderTextColor={AppColors.slate400}
              onSubmitEditing={handleSearchSubmit}
              returnKeyType="search"
              editable={!isLoading}
            />
            <TouchableOpacity hitSlop={12} onPress={handleSearchSubmit} disabled={isLoading}>
              <Text style={[styles.searchTriggerIcon, { color: AppColors.primary }]}>⌕</Text>
            </TouchableOpacity>
          </View>
        </View>
        {/* Location selector - opens Location Modal */}
        <TouchableOpacity style={styles.locationRow} onPress={openLocationModal} activeOpacity={0.7}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={[styles.locationText, { color: AppColors.primary }]}>Delivering to 110001</Text>
          <Text style={[styles.locationChevron, { color: AppColors.primary }]}>▼</Text>
        </TouchableOpacity>
        {/* Tabs */}
        <View style={[styles.tabsWrap, { backgroundColor: isDark ? AppColors.slate800 : AppColors.slate100 }]}>
          <View style={[styles.tab, { backgroundColor: isDark ? AppColors.slate700 : '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }]}>
            <Text style={[styles.tabText, { color: isDark ? AppColors.slate100 : AppColors.slate900, fontWeight: '600' }]}>All</Text>
          </View>
          <View style={styles.tab}>
            <Text style={[styles.tabText, { color: AppColors.slate500 }]}>10-Min Delivery</Text>
          </View>
          <View style={styles.tab}>
            <Text style={[styles.tabText, { color: AppColors.slate500 }]}>Standard E-com</Text>
          </View>
        </View>
      </View>

      {/* Scrollable content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isLoading && styles.scrollContentCenter]}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={AppColors.primary} />
            <Text style={[styles.loadingText, { color: AppColors.slate500 }]}>Fetching prices...</Text>
          </View>
        ) : (
          <>
            <View style={styles.resultRow}>
              <Text style={[styles.resultCount, { color: AppColors.slate500 }]}>
                {productCards.length} Result{productCards.length !== 1 ? 's' : ''} Found
              </Text>
              <TouchableOpacity style={styles.sortRow} disabled={productCards.length === 0}>
                <Text style={[styles.sortText, { color: AppColors.primary }]}>Sort by: Price</Text>
                <Text style={styles.sortIcon}>⇅</Text>
              </TouchableOpacity>
            </View>

            {searchError ? (
              <View style={styles.errorWrap}>
                <Text style={styles.errorText}>{searchError}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={fetchResults}>
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {productCards.map((card) => (
          <View
            key={card.id}
            style={[
              styles.card,
              {
                backgroundColor: isDark ? AppColors.slate800 : '#fff',
                borderColor: isDark ? AppColors.slate700 : AppColors.slate100,
              },
            ]}
          >
            <View style={[styles.platformBadge, { backgroundColor: isDark ? AppColors.slate900 : '#fff', borderColor: isDark ? AppColors.slate700 : AppColors.slate100 }]}>
              <View style={[styles.platformLetter, { backgroundColor: card.platformBg }]}>
                <Text style={styles.platformLetterText}>{card.platformLetter}</Text>
              </View>
            </View>
            <View style={[styles.cardImageWrap, { backgroundColor: isDark ? AppColors.slate700 : AppColors.slate50 }]}>
              <Image source={{ uri: card.imageUri }} style={styles.cardImage} contentFit="cover" />
            </View>
            <View style={styles.cardBody}>
              <View style={styles.cardTitleRow}>
                <Text style={[styles.cardTitle, { color: isDark ? AppColors.slate100 : AppColors.slate900 }]} numberOfLines={2}>
                  {card.title}
                </Text>
                <TouchableOpacity hitSlop={12}>
                  <Text style={styles.heartIcon}>♡</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.cardSubtitle, { color: AppColors.slate500 }]}>{card.subtitle}</Text>
              <View style={styles.cardFooter}>
                <View>
                  <View style={[styles.deliveryBadge, card.deliveryType === 'quick' ? styles.deliveryQuick : styles.deliveryStandard]}>
                    <Text style={[styles.deliveryBadgeText, card.deliveryType === 'quick' ? styles.deliveryQuickText : styles.deliveryStandardText]}>
                      {card.deliveryType === 'quick' ? '⚡' : '📦'} {card.delivery}
                    </Text>
                  </View>
                  <View style={styles.priceRow}>
                    <Text style={[styles.price, { color: isDark ? '#fff' : AppColors.slate900 }]}>{card.price}</Text>
                    <Text style={[styles.originalPrice, { color: AppColors.slate400 }]}>{card.originalPrice}</Text>
                    {card.badge ? (
                      <Text style={styles.badgeText}>{card.badge}</Text>
                    ) : null}
                  </View>
                </View>
                <TouchableOpacity
                  style={[
                    styles.goButton,
                    { backgroundColor: card.inStock ? AppColors.primary : AppColors.slate500 },
                  ]}
                  onPress={openRedirectModal}
                  activeOpacity={0.8}
                  disabled={!card.inStock}
                >
                  <Text style={styles.goButtonText}>{card.inStock ? 'Go to App' : 'Out of stock'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
            ))}
            <View style={{ height: 100 }} />
          </>
        )}
      </ScrollView>

      {/* Bottom nav */}
      <View style={[styles.bottomNav, { backgroundColor: isDark ? AppColors.slate900 : '#fff', borderTopColor: isDark ? AppColors.slate800 : AppColors.slate100 }]}>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>🏠</Text>
          <Text style={[styles.navLabel, { color: AppColors.slate400 }]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={[styles.navIcon, { color: AppColors.primary }]}>🔍</Text>
          <Text style={[styles.navLabel, { color: AppColors.primary }]}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>♡</Text>
          <Text style={[styles.navLabel, { color: AppColors.slate400 }]}>Saved</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={[styles.navLabel, { color: AppColors.slate400 }]}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 44 : 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    paddingHorizontal: 16,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  statusBarText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusBarIcons: { flexDirection: 'row', gap: 6 },
  statusIcon: { fontSize: 16 },
  searchRow: { marginBottom: 8 },
  searchInputWrap: {
    height: 44,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
    paddingRight: 12,
  },
  searchIcon: { fontSize: 20, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16 },
  cancelIcon: { fontSize: 18, color: AppColors.slate400 },
  searchTriggerIcon: { fontSize: 20, fontWeight: '600' },
  loadingWrap: {
    flex: 1,
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: { fontSize: 14 },
  scrollContentCenter: { flexGrow: 1, justifyContent: 'center' },
  errorWrap: {
    padding: 16,
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  errorText: { fontSize: 14, color: AppColors.red },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: AppColors.primary,
  },
  retryButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  locationIcon: { fontSize: 16 },
  locationText: { fontSize: 12, fontWeight: '500' },
  locationChevron: { fontSize: 12 },
  tabsWrap: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 8,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  tabText: { fontSize: 12 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 24 },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  resultCount: { fontSize: 14, fontWeight: '600' },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  sortText: { fontSize: 12, fontWeight: '500' },
  sortIcon: { fontSize: 14, color: AppColors.primary },
  card: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  platformBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 10,
    width: 28,
    height: 28,
    borderRadius: 9999,
    padding: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformLetter: {
    width: 20,
    height: 20,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformLetterText: { fontSize: 8, fontWeight: 'bold', color: '#fff' },
  cardImageWrap: {
    width: 96,
    height: 96,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 12,
  },
  cardImage: { width: '100%', height: '100%' },
  cardBody: { flex: 1, justifyContent: 'space-between', minWidth: 0 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '600', flex: 1, lineHeight: 20 },
  heartIcon: { fontSize: 20, color: AppColors.slate300 },
  cardSubtitle: { fontSize: 12, marginTop: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 },
  deliveryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    marginBottom: 4,
    borderWidth: 1,
  },
  deliveryQuick: { backgroundColor: AppColors.greenBg, borderColor: 'rgba(34,197,94,0.3)' },
  deliveryStandard: { backgroundColor: 'rgba(59,130,246,0.1)', borderColor: 'rgba(59,130,246,0.3)' },
  deliveryBadgeText: { fontSize: 10, fontWeight: '700' },
  deliveryQuickText: { color: AppColors.green },
  deliveryStandardText: { color: AppColors.blue },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontSize: 18, fontWeight: 'bold' },
  originalPrice: { fontSize: 12, textDecorationLine: 'line-through' },
  badgeText: { fontSize: 10, fontWeight: '600', color: AppColors.green },
  goButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  goButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
  },
  navItem: { flex: 1, alignItems: 'center', gap: 4 },
  navIcon: { fontSize: 24 },
  navLabel: { fontSize: 10, fontWeight: '500' },
});
