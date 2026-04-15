"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import type { TrialProject } from "@/types/trialProject";

export function useTrialProject(trialId: string | undefined) {
  const [trial, setTrial] = useState<TrialProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTrial() {
      if (!trialId) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const trialRef = doc(db, "trialProjects", trialId);
        const snapshot = await getDoc(trialRef);

        if (!snapshot.exists()) {
          setTrial(null);
          setError("Trial project not found.");
          return;
        }

        setTrial({
          id: snapshot.id,
          ...(snapshot.data() as Omit<TrialProject, "id">),
        });
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Failed to load trial project.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchTrial();
  }, [trialId]);

  return { trial, loading, error };
}