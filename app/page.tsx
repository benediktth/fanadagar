'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface FlagDay {
  id: number;
  date: string;
  name_is: string;
  sunrise: string;
  sunset: string;
}

export default function Home() {
  const [flagDays, setFlagDays] = useState<FlagDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/flag-days')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then((data) => {
        setFlagDays(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen p-5">
      <div className="max-w-[600px] mx-auto">
        <div className="bg-white border-2 border-gray-300 rounded p-5">
          <h1 className="text-2xl font-semibold border-b-2 border-black pb-2 mb-2">
            Fanadagar 2026
          </h1>
          <p className="text-sm text-gray-600 mb-6">Íslenskir fánadagar</p>

          {loading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 bg-gray-200 rounded animate-pulse"
                />
              ))}
            </div>
          )}

          {error && (
            <div className="border-2 border-red-600 bg-red-50 p-4 rounded">
              <p className="text-red-600 mb-2">
                ❌ Við náum ekki sambandi við þjóninn.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="bg-gray-800 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-gray-700"
              >
                Reyna aftur
              </button>
            </div>
          )}

          {!loading && !error && flagDays.length === 0 && (
            <div className="text-center py-8">
              <p className="text-lg mb-4">🇮🇸</p>
              <p className="text-gray-600 mb-6">
                Allir fanadagar 2026 eru liðnir.
              </p>
              <p className="text-gray-600 mb-6">Sjáumst á nýju ári!</p>
              <Link
                href="/notifications"
                className="inline-block bg-primary text-white px-6 py-3 rounded font-semibold border-2 border-blue-800 hover:bg-blue-700"
              >
                Fá tilkynningar fyrir 2027
              </Link>
            </div>
          )}

          {!loading && !error && flagDays.length > 0 && (
            <>
              <div className="space-y-3 mb-6">
                {flagDays.map((flagDay, index) => (
                  <div
                    key={flagDay.id}
                    className={`p-4 border-l-4 border-r border-t border-b border-gray-200 ${
                      index === 0 ? 'border-l-primary' : 'border-l-error'
                    }`}
                  >
                    <div className="font-semibold text-base mb-1">
                      {flagDay.name_is}
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      {new Date(flagDay.date).toLocaleDateString('is-IS', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </div>
                    <div className="text-xs text-gray-700 bg-gray-100 p-2 border-l-2 border-gray-400">
                      🌅 Upp: {flagDay.sunrise.slice(0, 5)} (sólarupprás)
                      <br />
                      🌇 Niður: {flagDay.sunset.slice(0, 5)} (sólsetur)
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/notifications"
                className="block w-full bg-primary text-white px-4 py-4 rounded text-center font-semibold border-2 border-blue-800 hover:bg-blue-700"
              >
                Ég vil fá tilkynningar um fanadaga
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
