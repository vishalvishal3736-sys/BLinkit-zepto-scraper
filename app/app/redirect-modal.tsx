import { useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { AppColors } from '@/constants/theme';

export default function RedirectModalScreen() {
  const router = useRouter();
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleCancel = () => router.back();

  return (
    <View style={styles.overlay}>
      <View style={styles.backdrop} />
      <View style={styles.modalCard}>
        {/* Loading header */}
        <View style={styles.loadingSection}>
          <View style={styles.spinnerWrap}>
            <View style={styles.spinnerTrack} />
            <Animated.View style={[styles.spinnerBorder, { transform: [{ rotate: spin }] }]} />
            <View style={styles.spinnerIconWrap}>
              <Text style={styles.spinnerIcon}>🛒</Text>
            </View>
          </View>
          <Text style={styles.loadingTitle}>
            Taking you to <Text style={styles.loadingTitleBrand}>Zepto</Text>...
          </Text>
          <Text style={styles.loadingSubtitle}>Fetching best delivery options</Text>
        </View>
        {/* Price history block */}
        <View style={styles.priceSection}>
          <View style={[styles.priceCard, { backgroundColor: AppColors.cardDark, borderColor: AppColors.borderDark }]}>
            <View style={styles.priceHeader}>
              <View>
                <Text style={styles.priceLabel}>PRICE HISTORY</Text>
                <Text style={styles.priceProductName}>Maggi 2-Minute Noodles</Text>
                <Text style={styles.priceProductMeta}>420g Pack</Text>
              </View>
              <View style={styles.priceValueCol}>
                <Text style={styles.priceValue}>₹140</Text>
                <View style={styles.trendBadge}>
                  <Text style={styles.trendIcon}>↓</Text>
                  <Text style={styles.trendText}>-5%</Text>
                </View>
              </View>
            </View>
            {/* Chart placeholder */}
            <View style={styles.chartContainer}>
              <View style={styles.chartGrid}>
                <Text style={styles.chartGridLabel}>₹160</Text>
                <View style={[styles.chartGridLine, { borderColor: AppColors.borderDark }]} />
                <Text style={styles.chartGridLabel}>₹150</Text>
                <View style={[styles.chartGridLine, { borderColor: AppColors.borderDark }]} />
                <Text style={styles.chartGridLabel}>₹140</Text>
                <View style={[styles.chartGridLine, { borderColor: AppColors.borderDark }]} />
              </View>
              <View style={styles.chartArea}>
                <View style={[styles.chartLine, { backgroundColor: AppColors.primary }]} />
                <View style={[styles.chartDot, { backgroundColor: AppColors.primary }]} />
              </View>
            </View>
            <View style={[styles.chartAxis, { borderTopColor: AppColors.borderDark }]}>
              <Text style={styles.axisLabel}>30 Days Ago</Text>
              <Text style={styles.axisLabel}>15 Days Ago</Text>
              <Text style={[styles.axisLabel, styles.axisLabelToday]}>Today</Text>
            </View>
          </View>
        </View>
        {/* Cancel button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.cancelButton, { backgroundColor: AppColors.cardDark, borderColor: AppColors.borderDark }]}
            onPress={handleCancel}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelIcon}>✕</Text>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: AppColors.cardDarkAlt,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.borderDark,
    overflow: 'hidden',
    maxHeight: '90%',
  },
  loadingSection: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  spinnerWrap: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  spinnerTrack: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    borderColor: AppColors.borderDark,
  },
  spinnerBorder: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    borderColor: 'transparent',
    borderTopColor: AppColors.primary,
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  spinnerIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerIcon: { fontSize: 24 },
  loadingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  loadingTitleBrand: { color: AppColors.primary },
  loadingSubtitle: { fontSize: 14, color: AppColors.textMuted },
  priceSection: { paddingHorizontal: 24, paddingBottom: 24 },
  priceCard: {
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: AppColors.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
  priceProductName: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  priceProductMeta: { fontSize: 14, color: AppColors.textMuted, marginTop: 2 },
  priceValueCol: { alignItems: 'flex-end' },
  priceValue: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.redBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 4,
    marginTop: 4,
  },
  trendIcon: { fontSize: 12, color: AppColors.red },
  trendText: { fontSize: 12, fontWeight: '600', color: AppColors.red },
  chartContainer: { height: 160, marginBottom: 8 },
  chartGrid: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 24 },
  chartGridLabel: { fontSize: 10, fontWeight: '500', color: AppColors.textMuted, marginBottom: 4 },
  chartGridLine: { borderBottomWidth: 1, borderStyle: 'dashed', marginBottom: 8 },
  chartArea: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 32,
    height: 80,
    justifyContent: 'flex-end',
    paddingHorizontal: 8,
  },
  chartLine: {
    height: 3,
    borderRadius: 2,
    width: '85%',
    alignSelf: 'flex-end',
  },
  chartDot: {
    position: 'absolute',
    right: 8,
    bottom: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: AppColors.cardDark,
  },
  chartAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
  },
  axisLabel: { fontSize: 10, fontWeight: '500', color: AppColors.textMutedDark },
  axisLabelToday: { color: AppColors.textMuted, fontWeight: '700' },
  footer: {
    padding: 16,
    paddingBottom: 32,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: AppColors.borderDark,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 24,
    borderRadius: 9999,
    borderWidth: 1,
  },
  cancelIcon: { fontSize: 18, color: AppColors.textMuted },
  cancelText: { fontSize: 14, fontWeight: '500', color: AppColors.textMuted },
});
