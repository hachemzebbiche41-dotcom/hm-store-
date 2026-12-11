/* Store Mini App. A menu only: it sends a plan id back to the bot, which rebuilds the price and the order. */
(() => {
  "use strict";
  const tg = window.Telegram && window.Telegram.WebApp;
  const inTelegram = !!(tg && tg.initData !== undefined && tg.platform && tg.platform !== "unknown");
  const params = new URLSearchParams(location.search);
  const T = {
    ar: {search: "ابحث عن منتج…", all: "الكل", featured: "⭐ الأفضل", from: "ابتداءً من", plans: "اختر الخطة",
         order: "اطلب الآن", out: "غير متوفر", none: "لا توجد نتائج", load: "تعذّر تحميل المتجر. أعد المحاولة.",
         pick: "اختر خطة أولاً", noplans: "لا توجد خطط متاحة حالياً لهذا المنتج.",
         note: "بعد الطلب يرجع البوت يعرض السعر النهائي وطرق الدفع. التسليم عادةً خلال ساعة بعد تأكيد الدفع.",
         input: "سيطلب منك البوت: {x}", life: "مدى الحياة", d: "{n} يوم", m: "{n} شهر", y: "{n} سنة", hot: "عرض",
         orderTg: "اطلب عبر تيليغرام", howT: "كيفاش نطلب؟", how: ["اختار المنتج والخطة.", "اضغط «اطلب عبر تيليغرام»، يتحل البوت بطلبك.", "ادفع وابعث الوصل في البوت.", "تستلم طلبك غالباً خلال ساعة."], foot: "الطلب والدفع عبر بوت تيليغرام",
         noteWeb: "تدفع وترفع الوصل في الموقع، والتسليم عادةً خلال ساعة بعد تأكيد الدفع.", howWeb: ["اختار المنتج والخطة واضغط «اطلب الآن».", "اكتب اسمك ورقمك واختار طريقة الدفع.", "ادفع وارفع صورة الوصل.", "تابع طلبك من «طلباتي»، والحساب يبانلك هنا كي يتسلم (غالباً خلال ساعة)."], footWeb: "تحتاج مساعدة؟ راسلنا"},
    fr: {search: "Rechercher un produit…", all: "Tout", featured: "⭐ Top", from: "à partir de", plans: "Choisissez une offre",
         order: "Commander", out: "Indisponible", none: "Aucun résultat", load: "Impossible de charger la boutique.",
         pick: "Choisissez d'abord une offre", noplans: "Aucune offre disponible pour ce produit.",
         note: "Après la commande, le bot affiche le prix final et les moyens de paiement. Livraison en général sous 1 h après confirmation.",
         input: "Le bot vous demandera : {x}", life: "À vie", d: "{n} jours", m: "{n} mois", y: "{n} an(s)", hot: "Promo",
         orderTg: "Commander sur Telegram", howT: "Comment commander ?", how: ["Choisissez le produit et l'offre.", "Appuyez sur « Commander sur Telegram » : le bot s'ouvre avec votre commande.", "Payez et envoyez le reçu dans le bot.", "Livraison en général sous 1 h."], foot: "Commande et paiement via le bot Telegram",
         noteWeb: "Vous payez et envoyez le reçu sur le site. Livraison en général sous 1 h après confirmation.", howWeb: ["Choisissez le produit et l'offre, puis « Commander ».", "Indiquez votre nom, votre numéro et le moyen de paiement.", "Payez et envoyez la photo du reçu.", "Suivez la commande dans « Mes commandes » : l'accès s'affiche à la livraison (souvent sous 1 h)."], footWeb: "Besoin d'aide ? Écrivez-nous"},
    en: {search: "Search products…", all: "All", featured: "⭐ Top picks", from: "from", plans: "Choose a plan",
         order: "Order now", out: "Unavailable", none: "No results", load: "Couldn't load the store. Try again.",
         pick: "Pick a plan first", noplans: "No plans available for this product right now.",
         note: "After you order, the bot shows the final price and payment methods. Delivery is usually within 1 hour of payment.",
         input: "The bot will ask for: {x}", life: "Lifetime", d: "{n} days", m: "{n} months", y: "{n} year(s)", hot: "Deal",
         orderTg: "Order on Telegram", howT: "How to order", how: ["Pick a product and a plan.", "Tap “Order on Telegram”: the bot opens with your order.", "Pay and send the receipt in the bot.", "Delivery is usually within 1 hour."], foot: "Ordering and payment through our Telegram bot",
         noteWeb: "You pay and upload the receipt here. Delivery is usually within 1 hour of confirmation.", howWeb: ["Pick a product and plan, then tap “Order now”.", "Enter your name, phone number and payment method.", "Pay and upload a photo of the receipt.", "Follow it in “My orders”: your access shows up there once delivered (usually within 1 hour)."], footWeb: "Need help? Message us"},
  };
  const userLang = (params.get("lang") || (tg && tg.initDataUnsafe && tg.initDataUnsafe.user &&
                    tg.initDataUnsafe.user.language_code) || "ar").slice(0, 2);
  const lang = T[userLang] ? userLang : "ar";
  const L = (k, v = {}) => String(T[lang][k]).replace(/\{(\w+)\}/g, (_, n) => v[n]);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text; return e; };
  const PALETTE = ["#e5484d", "#2f80ed", "#8e4ec6", "#12a594", "#f76b15", "#d6409f", "#3e63dd", "#46a758"];
  const colorFor = (s) => PALETTE[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

  let data = null, cur = "all", query = "", open = null, chosen = null;

  const moneyEl = (v, cls) => { const e = el("bdi", cls || "", money(v)); e.dir = "ltr"; return e; };
  const money = (v) => Number(v).toLocaleString("en-US", {maximumFractionDigits: 2}) + " " + (data.currency || "");
  const dur = (d) => !d ? L("life") : d % 365 === 0 ? L("y", {n: d / 365}) : d % 30 === 0 ? L("m", {n: d / 30}) : L("d", {n: d});
  const minPrice = (p) => { const ok = p.plans.filter((x) => x.ok); const src = ok.length ? ok : p.plans;
    return src.length ? Math.min(...src.map((x) => Number(x.price))) : null; };
  const available = (p) => p.plans.some((x) => x.ok);
  const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[ً-ٟ̀-ͯ]/g, "").trim();

  function avatar(p, big) {
    const a = el("span", "avatar" + (big ? " big" : ""), [...p.name.trim()][0] || "?");
    a.style.background = colorFor(p.name);
    return a;
  }

  function allProducts() {
    return data.categories.flatMap((c) => c.products.map((p) => Object.assign({cat: c}, p)));
  }

  function renderChips() {
    const nav = $("cats"); nav.textContent = "";
    const mk = (id, label) => { const b = el("button", "chip", label); b.type = "button";
      b.setAttribute("aria-pressed", String(cur === id));
      b.onclick = () => { cur = id; haptic("selection"); renderChips(); renderList(); }; nav.append(b); };
    mk("all", L("all"));
    data.categories.forEach((c) => mk(String(c.id), `${c.emoji} ${c.name}`));
  }

  function renderFeatured() {
    const box = $("featured"); box.textContent = "";
    const items = allProducts().filter((p) => p.featured && available(p));
    box.hidden = !items.length || cur !== "all" || !!query;
    items.forEach((p) => { const b = el("button", "feat"); b.type = "button";
      const sm = el("small", "", L("from") + " "); sm.append(moneyEl(minPrice(p)));
      b.append(avatar(p), el("b", "", p.name), sm);
      b.onclick = () => openSheet(p); box.append(b); });
  }

  function itemRow(p) {
    const b = el("button", "item"); b.type = "button";
    const meta = el("div", "meta"); const name = el("b", "", p.name);
    if (!available(p)) name.append(el("span", "tag out", L("out")));
    else if (p.plans.some((x) => x.old)) name.append(el("span", "tag hot", L("hot")));
    meta.append(name, el("small", "", `${p.cat.emoji} ${p.cat.name}`));
    const price = el("div", "price"); const mp = minPrice(p);
    if (mp !== null) { price.append(el("small", "", L("from"))); price.append(moneyEl(mp)); }
    b.append(avatar(p), meta, price); b.onclick = () => openSheet(p);
    return b;
  }

  function renderList() {
    renderFeatured();
    const list = $("list"); list.textContent = "";
    const q = norm(query);
    let items = allProducts();
    if (cur !== "all") items = items.filter((p) => String(p.cat.id) === cur);
    if (q) items = items.filter((p) => norm(p.name).includes(q) || norm(p.cat.name).includes(q));
    items.sort((a, b) => Number(available(b)) - Number(available(a)));
    items.forEach((p) => list.append(itemRow(p)));
    $("empty").hidden = items.length > 0; $("empty").textContent = L("none");
  }

  function openSheet(p) {
    open = p; chosen = null; haptic("impact");
    const av = $("s-avatar"); av.textContent = [...p.name.trim()][0] || "?"; av.style.background = colorFor(p.name);
    $("s-name").textContent = p.name; $("s-cat").textContent = `${p.cat.emoji} ${p.cat.name}`;
    $("s-desc").textContent = p.desc || ""; $("s-plans-title").textContent = L("plans");
    const box = $("s-plans"); box.textContent = "";
    if (!p.plans.length) box.append(el("p", "muted", L("noplans")));
    p.plans.forEach((pl) => {
      const b = el("button", "plan"); b.type = "button"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", "false"); b.disabled = !pl.ok;
      const meta = el("div", "meta"); meta.append(el("b", "", pl.name), el("small", "", pl.ok ? dur(pl.days) : L("out")));
      const price = el("div", "price");
      if (pl.old) price.append(moneyEl(pl.old, "old"));
      price.append(moneyEl(pl.price));
      b.append(el("span", "dot"), meta, price);
      b.onclick = () => { if (!pl.ok) return; chosen = pl; haptic("selection");
        box.querySelectorAll(".plan").forEach((x) => x.setAttribute("aria-checked", String(x === b))); updateOrder(); };
      box.append(b);
    });
    const first = p.plans.filter((x) => x.ok);
    if (first.length === 1) { chosen = first[0]; box.querySelectorAll(".plan")[p.plans.indexOf(chosen)].setAttribute("aria-checked", "true"); }
    $("s-note").textContent = webShop() ? L("noteWeb") : (p.input ? L("input", {x: p.input}) + "\n" : "") + L("note");
    $("sheet").hidden = false;
    if (inTelegram) { tg.BackButton.show(); }
    updateOrder();
  }

  function closeSheet() {
    $("sheet").hidden = true; open = null; chosen = null;
    if (inTelegram) { tg.BackButton.hide(); tg.MainButton.hide(); }
  }

  function updateOrder() {
    const label = chosen ? `${inTelegram || webShop() ? L("order") : L("orderTg")} • ${money(chosen.price)}` : L("pick");
    const btn = $("s-order"); btn.textContent = label; btn.disabled = !chosen;
    if (inTelegram) {
      tg.MainButton.setParams({text: label, is_visible: !!open && !!(open.plans || []).some((x) => x.ok),
                               is_active: !!chosen});
    }
  }

  const webShop = () => !inTelegram && window.STORE_API && window.Shop && data && (data.methods || []).length;

  function submit() {
    if (!chosen) return;
    haptic("success");
    if (webShop()) { const p = open, pl = chosen; closeSheet(); window.Shop.checkout(p, pl); return; }
    const payload = JSON.stringify({a: "order", plan: chosen.id});
    const link = data.bot ? `https://t.me/${data.bot}?start=plan_${chosen.id}` : null;
    if (inTelegram) {
      const fromKeyboard = !(tg.initDataUnsafe && tg.initDataUnsafe.query_id);
      if (fromKeyboard) { tg.sendData(payload); return; }  // bot receives web_app_data, app closes
      if (link) { tg.openTelegramLink(link); tg.close(); }
      return;
    }
    if (link) window.open(link, "_blank", "noopener") || (location.href = link);
  }

  function haptic(kind) {
    try {
      if (!inTelegram || !tg.HapticFeedback) return;
      if (kind === "selection") tg.HapticFeedback.selectionChanged();
      else if (kind === "success") tg.HapticFeedback.notificationOccurred("success");
      else tg.HapticFeedback.impactOccurred("light");
    } catch (_) { /* old clients */ }
  }

  async function load() {
    try {
      let r = null;
      if (window.STORE_API) {  // full website: live catalog (with payment methods) from the API
        try { r = await fetch(window.STORE_API + "/api/catalog", {cache: "no-store"}); } catch (_) { r = null; }
        if (r && !r.ok) r = null;
      }
      if (!r) r = await fetch("catalog.json?t=" + Date.now(), {cache: "no-store"});
      if (!r.ok) throw new Error(r.status);
      data = await r.json();
      // products without any plan yet are hidden; empty categories disappear with them
      data.categories = (data.categories || []).map((c) => Object.assign({}, c, {
        products: (c.products || []).filter((p) => (p.plans || []).length)})).filter((c) => c.products.length);
    } catch (e) {
      $("empty").hidden = false; $("empty").textContent = L("load"); return;
    }
    $("brand").textContent = data.brand || "Store";
    if (data.bot) { const u = `https://t.me/${data.bot}`; $("tglink").href = u; $("foot-link").href = u;
      $("foot-link").textContent = "@" + data.bot; }
    window.Store = {data, lang, L, el, money, moneyEl, dur, inTelegram};
    if (!inTelegram) {
      $("how-title").textContent = L("howT");
      (webShop() ? T[lang].howWeb : T[lang].how).forEach((x) => $("how-steps").append(el("li", "", x)));
      if (webShop()) $("foot-text").dataset.web = "1";
      if (window.Shop) window.Shop.init();
      $("how").hidden = false; $("foot-text").textContent = webShop() ? L("footWeb") : L("foot");
    }
    renderChips(); renderList();
    const want = Number((params.get("p") || "").replace(/\D/g, ""));  // ?p=<product id> opens that product
    const hit = want && allProducts().find((x) => x.id === want);
    if (hit) openSheet(hit);
  }

  $("q").placeholder = L("search");
  $("q").addEventListener("input", (e) => { query = e.target.value; renderList(); });
  document.querySelectorAll("[data-close]").forEach((x) => (x.onclick = closeSheet));
  $("s-order").onclick = submit;
  if (inTelegram) {
    document.body.classList.add("tg");
    tg.ready(); tg.expand();
    try { tg.setHeaderColor("bg_color"); } catch (_) {}
    tg.MainButton.onClick(submit);
    tg.BackButton.onClick(closeSheet);
  }
  load();
})();
