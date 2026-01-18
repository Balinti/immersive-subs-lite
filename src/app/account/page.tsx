'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { createClient } from '@/lib/supabase-client';
import { getDataForMigration, markMigrated, isMigrated, clearLocalData, getPhraseSaves } from '@/lib/local-storage';
import type { User } from '@supabase/supabase-js';

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [migrating, setMigrating] = useState(false);
  const [hasLocalData, setHasLocalData] = useState(false);
  const [alreadyMigrated, setAlreadyMigrated] = useState(false);
  const [subscription, setSubscription] = useState<{ status: string; current_period_end?: string } | null>(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);

      if (user) {
        // Check for local data to migrate
        const localSaves = getPhraseSaves();
        setHasLocalData(localSaves.length > 0);
        setAlreadyMigrated(isMigrated());

        // Check for subscription
        checkSubscription(user.id);
      }
    });

    // Check if upgrade should be shown
    const priceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID;
    const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    setShowUpgrade(!!(priceId && stripeKey));
  }, []);

  const checkSubscription = async (userId: string) => {
    try {
      const response = await fetch(`/api/supabase/subscription?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        setSubscription(data.subscription);
      }
    } catch {
      // Subscription check failed - that's ok
    }
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    if (!supabase) return;

    await supabase.auth.signOut();
    router.push('/');
  };

  const handleMigrate = async () => {
    if (!user) return;

    setMigrating(true);

    try {
      const data = getDataForMigration();
      const response = await fetch('/api/supabase/migrate-anon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        markMigrated();
        clearLocalData();
        setHasLocalData(false);
        setAlreadyMigrated(true);
      }
    } catch (err) {
      console.error('Migration failed:', err);
    } finally {
      setMigrating(false);
    }
  };

  const handleUpgrade = async () => {
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        const { url } = await response.json();
        if (url) {
          window.location.href = url;
        }
      }
    } catch {
      // Checkout creation failed
    }
  };

  const handleManageSubscription = async () => {
    try {
      const response = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        const { url } = await response.json();
        if (url) {
          window.location.href = url;
        }
      }
    } catch {
      // Portal creation failed
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-6 px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="text-6xl mb-4">🔐</div>
            <h1 className="text-2xl font-bold mb-2">Sign in required</h1>
            <p className="text-gray-400 mb-6">
              Please sign in to access your account.
            </p>
            <Link
              href="/auth"
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Sign in
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-6 px-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Account</h1>

          {/* User info */}
          <div className="bg-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Profile</h2>
            <div className="space-y-2">
              <p className="text-gray-400">
                <span className="text-gray-500">Email:</span> {user.email}
              </p>
              <p className="text-gray-400">
                <span className="text-gray-500">Member since:</span>{' '}
                {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Subscription */}
          <div className="bg-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Subscription</h2>
            {subscription?.status === 'active' ? (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-1 bg-green-600 text-white text-xs rounded">PRO</span>
                  <span className="text-green-400">Active</span>
                </div>
                {subscription.current_period_end && (
                  <p className="text-gray-400 text-sm mb-4">
                    Renews on {new Date(subscription.current_period_end).toLocaleDateString()}
                  </p>
                )}
                <button
                  onClick={handleManageSubscription}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Manage subscription
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-1 bg-gray-600 text-white text-xs rounded">FREE</span>
                </div>
                <p className="text-gray-400 text-sm mb-4">
                  Limited saves and daily reviews. Upgrade to Pro for unlimited access.
                </p>
                {showUpgrade && (
                  <button
                    onClick={handleUpgrade}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Upgrade to Pro
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Data migration */}
          {hasLocalData && !alreadyMigrated && (
            <div className="bg-blue-900/30 border border-blue-700 rounded-xl p-6 mb-6">
              <h2 className="text-lg font-semibold mb-2">Sync your progress</h2>
              <p className="text-gray-400 text-sm mb-4">
                You have saved phrases from when you used the app as a guest.
                Would you like to sync them to your account?
              </p>
              <button
                onClick={handleMigrate}
                disabled={migrating}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white rounded-lg transition-colors"
              >
                {migrating ? 'Syncing...' : 'Sync local data'}
              </button>
            </div>
          )}

          {/* Sign out */}
          <div className="pt-6 border-t border-gray-700">
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
