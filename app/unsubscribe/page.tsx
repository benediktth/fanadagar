'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

function UnsubscribeContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUnsubscribe = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      if (!res.ok) {
        throw new Error('Failed to unsubscribe');
      }

      setConfirmed(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (confirmed) {
    return (
      <div className="min-h-screen p-5">
        <div className="max-w-[600px] mx-auto">
          <div className="bg-white border-2 border-gray-300 rounded p-5 text-center">
            <h1 className="text-2xl font-semibold mb-6">
              ✅ Þú ert afskráð/ur
            </h1>

            <p className="text-gray-700 mb-6">
              Þú munt ekki fá frekari tilkynningar frá Fanadagar.is.
            </p>

            <p className="text-gray-700 mb-6">Við vonum að sjá þig aftur!</p>

            <Link
              href="/"
              className="inline-block bg-gray-800 text-white px-6 py-3 rounded font-semibold hover:bg-gray-700"
            >
              Fara á forsíðu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-5">
      <div className="max-w-[600px] mx-auto">
        <div className="bg-white border-2 border-gray-300 rounded p-5 text-center">
          <h1 className="text-2xl font-semibold mb-6">
            Viltu afskrá þig af tilkynningum um fanadaga?
          </h1>

          {error && (
            <div className="text-error text-sm mb-4 p-3 bg-red-50 border border-red-600 rounded">
              ❌ {error}
            </div>
          )}

          <div className="flex gap-3 justify-center">
            <button
              onClick={handleUnsubscribe}
              disabled={loading}
              className="bg-error text-white px-6 py-3 rounded font-semibold hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? 'Afskrá...' : 'Afskrá mig'}
            </button>
            <Link
              href="/"
              className="bg-gray-300 text-gray-800 px-6 py-3 rounded font-semibold hover:bg-gray-400"
            >
              Hætta við
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={<div className="min-h-screen p-5">Loading...</div>}>
      <UnsubscribeContent />
    </Suspense>
  );
}
