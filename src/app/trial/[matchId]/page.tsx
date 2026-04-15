"use client";

import { FormEvent, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/lib/useAuth";
import { useTrialProject } from "@/lib/useTrialProject";

export default function TrialPage() {
    const router = useRouter();
    const params = useParams<{ matchId: string }>();
    const { user } = useAuth();

    const matchId = params.matchId;
    const { trial, loading, error } = useTrialProject(matchId);

    const [title, setTitle] = useState("");
    const [goal, setGoal] = useState("");
    const [description, setDescription] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    async function handleCreate(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!user) return;

        try {
            setSaving(true);
            setMessage("");

            const token = await user.getIdToken();

            const response = await fetch("/api/trial/start", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    matchId,
                    title,
                    goal,
                    description,
                    startDate,
                    endDate,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to start trial.");
            }

            router.refresh();
        } catch (err) {
            setMessage(err instanceof Error ? err.message : "Failed to create trial project.");
        } finally {
            setSaving(false);
        }
    }
    async function handleComplete(outcome: "success" | "failed") {
        try {
            setSaving(true);
            setMessage("");

            await updateDoc(doc(db, "trialProjects", matchId), {
                status: "completed",
                outcome,
                eligibleForGarage33: outcome === "success",
            });

            await updateDoc(doc(db, "matches", matchId), {
                trialStatus: "completed",
            });

            router.refresh();
        } catch (err) {
            setMessage("Failed to complete trial.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center">
                <p>Loading trial...</p>
            </main>
        );
    }

    if (trial) {
        return (
            <main className="min-h-screen bg-gray-50 px-4 py-10">
                <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow">
                    <div className="flex items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-2xl font-bold">{trial.title}</h1>
                            <p className="text-sm text-gray-600">
                                Trial status: {trial.status} | Outcome: {trial.outcome}
                            </p>
                        </div>

                        <button
                            onClick={() => router.push("/matches")}
                            className="rounded-lg border px-4 py-2"
                        >
                            Back
                        </button>
                    </div>

                    <div className="space-y-4 text-sm">
                        <div>
                            <p className="font-medium">Goal</p>
                            <p className="text-gray-700">{trial.goal}</p>
                        </div>

                        <div>
                            <p className="font-medium">Description</p>
                            <p className="text-gray-700">{trial.description}</p>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <p className="font-medium">Start date</p>
                                <p className="text-gray-700">{trial.startDate}</p>
                            </div>
                            <div>
                                <p className="font-medium">End date</p>
                                <p className="text-gray-700">{trial.endDate}</p>
                            </div>
                        </div>
                    </div>

                    {trial.status === "active" ? (
                        <div className="mt-8 flex gap-3">
                            <button
                                onClick={() => handleComplete("success")}
                                disabled={saving}
                                className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-60"
                            >
                                Mark Successful
                            </button>

                            <button
                                onClick={() => handleComplete("failed")}
                                disabled={saving}
                                className="rounded-lg border px-4 py-2 disabled:opacity-60"
                            >
                                Mark Failed
                            </button>
                        </div>
                    ) : null}

                    {trial.status === "completed" && trial.outcome === "success" ? (
                        <div className="mt-8 rounded-xl border border-green-200 bg-green-50 p-4">
                            <h2 className="font-semibold text-green-900">
                                Great — this team looks ready for the next step.
                            </h2>
                            <p className="mt-2 text-sm text-green-800">
                                Since your trial worked, you can guide this team toward the Garage33 Incubator.
                            </p>
                            <button
                                onClick={() => router.push("/garage33")}
                                className="mt-4 rounded-lg bg-black px-4 py-2 text-white"
                            >
                                View Garage33 Next Step
                            </button>
                        </div>
                    ) : null}

                    {trial.status === "completed" && trial.outcome === "failed" ? (
                        <div className="mt-8 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-900">
                            This trial was marked as failed. That is still useful — it means the collaboration
                            or task fit was not strong enough yet.
                        </div>
                    ) : null}

                    {message ? <p className="mt-4 text-sm text-gray-700">{message}</p> : null}
                    {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow">
                <h1 className="text-2xl font-bold mb-2">Start 2-week Trial Project</h1>
                <p className="text-sm text-gray-600 mb-6">
                    Define a small execution test for this match.
                </p>

                <form onSubmit={handleCreate} className="space-y-4">
                    <input
                        className="w-full rounded-lg border px-3 py-2"
                        placeholder="Trial title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <input
                        className="w-full rounded-lg border px-3 py-2"
                        placeholder="Main goal"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        required
                    />

                    <textarea
                        className="w-full rounded-lg border px-3 py-2"
                        rows={4}
                        placeholder="Describe tasks, responsibilities, and expected output"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                        <input
                            type="date"
                            className="w-full rounded-lg border px-3 py-2"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            required
                        />

                        <input
                            type="date"
                            className="w-full rounded-lg border px-3 py-2"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            required
                        />
                    </div>

                    {message ? <p className="text-sm text-gray-700">{message}</p> : null}

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-black px-4 py-2 text-white disabled:opacity-60"
                        >
                            {saving ? "Starting..." : "Start Trial"}
                        </button>

                        <button
                            type="button"
                            onClick={() => router.push("/matches")}
                            className="rounded-lg border px-4 py-2"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}