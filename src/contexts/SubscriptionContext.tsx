import React, { createContext, useContext, useState, useEffect } from 'react';
import { PlanType, SubscriptionState } from '../types';

interface SubscriptionContextType {
  state: SubscriptionState;
  upgradeToPremium: () => void;
  cancelSubscription: () => void;
  incrementUsage: () => boolean; // returns true if allowed, false if limit reached
  canUseApp: boolean;
  remainingUses: number;
}

const DAILY_LIMIT = 5;
const STORAGE_KEY = 'decisiv_subscription_v1';

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<SubscriptionState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const today = new Date().toISOString().split('T')[0];
    
    if (saved) {
      const parsed = JSON.parse(saved) as SubscriptionState;
      // Reset usage if it's a new day
      if (parsed.lastUsageDate !== today) {
        return { ...parsed, usageCount: 0, lastUsageDate: today };
      }
      return parsed;
    }
    
    return {
      plan: 'BASIC',
      usageCount: 0,
      lastUsageDate: today,
      isCancelled: false,
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const upgradeToPremium = () => {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    
    setState(prev => ({
      ...prev,
      plan: 'PREMIUM',
      expiryDate: nextMonth.toISOString().split('T')[0],
      isCancelled: false,
    }));
  };

  const cancelSubscription = () => {
    setState(prev => ({
      ...prev,
      isCancelled: true,
    }));
  };

  const incrementUsage = (): boolean => {
    if (state.plan === 'PREMIUM') {
      setState(prev => ({ ...prev, usageCount: prev.usageCount + 1 }));
      return true;
    }

    if (state.usageCount >= DAILY_LIMIT) {
      return false;
    }

    setState(prev => ({ ...prev, usageCount: prev.usageCount + 1 }));
    return true;
  };

  const canUseApp = state.plan === 'PREMIUM' || state.usageCount < DAILY_LIMIT;
  const remainingUses = state.plan === 'PREMIUM' ? Infinity : Math.max(0, DAILY_LIMIT - state.usageCount);

  return (
    <SubscriptionContext.Provider value={{ state, upgradeToPremium, cancelSubscription, incrementUsage, canUseApp, remainingUses }}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
};
