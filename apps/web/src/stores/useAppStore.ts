import { create } from 'zustand';
import { User, Location, Transaction, CheckIn, Role } from '../types';
import { apiUrl } from '@/lib/api';

interface AppState {
  users: User[];
  locations: Location[];
  transactions: Transaction[];
  checkIns: CheckIn[];
  currentUser: User | null;
  loading: boolean;
  loaded: boolean;
  error: string | null;

  fetchData: () => Promise<void>;
  setCurrentUser: (user: User | null) => void;
  registerUser: (data: { name: string; phone?: string; email?: string }) => Promise<User>;
  loginUser: (id: string) => Promise<User | null>;
  updateUserRole: (id: string, role: Role, isVerified: boolean) => Promise<void>;
  
  processScan: (locationId: string) => Promise<{ success: boolean; message: string }>;
  creditTokens: (userId: string, amount: number, description: string, locationId?: string) => Promise<void>;
  debitTokens: (userId: string, amount: number, description: string, locationId?: string) => Promise<{ success: boolean; message: string }>;
  clearData: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  users: [],
  locations: [],
  transactions: [],
  checkIns: [],
  currentUser: null,
  loading: false,
  loaded: false,
  error: null,

  fetchData: async () => {
    if (get().loading || get().loaded) return;
    set({ loading: true, error: null });
    try {
      const [usersRes, locRes, txRes, ciRes] = await Promise.all([
        fetch(apiUrl('/api/users')),
        fetch(apiUrl('/api/locations')),
        fetch(apiUrl('/api/transactions')),
        fetch(apiUrl('/api/checkins'))
      ]);

      if (!usersRes.ok || !locRes.ok || !txRes.ok || !ciRes.ok) {
        throw new Error('Failed to load initial data');
      }

      const users = await usersRes.json();
      const locations = await locRes.json();
      const transactions = await txRes.json();
      const checkIns = await ciRes.json();

      set({ users, locations, transactions, checkIns, loading: false, loaded: true });
    } catch (err) {
      set({ loading: false, error: err instanceof Error ? err.message : 'Failed to load' });
    }
  },

  setCurrentUser: (user) => set({ currentUser: user }),

  registerUser: async (data) => {
    const payload = {
      name: data.name,
      phone: data.phone,
      email: data.email,
      role: 'attendee',
      walletBalance: 0,
      isVerified: false,
      hasPickedUpSwinger: false,
      hasRedeemedSwinger: false,
      createdAt: new Date().toISOString(),
    };

    const res = await fetch(apiUrl('/api/users'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to register');
    
    const newUser = await res.json();
    set((state) => ({ 
      users: [...state.users, newUser],
      currentUser: newUser 
    }));
    return newUser;
  },

  loginUser: async (id) => {
    const res = await fetch(apiUrl(`/api/users/${id}`));
    if (!res.ok) return null;
    const user = await res.json();
    set({ currentUser: user });
    return user;
  },

  updateUserRole: async (id, role, isVerified) => {
    const res = await fetch(apiUrl(`/api/users/${id}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, isVerified })
    });
    if (!res.ok) throw new Error('Failed to update role');
    const updatedUser = await res.json();

    set((state) => {
      const updatedUsers = state.users.map(u => u.id === id ? updatedUser : u);
      const currentUser = state.currentUser?.id === id ? updatedUser : state.currentUser;
      return { users: updatedUsers, currentUser };
    });
  },

  creditTokens: async (userId, amount, description, locationId) => {
    const txPayload = {
      userId,
      amount,
      type: 'credit',
      description,
      timestamp: new Date().toISOString(),
      locationId
    };

    try {
      const txRes = await fetch(apiUrl('/api/transactions'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txPayload)
      });
      if (!txRes.ok) throw new Error('Failed to create transaction');
      const createdTx = await txRes.json();

      const user = get().users.find(u => u.id === userId);
      if (!user) return;

      const newBalance = user.walletBalance + amount;
      const userRes = await fetch(apiUrl(`/api/users/${userId}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletBalance: newBalance })
      });
      if (!userRes.ok) throw new Error('Failed to update balance');
      const updatedUser = await userRes.json();

      set((state) => {
        const updatedUsers = state.users.map(u => u.id === userId ? updatedUser : u);
        const currentUser = state.currentUser?.id === userId ? updatedUser : state.currentUser;
        return {
          transactions: [createdTx, ...state.transactions],
          users: updatedUsers,
          currentUser
        };
      });
    } catch (err) {
      console.error(err);
    }
  },

  debitTokens: async (userId, amount, description, locationId) => {
    const user = get().users.find(u => u.id === userId);
    if (!user) return { success: false, message: 'User not found' };
    if (user.walletBalance < amount) return { success: false, message: 'Insufficient tokens' };

    const txPayload = {
      userId,
      amount,
      type: 'debit',
      description,
      timestamp: new Date().toISOString(),
      locationId
    };

    try {
      const txRes = await fetch(apiUrl('/api/transactions'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(txPayload)
      });
      if (!txRes.ok) throw new Error('Failed to create transaction');
      const createdTx = await txRes.json();

      const newBalance = user.walletBalance - amount;
      const userRes = await fetch(apiUrl(`/api/users/${userId}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletBalance: newBalance })
      });
      if (!userRes.ok) throw new Error('Failed to update balance');
      const updatedUser = await userRes.json();

      set((state) => {
        const updatedUsers = state.users.map(u => u.id === userId ? updatedUser : u);
        const currentUser = state.currentUser?.id === userId ? updatedUser : state.currentUser;
        return {
          transactions: [createdTx, ...state.transactions],
          users: updatedUsers,
          currentUser
        };
      });

      return { success: true, message: 'Payment successful' };
    } catch (err) {
      return { success: false, message: 'Failed to process payment' };
    }
  },

  processScan: async (locationId) => {
    const state = get();
    const user = state.currentUser;
    const location = state.locations.find(l => l.id === locationId);

    if (!user) return { success: false, message: 'Please login or register first.' };
    if (!location) return { success: false, message: 'Invalid QR code.' };

    const logCheckIn = async (success: boolean, message: string) => {
      try {
        const payload = {
          userId: user.id,
          locationId,
          timestamp: new Date().toISOString(),
          success,
          message
        };
        const res = await fetch(apiUrl('/api/checkins'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const created = await res.json();
          set(s => ({ checkIns: [created, ...s.checkIns] }));
        }
      } catch (err) {
        console.error('Check-in log failed', err);
      }
      return { success, message };
    };

    if (location.requiredRoles && location.requiredRoles.length > 0) {
      if (!location.requiredRoles.includes(user.role)) {
        return await logCheckIn(false, `Access denied. Requires role: ${location.requiredRoles.join(', ')}`);
      }
    }

    switch (location.type) {
      case 'check_in':
        return await logCheckIn(true, 'Checked in successfully.');

      case 'gated_access':
        return await logCheckIn(true, 'Access granted. Welcome!');

      case 'swinger_pickup':
        if (user.hasPickedUpSwinger) {
          return await logCheckIn(false, 'You have already picked up your swinger.');
        }
        try {
          const res = await fetch(apiUrl(`/api/users/${user.id}`), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hasPickedUpSwinger: true })
          });
          if (res.ok) {
            const updatedUser = await res.json();
            set(s => {
              const updatedUsers = s.users.map(u => u.id === user.id ? updatedUser : u);
              return { users: updatedUsers, currentUser: updatedUser };
            });
            return await logCheckIn(true, 'Swinger picked up and registered to your account.');
          }
          return await logCheckIn(false, 'Failed to pick up swinger.');
        } catch {
          return await logCheckIn(false, 'Failed to pick up swinger.');
        }

      case 'swinger_redeem':
        if (!user.hasPickedUpSwinger) {
          return await logCheckIn(false, 'You must pick up a swinger first.');
        }
        if (user.hasRedeemedSwinger) {
          return await logCheckIn(false, 'You have already redeemed your swinger stub.');
        }
        try {
          const res = await fetch(apiUrl(`/api/users/${user.id}`), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hasRedeemedSwinger: true })
          });
          if (res.ok) {
            const updatedUser = await res.json();
            set(s => {
              const updatedUsers = s.users.map(u => u.id === user.id ? updatedUser : u);
              return { users: updatedUsers, currentUser: updatedUser };
            });
            await get().creditTokens(user.id, location.tokenValue || 15, 'Swinger Stub Redemption', locationId);
            return await logCheckIn(true, `Swinger redeemed for ${location.tokenValue || 15} tokens!`);
          }
          return await logCheckIn(false, 'Failed to redeem swinger.');
        } catch {
          return await logCheckIn(false, 'Failed to redeem swinger.');
        }

      case 'vendor_payment':
        const cost = location.tokenValue || 5;
        const res = await get().debitTokens(user.id, cost, `Purchase at ${location.name}`, locationId);
        if (res.success) {
          return await logCheckIn(true, `Paid ${cost} tokens successfully.`);
        } else {
          return await logCheckIn(false, res.message);
        }

      case 'staff_credit':
        const amount = location.tokenValue || 10;
        await get().creditTokens(user.id, amount, `Promo at ${location.name}`, locationId);
        return await logCheckIn(true, `Received ${amount} tokens!`);

      default:
        return await logCheckIn(true, 'Scan recorded.');
    }
  },

  clearData: async () => {
    set({ users: [], transactions: [], checkIns: [], currentUser: null });
    await get().fetchData();
  }
}));