"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { useBrowseProfiles } from "@/lib/useBrowseProfiles";

export default function BrowsePage() {
  const router = useRouter();
  const { user, profiles, loading, error } = useBrowseProfiles();
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function handleInterested(toUserId: string, name: string) {
    if (!user) return;

    try {
      setSubmittingId(toUserId);
      setMessage("");
      const token = await auth.currentUser?.getIdToken();

      const response = await fetch("/api/interests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fromUserId: user.uid,
          toUserId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save interest.");
      }

      if (data.alreadyExists) {
        setMessage(`You already marked ${name} as interested.`);
        return;
      }

      if (data.matched) {
        setMessage(`🎉 You matched with ${name}!`);
        return;
      }

      setMessage(`Interest sent to ${name}.`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setMessage(err.message);
      } else {
        setMessage("Something went wrong.");
      }
    } finally {
      setSubmittingId(null);
    }
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  async function handleLogout() {
    await signOut(auth);
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>Loading profiles...</p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">Browse Co-Founders</h1>
            <p className="text-sm text-gray-600">
              Discover students who may match your startup idea and skills.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push("/matches")}
              className="bg-black rounded-lg border px-4 py-2"
            >
              Matches
            </button>

            <button
              onClick={() => router.push("/profile")}
              className="bg-black  rounded-lg border px-4 py-2"
            >
              Edit Profile
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-black px-4 py-2 text-white"
            >
              Logout
            </button>
          </div>
        </div>

        {error ? (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {message ? (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        ) : null}

        {profiles.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow">
            <h2 className="text-xl font-semibold">No profiles yet</h2>
            <p className="mt-2 text-sm text-gray-600">
              Once more students join, they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map((profile) => (
              <div
                key={profile.uid}
                className="rounded-2xl bg-black p-5 shadow"
              >
                <h2 className="text-lg font-semibold">{profile.name}</h2>
                <h2 className="text-lg font-semibold">{profile.email}</h2>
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
                </div>

                <div className="mt-4">
                  <p className="text-sm font-medium">Skills</p>
                  <p className="mt-1 text-sm text-gray-600">
                    {profile.skills?.length
                      ? profile.skills.join(", ")
                      : "Not added yet"}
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

                <button
                  className="mt-5 w-full rounded-lg bg-black py-2 text-white disabled:opacity-60"
                  disabled={submittingId === profile.uid}
                  onClick={() => handleInterested(profile.uid, profile.name)}
                >
                  {submittingId === profile.uid ? "Sending..." : "Interested"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}