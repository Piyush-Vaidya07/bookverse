import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { runSampleSeed } from "../lib/data/seed-runner.ts";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || url.includes("your-project-id")) {
  console.error("ERROR: NEXT_PUBLIC_SUPABASE_URL is missing in .env.local");
  process.exit(1);
}

if (!serviceKey || serviceKey.includes("your-supabase-service-role-key")) {
  console.error(
    "ERROR: SUPABASE_SERVICE_ROLE_KEY is still a placeholder in .env.local.\n" +
      "Copy your Secret / service_role key from Supabase -> Project Settings -> API Keys into .env.local and re-run `npm run seed`."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const result = await runSampleSeed(supabase);
console.log(
  `Seeded ${result.categories} categories, ${result.authors} authors, ${result.books} books, coupons, banners, testimonials, and settings!`
);
