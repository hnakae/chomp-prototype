// Live updates between the diner phone and the business phone. Any change to passes, ratings
// or restaurants reloads the mounted screens; a few changes also show a toast. The database only
// sends each phone the passes and ratings its account may read (its own, or its restaurant's):
//   diner side:    "Copper Comal verified your purchase · rate 3 items"
//   business side: "New QR pass: Alex Rivera · Al Pastor Tacos", "2 new ratings just came in"
import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { currentDiner, currentOwner } from '@/auth/session';
import { showToast } from '@/components/toast';
import { supabase, supabaseConfigured } from '@/lib/supabase';

import { notifyDbChanged } from './client';
import { getPass } from './queries';

type Row = Record<string, unknown>;

// Passes verified on this phone already got their own confirmation (Test scan / business
// verify screen), so the live toast skips them.
const verifiedHere = new Set<string>();
export const markVerifiedHere = (passId: string) => verifiedHere.add(passId);

export function LiveUpdates() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  useEffect(() => {
    pathRef.current = pathname;
  });

  useEffect(() => {
    if (!supabaseConfigured) return;
    const inBusiness = () => pathRef.current.startsWith('/business');

    let reloadTimer: ReturnType<typeof setTimeout> | undefined;
    const reload = () => {
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(notifyDbChanged, 120);
    };

    let ratingTimer: ReturnType<typeof setTimeout> | undefined;
    let newRatings = 0;

    const onPass = async (event: string, row: Row) => {
      const id = String(row.id ?? '');
      const owner = currentOwner();
      const diner = currentDiner();
      if (event === 'INSERT' && owner && row.restaurant_id === owner.restaurant_id && inBusiness()) {
        const pass = await getPass(id).catch(() => null);
        if (pass) showToast(`New QR pass: ${pass.user_name} · ${pass.dish_name}`, '🎟️');
      }
      if (event === 'UPDATE' && row.status === 'verified' && diner && row.user_id === diner.id && !inBusiness()) {
        if (verifiedHere.has(id)) return;
        const pass = await getPass(id).catch(() => null);
        if (pass) {
          const items = `${pass.item_count} ${pass.item_count === 1 ? 'item' : 'items'}`;
          showToast(`${pass.restaurant_name} verified your purchase · rate ${items} in your profile`, '✅');
        }
      }
    };

    const onReview = (event: string, row: Row) => {
      const owner = currentOwner();
      if (event !== 'INSERT' || !owner || row.restaurant_id !== owner.restaurant_id || !inBusiness()) return;
      // One order's ratings arrive together: group them into one toast.
      newRatings += 1;
      clearTimeout(ratingTimer);
      ratingTimer = setTimeout(() => {
        showToast(newRatings === 1 ? 'A new rating just came in' : `${newRatings} new ratings just came in`, '⭐');
        newRatings = 0;
      }, 600);
    };

    const channel = supabase
      .channel('chomp-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'passes' }, (payload) => {
        reload();
        onPass(payload.eventType, payload.new as Row);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, (payload) => {
        reload();
        onReview(payload.eventType, payload.new as Row);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'restaurants' }, reload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dishes' }, reload)
      .subscribe((status, error) => {
        if (error) console.warn('[live] subscription:', status, error.message);
      });

    // Coming back to the app: catch up on anything missed while the socket was asleep.
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') notifyDbChanged();
    });

    return () => {
      clearTimeout(reloadTimer);
      clearTimeout(ratingTimer);
      appState.remove();
      supabase.removeChannel(channel);
    };
  }, []);

  return null;
}
