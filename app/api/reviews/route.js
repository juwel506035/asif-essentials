import { NextResponse } from "next/server";
import crypto from "crypto";
import { createReview, readReviews } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await readReviews());
  } catch (error) {
    console.error("Reviews could not be loaded:", error);
    return NextResponse.json({ error: "Reviews are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const message = String(body.message || "").trim();
    const rating = Number(body.rating);

    if (name.length < 2 || name.length > 60) {
      return NextResponse.json({ error: "Name must be between 2 and 60 characters." }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Choose a rating from 1 to 5 stars." }, { status: 400 });
    }
    if (message.length < 5 || message.length > 1000) {
      return NextResponse.json({ error: "Review must be between 5 and 1000 characters." }, { status: 400 });
    }

    const review = { id: crypto.randomUUID(), name, rating, message, createdAt: new Date().toISOString() };
    await createReview(review);
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Review could not be saved:", error);
    return NextResponse.json({ error: "Could not save your review. Please try again." }, { status: 503 });
  }
}
