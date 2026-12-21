import { mkdirSync, writeFileSync } from "fs";

const url = process.env.SUPABASE_URL || "";
const anon = process.env.SUPABASE_ANON_KEY || "";

if (!url || !anon) {
  console.error("Missing SUPABASE_URL or SUPABASE_ANON_KEY env vars.");
  process.exit(1);
}

mkdirSync(new URL("../js/", import.meta.url), { recursive: true });
const content = `window.SUPABASE_URL = ${JSON.stringify(url)};
window.SUPABASE_ANON_KEY = ${JSON.stringify(anon)};
`;
writeFileSync(new URL("../js/supabase-config.js", import.meta.url), content);
console.log("js/supabase-config.js generated");
