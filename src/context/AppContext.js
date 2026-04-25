import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MEALS, filterMealsByProfile, generateGroceryListFromMeals } from '../data/meals';

const STORAGE_KEY = '@mealplanner_state';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const defaultProfile = {
  name: '',
  dietType: 'none',
  allergies: [],
  storeName: '',
  storeType: 'in-store',
  deliveryEnabled: false,
};

const initialState = {
  profile: defaultProfile,
  weeklyMeals: [],    // array of meal objects, one per day
  groceryList: [],    // array of grocery items
  hasOnboarded: false,
  isLoading: true,
};

function pickRandomMeals(eligible, count) {
  const shuffled = [...eligible].sort(() => Math.random() - 0.5);
  const result = [];
  for (let i = 0; i < count; i++) {
    result.push(shuffled[i % shuffled.length]);
  }
  return result;
}

function reducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, isLoading: false };

    case 'SET_LOADING_DONE':
      return { ...state, isLoading: false };

    case 'UPDATE_PROFILE': {
      const profile = { ...state.profile, ...action.payload };
      const eligible = filterMealsByProfile(MEALS, profile);
      const weeklyMeals =
        eligible.length > 0 ? pickRandomMeals(eligible, 7) : state.weeklyMeals;
      const groceryList = generateGroceryListFromMeals(weeklyMeals);
      return { ...state, profile, weeklyMeals, groceryList, hasOnboarded: true };
    }

    case 'GENERATE_MEAL_PLAN': {
      const eligible = filterMealsByProfile(MEALS, state.profile);
      const weeklyMeals = eligible.length > 0 ? pickRandomMeals(eligible, 7) : [];
      const groceryList = generateGroceryListFromMeals(weeklyMeals);
      return { ...state, weeklyMeals, groceryList };
    }

    case 'SWAP_MEAL': {
      const { dayIndex } = action.payload;
      const eligible = filterMealsByProfile(MEALS, state.profile);
      const currentId = state.weeklyMeals[dayIndex]?.id;
      const others = eligible.filter((m) => m.id !== currentId);
      const pool = others.length > 0 ? others : eligible;
      const replacement = pool[Math.floor(Math.random() * pool.length)];
      if (!replacement) return state;
      const weeklyMeals = state.weeklyMeals.map((m, i) => (i === dayIndex ? replacement : m));
      const groceryList = generateGroceryListFromMeals(weeklyMeals);
      return { ...state, weeklyMeals, groceryList };
    }

    case 'TOGGLE_GROCERY_ITEM': {
      const groceryList = state.groceryList.map((item) =>
        item.id === action.payload ? { ...item, checked: !item.checked } : item
      );
      return { ...state, groceryList };
    }

    case 'UNCHECK_ALL_GROCERY': {
      const groceryList = state.groceryList.map((item) => ({ ...item, checked: false }));
      return { ...state, groceryList };
    }

    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load persisted state on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          dispatch({ type: 'HYDRATE', payload: { ...initialState, ...parsed, isLoading: false } });
        } else {
          dispatch({ type: 'SET_LOADING_DONE' });
        }
      } catch {
        dispatch({ type: 'SET_LOADING_DONE' });
      }
    })();
  }, []);

  // Persist state changes
  useEffect(() => {
    if (!state.isLoading) {
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile: state.profile,
          weeklyMeals: state.weeklyMeals,
          groceryList: state.groceryList,
          hasOnboarded: state.hasOnboarded,
        })
      ).catch(() => {});
    }
  }, [state]);

  const updateProfile = (updates) => dispatch({ type: 'UPDATE_PROFILE', payload: updates });
  const generateMealPlan = () => dispatch({ type: 'GENERATE_MEAL_PLAN' });
  const swapMeal = (dayIndex) => dispatch({ type: 'SWAP_MEAL', payload: { dayIndex } });
  const toggleGroceryItem = (itemId) => dispatch({ type: 'TOGGLE_GROCERY_ITEM', payload: itemId });
  const uncheckAllGrocery = () => dispatch({ type: 'UNCHECK_ALL_GROCERY' });

  return (
    <AppContext.Provider
      value={{ state, updateProfile, generateMealPlan, swapMeal, toggleGroceryItem, uncheckAllGrocery, DAYS }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
