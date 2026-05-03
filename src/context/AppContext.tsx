import React, { createContext, useContext, useState, useCallback } from 'react';

export interface Transaction {
  id: string;
  type: 'earned' | 'redeemed';
  amount: number;
  description: string;
  date: string;
}

export interface UCPackage {
  id: string;
  name: string;
  uc: number;
  pointsCost: number;
  image: string;
}

interface AppState {
  isLoggedIn: boolean;
  user: { name: string; email: string } | null;
  points: number;
  totalEarned: number;
  adsWatched: number;
  transactions: Transaction[];
  login: (name: string, email: string) => void;
  logout: () => void;
  earnPoints: (amount: number, description: string) => void;
  redeemPoints: (amount: number, description: string) => boolean;
}

const AppContext = createContext<AppState | undefined>(undefined);

const UC_PACKAGES: UCPackage[] = [
  { id: '1', name: '60 UC', uc: 60, pointsCost: 500, image: '🎮' },
  { id: '2', name: '325 UC', uc: 325, pointsCost: 2500, image: '🎯' },
  { id: '3', name: '660 UC', uc: 660, pointsCost: 4800, image: '🏆' },
  { id: '4', name: '1800 UC', uc: 1800, pointsCost: 12000, image: '💎' },
  { id: '5', name: '3850 UC', uc: 3850, pointsCost: 24000, image: '👑' },
];

export { UC_PACKAGES };

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [points, setPoints] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [adsWatched, setAdsWatched] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const login = useCallback((name: string, email: string) => {
    setUser({ name, email });
    setIsLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
    setPoints(0);
    setTotalEarned(0);
    setAdsWatched(0);
    setTransactions([]);
  }, []);

  const earnPoints = useCallback((amount: number, description: string) => {
    setPoints(prev => prev + amount);
    setTotalEarned(prev => prev + amount);
    setAdsWatched(prev => prev + 1);
    setTransactions(prev => [
      {
        id: Date.now().toString(),
        type: 'earned',
        amount,
        description,
        date: new Date().toLocaleString(),
      },
      ...prev,
    ]);
  }, []);

  const redeemPoints = useCallback((amount: number, description: string) => {
    if (points < amount) return false;
    setPoints(prev => prev - amount);
    setTransactions(prev => [
      {
        id: Date.now().toString(),
        type: 'redeemed',
        amount,
        description,
        date: new Date().toLocaleString(),
      },
      ...prev,
    ]);
    return true;
  }, [points]);

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        user,
        points,
        totalEarned,
        adsWatched,
        transactions,
        login,
        logout,
        earnPoints,
        redeemPoints,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
