"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useUserProfile } from "@/lib/useUserProfile";
import type { UserRole, UserLocale } from "@/types/user";

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, loading } = useUserProfile();

  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<UserRole>("both");
  const [locale, setLocale] = useState<UserLocale>("EN");
  const [commitmentHours, setCommitmentHours] = useState(5);
  const [skills, setSkills] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [ideaCategory, setIdeaCategory] = useState("");
  const [shortBio, setShortBio] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!profile) return;

    setName(profile.name ?? "");
    setDepartment(profile.department ?? "");
    setRole(profile.role ?? "both");
    setLocale(profile.locale ?? "EN");
    setCommitmentHours(profile.commitmentHours ?? 5);
    setSkills(profile.skills?.join(", ") ?? "");
    setLookingFor(profile.lookingFor?.join(", ") ?? "");
    setIdeaCategory(profile.ideaCategory ?? "");
    setShortBio(profile.shortBio ?? "");
  }, [profile]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!user) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const cleanedSkills = skills
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const cleanedLookingFor = lookingFor
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      await updateDoc(doc(db, "users", user.uid), {
        name,
        department,
        role,
        locale,
        commitmentHours,
        skills: cleanedSkills,
        lookingFor: cleanedLookingFor,
        ideaCategory,
        shortBio,
      });

      setSuccess("Profile updated successfully.");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to update profile.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p>Loading profile editor...</p>
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-black p-6 shadow">
        <h1 className="text-2xl font-bold mb-2">Edit Profile</h1>
        <p className="text-sm text-gray-600 mb-6">
          Complete your profile so matching becomes more useful.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              className="w-full rounded-lg border px-3 py-2"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="founder">Founder</option>
              <option value="cofounder">Co-founder</option>
              <option value="both">Both</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Locale</label>
            <select
              className="w-full rounded-lg border px-3 py-2"
              value={locale}
              onChange={(e) => setLocale(e.target.value as UserLocale)}
            >
              <option value="EN">English</option>
              <option value="DE">German</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Commitment hours per week
            </label>
            <input
              type="number"
              min={1}
              max={40}
              className="w-full rounded-lg border px-3 py-2"
              value={commitmentHours}
              onChange={(e) => setCommitmentHours(Number(e.target.value))}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Skills
            </label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="React, UI Design, Product"
            />
            <p className="mt-1 text-xs text-gray-500">
              Separate multiple skills with commas.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Looking for
            </label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={lookingFor}
              onChange={(e) => setLookingFor(e.target.value)}
              placeholder="Backend, Marketing"
            />
            <p className="mt-1 text-xs text-gray-500">
              Separate multiple items with commas.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Idea category
            </label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={ideaCategory}
              onChange={(e) => setIdeaCategory(e.target.value)}
              placeholder="EdTech"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Short bio
            </label>
            <textarea
              className="w-full rounded-lg border px-3 py-2"
              rows={4}
              value={shortBio}
              onChange={(e) => setShortBio(e.target.value)}
              placeholder="What are you building or looking for?"
            />
          </div>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {success ? <p className="text-sm text-green-600">{success}</p> : null}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>

            <button
              type="button"
              onClick={() => router.push("/browse")}
              className="rounded-lg border px-4 py-2"
            >
              Back
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}