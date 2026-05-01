import Link from 'next/link';

export default function VerifyErrorPage() {
  return (
    <div className="min-h-screen p-5">
      <div className="max-w-[600px] mx-auto">
        <div className="bg-white border-2 border-gray-300 rounded p-5 text-center">
          <h1 className="text-2xl font-semibold mb-6">
            ❌ Ógildur tengill
          </h1>

          <p className="text-gray-700 mb-6">
            Þessi staðfestingartengill er útrunninn eða ógildur.
          </p>

          <p className="text-gray-700 mb-6">Viltu prófa aftur?</p>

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
