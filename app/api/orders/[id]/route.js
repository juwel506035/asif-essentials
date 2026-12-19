import { NextResponse } from "next/server";
import { readOrders, writeOrders, isAdmin } from "@/lib/orders";

const STATUSES = ["pending", "confirmed", "delivered", "cancelled"];

export async function PATCH(request, { params }) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { status } = await request.json();
  if (!STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const orders = await readOrders();
  const o = orders.find((x) => x.id === params.id);
  if (!o) return NextResponse.json({ error: "Not found" }, { status: 404 });
  o.status = status;
  await writeOrders(orders);
  return NextResponse.json(o);
}

export async function DELETE(request, { params }) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = await readOrders();
  await writeOrders(orders.filter((x) => x.id !== params.id));
  return NextResponse.json({ ok: true });
}
