import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  console.warn('Supabase is not configured. Copy .env.example to .env.local and add your project settings.');
}

export const supabase = url && publishableKey
  ? createClient(url, publishableKey)
  : {
      auth: {
        getSession: async () => ({ data: { session: null } }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
        signUp: async () => ({ error: new Error('Добавь настройки Supabase в .env.local.') }),
        signInWithPassword: async () => ({ error: new Error('Добавь настройки Supabase в .env.local.') }),
        signOut: async () => ({ error: null }),
      },
      rpc: async () => ({ data: null, error: new Error('Добавь настройки Supabase в .env.local.') }),
      from: () => ({
        select: () => ({ eq: () => Promise.resolve({ data: [], error: null }) }),
        upsert: async () => ({ error: new Error('Добавь настройки Supabase в .env.local.') }),
        insert: async () => ({ error: new Error('Добавь настройки Supabase в .env.local.') }),
        delete: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }),
      }),
    };
