import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Définir SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY (clé service, locale uniquement).");
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

// Charge data.js (fichier navigateur) pour récupérer les produits
const dataSrc = readFileSync(path.join(root, "data.js"), "utf8");
const teesMatch = dataSrc.match(/const\s+(?:SEED_TEES|TEES)\s*=\s*(\[[\s\S]*?\]);/);
if (!teesMatch) throw new Error("Impossible de lire les produits depuis data.js");
const TEES = eval(teesMatch[1]);

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function uploadImage(localName) {
  const filePath = path.join(root, localName);
  const buffer = readFileSync(filePath);
  const storagePath = `seed/${Date.now()}-${localName}`;
  const { error } = await supabase.storage
    .from("product-images")
    .upload(storagePath, buffer, { contentType: "image/jpeg", upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from("product-images").getPublicUrl(storagePath);
  return data.publicUrl;
}

async function run() {
  console.log(`Migration de ${TEES.length} produits...`);
  for (const tee of TEES) {
    // Mapping demandé : Marque = label rouge (anime), Titre = nom affiché, Prix = prix
    const brand = tee.anime;
    const title = tee.name;
    const price_fcfa = tee.price;
    const imageUrl = await uploadImage(tee.img);
    const { error } = await supabase.from("products").insert({
      title,
      brand,
      price_fcfa,
      images: [imageUrl],
      product_type: tee.type || "T-shirt"
    });
    if (error) throw error;
    console.log("OK:", title);
  }
  console.log("Migration terminée.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
