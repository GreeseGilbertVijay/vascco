import { MongoClient } from "mongodb";
import type { Activity, Review } from "./activities";
import nodemailer from "nodemailer";
import type { EventInfo } from "./events";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
export const rootEmail = "greesegilbertvijay@gmail.com";
export const support = "support@vascco.in";
export const token = () => randomBytes(32).toString("hex");
export const digest = (value: string) => createHmac("sha256", process.env.JWT_SECRET!).update(value).digest("hex");

export async function hashPassword(password: string, salt = token()) {
  const key = await derive(password, salt, 64) as Buffer;
  return salt + ":" + key.toString("hex");
}

export async function matches(password: string, hash: string) {
  const actual = await hashPassword(password, hash.split(":")[0]);
  return timingSafeEqual(Buffer.from(actual), Buffer.from(hash));
}

async function initialize() {
  // Local DNS workarounds must never override the Atlas cluster URI on Vercel.
  const devUri = process.env.NODE_ENV === "development"
    ? process.env.VASCCO_DEV_URI || process.env.VASCCO_LOCAL_URI
    : undefined;
  const uri = (devUri || process.env.MONGODB_URI)?.trim();
  if (!uri) throw new Error("Missing MONGODB_URI");
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8000,
    family: 4,
    maxPoolSize: 10,
    maxIdleTimeMS: 60000,
  });
  const db = client.db("vascco");
  const users = db.collection("vascco_users");
  const records = db.collection("vascco_records");
  const events = db.collection<EventInfo>("vascco_events");
  const activities=db.collection<Activity>("vascco_activities");
  const stays=db.collection<Activity>("vascco_accommodation");
  const stayReviews=db.collection<Review>("vascco_accommodation_reviews");
  const reviews=db.collection<Review>("vascco_activity_reviews");
  const limits = db.collection<{_id:string, count:number, expires:Date}>("vascco_limits");
  try {
    await users.createIndex({email:1}, {unique:true});
    await limits.createIndex({expires:1}, {expireAfterSeconds:0});
    await records.createIndex({created:-1});
    await events.createIndex({date:1,time:1});
    await events.createIndex({images:1,date:1});
    const hash = process.env.VASCCO_BOOTSTRAP_HASH;
    if (hash) await users.updateOne({email:rootEmail}, {$setOnInsert:{
      email:rootEmail, name:"SuperAdmin", role:"superadmin", hash, created:new Date()
    }}, {upsert:true});
    await reviews.createIndex({activity:1,author:1},{unique:true});
    await stayReviews.createIndex({activity:1,author:1},{unique:true});
    return {users, records, limits, events, activities, reviews, stays, stayReviews};
  } catch (error) {
    // Log only diagnostic codes. Driver messages can contain connection details.
    const failure = error as {name?:string; code?:string|number; cause?:{code?:string}};
    console.error("MongoDB initialization failed", failure.name, failure.code, failure.cause?.code);
    await client.close();
    throw error;
  }
}
let connection: ReturnType<typeof initialize> | undefined;
export function database() {
  return connection ??= initialize().catch(error => { connection = undefined; throw error; });
}

export async function current(session?: string) {
  if (!session) return null;
  const {users} = await database();
  return users.findOne({session:digest(session), until:{$gt:new Date()}},
    {projection:{name:1,email:1,role:1}});
}

const env = process.env;
export const smtp = nodemailer.createTransport({
  host:env.SMTP_HOST, port:Number(env.SMTP_PORT), secure:env.SMTP_SECURE === "true",
  requireTLS:true, auth:{user:env.SMTP_USER, pass:env.SMTP_PASSWORD},
  connectionTimeout:8000, greetingTimeout:8000, socketTimeout:15000
});
export function mail(to:string, subject:string, text:string, replyTo?:string) {
  return smtp.sendMail({from:env.SMTP_FROM || env.SMTP_USER, to, subject, text, replyTo});
}

