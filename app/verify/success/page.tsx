import Link from 'next/link';

export default function VerifySuccessPage() {
  return (
    <div className="min-h-screen p-5">
      <div className="max-w-[600px] mx-auto">
        <div className="bg-white border-2 border-gray-300 rounded p-5 text-center">
          <h1 className="text-2xl font-semibold mb-6">
            ✅ Netfang staðfest!
          </h1>

          <p className="text-gray-700 mb-6">
            Þú munt fá tilkynningar um alla íslenska fanadaga.
          </p>

          <Link
            href="/"
            className="inline-block bg-primary text-white px-6 py-3 rounded font-semibold border-2 border-blue-800 hover:bg-blue-700"
          >
            Fara á forsíðu
          </Link>
        </div>
      </div>
    </div>
  );
}
