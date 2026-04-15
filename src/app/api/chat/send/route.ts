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
    const { chatId, text } = body;

    if (!chatId || !text || typeof text !== "string" || !text.trim()) {
      return NextResponse.json(
        { error: "chatId and non-empty text are required." },
        { status: 400 }
      );
    }

    const trimmedText = text.trim();

    const chatRef = adminDb.collection("chats").doc(chatId);
    const chatSnap = await chatRef.get();

    if (!chatSnap.exists) {
      return NextResponse.json(
        { error: "Chat not found." },
        { status: 404 }
      );
    }

    const chatData = chatSnap.data();

    if (!chatData?.members || !Array.isArray(chatData.members)) {
      return NextResponse.json(
        { error: "Invalid chat data." },
        { status: 500 }
      );
    }

    if (!chatData.members.includes(userId)) {
      return NextResponse.json(
        { error: "Forbidden: you are not a member of this chat." },
        { status: 403 }
      );
    }

    await adminDb.runTransaction(async (transaction) => {
      const messageRef = chatRef.collection("messages").doc();

      transaction.set(messageRef, {
        senderId: userId,
        text: trimmedText,
        createdAt: FieldValue.serverTimestamp(),
      });

      transaction.update(chatRef, {
        lastMessageAt: FieldValue.serverTimestamp(),
      });
    });

    return NextResponse.json(
      { message: "Message sent successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Chat send API error:", error);

    return NextResponse.json(
      {
        error: "Failed to send message.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}