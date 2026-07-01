import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api';

const AppContext = createContext();

const initialState = {
  categories: [],
  items: [],
  tables: [],
  settings: {},
  cart: [],
  orderType: 'dine-in',
  selectedTable: null,
  customerName: '',
  customerPhone: '',
  loading: false,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET': return { ...state, [action.key]: action.value };
    case 'ADD_TO_CART': {
      const existing = state.cart.find(i => i.id === action.item.id);
      if (existing) {
        return { ...state, cart: state.cart.map(i => i.id === action.item.id ? { ...i, quantity: i.quantity + 1 } : i) };
      }
      return { ...state, cart: [...state.cart, { ...action.item, quantity: 1 }] };
    }
    case 'UPDATE_QTY': {
      if (action.qty <= 0) {
        return { ...state, cart: state.cart.filter(i => i.id !== action.id) };
      }
      return { ...state, cart: state.cart.map(i => i.id === action.id ? { ...i, quantity: action.qty } : i) };
    }
    case 'CLEAR_CART':
      return { ...state, cart: [], selectedTable: null, customerName: '', customerPhone: '' };
    default: return state;
  }
}

import { useAuth } from './AuthContext';

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { businessType } = useAuth(); // get active business type

  const fetchData = async () => {
    try {
      // Pass business_type as query param to filter categories and items
      const btParam = businessType ? `?business_type=${businessType}` : '';
      const [catRes, itemRes, tableRes, settingsRes] = await Promise.all([
        axios.get(`${API}/categories${btParam}`),
        axios.get(`${API}/items${btParam}`),
        axios.get(`${API}/tables`),
        axios.get(`${API}/settings`),
      ]);
      dispatch({ type: 'SET', key: 'categories', value: catRes.data });
      dispatch({ type: 'SET', key: 'items', value: itemRes.data });
      dispatch({ type: 'SET', key: 'tables', value: tableRes.data });
      dispatch({ type: 'SET', key: 'settings', value: settingsRes.data });
    } catch (e) {
      console.error('Failed to load app data:', e.message);
    }
  };

  useEffect(() => { fetchData(); }, [businessType]); // refetch when mode changes

  const cartTotal = state.cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const cgst = cartTotal * 0.025;
  const sgst = cartTotal * 0.025;
  const grandTotal = cartTotal + cgst + sgst;

  return (
    <AppContext.Provider value={{
      ...state, dispatch, API, fetchData,
      cartTotal, cgst, sgst, grandTotal
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
