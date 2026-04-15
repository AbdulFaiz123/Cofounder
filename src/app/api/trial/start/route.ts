import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized: missing token." },
        { status: 401 }
      );
    }

    const idToken = authHeader.split("Bearer ")[1];
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const userId = decodedToken.uid;

    const body = await request.json();
    const { matchId, title, goal, description, startDate, endDate } = body;

    if (
      !matchId ||
      !title ||
      !goal ||
      !description ||
      !startDate ||
      !endDate
    ) {
      return NextResponse.json(
        { error: "All trial fields are required." },
        { status: 400 }
      );
    }

    const matchRef = adminDb.collection("matches").doc(matchId);
    const trialRef = adminDb.collection("trialProjects").doc(matchId);

    const result = await adminDb.runTransaction(async (transaction) => {
      const matchSnap = await transaction.get(matchRef);

      if (!matchSnap.exists) {
        return { status: "match_not_found" as const };
      }

      const matchData = matchSnap.data();

      if (!matchData?.users || !Array.isArray(matchData.users)) {
        return { status: "invalid_match" as const };
      }

      if (!matchData.users.includes(userId)) {
        return { status: "forbidden" as const };
      }

      const existingTrialSnap = await transaction.get(trialRef);

      if (existingTrialSnap.exists) {
        return { status: "trial_already_exists" as const };
      }

      transaction.set(trialRef, {
        matchId,
        users: matchData.users,
        title: title.trim(),
        goal: goal.trim(),
        description: description.trim(),
        startDate,
        endDate,
        status: "active",
        outcome: "pending",
        eligibleForGarage33: false,
        createdAt: FieldValue.serverTimestamp(),
      });

      transaction.update(matchRef, {
        trialId: matchId,
        trialStatus: "active",
      });

      return { status: "trial_created" as const };
    });

    if (result.status === "match_not_found") {
      return NextResponse.json(
        { error: "Match not found." },
        { status: 404 }
      );
    }

    if (result.status === "invalid_match") {
      return NextResponse.json(
        { error: "Invalid match data." },
        { status: 500 }
      );
    }

    if (result.status === "forbidden") {
      return NextResponse.json(
        { error: "Forbidden: you are not part of this match." },
        { status: 403 }
      );
    }

    if (result.status === "trial_already_exists") {
      return NextResponse.json(
        { message: "Trial already exists.", alreadyExists: true },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { message: "Trial started successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Trial start API error:", error);

    return NextResponse.json(
      {
        error: "Failed to start trial.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}