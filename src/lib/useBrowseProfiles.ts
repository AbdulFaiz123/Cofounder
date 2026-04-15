"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/lib/useAuth";
import type { UserProfile } from "@/types/user";

export function useBrowseProfiles() {
  const { user, loading: authLoading } = useAuth();

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProfiles() {
      if (authLoading) return;

      if (!user) {
        setProfiles([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const usersRef = collection(db, "users");
        const q = query(usersRef, where("active", "==", true));
        const snapshot = await getDocs(q);

        const allProfiles = snapshot.docs.map((doc) => doc.data() as UserProfile);

        const otherProfiles = allProfiles.filter(
          (profile) => profile.uid !== user.uid
        );

        setProfiles(otherProfiles);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load profiles.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchProfiles();
  }, [user, authLoading]);

  return { profiles, loading: loading || authLoading, error, user };
}