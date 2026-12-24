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

export async function readReviews() {
  const collection = await reviewsCollection();
  return collection.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(100).toArray();
}

export async function createReview(review) {
  const collection = await reviewsCollection();
  await collection.insertOne(review);
}

export async function updateReviewComment(id, message) {
  const collection = await reviewsCollection();
  const result = await collection.findOneAndUpdate(
    { id },
    { $set: { message, updatedAt: new Date().toISOString() } },
    { returnDocument: "after", projection: { _id: 0 } }
  );
  return result;
}

export async function readOrders() {
  const collection = await ordersCollection();
  return collection.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
}

export async function createOrder(order) {
  const collection = await ordersCollection();
  await collection.insertOne(order);
}

export async function updateOrderStatus(id, status) {
  const collection = await ordersCollection();
  const result = await collection.findOneAndUpdate(
    { id },
    { $set: { status } },
    { returnDocument: "after", projection: { _id: 0 } }
  );
  return result;
}

export async function deleteOrder(id) {
  const collection = await ordersCollection();
  const result = await collection.deleteOne({ id });
  return result.deletedCount > 0;
}

// Admin auth: cookie = hash of password
export function adminToken() {
  return crypto.createHash("sha256").update((process.env.ADMIN_PASSWORD || "") + "asif-salt").digest("hex");
}
export function isAdmin(request) {
  return request.cookies.get("admin")?.value === adminToken();
}
