// ===== Logique simple du site TERANGA OTAKU =====

const CART_KEY = "teranga_cart_v1";
const $ = (selector) => document.querySelector(selector);
const money = (value) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + "\u00a0FCFA";

function normalizeAnime(name) {
  return String(name || "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/\s+/g, " ").trim();
}

function displayAnime(name) {
  return String(name || "").replace(/\s+/g, " ").trim();
}

// Produits : chargés depuis Supabase, secours sur data.js (SEED_TEES)
var TEES = (typeof SEED_TEES !== "undefined" ? SEED_TEES : []).map(normalizeProduct);

function normalizeProduct(row) {
  const images = Array.isArray(row.images) ? row.images : (row.img ? [row.img] : []);
  return {
    id: row.id,
    name: row.title || row.name || "",
    anime: row.brand || row.anime || "",
    price: Number(row.price_fcfa ?? row.price ?? 0),
    img: images[0] || row.img || "",
    images: images.length ? images : (row.img ? [row.img] : []),
    type: row.product_type || row.type || "T-shirt"
  };
}

// Lien direct vers un article : ouvre sa fiche produit sur le site
function articleUrl(id) {
  const url = new URL(location.href);
  url.search = "?article=" + encodeURIComponent(id);
  url.hash = "";
  return url.href;
}

// --- Panier sauvegardé dans le navigateur ---
let cart = {};
try {
  cart = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
} catch (error) {
  cart = {};
}

if (!cart || typeof cart !== "object" || Array.isArray(cart)) {
  cart = {};
}

const findTee = (id) => TEES.find((tee) => tee.id === id);
const productType = (item) => item.type || "T-shirt";
const productLabel = (item) => {
  const type = productType(item);
  return type === "Pull-over" && item.anime !== "Pull-over" ? `${item.anime} · Pull-over` : item.anime;
};
const totalItems = () => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
const totalPrice = () => Object.keys(cart).reduce((sum, id) => {
  const tee = findTee(id);
  return tee ? sum + tee.price * cart[id] : sum;
}, 0);

function cleanCart() {
  Object.keys(cart).forEach((id) => {
    const quantity = Number(cart[id]);
    if (!findTee(id) || !Number.isFinite(quantity) || quantity <= 0) {
      delete cart[id];
    } else {
      cart[id] = Math.floor(quantity);
    }
  });
}

// Nettoie le panier : produits supprimés et quantités invalides
cleanCart();

function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (error) {
    // Le panier reste utilisable même si le stockage est bloqué
  }
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("on");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("on"), 1800);
}

// --- Affichage de la collection et des filtres ---
let activeFilter = "Tous";

function renderFilters() {
  const animeMap = {};
  TEES.forEach((tee) => {
    const label = displayAnime(tee.anime);
    const key = normalizeAnime(label);
    if (label && label !== "Pull-over" && key && !animeMap[key]) animeMap[key] = label;
  });
  const filters = ["Tous", ...Object.keys(animeMap).sort((a, b) => animeMap[a].localeCompare(animeMap[b], "fr")).map((k) => animeMap[k])];
  if (activeFilter !== "Tous" && !filters.some((f) => normalizeAnime(f) === normalizeAnime(activeFilter))) {
    activeFilter = "Tous";
  }
  $("#filters").innerHTML = filters
    .map((filter) => {
      const isOn = filter === "Tous"
        ? filter === activeFilter
        : normalizeAnime(filter) === normalizeAnime(activeFilter);
      return `<button class="filter${isOn ? " on" : ""}" data-filter="${filter}" aria-pressed="${isOn}">${filter}</button>`;
    })
    .join("");
}

function renderTees() {
  let list = TEES;
  if (activeFilter !== "Tous") {
    list = TEES.filter((tee) => normalizeAnime(tee.anime) === normalizeAnime(activeFilter));
  }

  $("#grid").innerHTML = list
    .map((tee) => `
      <article class="card">
        <button class="card-img" data-view="${tee.id}" aria-label="Voir ${tee.name}">
          <img src="${tee.img}" alt="${tee.name}" loading="lazy">
        </button>
        <div class="card-body">
          <span class="anime">${productLabel(tee)}</span>
          <h3>${tee.name}</h3>
          <p class="price">${money(tee.price)}</p>
          <div class="card-actions">
            <button class="btn red small" data-add="${tee.id}">Ajouter</button>
            <button class="btn ghost small" data-view="${tee.id}">Voir</button>
          </div>
        </div>
      </article>
    `)
    .join("");
}

// --- Fiche produit ---
let currentId = null;

function openModal(id) {
  const tee = findTee(id);
  if (!tee) return;

  currentId = id;
  $("#modalImg").src = tee.img;
  $("#modalImg").alt = tee.name;
  $("#modalAnime").textContent = productLabel(tee);
  $("#modalTitle").textContent = tee.name;
  $("#modalPrice").textContent = money(tee.price);
  $("#modalDesc").textContent = productType(tee) === "Pull-over"
    ? "Pull-over personnalisé, disponible sur commande."
    : `T-shirt personnalisé inspiré de l'univers ${tee.anime}. Disponible sur commande.`;
  $("#modalVeil").classList.add("on");
  document.body.classList.add("no-scroll");
}

function closeModal() {
  $("#modalVeil").classList.remove("on");
  document.body.classList.remove("no-scroll");
  currentId = null;
}

// --- Panier ---
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  showToast("Ajouté au panier");
}

function changeQuantity(id, change) {
  cart[id] = (cart[id] || 0) + change;
  if (cart[id] <= 0) {
    delete cart[id];
    showToast("Article annulé");
  }
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
  showToast("Article annulé");
}

// Le message contient un lien vers chaque article pour éviter les erreurs de livraison
function buildWhatsAppUrl() {
  const lines = Object.keys(cart).map((id, index) => {
    const tee = findTee(id);
    return `${index + 1}. ${tee.name} × ${cart[id]} = ${money(tee.price * cart[id])}\n   Lien article : ${articleUrl(id)}`;
  });

  const name = $("#customerName").value.trim();
  const phone = $("#customerPhone").value.trim();
  const city = $("#customerCity").value.trim();
  const size = $("#customerSize").value;
  const color = $("#customerColor").value;

  const message = [
    "Bonjour TERANGA OTAKU,",
    "",
    "Je souhaite commander :",
    "",
    ...lines,
    "",
    `Total : ${money(totalPrice())}`,
    "",
    `Taille : ${size || "à préciser"}`,
    `Couleur : ${color || "à préciser"}`,
    `Nom : ${name || "à préciser"}`,
    `Téléphone : ${phone || "à préciser"}`,
    `Ville : ${city || "à préciser"}`,
    "",
    "Merci de me contacter pour convenir de la livraison ou du retrait."
  ].join("\n");

  return "https://wa.me/221754450535?text=" + encodeURIComponent(message);
}

function isOrderReady() {
  const hasItems = Object.keys(cart).length > 0;
  const name = $("#customerName").value.trim();
  const phone = $("#customerPhone").value.trim();
  const city = $("#customerCity").value.trim();
  const size = $("#customerSize").value.trim();
  const color = $("#customerColor").value.trim();
  return hasItems && Boolean(name && phone && city && size && color);
}

function updateOrderLink() {
  const orderLink = $("#orderWa");
  $("#cancelOrder").classList.toggle("disabled", Object.keys(cart).length === 0);
  if (isOrderReady()) {
    orderLink.classList.remove("disabled");
    orderLink.removeAttribute("aria-disabled");
    orderLink.href = buildWhatsAppUrl();
  } else {
    orderLink.classList.add("disabled");
    orderLink.setAttribute("aria-disabled", "true");
    orderLink.href = "#";
  }
}

function renderCart() {
  const ids = Object.keys(cart).filter((id) => findTee(id));
  const count = totalItems();
  const total = totalPrice();

  $("#count").textContent = count;
  $("#total").textContent = money(total);

  $("#cartLines").innerHTML = ids.length
    ? ids
        .map((id) => {
          const tee = findTee(id);
          return `
            <div class="cart-line">
              <img src="${tee.img}" alt="${tee.name}">
              <div class="cart-line-info">
                <strong>${tee.name}</strong>
                <small>${money(tee.price)}</small>
                <div class="qty">
                  <button type="button" data-minus="${id}" aria-label="Diminuer la quantité" title="Diminuer">−</button>
                  <span>${cart[id]}</span>
                  <button type="button" data-plus="${id}" aria-label="Augmenter la quantité" title="Ajouter">+</button>
                  <button type="button" class="cancel" data-remove="${id}" title="Annuler cet article">Annuler</button>
                </div>
              </div>
              <button type="button" class="remove" data-remove="${id}" aria-label="Supprimer l'article">✕</button>
            </div>
          `;
        })
        .join("")
    : `<p class="empty">Votre panier est vide.<br>Ajoutez un article depuis la collection.</p>`;

  updateOrderLink();
}

function openCart() {
  $("#cart").classList.add("open");
  $("#cartVeil").classList.add("on");
  document.body.classList.add("no-scroll");
}

function closeCart() {
  $("#cart").classList.remove("open");
  $("#cartVeil").classList.remove("on");
  document.body.classList.remove("no-scroll");
}

// Vide le panier et les informations client après envoi ou annulation
function clearCart(message = "Commande passée, panier et coordonnées vidés") {
  cart = {};
  saveCart();
  ["#customerName", "#customerPhone", "#customerCity", "#customerSize", "#customerColor"].forEach((selector) => {
    $(selector).value = "";
  });
  renderCart();
  closeCart();
  showToast(message);
}

// --- Clics sur les boutons générés ---
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-add], [data-view], [data-plus], [data-minus], [data-remove], [data-filter]");
  if (!target) return;

  const { add, view, plus, minus, remove, filter } = target.dataset;

  if (add) {
    addToCart(add);
  } else if (view) {
    openModal(view);
  } else if (plus) {
    changeQuantity(plus, 1);
  } else if (minus) {
    changeQuantity(minus, -1);
  } else if (remove) {
    removeFromCart(remove);
  } else if (filter) {
    activeFilter = filter;
    renderFilters();
    renderTees();
  }
});

// --- Ouverture / fermeture des fenêtres ---
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#cartVeil").addEventListener("click", closeCart);
$("#closeModal").addEventListener("click", closeModal);
$("#modalVeil").addEventListener("click", (event) => {
  if (event.target.id === "modalVeil") closeModal();
});

$("#modalAdd").addEventListener("click", () => {
  if (!currentId) return;
  addToCart(currentId);
  closeModal();
  openCart();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeCart();
  }
});

// Accès discret espace vendeur : taper "vendeur" sur la page ou ouvrir #vendeur
function goVendor() {
  window.location.href = "vendeur/login.html";
}
if (location.hash === "#vendeur") goVendor();
let secret = "";
window.addEventListener("keydown", (event) => {
  const el = event.target || document.body;
  const tag = (el.tagName || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select" || el.isContentEditable) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
  secret = (secret + event.key.toLowerCase()).slice(-7);
  if (secret === "vendeur") {
    secret = "";
    goVendor();
  }
});

["#customerName", "#customerPhone", "#customerCity", "#customerSize", "#customerColor"].forEach((selector) => {
  $(selector).addEventListener("input", updateOrderLink);
  $(selector).addEventListener("change", updateOrderLink);
});

// Annule la commande en cours sans ouvrir WhatsApp
$("#cancelOrder").addEventListener("click", () => {
  if (!Object.keys(cart).length) return;
  clearCart("Commande annulée, panier vidé");
});

// Une fois la commande lancée sur WhatsApp, le panier se vide
$("#orderWa").addEventListener("click", (event) => {
  if (!isOrderReady()) {
    event.preventDefault();
    showToast("Veuillez remplir tous les champs avant de commander.");
    return;
  }
  setTimeout(clearCart, 0);
});

async function loadProducts() {
  const fallback = (typeof SEED_TEES !== "undefined" ? SEED_TEES : TEES).map(normalizeProduct);
  if (!window.sb) {
    TEES = fallback;
    return;
  }
  const { data, error } = await window.sb
    .from("products")
    .select("id,title,brand,price_fcfa,images,product_type,created_at")
    .order("created_at", { ascending: true });
  if (error || !data) {
    console.error("Chargement produits:", error);
    TEES = fallback;
    return;
  }
  TEES = data.map(normalizeProduct);
}

// --- Premier affichage ---
(async function init() {
  await loadProducts();
  cleanCart();
  saveCart();
  renderFilters();
  renderTees();
  renderCart();

  // Ouvre directement l'article partagé via ?article=...
  const sharedArticle = new URLSearchParams(location.search).get("article");
  if (sharedArticle && findTee(sharedArticle)) {
    openModal(sharedArticle);
  }
})();
