import crypto from "crypto";
import { MongoClient } from "mongodb";

const databaseName = process.env.MONGODB_DB || "asif_essentials";

async function ordersCollection() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Missing MONGODB_URI environment variable");
  }
  if (!globalThis.__mongoClientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI);
    globalThis.__mongoClientPromise = client.connect();
  }
  const client = await globalThis.__mongoClientPromise;
  return client.db(databaseName).collection("orders");
}

async function reviewsCollection() {
  if (!process.env.MONGODB_URI) {
    throw new Error("Missing MONGODB_URI environment variable");
  }
  if (!globalThis.__mongoClientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI);
    globalThis.__mongoClientPromise = client.connect();
  }
  const client = await globalThis.__mongoClientPromise;
  return client.db(databaseName).collection("reviews");
}

async function financeCollection(name) {
  if (!process.env.MONGODB_URI) throw new Error("Missing MONGODB_URI environment variable");
  if (!globalThis.__mongoClientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI);
    globalThis.__mongoClientPromise = client.connect();
  }
  const client = await globalThis.__mongoClientPromise;
  return client.db(databaseName).collection(name);
}

export async function readExpenses() {
  const collection = await financeCollection("expenses");
  return collection.find({}, { projection: { _id: 0 } }).sort({ date: -1, createdAt: -1 }).toArray();
}

export async function createExpense(expense) {
  const collection = await financeCollection("expenses");
  await collection.insertOne(expense);
}

export async function deleteExpense(id) {
  const collection = await financeCollection("expenses");
  const result = await collection.deleteOne({ id });
  return result.deletedCount > 0;
}

export async function readStock() {
  const collection = await financeCollection("stock");
  return collection.find({}, { projection: { _id: 0 } }).toArray();
}

export async function saveProductStock(productId, quantity, lowStockAt = 5) {
  const collection = await financeCollection("stock");
  await collection.updateOne(
    { productId },
    { $set: { productId, quantity, lowStockAt, updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
}

export async function getProductStock(productId) {
  const collection = await financeCollection("stock");
  return collection.findOne({ productId }, { projection: { _id: 0 } });
}

export async function reserveProductStock(productId, quantity) {
  const collection = await financeCollection("stock");
  return collection.findOneAndUpdate(
    { productId, quantity: { $gte: quantity } },
    { $inc: { quantity: -quantity }, $set: { updatedAt: new Date().toISOString() } },
    { returnDocument: "after", projection: { _id: 0 } }
  );
}

export async function releaseProductStock(productId, quantity) {
  const collection = await financeCollection("stock");
  await collection.updateOne(
    { productId },
    { $inc: { quantity }, $set: { updatedAt: new Date().toISOString() } }
  );
}

export async function readReviews() {
  const collection = await reviewsCollection();
  return collection.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(100).toArray();
}

export async function createReview(review) {
  const collection = await reviewsCollection();
  await collection.insertOne(review);
}

export async function readOrders() {
  const collection = await ordersCollection();
  return collection.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
}

export async function createOrder(order) {
  const collection = await ordersCollection();
  await collection.insertOne(order);
}

export async function getOrder(id) {
  const collection = await ordersCollection();
  return collection.findOne({ id }, { projection: { _id: 0 } });
}

export async function updateOrderStatus(id, status) {
  const collection = await ordersCollection();
  const existing = await collection.findOne({ id });
  if (!existing) return null;
  if (existing.status === status) {
    const { _id, ...safeOrder } = existing;
    return safeOrder;
  }
  if (existing.status === "cancelled" && status !== "cancelled") {
    const reserved = await reserveProductStock(existing.productId, Number(existing.quantity || 0));
    if (!reserved) throw new Error("There is not enough stock to reopen this order.");
  }
  const result = await collection.findOneAndUpdate(
    { id, status: existing.status },
    { $set: { status, stockReserved: status !== "cancelled" && (existing.stockReserved || existing.status === "cancelled") } },
    { returnDocument: "after", projection: { _id: 0 } }
  );
  if (!result && existing.status === "cancelled" && status !== "cancelled") {
    await releaseProductStock(existing.productId, Number(existing.quantity || 0));
    return null;
  }
  if (result && status === "cancelled" && existing.stockReserved) {
    await releaseProductStock(existing.productId, Number(existing.quantity || 0));
  }
  return result;
}

export async function deleteOrder(id) {
  const collection = await ordersCollection();
  const order = await collection.findOne({ id });
  if (!order) return false;
  const result = await collection.deleteOne({ id });
  if (result.deletedCount > 0 && order.stockReserved) {
    await releaseProductStock(order.productId, Number(order.quantity || 0));
  }
  return result.deletedCount > 0;
}

// Admin auth: cookie = hash of password
export function adminToken() {
  return crypto.createHash("sha256").update((process.env.ADMIN_PASSWORD || "") + "asif-salt").digest("hex");
}
export function isAdmin(request) {
  return request.cookies.get("admin")?.value === adminToken();
}
