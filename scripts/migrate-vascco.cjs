const { loadEnvConfig } = require("@next/env");
const { MongoClient } = require("mongodb");
const assert = require("node:assert/strict");

loadEnvConfig(process.cwd(), true);
const client = new MongoClient(process.env.VASCCO_LOCAL_URI || process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
});
const source = client.db("test");
const target = client.db("vascco");
const collections = ["vascco_users", "vascco_records", "vascco_limits"];

async function migrate() {
  const existing = await source.listCollections().toArray();
  const destination = await target.listCollections().toArray();
  const pending = collections.filter(name => existing.some(row => row.name === name));
  for (const name of pending) {
    if (destination.some(row => row.name === name)) {
      console.error("Conflicting target collection:", name);
      throw new Error("Migration stopped");
    }
  }
  for (const name of pending) {
    const original = source.collection(name);
    const count = await original.countDocuments();
    const indexes = await original.indexes();
    console.log(name, count, "documents");
    if (!process.argv.includes("--apply")) continue;
    await client.db("admin").command({
      renameCollection: original.namespace,
      to: target.collection(name).namespace,
      dropTarget: false,
      writeConcern: { w: "majority" },
    });
    const moved = target.collection(name);
    assert.equal(await moved.countDocuments(), count);
    assert.deepEqual(await moved.indexes(), indexes);
    console.log("Verified", moved.namespace);
  }
  if (!pending.length) console.log("No Vascco collections found in test.");
}

migrate().catch(error => {
  console.error("Migration stopped:", error.name, error.codeName || error.code ||
    error.reason?.servers?.values().next().value?.error?.cause?.code);
  process.exitCode = 1;
}).finally(() => client.close());
