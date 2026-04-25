import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { filterMealsByProfile } from '../data/meals';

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
};

function getTodayDayIndex() {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1;
}

function DietBadge({ tag }) {
  const configs = {
    vegan: { bg: '#D1FAE5', text: '#065F46', label: 'Vegan' },
    vegetarian: { bg: '#DCFCE7', text: '#166534', label: 'Vegetarian' },
    'gluten-free': { bg: '#FEF3C7', text: '#92400E', label: 'GF' },
    'dairy-free': { bg: '#DBEAFE', text: '#1E40AF', label: 'DF' },
    keto: { bg: '#F3E8FF', text: '#6B21A8', label: 'Keto' },
    paleo: { bg: '#FFE4E6', text: '#9F1239', label: 'Paleo' },
  };
  const c = configs[tag];
  if (!c) return null;
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <Text style={[styles.badgeText, { color: c.text }]}>{c.label}</Text>
    </View>
  );
}

function IngredientsModal({ meal, visible, onClose }) {
  if (!meal) return null;
  const byCategory = meal.ingredients.reduce((acc, ing) => {
    if (!acc[ing.category]) acc[ing.category] = [];
    acc[ing.category].push(ing);
    return acc;
  }, {});

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalSafe}>
        <View style={styles.modalHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.modalEmoji}>{meal.emoji}</Text>
            <Text style={styles.modalTitle}>{meal.name}</Text>
            <Text style={styles.modalDesc}>{meal.description}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={COLORS.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.modalMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
            <Text style={styles.metaText}>{meal.prepTime} min</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="people-outline" size={16} color={COLORS.primary} />
            <Text style={styles.metaText}>{meal.servings} servings</Text>
          </View>
          <View style={styles.metaBadges}>
            {meal.tags.slice(0, 3).map((t) => (
              <DietBadge key={t} tag={t} />
            ))}
          </View>
        </View>

        <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
          <Text style={styles.ingredientsTitle}>Ingredients</Text>
          {Object.entries(byCategory).map(([cat, ings]) => (
            <View key={cat} style={styles.categoryBlock}>
              <Text style={styles.categoryLabel}>{cat}</Text>
              {ings.map((ing, i) => (
                <View key={i} style={styles.ingredientRow}>
                  <View style={styles.ingredientDot} />
                  <Text style={styles.ingredientText}>
                    {ing.name}
                  </Text>
                  <Text style={styles.ingredientQty}>
                    {ing.unit === 'to taste' ? 'to taste' : `${ing.quantity} ${ing.unit}`}
                  </Text>
                </View>
              ))}
            </View>
          ))}
          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

function MealDayCard({ meal, day, dayIndex, isToday, onSwap, onViewDetails }) {
  return (
    <View style={[styles.dayCard, isToday && styles.dayCardToday]}>
      <View style={styles.dayCardHeader}>
        <View style={styles.dayInfo}>
          <Text style={[styles.dayName, isToday && styles.dayNameToday]}>{day}</Text>
          {isToday && <View style={styles.todayDot} />}
        </View>
        <TouchableOpacity style={styles.swapBtn} onPress={() => onSwap(dayIndex)}>
          <Ionicons name="shuffle-outline" size={18} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {meal ? (
        <TouchableOpacity onPress={() => onViewDetails(meal)} activeOpacity={0.8}>
          <View style={styles.mealContent}>
            <Text style={styles.mealEmoji}>{meal.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.mealName}>{meal.name}</Text>
              <Text style={styles.mealDesc} numberOfLines={1}>{meal.description}</Text>
              <View style={styles.mealFooter}>
                <View style={styles.mealMeta}>
                  <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                  <Text style={styles.mealMetaText}>{meal.prepTime} min</Text>
                </View>
                <View style={styles.badgeRow}>
                  {meal.tags.slice(0, 2).map((t) => (
                    <DietBadge key={t} tag={t} />
                  ))}
                </View>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textSecondary} />
          </View>
        </TouchableOpacity>
      ) : (
        <View style={styles.noMeal}>
          <Text style={styles.noMealText}>No meal assigned</Text>
        </View>
      )}
    </View>
  );
}

export default function MealPlannerScreen() {
  const { state, generateMealPlan, swapMeal, DAYS } = useApp();
  const { weeklyMeals, profile } = state;
  const [selectedMeal, setSelectedMeal] = useState(null);
  const todayIndex = getTodayDayIndex();

  const eligibleCount = filterMealsByProfile(
    require('../data/meals').MEALS,
    profile
  ).length;

  const handleGeneratePlan = () => {
    if (weeklyMeals.length > 0) {
      Alert.alert(
        'Replace Meal Plan?',
        'This will generate a brand new 7-day meal plan.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Generate', onPress: generateMealPlan, style: 'default' },
        ]
      );
    } else {
      generateMealPlan();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Meal Planner</Text>
            <Text style={styles.subtitle}>
              {eligibleCount} meals match your preferences
            </Text>
          </View>
          <TouchableOpacity style={styles.generateBtn} onPress={handleGeneratePlan}>
            <Ionicons name="sparkles-outline" size={18} color="#fff" />
            <Text style={styles.generateBtnText}>Refresh All</Text>
          </TouchableOpacity>
        </View>

        {eligibleCount === 0 && (
          <View style={styles.noMatchCard}>
            <Ionicons name="alert-circle-outline" size={32} color={COLORS.accent} />
            <Text style={styles.noMatchTitle}>No meals available</Text>
            <Text style={styles.noMatchText}>
              Your current diet and allergy settings don't match any meals. Try adjusting them in Settings.
            </Text>
          </View>
        )}

        <View style={styles.daysList}>
          {DAYS.map((day, i) => (
            <MealDayCard
              key={day}
              meal={weeklyMeals[i]}
              day={day}
              dayIndex={i}
              isToday={i === todayIndex}
              onSwap={swapMeal}
              onViewDetails={setSelectedMeal}
            />
          ))}
        </View>

        {weeklyMeals.length === 0 && eligibleCount > 0 && (
          <TouchableOpacity style={styles.bigGenerateBtn} onPress={generateMealPlan}>
            <Ionicons name="sparkles" size={22} color="#fff" />
            <Text style={styles.bigGenerateBtnText}>Generate This Week's Meals</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      <IngredientsModal
        meal={selectedMeal}
        visible={!!selectedMeal}
        onClose={() => setSelectedMeal(null)}
      />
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
    paddingBottom: 16,
  },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3 },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  generateBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  noMatchCard: {
    backgroundColor: '#FEF3E8',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F6C28B',
  },
  noMatchTitle: { fontSize: 16, fontWeight: '700', color: COLORS.accent },
  noMatchText: { fontSize: 13, color: '#9A5F1A', textAlign: 'center', lineHeight: 18 },

  daysList: { gap: 10 },

  dayCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  dayCardToday: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  dayCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dayInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dayName: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8 },
  dayNameToday: { color: COLORS.primary },
  todayDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  swapBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primaryPale,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mealContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mealEmoji: { fontSize: 36 },
  mealName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  mealDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  mealFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  mealMeta: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  mealMetaText: { fontSize: 12, color: COLORS.textSecondary },
  badgeRow: { flexDirection: 'row', gap: 4 },

  noMeal: { paddingVertical: 8 },
  noMealText: { fontSize: 13, color: COLORS.textSecondary, fontStyle: 'italic' },

  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { fontSize: 11, fontWeight: '700' },

  bigGenerateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 18,
    marginTop: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bigGenerateBtnText: { fontSize: 16, fontWeight: '800', color: '#fff' },

  // Modal
  modalSafe: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: {
    flexDirection: 'row',
    padding: 20,
    paddingBottom: 12,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalEmoji: { fontSize: 36, marginBottom: 6 },
  modalTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  modalDesc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  modalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  metaBadges: { flexDirection: 'row', gap: 4, flex: 1 },

  modalBody: { flex: 1, padding: 20 },
  ingredientsTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  categoryBlock: { marginBottom: 16 },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  ingredientDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  ingredientText: { flex: 1, fontSize: 14, color: COLORS.text },
  ingredientQty: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
});
