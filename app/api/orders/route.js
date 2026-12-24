import { NextResponse } from "next/server";
import crypto from "crypto";
import { PRODUCTS } from "@/data/products";
import { createOrder, readOrders, isAdmin, getProductStock, reserveProductStock, releaseProductStock } from "@/lib/orders";

export async function POST(request) {
  let stockReserved = false;
  let reservedProductId = "";
  let reservedQuantity = 0;
  try {
  const b = await request.json();
  const product = PRODUCTS.find((p) => p.id === b.productId);
  const name = String(b.name || "").trim();
  const phone = String(b.phone || "").replace(/[\s-]/g, "");
  const address = String(b.address || "").trim();
  const quantity = Number(b.quantity);
  let deliveryZone = String(b.deliveryZone || "");

  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 400 });
  if (name.length < 2) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
  if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone)) return NextResponse.json({ error: "Enter a valid Bangladeshi phone number" }, { status: 400 });
  if (address.length < 6) return NextResponse.json({ error: "Please enter your full address" }, { status: 400 });
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
  if (!["inside_dhaka", "outside_dhaka"].includes(deliveryZone)) {
    const addressLower = address.toLowerCase();
    const knownDhakaAreas = /\b(dhaka|mohakhali|gulshan|banani|uttara|dhanmondi|mirpur|mohammadpur|badda|tejgaon|farmgate|motijheel|bashundhara|baily road|old dhaka|wari|jatrabari|khilgaon|malibagh|ramna|shyamoli|pallabi|nikunja|baridhara|kazipara|kafrul)\b/;
    if (knownDhakaAreas.test(addressLower)) deliveryZone = "inside_dhaka";
    else return NextResponse.json({ error: "Choose a delivery area" }, { status: 400 });
  }

  const subtotal = product.price * quantity;
  const serviceFee = Math.round(subtotal * 0.01);
  const deliveryFee = deliveryZone === "inside_dhaka" ? 60 : 120;

  const stock = await reserveProductStock(product.id, quantity);
  if (!stock) {
    const currentStock = await getProductStock(product.id);
    const available = Number(currentStock?.quantity || 0);
    return NextResponse.json({ error: available > 0 ? `Only ${available} unit${available === 1 ? "" : "s"} left in stock.` : "This product is currently out of stock." }, { status: 409 });
  }
  stockReserved = true;
  reservedProductId = product.id;
  reservedQuantity = quantity;

  const order = {
    id: crypto.randomUUID(),
    orderNo: "AE-" + Date.now().toString().slice(-6),
    productId: product.id,
    productName: product.name,
    unitPrice: product.price, // price server theke ney, client er upor bhorosha kora hoy na
    quantity,
    subtotal,
    serviceFee,
    deliveryZone,
    deliveryFee,
    total: subtotal + serviceFee + deliveryFee,
    stockReserved: true,
    name, phone, address,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await createOrder(order);
  stockReserved = false;
  return NextResponse.json({ ok: true, orderNo: order.orderNo });
  } catch (error) {
    if (stockReserved) {
      try { await releaseProductStock(reservedProductId, reservedQuantity); }
      catch (releaseError) { console.error("Reserved stock could not be restored:", releaseError); }
    }
    console.error("Order could not be saved:", error);
    return NextResponse.json(
      { error: "Order storage is unavailable. Please contact us to place your order." },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  if (!isAdmin(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await readOrders());
}
