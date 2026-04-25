import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { GROCERY_CATEGORIES } from '../data/meals';

const COLORS = {
  primary: '#3B7D44',
  primaryLight: '#5BA46A',
  primaryPale: '#EBF5ED',
  accent: '#E8832A',
  accentPale: '#FEF3E8',
  background: '#F7F8FA',
  card: '#FFFFFF',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  success: '#22C55E',
  successPale: '#F0FDF4',
};

function formatQty(quantity, unit) {
  if (unit === 'to taste') return 'to taste';
  const q = Number.isInteger(quantity) ? quantity : parseFloat(quantity.toFixed(1));
  return `${q} ${unit}`;
}

function GroceryItem({ item, onToggle }) {
  return (
    <TouchableOpacity
      style={[styles.itemRow, item.checked && styles.itemRowChecked]}
      onPress={() => onToggle(item.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, item.checked && styles.checkboxChecked]}>
        {item.checked && <Ionicons name="checkmark" size={14} color="#fff" />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
          {item.name}
        </Text>
      </View>
      <Text style={[styles.itemQty, item.checked && styles.itemQtyChecked]}>
        {formatQty(item.quantity, item.unit)}
      </Text>
    </TouchableOpacity>
  );
}

export default function GroceryListScreen() {
  const { state, toggleGroceryItem, uncheckAllGrocery } = useApp();
  const { groceryList, profile } = state;
  const [showChecked, setShowChecked] = useState(true);

  const checkedCount = groceryList.filter((i) => i.checked).length;
  const totalCount = groceryList.length;
  const progressPct = totalCount > 0 ? checkedCount / totalCount : 0;

  // Group by category, maintaining GROCERY_CATEGORIES order
  const grouped = GROCERY_CATEGORIES.reduce((acc, cat) => {
    const items = groceryList.filter(
      (i) => i.category === cat && (showChecked || !i.checked)
    );
    if (items.length > 0) acc.push({ title: cat, data: items });
    return acc;
  }, []);

  // Catch-all for items with unlisted categories
  const otherItems = groceryList.filter(
    (i) =>
      !GROCERY_CATEGORIES.includes(i.category) &&
      (showChecked || !i.checked)
  );
  if (otherItems.length > 0) {
    grouped.push({ title: 'Other', data: otherItems });
  }

  const handleOrder = () => {
    if (!profile.storeName) {
      Alert.alert('No Store Set', 'Add a grocery store in Settings first.');
      return;
    }
    const unchecked = groceryList.filter((i) => !i.checked);
    Alert.alert(
      `Order from ${profile.storeName}?`,
      `Your list of ${unchecked.length} item${unchecked.length !== 1 ? 's' : ''} will be sent for ${
        profile.storeType === 'delivery' ? 'delivery' : 'pickup'
      }.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Place Order',
          onPress: () => {
            Alert.alert(
              '🛒 Order Placed!',
              `Your groceries have been ordered from ${profile.storeName}. You'll receive a confirmation shortly.`,
              [{ text: 'Great!', style: 'default' }]
            );
          },
        },
      ]
    );
  };

  const handleUncheckAll = () => {
    Alert.alert('Uncheck All?', 'This will uncheck all items on your list.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Uncheck All', onPress: uncheckAllGrocery, style: 'destructive' },
    ]);
  };

  if (groceryList.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>Your list is empty</Text>
          <Text style={styles.emptyText}>
            Plan some meals first and your grocery list will be automatically generated.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Grocery List</Text>
            {profile.storeName ? (
              <View style={styles.storeRow}>
                <Ionicons name="storefront-outline" size={14} color={COLORS.primary} />
                <Text style={styles.storeText}>
                  {profile.storeName}
                  {profile.deliveryEnabled ? ' · Delivery' : profile.storeType === 'pickup' ? ' · Pickup' : ''}
                </Text>
              </View>
            ) : null}
          </View>
          <TouchableOpacity style={styles.uncheckBtn} onPress={handleUncheckAll}>
            <Ionicons name="refresh-outline" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progressPct * 100}%` }]} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressText}>
              {checkedCount} of {totalCount} items
            </Text>
            {checkedCount === totalCount && totalCount > 0 && (
              <Text style={styles.allDoneText}>All done! 🎉</Text>
            )}
          </View>
        </View>

        {/* Filter Toggle */}
        <View style={styles.filterRow}>
          <Text style={styles.filterLabel}>
            {grouped.reduce((n, s) => n + s.data.length, 0)} items
            {!showChecked && checkedCount > 0 ? ` (${checkedCount} hidden)` : ''}
          </Text>
          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => setShowChecked((v) => !v)}
          >
            <Ionicons
              name={showChecked ? 'eye-off-outline' : 'eye-outline'}
              size={16}
              color={COLORS.primary}
            />
            <Text style={styles.filterBtnText}>
              {showChecked ? 'Hide checked' : 'Show checked'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* List */}
        <SectionList
          sections={grouped}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionCount}>{section.data.length}</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <GroceryItem item={item} onToggle={toggleGroceryItem} />
          )}
          renderSectionFooter={() => <View style={{ height: 4 }} />}
          contentContainerStyle={{ paddingBottom: profile.deliveryEnabled || profile.storeType !== 'in-store' ? 100 : 32 }}
        />

        {/* Order Button */}
        {(profile.deliveryEnabled || profile.storeType !== 'in-store') && (
          <View style={styles.orderBtnContainer}>
            <TouchableOpacity style={styles.orderBtn} onPress={handleOrder}>
              <Ionicons
                name={profile.deliveryEnabled ? 'car-outline' : 'bag-outline'}
                size={22}
                color="#fff"
              />
              <View>
                <Text style={styles.orderBtnTitle}>
                  {profile.deliveryEnabled ? 'Order for Delivery' : 'Order for Pickup'}
                </Text>
                {profile.storeName ? (
                  <Text style={styles.orderBtnSub}>{profile.storeName}</Text>
                ) : null}
              </View>
              <View style={styles.orderBadge}>
                <Text style={styles.orderBadgeText}>
                  {groceryList.filter((i) => !i.checked).length}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 16 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  storeText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  uncheckBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },

  progressCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  progressBarBg: {
    height: 10,
    backgroundColor: COLORS.border,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 5,
  },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  progressText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  allDoneText: { fontSize: 13, color: COLORS.success, fontWeight: '700' },

  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  filterLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  filterBtnText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  sectionCount: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },

  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 13,
    marginBottom: 6,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  itemRowChecked: {
    backgroundColor: COLORS.successPale,
    opacity: 0.75,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: COLORS.success, borderColor: COLORS.success },
  itemName: { fontSize: 15, color: COLORS.text, fontWeight: '500' },
  itemNameChecked: { textDecorationLine: 'line-through', color: COLORS.textSecondary },
  itemQty: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  itemQtyChecked: { color: COLORS.border },

  orderBtnContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  orderBtnTitle: { fontSize: 16, fontWeight: '800', color: '#fff' },
  orderBtnSub: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 1 },
  orderBadge: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 12,
    minWidth: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  orderBadgeText: { fontSize: 14, fontWeight: '800', color: '#fff' },

  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
});
