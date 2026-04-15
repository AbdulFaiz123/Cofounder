"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import type { UserProfile, UserRole } from "@/types/user";
import { useAuth } from "@/lib/useAuth";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<UserRole>("both");
  const [locale, setLocale] = useState<"EN" | "DE">("EN");
  const [commitmentHours, setCommitmentHours] = useState(5);
    const { user, loading: authLoading } = useAuth();
    useEffect(() => {
        if (!authLoading && user) {
          router.push("/browse");
        }
      }, [authLoading, user, router]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1) Create auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      const user = userCredential.user;

      // 2) Prepare profile data
      const userProfile: UserProfile = {
        uid: user.uid,
        name,
        email,
        department,
        role,
        locale,
        commitmentHours,
        active: true,
        createdAt: new Date().toISOString(),
      };

      // 3) Save profile in Firestore
      await setDoc(doc(db, "users", user.uid), userProfile);

      // 4) Redirect
      router.push("/browse");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong during signup.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold mb-2">Create your account</h1>
        <p className="text-sm text-gray-600 mb-6">
          Start building your co-founder profile.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Faiz"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2"
              placeholder="you@student.upb.de"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-lg border px-3 py-2"
              placeholder="At least 6 characters"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
              className="w-full rounded-lg border px-3 py-2"
              placeholder="Computer Science"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-lg border px-3 py-2"
            >
              <option value="founder">Founder</option>
              <option value="cofounder">Co-founder</option>
              <option value="both">Both</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Locale</label>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as "EN" | "DE")}
              className="w-full rounded-lg border px-3 py-2"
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
              value={commitmentHours}
              onChange={(e) => setCommitmentHours(Number(e.target.value))}
              min={1}
              max={40}
              required
              className="w-full rounded-lg border px-3 py-2"
            />
          </div>

          {error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-black text-white py-2.5 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>
      </div>
    </main>
  );
}