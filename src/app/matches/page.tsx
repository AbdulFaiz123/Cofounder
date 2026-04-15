"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMatches } from "@/lib/useMatches";

export default function MatchesPage() {
  const router = useRouter();
  const { user, matches, loading, error } = useMatches();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>Loading matches...</p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Your Matches</h1>
            <p className="text-sm text-gray-600">
              Students who mutually matched with you.
            </p>
          </div>

          <button
            onClick={() => router.push("/browse")}
            className="rounded-lg border px-4 py-2"
          >
            Back to Browse
          </button>
        </div>

        {error ? (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {matches.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow">
            <h2 className="text-xl font-semibold">No matches yet</h2>
            <p className="mt-2 text-sm text-gray-600">
              When two users mark each other as interested, they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map(({ match, profile }) => (
              <div key={match.id} className="rounded-2xl bg-white p-5 shadow">
                <h2 className="text-lg font-semibold">{profile.name}</h2>
                <p className="mt-1 text-sm text-gray-500">{profile.department}</p>

                <div className="mt-4 space-y-2 text-sm">
                  <p>
                    <span className="font-medium">Role:</span> {profile.role}
                  </p>
                  <p>
                    <span className="font-medium">Locale:</span> {profile.locale}
                  </p>
                  <p>
                    <span className="font-medium">Commitment:</span>{" "}
                    {profile.commitmentHours} hrs/week
                  </p>
                  <p>
                    <span className="font-medium">Idea Category:</span>{" "}
                    {profile.ideaCategory || "Not added yet"}
                  </p>
                  <p>
                    <span className="font-medium">Trial Status:</span>{" "}
                    {match.trialStatus === "not_started"
                      ? "Not started"
                      : match.trialStatus === "active"
                        ? "Active"
                        : "Completed"}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium">Skills</p>
                  <p className="mt-1 text-sm text-gray-600">
                    {profile.skills?.length ? profile.skills.join(", ") : "Not added yet"}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium">Looking for</p>
                  <p className="mt-1 text-sm text-gray-600">
                    {profile.lookingFor?.length
                      ? profile.lookingFor.join(", ")
                      : "Not added yet"}
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium">Short bio</p>
                  <p className="mt-1 text-sm text-gray-600">
                    {profile.shortBio || "No short bio yet"}
                  </p>
                </div>

                <div className="mt-5 flex gap-3">
                  <button
                    className="flex-1 rounded-lg bg-black py-2 text-white"
                    onClick={() => router.push(`/chat/${match.chatId ?? match.pairKey}`)}
                  >
                    Open Chat
                  </button>
                  <button
                    className="flex-1 rounded-lg border py-2"
                    onClick={() => router.push(`/trial/${match.id}`)}
                  >
                    {match.trialStatus === "not_started"
                      ? "Start Trial"
                      : match.trialStatus === "active"
                        ? "View Trial"
                        : "See Result"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}