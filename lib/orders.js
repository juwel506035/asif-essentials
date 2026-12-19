import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const FILE = path.join(process.cwd(), "data", "orders.json");

export async function readOrders() {
  try { return JSON.parse(await fs.readFile(FILE, "utf8")); } catch { return []; }
}
export async function writeOrders(orders) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(orders, null, 2));
}

// Admin auth: cookie = hash of password
export function adminToken() {
  return crypto.createHash("sha256").update((process.env.ADMIN_PASSWORD || "") + "asif-salt").digest("hex");
}
export function isAdmin(request) {
  return request.cookies.get("admin")?.value === adminToken();
}
