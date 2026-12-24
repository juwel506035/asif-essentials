import { NextResponse } from "next/server";
import crypto from "crypto";
import { PRODUCTS } from "@/data/products";
import { createReview, readReviews, updateReviewComment } from "@/lib/orders";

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
    const rating = Number(body.rating);
    const product = PRODUCTS.find((item) => item.id === String(body.productId || ""));

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Choose a rating from 1 to 5 stars." }, { status: 400 });
    }
    if (!product) return NextResponse.json({ error: "Choose a product to review." }, { status: 400 });

    const review = { id: crypto.randomUUID(), productId: product.id, productName: product.name, name: "Customer", rating, message: "", createdAt: new Date().toISOString() };
    await createReview(review);
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Review could not be saved:", error);
    return NextResponse.json({ error: "Could not save your review. Please try again." }, { status: 503 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const message = String(body.message || "").trim();
    if (!id) return NextResponse.json({ error: "Review not found." }, { status: 400 });
    if (message.length < 3 || message.length > 300) {
      return NextResponse.json({ error: "Comment must be between 3 and 300 characters." }, { status: 400 });
    }
    const review = await updateReviewComment(id, message);
    if (!review) return NextResponse.json({ error: "Review not found." }, { status: 404 });
    return NextResponse.json({ review });
  } catch (error) {
    console.error("Review comment could not be saved:", error);
    return NextResponse.json({ error: "Could not save your comment. Please try again." }, { status: 503 });
  }
}
