import { useRouter } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppColors, Colors } from '@/constants/theme';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

const savedAddresses = [
  { id: '1', label: 'Home', icon: '🏠', address: '12 Elm Street, Apt 4B, Greenwood Heights', isDefault: true, iconBg: 'blue' },
  { id: '2', label: 'Office', icon: '💼', address: 'Tech Park, Building C, Floor 5, Silicon Valley', isDefault: false, iconBg: 'slate' },
  { id: '3', label: "Mom's House", icon: '♥', address: '842 Willow Creek Dr, San Jose, CA 95125', isDefault: false, iconBg: 'slate' },
];

export default function LocationModalScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  const handleClose = () => router.back();

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.backdrop} onPress={handleClose} activeOpacity={1} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheetWrap}
      >
        <View style={[styles.sheet, { backgroundColor: isDark ? AppColors.neutralSurfaceDark : '#fff' }]}>
          {/* Drag handle */}
          <View style={styles.dragHandle}>
            <View style={[styles.dragBar, { backgroundColor: isDark ? AppColors.slate600 : AppColors.slate300 }]} />
          </View>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: isDark ? '#fff' : AppColors.slate900 }]}>
              Where do you want delivery?
            </Text>
            <Text style={[styles.subtitle, { color: isDark ? AppColors.slate400 : AppColors.slate500 }]}>
              Prices and availability depend on your location.
            </Text>
          </View>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* GPS button */}
            <TouchableOpacity
              style={[styles.gpsButton, { backgroundColor: AppColors.primary }]}
              activeOpacity={0.8}
            >
              <Text style={styles.gpsIcon}>📍</Text>
              <Text style={styles.gpsButtonText}>Use Current GPS Location</Text>
            </TouchableOpacity>
            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { borderTopColor: isDark ? AppColors.slate700 : AppColors.slate200 }]} />
              <Text style={[styles.dividerText, { color: AppColors.slate400 }]}>Or enter manually</Text>
              <View style={[styles.dividerLine, { borderTopColor: isDark ? AppColors.slate700 : AppColors.slate200 }]} />
            </View>
            {/* Pincode input */}
            <View style={[styles.inputWrap, { backgroundColor: isDark ? 'rgba(30,41,59,0.5)' : AppColors.slate50, borderColor: isDark ? AppColors.slate700 : AppColors.slate200 }]}>
              <TextInput
                style={[styles.input, { color: isDark ? '#fff' : AppColors.slate900 }]}
                placeholder="Enter Pincode manually"
                placeholderTextColor={AppColors.slate400}
                keyboardType="number-pad"
              />
              <TouchableOpacity style={styles.inputSearchBtn}>
                <Text style={styles.inputSearchIcon}>🔍</Text>
              </TouchableOpacity>
            </View>
            {/* Saved addresses */}
            <Text style={[styles.sectionTitle, { color: AppColors.slate500 }]}>Recent Saved Addresses</Text>
            {savedAddresses.map((addr) => (
              <TouchableOpacity
                key={addr.id}
                style={[
                  styles.addressCard,
                  {
                    backgroundColor: 'transparent',
                    borderWidth: 1,
                    borderColor: 'transparent',
                  },
                ]}
                activeOpacity={0.7}
              >
                <View style={[styles.addressIconWrap, addr.iconBg === 'blue' ? styles.addressIconBlue : styles.addressIconSlate]}>
                  <Text style={styles.addressIcon}>{addr.icon}</Text>
                </View>
                <View style={styles.addressBody}>
                  <View style={styles.addressLabelRow}>
                    <Text style={[styles.addressLabel, { color: isDark ? '#fff' : AppColors.slate900 }]}>{addr.label}</Text>
                    {addr.isDefault ? (
                      <View style={[styles.defaultBadge, { backgroundColor: isDark ? AppColors.slate700 : AppColors.slate100 }]}>
                        <Text style={[styles.defaultBadgeText, { color: isDark ? AppColors.slate300 : AppColors.slate500 }]}>Default</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.addressText, { color: isDark ? AppColors.slate400 : AppColors.slate500 }]} numberOfLines={1}>
                    {addr.address}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={[styles.footer, { backgroundColor: isDark ? AppColors.neutralSurfaceDark : '#fff' }]} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  sheetWrap: {
    maxHeight: '90%',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    paddingBottom: 24,
  },
  dragHandle: {
    paddingTop: 12,
    paddingBottom: 8,
    alignItems: 'center',
  },
  dragBar: {
    width: 48,
    height: 6,
    borderRadius: 9999,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 8,
    paddingTop: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  scroll: { maxHeight: 400 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, gap: 24 },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  gpsIcon: { fontSize: 22 },
  gpsButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  dividerLine: { flex: 1, borderTopWidth: 1 },
  dividerText: { marginHorizontal: 16, fontSize: 12, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 1 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
  },
  input: { flex: 1, fontSize: 16, fontWeight: '500' },
  inputSearchBtn: { padding: 8 },
  inputSearchIcon: { fontSize: 24 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  addressCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    padding: 12,
    borderRadius: 12,
  },
  addressIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressIconBlue: { backgroundColor: 'rgba(43, 140, 238, 0.15)' },
  addressIconSlate: { backgroundColor: 'rgba(100, 116, 139, 0.2)' },
  addressIcon: { fontSize: 20 },
  addressBody: { flex: 1, minWidth: 0 },
  addressLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  addressLabel: { fontSize: 15, fontWeight: '600' },
  defaultBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  defaultBadgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  addressText: { fontSize: 14 },
  footer: { height: 24 },
});
