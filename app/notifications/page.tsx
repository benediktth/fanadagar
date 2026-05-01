'use client';

import { useState } from 'react';
import Link from 'next/link';

type SubscriptionType = 'pwa' | 'email';

export default function NotificationsPage() {
  const [type, setType] = useState<SubscriptionType>('pwa');
  const [email, setEmail] = useState('');
  const [notifications, setNotifications] = useState({
    dayBefore: true,
    morning: true,
    evening: true,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresVerification, setRequiresVerification] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (type === 'pwa') {
        // Request notification permission
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          setError('Þú þarft að leyfa tilkynningar í vafranum þínum til að nota þennan eiginleika.');
          setLoading(false);
          return;
        }

        // Register service worker
        const registration = await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;

        // Subscribe to push notifications
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.NEXT_PUBLIC_VAPID_KEY,
        });

        const subscriptionData = subscription.toJSON();

        // Send to server
        const res = await fetch('/api/subscriptions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'pwa',
            endpoint: subscription.endpoint,
            keys: subscriptionData.keys,
            notifications,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to subscribe');
        }

        setSuccess(true);
      } else {
        // Email subscription
        if (!email || !email.includes('@')) {
          setError('Vinsamlegast sláðu inn gilt netfang.');
          setLoading(false);
          return;
        }

        const res = await fetch('/api/subscriptions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'email',
            email,
            notifications,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          if (data.error === 'already_subscribed') {
            setError('Þetta netfang er nú þegar skráð. Athugaðu ruslpóstinn þinn fyrir staðfestingarpóst.');
          } else {
            throw new Error(data.error || 'Failed to subscribe');
          }
          setLoading(false);
          return;
        }

        setSuccess(true);
        setRequiresVerification(true);
      }
    } catch (err: any) {
      setError(err.message || 'Við náum ekki sambandi. Prófaðu aftur eftir smá stund.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen p-5">
        <div className="max-w-[600px] mx-auto">
          <div className="bg-white border-2 border-gray-300 rounded p-5">
            <Link href="/" className="text-sm text-primary mb-4 inline-block">
              ← Til baka
            </Link>

            <h1 className="text-2xl font-semibold border-b-2 border-black pb-2 mb-2">
              {requiresVerification ? 'Næstum því búið!' : 'Tilkynningar virkjaðar!'}
            </h1>

            {requiresVerification ? (
              <div className="py-6">
                <p className="mb-4">✅ Næstum því búið!</p>
                <p className="mb-4">
                  Við sendum staðfestingarpóst á <strong>{email}</strong>.
                  Smelltu á hlekkinn í póstinum til að virkja tilkynningar.
                </p>
                <p className="text-sm text-gray-600 mb-6">
                  Sérðu ekki póstinn? Athugaðu ruslpóstinn þinn.
                </p>
                <Link
                  href="/"
                  className="inline-block bg-gray-800 text-white px-6 py-3 rounded font-semibold hover:bg-gray-700"
                >
                  Fara á forsíðu
                </Link>
              </div>
            ) : (
              <div className="py-6">
                <p className="mb-4">✅ Tilkynningar virkjaðar!</p>
                <p className="mb-6">
                  Þú munt fá minnispunkta um alla íslenska fanadaga.
                </p>
                <Link
                  href="/"
                  className="inline-block bg-gray-800 text-white px-6 py-3 rounded font-semibold hover:bg-gray-700"
                >
                  Fara á forsíðu
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-5">
      <div className="max-w-[600px] mx-auto">
        <div className="bg-white border-2 border-gray-300 rounded p-5">
          <Link href="/" className="text-sm text-primary mb-4 inline-block">
            ← Til baka
          </Link>

          <h1 className="text-2xl font-semibold border-b-2 border-black pb-2 mb-2">
            Tilkynningar
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            Stjórna því hvenær þú færð minnispunkta
          </p>

          <form onSubmit={handleSubmit}>
            {/* Method choice */}
            <div className="border border-gray-300 bg-gray-50 p-4 mb-4 rounded">
              <h3 className="font-semibold mb-3">
                Hvernig viltu fá tilkynningar?
              </h3>

              <label className="flex items-center p-2 border-b border-dotted border-gray-300 cursor-pointer hover:bg-gray-100">
                <input
                  type="radio"
                  name="type"
                  value="pwa"
                  checked={type === 'pwa'}
                  onChange={(e) => setType(e.target.value as SubscriptionType)}
                  className="w-5 h-5 mr-3"
                />
                <div>
                  <div className="font-semibold">App tilkynningar (PWA)</div>
                  <div className="text-xs text-gray-600">
                    Beint í símann, virkar offline
                  </div>
                </div>
              </label>

              <label className="flex items-center p-2 cursor-pointer hover:bg-gray-100">
                <input
                  type="radio"
                  name="type"
                  value="email"
                  checked={type === 'email'}
                  onChange={(e) => setType(e.target.value as SubscriptionType)}
                  className="w-5 h-5 mr-3"
                />
                <div>
                  <div className="font-semibold">Tölvupóstur</div>
                  <div className="text-xs text-gray-600">
                    Fær tölvupóst á hverjum fanadegi
                  </div>
                </div>
              </label>

              {type === 'email' && (
                <div className="mt-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="netfang@example.is"
                    className="w-full p-2 border border-gray-400 rounded text-sm"
                    required
                  />
                </div>
              )}
            </div>

            {/* Timing checkboxes */}
            <div className="border border-gray-300 bg-gray-50 p-4 mb-4 rounded">
              <h3 className="font-semibold mb-3">
                Hvenær viltu fá minnispunkta?
              </h3>

              <label className="flex items-center p-2 border-b border-dotted border-gray-300 cursor-pointer hover:bg-gray-100">
                <input
                  type="checkbox"
                  checked={notifications.dayBefore}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      dayBefore: e.target.checked,
                    })
                  }
                  className="w-5 h-5 mr-3"
                />
                <div>
                  <div className="font-semibold">Kvöldið áður (19:00)</div>
                  <div className="text-xs text-gray-600">
                    Minnispunktur daginn fyrir fanadaginn
                  </div>
                </div>
              </label>

              <label className="flex items-center p-2 border-b border-dotted border-gray-300 cursor-pointer hover:bg-gray-100">
                <input
                  type="checkbox"
                  checked={notifications.morning}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      morning: e.target.checked,
                    })
                  }
                  className="w-5 h-5 mr-3"
                />
                <div>
                  <div className="font-semibold">Á morgni (sólarupprás)</div>
                  <div className="text-xs text-gray-600">
                    Þegar það er kominn tími til að setja upp fánann
                  </div>
                </div>
              </label>

              <label className="flex items-center p-2 cursor-pointer hover:bg-gray-100">
                <input
                  type="checkbox"
                  checked={notifications.evening}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      evening: e.target.checked,
                    })
                  }
                  className="w-5 h-5 mr-3"
                />
                <div>
                  <div className="font-semibold">Á kvöldin (sólsetur)</div>
                  <div className="text-xs text-gray-600">
                    Minnispunktur um að taka niður fánann
                  </div>
                </div>
              </label>
            </div>

            {error && (
              <div className="text-error text-sm mb-4 p-3 bg-red-50 border border-red-600 rounded">
                ❌ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gray-800 text-white px-4 py-3 rounded font-semibold hover:bg-gray-700 disabled:opacity-50"
            >
              {loading ? 'Vistar...' : 'Vista stillingar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
