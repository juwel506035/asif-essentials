import { NextResponse } from "next/server";
import crypto from "crypto";
import { PRODUCTS } from "@/data/products";
import { readOrders, writeOrders, isAdmin } from "@/lib/orders";

export async function POST(request) {
  const b = await request.json();
  const product = PRODUCTS.find((p) => p.id === b.productId);
  const name = String(b.name || "").trim();
  const phone = String(b.phone || "").replace(/[\s-]/g, "");
  const address = String(b.address || "").trim();
  const quantity = parseInt(b.quantity, 10);

  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 400 });
  if (name.length < 2) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone)) return NextResponse.json({ error: "Enter a valid Bangladeshi phone number" }, { status: 400 });
  if (address.length < 6) return NextResponse.json({ error: "Please enter your full address" }, { status: 400 });
  if (!(quantity >= 1 && quantity <= 50)) return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });

  const order = {
    id: crypto.randomUUID(),
    orderNo: "AE-" + Date.now().toString().slice(-6),
    productId: product.id,
    productName: product.name,
    unitPrice: product.price, // price server theke ney, client er upor bhorosha kora hoy na
    quantity,
    total: product.price * quantity,
    name, phone, address,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  const orders = await readOrders();
  orders.unshift(order);
  await writeOrders(orders);
  return NextResponse.json({ ok: true, orderNo: order.orderNo });
}

export async function GET(request) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await readOrders());
}
