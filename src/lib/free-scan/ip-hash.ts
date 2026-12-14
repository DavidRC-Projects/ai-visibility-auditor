import { createHash } from "node:crypto";

export function hashClientIp(ip: string): string {
  const normalized = ip.trim();
  return createHash("sha256").update(`free-scan-ip:${normalized}`, "utf8").digest("hex");
}