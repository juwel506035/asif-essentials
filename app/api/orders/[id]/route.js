import { NextResponse } from "next/server";
import { deleteOrder, updateOrderStatus, isAdmin } from "@/lib/orders";

const STATUSES = ["pending", "confirmed", "delivered", "cancelled"];

export async function PATCH(request, { params }) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { status } = await request.json();
  if (!STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  try {
    const o = await updateOrderStatus(params.id, status);
    if (!o) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(o);
  } catch (error) {
    return NextResponse.json({ error: error.message || "Could not update order." }, { status: 409 });
  }
}

export async function DELETE(request, { params }) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const deleted = await deleteOrder(params.id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
