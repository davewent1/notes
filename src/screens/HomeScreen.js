import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { DIET_TYPES } from '../data/meals';

const { width } = Dimensions.get('window');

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
  purple: '#7C3AED',
  purplePale: '#F5F3FF',
  blue: '#2563EB',
  bluePale: '#EFF6FF',
};

function getTodayDayIndex() {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1; // Mon=0, Sun=6
}

function StatCard({ icon, label, value, color, bgColor }) {
  return (
    <View style={[styles.statCard, { backgroundColor: bgColor }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MealPreviewCard({ meal, day, isToday }) {
  if (!meal) return null;
  return (
    <View style={[styles.mealPreview, isToday && styles.mealPreviewToday]}>
      {isToday && (
        <View style={styles.todayBadge}>
          <Text style={styles.todayBadgeText}>TODAY</Text>
        </View>
      )}
      <Text style={styles.mealPreviewEmoji}>{meal.emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.mealPreviewDay}>{day}</Text>
        <Text style={styles.mealPreviewName} numberOfLines={1}>
          {meal.name}
        </Text>
        <Text style={styles.mealPreviewMeta}>
          <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} /> {meal.prepTime} min
          {'  '}
          <Ionicons name="people-outline" size={12} color={COLORS.textSecondary} /> {meal.servings} servings
        </Text>
      </View>
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { state, generateMealPlan, DAYS } = useApp();
  const { profile, weeklyMeals, groceryList } = state;

  const todayIndex = getTodayDayIndex();
  const checkedCount = groceryList.filter((i) => i.checked).length;
  const uncheckedCount = groceryList.length - checkedCount;
  const dietLabel = DIET_TYPES.find((d) => d.id === profile.dietType)?.label ?? 'No Restriction';
  const isSetup = profile.storeName || profile.allergies.length > 0 || profile.dietType !== 'none';

  const previewDays = DAYS.slice(0, 4);
  const previewMeals = weeklyMeals.slice(0, 4);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good{getGreeting()},</Text>
            <Text style={styles.title}>Meal Planner 🍽️</Text>
          </View>
          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="settings-outline" size={22} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Setup Prompt */}
        {!isSetup && (
          <TouchableOpacity
            style={styles.setupBanner}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="information-circle-outline" size={22} color={COLORS.accent} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.setupBannerTitle}>Set up your preferences</Text>
              <Text style={styles.setupBannerText}>
                Tell us your diet, allergies & grocery store to get started.
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.accent} />
          </TouchableOpacity>
        )}

        {/* Profile Summary */}
        {isSetup && (
          <View style={styles.profileSummary}>
            <View style={styles.profileRow}>
              <Ionicons name="leaf-outline" size={16} color={COLORS.primary} />
              <Text style={styles.profileText}>{dietLabel}</Text>
            </View>
            {profile.allergies.length > 0 && (
              <View style={styles.profileRow}>
                <Ionicons name="warning-outline" size={16} color={COLORS.accent} />
                <Text style={styles.profileText}>
                  Avoiding: {profile.allergies.join(', ')}
                </Text>
              </View>
            )}
            {profile.storeName ? (
              <View style={styles.profileRow}>
                <Ionicons name="storefront-outline" size={16} color={COLORS.blue} />
                <Text style={styles.profileText}>{profile.storeName}</Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard
            icon="restaurant-outline"
            label="Meals planned"
            value={weeklyMeals.length}
            color={COLORS.primary}
            bgColor={COLORS.primaryPale}
          />
          <StatCard
            icon="cart-outline"
            label="Items to buy"
            value={uncheckedCount}
            color={COLORS.accent}
            bgColor={COLORS.accentPale}
          />
          <StatCard
            icon="checkmark-circle-outline"
            label="Items ready"
            value={checkedCount}
            color={COLORS.purple}
            bgColor={COLORS.purplePale}
          />
        </View>

        {/* This Week's Meals */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>This Week's Dinners</Text>
          <TouchableOpacity onPress={() => navigation.navigate('MealPlanner')}>
            <Text style={styles.sectionLink}>See all</Text>
          </TouchableOpacity>
        </View>

        {weeklyMeals.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🥗</Text>
            <Text style={styles.emptyTitle}>No meals planned yet</Text>
            <Text style={styles.emptyText}>
              Go to the Meal Planner tab to generate this week's dinners.
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={generateMealPlan}
            >
              <Ionicons name="sparkles-outline" size={16} color="#fff" />
              <Text style={styles.emptyBtnText}>Generate Meal Plan</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.mealsPreviewList}>
            {previewMeals.map((meal, i) => (
              <MealPreviewCard
                key={i}
                meal={meal}
                day={previewDays[i]}
                isToday={i === todayIndex}
              />
            ))}
          </View>
        )}

        {/* Grocery List Quick Look */}
        {groceryList.length > 0 && (
          <>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Grocery List</Text>
              <TouchableOpacity onPress={() => navigation.navigate('GroceryList')}>
                <Text style={styles.sectionLink}>View full list</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.groceryPreviewCard}
              onPress={() => navigation.navigate('GroceryList')}
            >
              <View style={styles.groceryProgressBar}>
                <View
                  style={[
                    styles.groceryProgressFill,
                    {
                      width: groceryList.length > 0
                        ? `${(checkedCount / groceryList.length) * 100}%`
                        : '0%',
                    },
                  ]}
                />
              </View>
              <Text style={styles.groceryProgressText}>
                {checkedCount} of {groceryList.length} items ready
              </Text>
              {profile.storeName ? (
                <View style={styles.storeRow}>
                  <Ionicons name="storefront-outline" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.storeText}>
                    Shopping at {profile.storeName}
                    {profile.deliveryEnabled ? ' (Delivery)' : ''}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return ' morning';
  if (h < 17) return ' afternoon';
  return ' evening';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 16 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 20,
    paddingBottom: 16,
  },
  greeting: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },

  setupBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3E8',
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F6C28B',
  },
  setupBannerTitle: { fontSize: 14, fontWeight: '700', color: COLORS.accent },
  setupBannerText: { fontSize: 12, color: '#9A5F1A', marginTop: 2 },

  profileSummary: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  profileText: { fontSize: 13, color: COLORS.text, fontWeight: '500' },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', fontWeight: '500' },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text },
  sectionLink: { fontSize: 14, color: COLORS.primary, fontWeight: '600' },

  emptyCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 18 },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 16,
  },
  emptyBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  mealsPreviewList: { gap: 8, marginBottom: 20 },
  mealPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  mealPreviewToday: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryPale,
  },
  todayBadge: {
    position: 'absolute',
    top: 8,
    right: 10,
    backgroundColor: COLORS.primary,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  todayBadgeText: { fontSize: 10, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  mealPreviewEmoji: { fontSize: 32 },
  mealPreviewDay: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  mealPreviewName: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 1 },
  mealPreviewMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },

  groceryPreviewCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  groceryProgressBar: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  groceryProgressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  groceryProgressText: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  storeText: { fontSize: 12, color: COLORS.textSecondary },
});
