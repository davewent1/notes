import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Switch,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { ALLERGENS, DIET_TYPES } from '../data/meals';

const COLORS = {
  primary: '#3B7D44',
  primaryLight: '#5BA46A',
  primaryPale: '#EBF5ED',
  accent: '#E8832A',
  background: '#F7F8FA',
  card: '#FFFFFF',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  danger: '#EF4444',
  allergenBg: '#FEF2F2',
  allergenActive: '#EF4444',
};

const ALLERGEN_LABELS = {
  nuts: 'Tree Nuts',
  dairy: 'Dairy',
  gluten: 'Gluten',
  eggs: 'Eggs',
  shellfish: 'Shellfish',
  soy: 'Soy',
  fish: 'Fish',
};

const ALLERGEN_EMOJIS = {
  nuts: '🥜',
  dairy: '🥛',
  gluten: '🌾',
  eggs: '🥚',
  shellfish: '🦐',
  soy: '🫘',
  fish: '🐟',
};

const STORE_TYPES = [
  { id: 'in-store', label: 'In-Store', icon: 'storefront-outline' },
  { id: 'pickup', label: 'Pickup', icon: 'bag-outline' },
  { id: 'delivery', label: 'Delivery', icon: 'car-outline' },
];

export default function SettingsScreen() {
  const { state, updateProfile } = useApp();
  const [form, setForm] = useState({ ...state.profile });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm({ ...state.profile });
  }, [state.profile]);

  const toggleAllergen = (allergen) => {
    setForm((prev) => {
      const allergies = prev.allergies.includes(allergen)
        ? prev.allergies.filter((a) => a !== allergen)
        : [...prev.allergies, allergen];
      return { ...prev, allergies };
    });
  };

  const handleSave = () => {
    if (!form.storeName.trim() && form.deliveryEnabled) {
      Alert.alert('Missing Store', 'Please enter your grocery store name to enable ordering.');
      return;
    }
    updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const hasChanges = JSON.stringify(form) !== JSON.stringify(state.profile);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.title}>Settings</Text>
            <Text style={styles.subtitle}>Personalize your meal planner</Text>
          </View>

          {/* Diet Type */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="leaf-outline" size={20} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Diet Type</Text>
            </View>
            <View style={styles.chipGrid}>
              {DIET_TYPES.map((diet) => {
                const active = form.dietType === diet.id;
                return (
                  <TouchableOpacity
                    key={diet.id}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setForm((p) => ({ ...p, dietType: diet.id }))}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {diet.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Allergies */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="warning-outline" size={20} color={COLORS.danger} />
              <Text style={styles.sectionTitle}>Allergies</Text>
            </View>
            <Text style={styles.sectionHint}>
              Meals containing these ingredients will be excluded from suggestions.
            </Text>
            <View style={styles.allergenGrid}>
              {ALLERGENS.map((allergen) => {
                const active = form.allergies.includes(allergen);
                return (
                  <TouchableOpacity
                    key={allergen}
                    style={[styles.allergenChip, active && styles.allergenChipActive]}
                    onPress={() => toggleAllergen(allergen)}
                  >
                    <Text style={styles.allergenEmoji}>{ALLERGEN_EMOJIS[allergen]}</Text>
                    <Text
                      style={[styles.allergenLabel, active && styles.allergenLabelActive]}
                    >
                      {ALLERGEN_LABELS[allergen]}
                    </Text>
                    {active && (
                      <Ionicons name="checkmark-circle" size={16} color={COLORS.allergenActive} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Grocery Store */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="storefront-outline" size={20} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Grocery Store</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="e.g. Whole Foods, Kroger, Walmart..."
              placeholderTextColor={COLORS.textSecondary}
              value={form.storeName}
              onChangeText={(v) => setForm((p) => ({ ...p, storeName: v }))}
              returnKeyType="done"
            />

            <Text style={styles.sectionSubLabel}>Shopping Method</Text>
            <View style={styles.storeTypeRow}>
              {STORE_TYPES.map((st) => {
                const active = form.storeType === st.id;
                return (
                  <TouchableOpacity
                    key={st.id}
                    style={[styles.storeTypeBtn, active && styles.storeTypeBtnActive]}
                    onPress={() =>
                      setForm((p) => ({
                        ...p,
                        storeType: st.id,
                        deliveryEnabled: st.id === 'delivery',
                      }))
                    }
                  >
                    <Ionicons
                      name={st.icon}
                      size={20}
                      color={active ? COLORS.primary : COLORS.textSecondary}
                    />
                    <Text
                      style={[styles.storeTypeLabel, active && styles.storeTypeLabelActive]}
                    >
                      {st.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Order Groceries Toggle */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="cart-outline" size={20} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Online Ordering</Text>
            </View>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleLabel}>Enable grocery ordering</Text>
                <Text style={styles.toggleHint}>
                  Shows an "Order Now" button on your grocery list
                </Text>
              </View>
              <Switch
                value={form.deliveryEnabled}
                onValueChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    deliveryEnabled: v,
                    storeType: v ? 'delivery' : p.storeType === 'delivery' ? 'pickup' : p.storeType,
                  }))
                }
                trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
                thumbColor={form.deliveryEnabled ? COLORS.primary : '#f4f3f4'}
              />
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[
              styles.saveBtn,
              !hasChanges && styles.saveBtnDisabled,
              saved && styles.saveBtnSaved,
            ]}
            onPress={handleSave}
            disabled={!hasChanges && !saved}
          >
            <Ionicons
              name={saved ? 'checkmark-circle' : 'save-outline'}
              size={20}
              color="#fff"
            />
            <Text style={styles.saveBtnText}>
              {saved ? 'Saved! Meal plan updated.' : 'Save & Update Meal Plan'}
            </Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 16 },
  header: { paddingTop: 20, paddingBottom: 16 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },

  section: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginLeft: 8,
  },
  sectionHint: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 12, lineHeight: 18 },
  sectionSubLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 12,
    marginBottom: 8,
  },

  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: COLORS.background,
  },
  chipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryPale },
  chipText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  chipTextActive: { color: COLORS.primary, fontWeight: '700' },

  allergenGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  allergenChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    backgroundColor: COLORS.background,
  },
  allergenChipActive: { borderColor: COLORS.allergenActive, backgroundColor: COLORS.allergenBg },
  allergenEmoji: { fontSize: 16 },
  allergenLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  allergenLabelActive: { color: COLORS.allergenActive, fontWeight: '700' },

  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },

  storeTypeRow: { flexDirection: 'row', gap: 8 },
  storeTypeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    gap: 4,
    backgroundColor: COLORS.background,
  },
  storeTypeBtnActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryPale },
  storeTypeLabel: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  storeTypeLabelActive: { color: COLORS.primary, fontWeight: '700' },

  toggleRow: { flexDirection: 'row', alignItems: 'center' },
  toggleLabel: { fontSize: 15, fontWeight: '600', color: COLORS.text },
  toggleHint: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnDisabled: { backgroundColor: COLORS.textSecondary, shadowOpacity: 0 },
  saveBtnSaved: { backgroundColor: '#22C55E' },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
