import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loadingStore, setLoadingStore] = useState(true);

  const refreshStoreData = useCallback(async () => {
    try {
      const [settingsRes, catRes] = await Promise.all([
        api.get('/settings'),
        api.get('/categories'),
      ]);
      setSettings(settingsRes.data.settings || null);
      setCategories(catRes.data.categories || []);
    } catch {
      // fallback gracefully
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        loadingStore,
        refreshStoreData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
