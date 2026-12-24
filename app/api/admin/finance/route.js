import { NextResponse } from "next/server";
import crypto from "crypto";
import { createExpense, deleteExpense, isAdmin, readExpenses, readStock, saveProductStock } from "@/lib/orders";
import { PRODUCTS } from "@/data/products";

export const dynamic = "force-dynamic";

export async function GET(request) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const [expenses, stock] = await Promise.all([readExpenses(), readStock()]);
    return NextResponse.json({ expenses, stock });
  } catch (error) {
    console.error("Finance data could not be loaded:", error);
    return NextResponse.json({ error: "Finance data is unavailable." }, { status: 503 });
  }
}

export async function POST(request) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const category = String(body.category || "other").trim();
    const amount = Number(body.amount);
    const date = String(body.date || "");
    if (title.length < 2 || title.length > 100) return NextResponse.json({ error: "Enter an expense description (2–100 characters)." }, { status: 400 });
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) return NextResponse.json({ error: "Enter a valid expense amount." }, { status: 400 });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) return NextResponse.json({ error: "Choose a valid expense date." }, { status: 400 });
    const expense = { id: crypto.randomUUID(), title, category, amount: Math.round(amount * 100) / 100, date, createdAt: new Date().toISOString() };
    await createExpense(expense);
    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    console.error("Expense could not be saved:", error);
    return NextResponse.json({ error: "Could not save expense." }, { status: 503 });
  }
}

export async function PATCH(request) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const productId = String(body.productId || "");
    const quantity = Number(body.quantity);
    const lowStockAt = Number(body.lowStockAt ?? 5);
    if (!PRODUCTS.some((product) => product.id === productId)) return NextResponse.json({ error: "Choose a valid product." }, { status: 400 });
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 1000000) return NextResponse.json({ error: "Stock quantity must be a whole number from 0 to 1,000,000." }, { status: 400 });
    if (!Number.isInteger(lowStockAt) || lowStockAt < 0 || lowStockAt > 1000000) return NextResponse.json({ error: "Low-stock alert quantity must be a whole number from 0 to 1,000,000." }, { status: 400 });
    await saveProductStock(productId, quantity, lowStockAt);
    return NextResponse.json({ ok: true, productId, quantity, lowStockAt });
  } catch (error) {
    console.error("Stock could not be saved:", error);
    return NextResponse.json({ error: "Could not update stock." }, { status: 503 });
  }
}

export async function DELETE(request) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Expense id is required." }, { status: 400 });
  try {
    const deleted = await deleteExpense(id);
    if (!deleted) return NextResponse.json({ error: "Expense not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Expense could not be deleted:", error);
    return NextResponse.json({ error: "Could not delete expense." }, { status: 503 });
  }
}
