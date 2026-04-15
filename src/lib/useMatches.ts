"use client";

import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/lib/useAuth";
import type { Match } from "@/types/match";
import type { UserProfile } from "@/types/user";
import type { MatchedProfile } from "@/types/matchedProfile";

export function useMatches() {
  const { user, loading: authLoading } = useAuth();

  const [matches, setMatches] = useState<MatchedProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMatches() {
      if (authLoading) return;

      if (!user) {
        setMatches([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const matchesRef = collection(db, "matches");
        const matchesQuery = query(matchesRef, where("users", "array-contains", user.uid));
        const matchSnapshot = await getDocs(matchesQuery);

        const rawMatches: Match[] = matchSnapshot.docs.map((snap) => ({
          id: snap.id,
          ...(snap.data() as Omit<Match, "id">),
        }));

        const enrichedMatches: MatchedProfile[] = [];

        for (const match of rawMatches) {
          const otherUserId = match.users.find((id) => id !== user.uid);

          if (!otherUserId) continue;

          const userRef = doc(db, "users", otherUserId);
          const userSnapshot = await getDoc(userRef);

          if (!userSnapshot.exists()) continue;

          const profile = userSnapshot.data() as UserProfile;

          enrichedMatches.push({
            match,
            profile,
          });
        }

        setMatches(enrichedMatches);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load matches.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchMatches();
  }, [user, authLoading]);

  return { matches, loading: loading || authLoading, error, user };
}