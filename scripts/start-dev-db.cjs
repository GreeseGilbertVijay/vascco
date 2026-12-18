const { existsSync, readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { spawn } = require("node:child_process");
const { resolve } = require("node:path");
const { MongoClient } = require("mongodb");

// Only start the project-local Windows server when explicitly configured.
const folder = resolve(".vascco-local");
const binary = resolve(folder, "mongod.exe");
if (!existsSync(binary)) process.exit(0);
require("@next/env").loadEnvConfig(process.cwd(), true);
const uri = process.env.VASCCO_DEV_URI;
if (!uri || new URL(uri).host !== "127.0.0.1:27029") process.exit(0);

async function start() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 1000 });
  try {
    await client.db().command({ ping: 1 });
    return;
  } catch (error) {
    if (error.name !== "MongoServerSelectionError") throw error;
  } finally {
    await client.close();
  }
  const hash = createHash("sha256").update(readFileSync(binary)).digest("hex");
  if (hash !== "5dbbe39532f8b6d7b97159b918c283ab0ddb86f09a2c836b10bab2b01fff7da0")
    throw new Error("Unexpected local MongoDB executable");
  const child = spawn(binary, [
    "--auth", "--bind_ip", "127.0.0.1", "--port", "27029",
    "--dbpath", "data", "--logpath", "mongod.log", "--logappend",
    "--wiredTigerCacheSizeGB", "0.25",
  ], { cwd: folder, windowsHide: true, detached: true, stdio: "ignore" });
  child.unref();
  const ready = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
  try {
    await ready.db().command({ ping: 1 });
  } finally {
    await ready.close();
  }
}

start().catch(error => {
  console.error("Development MongoDB unavailable:", error.name, error.code || "");
  process.exitCode = 1;
});
