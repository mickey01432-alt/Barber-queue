'use client';

import { useEffect, useState } from 'react';
import { UserRole, Shop, Barber } from '@/types';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getAuthSession } from '@/lib/auth';

export interface CurrentUserState {
  id: string | null;
  role: UserRole | null;
  name: string;
  phone: string;
  email: string;
  shop: Shop | null;
  barber: Barber | null;
  loading: boolean;
  isLiveAuth: boolean;
}

const EMPTY_STATE: CurrentUserState = {
  id: null,
  role: null,
  name: 'Guest',
  phone: '',
  email: '',
  shop: null,
  barber: null,
  loading: true,
  isLiveAuth: false,
};

export function useCurrentUser(): CurrentUserState {
  const [state, setState] = useState<CurrentUserState>(EMPTY_STATE);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!isSupabaseConfigured()) {
        const dev = getAuthSession();
        if (!active) return;
        setState({
          id: null,
          role: dev?.role ?? null,
          name: dev?.name ?? 'Demo User',
          phone: dev?.phone ?? '',
          email: dev?.email ?? '',
          shop: null,
          barber: null,
          loading: false,
          isLiveAuth: false,
        });
        return;
      }

      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || !active) {
          if (active) setState({ ...EMPTY_STATE, loading: false, isLiveAuth: true });
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        let shop: Shop | null = null;
        let barber: Barber | null = null;

        if (profile?.role === 'shop_owner' || profile?.role === 'super_admin') {
          const { data: ownedShop } = await supabase
            .from('shops')
            .select('*')
            .eq('owner_id', user.id)
            .limit(1)
            .maybeSingle();
          shop = ownedShop as Shop | null;
        }

        if (profile?.role === 'barber') {
          const { data: barberRow } = await supabase
            .from('barbers')
            .select('*')
            .eq('user_id', user.id)
            .limit(1)
            .maybeSingle();
          barber = barberRow as Barber | null;

          if (barber?.shop_id) {
            const { data: barberShop } = await supabase
              .from('shops')
              .select('*')
              .eq('id', barber.shop_id)
              .maybeSingle();
            shop = barberShop as Shop | null;
          }
        }

        if (!active) return;
        setState({
          id: user.id,
          role: (profile?.role as UserRole) ?? 'customer',
          name: profile?.full_name || user.email?.split('@')[0] || 'User',
          phone: profile?.phone || '',
          email: profile?.email || user.email || '',
          shop,
          barber,
          loading: false,
          isLiveAuth: true,
        });
      } catch {
        if (active) setState({ ...EMPTY_STATE, loading: false, isLiveAuth: true });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
