import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold">Founder Match</h1>
        <p className="text-gray-600">
          Find your startup co-founder at university.
        </p>

        <div className="flex justify-center gap-3">
          <Link
            href="/signup"
            className="inline-block rounded-lg bg-black px-4 py-2 text-white"
          >
            Signup
          </Link>

          <Link
            href="/login"
            className="inline-block rounded-lg border px-4 py-2"
          >
            Login
          </Link>
        </div>
      </div>
    </main>
  );
}