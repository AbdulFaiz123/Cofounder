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
    const fromUserId = decodedToken.uid;

    const body = await request.json();
    const { toUserId } = body;

    if (!toUserId) {
      return NextResponse.json(
        { error: "toUserId is required." },
        { status: 400 }
      );
    }

    if (fromUserId === toUserId) {
      return NextResponse.json(
        { error: "You cannot mark yourself as interested." },
        { status: 400 }
      );
    }

    const interestId = `${fromUserId}_${toUserId}`;
    const reverseInterestId = `${toUserId}_${fromUserId}`;
    const pairKey = [fromUserId, toUserId].sort().join("_");
    const chatId = pairKey;

    const interestRef = adminDb.collection("interests").doc(interestId);
    const reverseInterestRef = adminDb.collection("interests").doc(reverseInterestId);
    const matchRef = adminDb.collection("matches").doc(pairKey);
    const chatRef = adminDb.collection("chats").doc(chatId);

    const result = await adminDb.runTransaction(async (transaction) => {
      const existingInterestSnap = await transaction.get(interestRef);

      if (existingInterestSnap.exists) {
        return { status: "already_exists" as const };
      }

      const reverseInterestSnap = await transaction.get(reverseInterestRef);
      const existingMatchSnap = await transaction.get(matchRef);

      transaction.set(interestRef, {
        fromUserId,
        toUserId,
        createdAt: FieldValue.serverTimestamp(),
      });

      if (reverseInterestSnap.exists && !existingMatchSnap.exists) {
        transaction.set(matchRef, {
          users: [fromUserId, toUserId].sort(),
          pairKey,
          chatId,
          createdAt: FieldValue.serverTimestamp(),
          ideaUnlocked: true,
          trialStatus: "not_started",
        });

        transaction.set(chatRef, {
          matchId: pairKey,
          members: [fromUserId, toUserId].sort(),
          createdAt: FieldValue.serverTimestamp(),
          lastMessageAt: FieldValue.serverTimestamp(),
        });

        return {
          status: "match_created" as const,
          pairKey,
        };
      }

      return { status: "interest_saved" as const };
    });

    if (result.status === "already_exists") {
      return NextResponse.json(
        { message: "Interest already exists.", alreadyExists: true },
        { status: 200 }
      );
    }

    if (result.status === "match_created") {
      return NextResponse.json(
        {
          message: "It's a match!",
          matched: true,
          pairKey: result.pairKey,
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        message: "Interest saved successfully.",
        matched: false,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Interest API error:", error);

    return NextResponse.json(
      {
        error: "Failed to process interest.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}