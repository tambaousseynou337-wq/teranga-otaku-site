(function () {
  var productsBody = document.getElementById("productsBody");
  var statusEl = document.getElementById("vendorStatus");
  var modalVeil = document.getElementById("productModalVeil");
  var form = document.getElementById("productForm");
  var modalTitle = document.getElementById("productModalTitle");
  var errorEl = document.getElementById("productError");
  var imagePreview = document.getElementById("imagePreview");
  var imageInput = document.getElementById("productImages");
  var brandSelect = document.getElementById("productBrandSelect");
  var newBrandField = document.getElementById("newBrandField");
  var newBrandInput = document.getElementById("productBrandNew");

  var products = [];
  var currentImages = [];
  var DEFAULT_BRANDS = ["One Piece", "Naruto", "Attack on Titan", "Black Clover", "Jujutsu Kaisen", "Dragon Ball", "Solo Leveling", "Demon Slayer"];

  function normalizeBrand(name) {
    return String(name || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/\s+/g, " ").trim();
  }

  function canonicalBrand(name) {
    var clean = String(name || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    var key = normalizeBrand(clean);
    var pool = DEFAULT_BRANDS.concat(products.map(function (p) { return p.brand; }));
    for (var i = 0; i < pool.length; i++) {
      if (normalizeBrand(pool[i]) === key) return String(pool[i]).replace(/\s+/g, " ").trim();
    }
    return clean;
  }

  function brandList() {
    var map = {};
    DEFAULT_BRANDS.concat(products.map(function (p) { return p.brand; })).forEach(function (name) {
      var clean = String(name || "").replace(/\s+/g, " ").trim();
      var key = normalizeBrand(clean);
      if (key && key !== "pull-over" && !map[key]) map[key] = clean;
    });
    return Object.keys(map).sort(function (a, b) { return map[a].localeCompare(map[b], "fr"); }).map(function (k) { return map[k]; });
  }

  function refreshBrandSelect(selected) {
    var brands = brandList();
    var selKey = normalizeBrand(selected);
    var selectedValue = "";
    for (var i = 0; i < brands.length; i++) {
      if (normalizeBrand(brands[i]) === selKey) { selectedValue = brands[i]; break; }
    }
    var html = '<option value="">Choisir un anime</option>';
    html += brands.map(function (b) {
      return '<option value="' + escapeHtml(b) + '">' + escapeHtml(b) + '</option>';
    }).join("");
    var needsNew = selected && !selectedValue;
    html += '<option value="__new__"' + (needsNew ? ' selected' : '') + '>Nouvel anime...</option>';
    brandSelect.innerHTML = html;
    if (selectedValue) brandSelect.value = selectedValue;
    if (needsNew) {
      newBrandField.style.display = "grid";
      newBrandInput.value = String(selected).trim();
    } else {
      newBrandField.style.display = brandSelect.value === "__new__" ? "grid" : "none";
      if (brandSelect.value !== "__new__") newBrandInput.value = "";
    }
  }

  function selectedBrand() {
    if (brandSelect.value === "__new__") return canonicalBrand(newBrandInput.value);
    return canonicalBrand(brandSelect.value);
  }

  brandSelect.addEventListener("change", function () {
    var isNew = brandSelect.value === "__new__";
    newBrandField.style.display = isNew ? "grid" : "none";
    if (isNew) newBrandInput.focus();
    else newBrandInput.value = "";
  });

  function setStatus(msg, isError) {
    statusEl.textContent = msg || "";
    statusEl.className = "vendor-status" + (isError ? " is-error" : "");
  }

  function showError(msg) {
    errorEl.textContent = msg || "";
    errorEl.style.display = msg ? "block" : "none";
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function money(value) {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + " FCFA";
  }

  async function requireSession() {
    if (!window.sb) {
      window.location.replace("/vendeur/login.html");
      return null;
    }
    var res = await window.sb.auth.getSession();
    var session = res.data && res.data.session;
    if (!session) {
      window.location.replace("/vendeur/login.html");
      return null;
    }
    return session;
  }

  function openModal(product) {
    showError("");
    form.reset();
    imagePreview.innerHTML = "";
    currentImages = [];
    document.getElementById("productId").value = product ? product.id : "";
    modalTitle.textContent = product ? "Modifier l'article" : "Nouvel article";
    document.getElementById("productTitle").value = product ? product.title : "";
    refreshBrandSelect(product ? product.brand : "");
    document.getElementById("productPrice").value = product ? product.price_fcfa : "";
    if (product && Array.isArray(product.images)) {
      currentImages = product.images.slice();
      renderPreviews(currentImages, false);
    }
    modalVeil.classList.add("on");
    document.body.classList.add("no-scroll");
  }

  function closeModal() {
    modalVeil.classList.remove("on");
    document.body.classList.remove("no-scroll");
    form.reset();
    imagePreview.innerHTML = "";
    currentImages = [];
    showError("");
  }

  function renderPreviews(urls, isLocal) {
    imagePreview.innerHTML = urls.map(function (url, i) {
      var badge = i === 0 ? '<span class="vendor-preview-badge">Principale</span>' : "";
      return '<div class="vendor-preview">' + badge + '<img src="' + escapeHtml(url) + '" alt="Aperçu ' + (i + 1) + '"></div>';
    }).join("");
    if (!isLocal && urls.length) {
      var note = document.createElement("p");
      note.className = "vendor-preview-note";
      note.textContent = "Photos actuelles. Choisissez de nouveaux fichiers pour les remplacer.";
      imagePreview.appendChild(note);
    }
  }

  imageInput.addEventListener("change", function () {
    var files = Array.from(imageInput.files || []);
    if (!files.length) {
      if (currentImages.length) renderPreviews(currentImages, false);
      else imagePreview.innerHTML = "";
      return;
    }
    if (files.length > 3) {
      showError("Vous pouvez sélectionner au maximum 3 photos.");
      imageInput.value = "";
      return;
    }
    var ok = files.every(function (f) { return /image\/(png|jpeg)/.test(f.type) && f.size <= 2 * 1024 * 1024; });
    if (!ok) {
      showError("Photos acceptées : PNG ou JPG, 2 Mo maximum par photo.");
      imageInput.value = "";
      return;
    }
    showError("");
    var urls = files.map(function (f) { return URL.createObjectURL(f); });
    imagePreview.innerHTML = "";
    renderPreviews(urls, true);
  });

  async function loadProducts() {
    setStatus("Chargement des articles...");
    var res = await window.sb
      .from("products")
      .select("id,title,brand,price_fcfa,images,product_type,created_at")
      .order("created_at", { ascending: false });
    if (res.error) {
      setStatus("Impossible de charger les articles. " + res.error.message, true);
      productsBody.innerHTML = '<tr><td colspan="5" class="vendor-empty">Erreur de chargement.</td></tr>';
      return;
    }
    products = res.data || [];
    setStatus(products.length ? "" : "Aucun article pour le moment.");
    renderTable();
  }

  function renderTable() {
    if (!products.length) {
      productsBody.innerHTML = '<tr><td colspan="5" class="vendor-empty">Aucun article. Cliquez sur « Ajouter un article ».</td></tr>';
      return;
    }
    productsBody.innerHTML = products.map(function (p) {
      var img = (p.images && p.images[0]) ? p.images[0] : "";
      var thumb = img
        ? '<img class="vendor-thumb" src="' + escapeHtml(img) + '" alt="' + escapeHtml(p.title) + '">'
        : '<div class="vendor-thumb vendor-thumb-empty">—</div>';
      return '<tr>' +
        '<td data-label="Photo">' + thumb + '</td>' +
        '<td data-label="Titre"><strong>' + escapeHtml(p.title) + '</strong></td>' +
        '<td data-label="Marque">' + escapeHtml(p.brand) + '</td>' +
        '<td data-label="Prix">' + money(p.price_fcfa) + '</td>' +
        '<td data-label="Actions" class="vendor-actions">' +
          '<button type="button" class="btn ghost small" data-edit="' + escapeHtml(p.id) + '">Modifier</button>' +
          '<button type="button" class="btn danger small" data-delete="' + escapeHtml(p.id) + '">Supprimer</button>' +
        '</td>' +
      '</tr>';
    }).join("");
  }

  async function uploadImages(files, productId) {
    var urls = [];
    for (var i = 0; i < files.length; i++) {
      var file = files[i];
      var ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      if (ext !== "png" && ext !== "jpg" && ext !== "jpeg") ext = "jpg";
      var filePath = productId + "/" + Date.now() + "-" + i + "." + ext;
      var up = await window.sb.storage.from("product-images").upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type
      });
      if (up.error) throw up.error;
      var pub = window.sb.storage.from("product-images").getPublicUrl(filePath);
      urls.push(pub.data.publicUrl);
    }
    return urls;
  }

  async function saveProduct(e) {
    e.preventDefault();
    showError("");
    var id = document.getElementById("productId").value.trim();
    var title = document.getElementById("productTitle").value.trim();
    var brand = selectedBrand();
    var priceRaw = document.getElementById("productPrice").value;
    var price = Number(priceRaw);
    var files = Array.from(imageInput.files || []);

    if (!title || !brand || priceRaw === "" || !Number.isFinite(price) || price < 0) {
      showError("Veuillez remplir le titre, la marque (anime) et un prix valide.");
      return;
    }
    if (files.length > 3) {
      showError("Maximum 3 photos.");
      return;
    }
    for (var i = 0; i < files.length; i++) {
      if (!/image\/(png|jpeg)/.test(files[i].type)) { showError("Photos acceptées : PNG ou JPG."); return; }
      if (files[i].size > 2 * 1024 * 1024) { showError("Chaque photo doit faire 2 Mo maximum."); return; }
    }
    if (!id && files.length === 0) {
      showError("Ajoutez au moins 1 photo (maximum 3).");
      return;
    }
    if (files.length === 0 && id && currentImages.length === 0) {
      showError("Ajoutez au moins 1 photo.");
      return;
    }

    var saveBtn = document.getElementById("saveProductBtn");
    saveBtn.disabled = true;
    saveBtn.textContent = "Enregistrement...";

    try {
      if (!id) {
        var inserted = await window.sb.from("products").insert({
          title: title,
          brand: brand,
          price_fcfa: Math.round(price),
          images: [],
          product_type: "T-shirt"
        }).select("id").single();
        if (inserted.error) throw inserted.error;
        var newId = inserted.data.id;
        var urls = await uploadImages(files, newId);
        var upd = await window.sb.from("products").update({ images: urls }).eq("id", newId);
        if (upd.error) throw upd.error;
        setStatus("Article ajouté.");
      } else {
        var payload = { title: title, brand: brand, price_fcfa: Math.round(price) };
        if (files.length > 0) {
          payload.images = await uploadImages(files, id);
        }
        var res = await window.sb.from("products").update(payload).eq("id", id);
        if (res.error) throw res.error;
        setStatus("Article mis à jour.");
      }
      closeModal();
      await loadProducts();
    } catch (err) {
      console.error(err);
      showError("Erreur lors de l'enregistrement. " + (err.message || ""));
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Enregistrer";
    }
  }

  async function deleteProduct(id) {
    var product = products.find(function (p) { return p.id === id; });
    var name = product ? ('« ' + product.title + ' »') : "cet article";
    if (!window.confirm("Supprimer " + name + " ? Cette action est définitive.")) return;
    setStatus("Suppression...");
    var res = await window.sb.from("products").delete().eq("id", id);
    if (res.error) {
      setStatus("Suppression impossible. " + res.error.message, true);
      return;
    }
    setStatus("Article supprimé.");
    await loadProducts();
  }

  async function logout() {
    await window.sb.auth.signOut();
    window.location.replace("/vendeur/login.html");
  }

  document.getElementById("addProductBtn").addEventListener("click", function () { openModal(null); });
  document.getElementById("closeProductModal").addEventListener("click", closeModal);
  document.getElementById("cancelProductBtn").addEventListener("click", closeModal);
  modalVeil.addEventListener("click", function (e) { if (e.target === modalVeil) closeModal(); });
  form.addEventListener("submit", saveProduct);
  document.getElementById("logoutBtn").addEventListener("click", logout);

  productsBody.addEventListener("click", function (e) {
    var editBtn = e.target.closest("[data-edit]");
    var delBtn = e.target.closest("[data-delete]");
    if (editBtn) {
      var p = products.find(function (x) { return x.id === editBtn.getAttribute("data-edit"); });
      if (p) openModal(p);
    } else if (delBtn) {
      deleteProduct(delBtn.getAttribute("data-delete"));
    }
  });

  (async function init() {
    var session = await requireSession();
    if (!session) return;
    await loadProducts();
  })();
})();
