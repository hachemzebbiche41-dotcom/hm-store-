/* Full website checkout: order form, payment details, receipt upload, order tracking.
   Prices and payment details come from the API (published by the bot); the browser only sends ids and the
   customer's own details. Orders are remembered on this device (code + secret token) under "My orders". */
(() => {
  "use strict";
  const API = window.STORE_API;
  const KEY = "hm_orders_v1";
  const T = {
    ar: {checkout: "إتمام الطلب", name: "الاسم الكامل", phone: "رقم الهاتف", method: "طريقة الدفع",
      next: "متابعة للدفع", total: "المبلغ", my: "طلباتي", myEmpty: "ما عندك حتى طلب على هذا الجهاز.",
      order: "الطلب", pay: "ادفع المبلغ ثم ارفع صورة الوصل", details: "معلومات الدفع", copy: "نسخ", copied: "تم النسخ",
      receipt: "صورة الوصل", reference: "رقم العملية / المرجع", refOpt: "(اختياري)", refReq: "(إجباري)",
      send: "إرسال الوصل", sending: "جاري الإرسال…", cancel: "إلغاء الطلب", cancelSure: "متأكد تحب تلغي هذا الطلب؟",
      link: "احفظ رابط الطلب", linkHint: "هذا الرابط هو لي يوريك طلبك والحساب كي يتسلم. احفظو.",
      delivery: "معلومات طلبك", refresh: "تحديث", back: "رجوع",
      st_pending_payment: "بانتظار الدفع", st_submitted: "الوصل وصل، راهو قيد المراجعة",
      st_confirmed: "الدفع تأكد، راهو يتحضر", st_delivered: "تم التسليم 🎉", st_rejected: "مرفوض",
      st_cancelled: "ملغى",
      s1: "الطلب", s2: "الدفع", s3: "التأكيد", s4: "التسليم",
      wait: "عادةً خلال ساعة. ما تسكرش؛ الصفحة تتحدث وحدها.",
      e_bad_name: "اكتب اسمك (حرفين على الأقل).", e_bad_phone: "رقم الهاتف غير صحيح.",
      e_input_required: "هذي الخانة إجبارية.", e_plan_unavailable: "هذي الخطة ما راهيش متوفرة دروك.",
      e_bad_method: "اختار طريقة الدفع.", e_too_many_orders: "طلبات بزاف من نفس الجهاز. عاود بعد ساعة.",
      e_file_required: "اختار صورة الوصل.", e_file_too_large: "الصورة كبيرة بزاف (5MB أقصى حد).",
      e_bad_file_type: "ارفع صورة (JPG أو PNG) ولا PDF.", e_reference_required: "رقم العملية إجباري لهذي الطريقة.",
      e_already_submitted: "الوصل تبعث من قبل.", e_not_found: "الطلب ما لقيناهش.", e_cannot_cancel: "ما تقدرش تلغي هذا الطلب دروك.",
      e_admins_unreachable: "ما قدرناش نبعثو الوصل دروك. عاود بعد شوية.", e_net: "مشكل في الاتصال. عاود.",
      e_server: "صرا مشكل. عاود بعد شوية."},
    fr: {checkout: "Finaliser la commande", name: "Nom complet", phone: "Téléphone", method: "Moyen de paiement",
      next: "Continuer vers le paiement", total: "Montant", my: "Mes commandes", myEmpty: "Aucune commande sur cet appareil.",
      order: "Commande", pay: "Payez le montant puis envoyez la photo du reçu", details: "Informations de paiement",
      copy: "Copier", copied: "Copié", receipt: "Photo du reçu", reference: "N° de transaction / référence",
      refOpt: "(facultatif)", refReq: "(obligatoire)", send: "Envoyer le reçu", sending: "Envoi…",
      cancel: "Annuler la commande", cancelSure: "Annuler cette commande ?", link: "Gardez le lien de la commande",
      linkHint: "Ce lien affiche votre commande et vos accès une fois livrés. Gardez-le.", delivery: "Votre commande",
      refresh: "Actualiser", back: "Retour",
      st_pending_payment: "En attente de paiement", st_submitted: "Reçu envoyé, en vérification",
      st_confirmed: "Paiement confirmé, en préparation", st_delivered: "Livrée 🎉", st_rejected: "Refusée",
      st_cancelled: "Annulée", s1: "Commande", s2: "Paiement", s3: "Vérification", s4: "Livraison",
      wait: "En général sous 1 h. La page se met à jour toute seule.",
      e_bad_name: "Indiquez votre nom.", e_bad_phone: "Numéro invalide.", e_input_required: "Champ obligatoire.",
      e_plan_unavailable: "Offre indisponible.", e_bad_method: "Choisissez un moyen de paiement.",
      e_too_many_orders: "Trop de commandes. Réessayez dans une heure.", e_file_required: "Choisissez la photo du reçu.",
      e_file_too_large: "Fichier trop lourd (5 Mo max).", e_bad_file_type: "Envoyez une image (JPG/PNG) ou un PDF.",
      e_reference_required: "Référence obligatoire pour ce moyen.", e_already_submitted: "Reçu déjà envoyé.",
      e_not_found: "Commande introuvable.", e_cannot_cancel: "Impossible d'annuler maintenant.",
      e_admins_unreachable: "Envoi impossible pour le moment. Réessayez.", e_net: "Problème de connexion.",
      e_server: "Erreur. Réessayez plus tard."},
    en: {checkout: "Checkout", name: "Full name", phone: "Phone number", method: "Payment method",
      next: "Continue to payment", total: "Amount", my: "My orders", myEmpty: "No orders on this device yet.",
      order: "Order", pay: "Pay the amount, then upload a photo of the receipt", details: "Payment details",
      copy: "Copy", copied: "Copied", receipt: "Receipt photo", reference: "Transaction ID / reference",
      refOpt: "(optional)", refReq: "(required)", send: "Send receipt", sending: "Sending…",
      cancel: "Cancel order", cancelSure: "Cancel this order?", link: "Save your order link",
      linkHint: "This link shows your order and your access once delivered. Keep it.", delivery: "Your order details",
      refresh: "Refresh", back: "Back",
      st_pending_payment: "Awaiting payment", st_submitted: "Receipt received, being checked",
      st_confirmed: "Payment confirmed, being prepared", st_delivered: "Delivered 🎉", st_rejected: "Rejected",
      st_cancelled: "Cancelled", s1: "Order", s2: "Payment", s3: "Check", s4: "Delivery",
      wait: "Usually within 1 hour. This page updates by itself.",
      e_bad_name: "Enter your name.", e_bad_phone: "Invalid phone number.", e_input_required: "This field is required.",
      e_plan_unavailable: "This plan is not available right now.", e_bad_method: "Choose a payment method.",
      e_too_many_orders: "Too many orders. Try again in an hour.", e_file_required: "Choose the receipt photo.",
      e_file_too_large: "File too large (5 MB max).", e_bad_file_type: "Upload an image (JPG/PNG) or a PDF.",
      e_reference_required: "Reference is required for this method.", e_already_submitted: "Receipt already sent.",
      e_not_found: "Order not found.", e_cannot_cancel: "This order can't be cancelled now.",
      e_admins_unreachable: "Couldn't send it right now. Try again shortly.", e_net: "Connection problem. Try again.",
      e_server: "Something went wrong. Try again later."},
  };
  let S, L, el, timer = null, kind = "";
  const $ = (id) => document.getElementById(id);
  const M = (k, v = {}) => String((T[S.lang] || T.ar)[k] || k).replace(/\{(\w+)\}/g, (_, n) => v[n]);

  // ------------------------------------------------------------------ storage
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (_) { return []; } };
  function remember(o) {
    const list = saved().filter((x) => x.code !== o.code);
    list.unshift({code: o.code, token: o.token, product: o.product, plan: o.plan, amount: o.amount,
      currency: o.currency, at: Date.now()});
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30))); } catch (_) {}
    updateMyButton();
  }
  const tokenFor = (code) => (saved().find((x) => x.code === code) || {}).token;

  // ------------------------------------------------------------------ api
  async function api(path, opts = {}) {
    let r;
    try { r = await fetch(API + path, opts); } catch (_) { throw new Error("e_net"); }
    const body = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error("e_" + (body.error || "server"));
    return body;
  }
  const errText = (e) => { const k = e && e.message; return (T[S.lang] || T.ar)[k] ? M(k) : M("e_server"); };

  // ------------------------------------------------------------------ ui helpers
  function toast(text) {
    const t = $("toast"); t.textContent = text; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 2600);
  }
  function openPage(title, k) {
    kind = k || "";
    $("page-title").textContent = title; $("page-body").textContent = ""; $("page").hidden = false;
    document.body.classList.add("noscroll"); window.scrollTo(0, 0);
    return $("page-body");
  }
  function closePage() {
    clearInterval(timer); timer = null; $("page").hidden = true; document.body.classList.remove("noscroll");
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  }
  function field(label, input, hint) {
    const w = el("label", "field"); w.append(el("span", "flabel", label), input);
    if (hint) w.append(el("small", "fhint", hint));
    return w;
  }
  function input(type, attrs = {}) {
    const i = document.createElement("input"); i.type = type;
    Object.entries(attrs).forEach(([k, v]) => i.setAttribute(k, v)); return i;
  }
  function copyBtn(value) {
    const b = el("button", "copy", M("copy")); b.type = "button";
    b.onclick = async () => { try { await navigator.clipboard.writeText(value); toast(M("copied")); } catch (_) {} };
    return b;
  }
  function errorBox() { const e = el("p", "err"); e.hidden = true; return e; }
  function showErr(box, text) { box.textContent = text; box.hidden = false; }
  function summary(p, pl, amountText) {
    const box = el("div", "summary");
    const left = el("div", "meta"); left.append(el("b", "", p.name || p.product), el("small", "", pl.name || pl.plan));
    const right = el("div", "price"); right.append(el("small", "", M("total")), S.moneyEl(amountText));
    box.append(left, right); return box;
  }

  // ------------------------------------------------------------------ checkout
  function checkout(product, plan) {
    const body = openPage(M("checkout"), "checkout");
    body.append(summary(product, plan, plan.price));
    const form = el("form", "form"); form.noValidate = true;
    const name = input("text", {autocomplete: "name", maxlength: "64", required: ""});
    const phone = input("tel", {autocomplete: "tel", inputmode: "tel", maxlength: "20", placeholder: "05XX XX XX XX"});
    phone.dir = "ltr";
    form.append(field(M("name"), name), field(M("phone"), phone));
    let extra = null;
    if (product.input) { extra = input("text", {maxlength: "64"}); extra.dir = "ltr"; form.append(field(product.input, extra)); }
    const hp = input("text", {tabindex: "-1", autocomplete: "off", "aria-hidden": "true"}); hp.className = "hp";
    form.append(hp);
    form.append(el("span", "flabel", M("method")));
    const methods = el("div", "plans");
    let method = null;
    (S.data.methods || []).forEach((m, i) => {
      const b = el("button", "plan"); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      const meta = el("div", "meta"); meta.append(el("b", "", `${m.emoji || "💳"} ${m.name}`));
      b.append(el("span", "dot"), meta);
      b.onclick = () => { method = m; methods.querySelectorAll(".plan").forEach((x) => x.setAttribute("aria-checked", String(x === b))); };
      methods.append(b);
      if ((S.data.methods || []).length === 1 && i === 0) b.click();
    });
    form.append(methods);
    const err = errorBox(); form.append(err);
    const go = el("button", "order", M("next")); go.type = "submit"; form.append(go);
    form.onsubmit = async (ev) => {
      ev.preventDefault(); err.hidden = true;
      if (name.value.trim().length < 2) return showErr(err, M("e_bad_name"));
      if (phone.value.replace(/\D/g, "").length < 8) return showErr(err, M("e_bad_phone"));
      if (extra && !extra.value.trim()) return showErr(err, M("e_input_required"));
      if (!method) return showErr(err, M("e_bad_method"));
      go.disabled = true;
      try {
        const o = await api("/api/orders", {method: "POST", headers: {"content-type": "application/json"},
          body: JSON.stringify({plan: plan.id, method: method.code, name: name.value, phone: phone.value,
            input: extra ? extra.value : undefined, hp: hp.value})});
        remember(o);
        location.hash = "o=" + o.code;
        showOrder(o.code);
      } catch (e) { showErr(err, errText(e)); go.disabled = false; }
    };
    body.append(form);
    setTimeout(() => name.focus(), 50);
  }

  // ------------------------------------------------------------------ order page
  const STEPS = {pending_payment: 1, submitted: 2, confirmed: 3, delivered: 4};

  function steps(status) {
    const n = STEPS[status] || 0;
    const ol = el("ol", "steps");
    ["s1", "s2", "s3", "s4"].forEach((k, i) => { const li = el("li", i < n ? "done" : i === n ? "now" : "", M(k)); ol.append(li); });
    return ol;
  }

  async function showOrder(code, quiet) {
    const token = tokenFor(code);
    if (!token) { myOrders(); return; }
    let o;
    try {
      o = await api(`/api/orders/${encodeURIComponent(code)}`, {headers: {"x-order-token": token}});
    } catch (e) { if (!quiet) { const b = openPage(M("order")); b.append(el("p", "err", errText(e))); } return; }
    const body = openPage(`${M("order")} ${o.code}`, "order");
    body.append(summary(o, o, o.amount));
    if (o.alt_amount) { const alt = el("p", "alt"); const v = el("bdi", "", `≈ ${o.alt_amount} ${o.alt_currency}`); v.dir = "ltr"; alt.append(v); body.append(alt); }
    if (STEPS[o.status]) body.append(steps(o.status));
    body.append(el("p", "status st-" + o.status, M("st_" + o.status)));

    if (o.status === "pending_payment" && o.method_info) body.append(payBox(o));
    if (o.status === "submitted" || o.status === "confirmed") body.append(el("p", "muted center", M("wait")));
    if (o.status === "rejected" && o.note) body.append(el("p", "note-box", o.note));
    if (o.status === "delivered" && o.delivery) {
      const d = el("div", "delivery"); d.append(el("h3", "", M("delivery")));
      const pre = el("pre", "", o.delivery); pre.dir = "auto"; d.append(pre, copyBtn(o.delivery)); body.append(d);
    }
    // keep the link
    const linkBox = el("div", "linkbox"); linkBox.append(el("b", "", M("link")), el("small", "", M("linkHint")));
    const url = `${location.origin}${location.pathname}#o=${o.code}.${token}`;
    linkBox.append(copyBtn(url)); body.append(linkBox);
    if (o.status === "pending_payment") {
      const c = el("button", "ghost-btn", M("cancel")); c.type = "button";
      c.onclick = async () => {
        if (!confirm(M("cancelSure"))) return;
        try { await api(`/api/orders/${o.code}/cancel`, {method: "POST", headers: {"content-type": "application/json"},
          body: JSON.stringify({token})}); showOrder(o.code); } catch (e) { toast(errText(e)); }
      };
      body.append(c);
    }
    clearInterval(timer); timer = null;
    if (o.status === "submitted" || o.status === "confirmed") timer = setInterval(() => showOrder(o.code, true), 20000);
  }

  function payBox(o) {
    const m = o.method_info, box = el("div", "paybox");
    box.append(el("h3", "", `${m.emoji || "💳"} ${m.name}`), el("p", "muted", M("pay")));
    const dl = el("div", "details");
    (m.details || []).forEach((d) => {
      const row = el("div", "drow"); const v = el("bdi", "dval", d.value); v.dir = "ltr";
      const lab = el("span", "dlabel", d.label); row.append(lab, v);
      if (d.copy) row.append(copyBtn(d.value)); dl.append(row);
    });
    const amt = el("div", "drow"); const av = S.moneyEl(o.amount, "dval"); amt.append(el("span", "dlabel", M("total")), av);
    if (o.alt_amount) { const x = el("bdi", "dval", `${o.alt_amount} ${o.alt_currency}`); x.dir = "ltr"; amt.append(x); }
    dl.prepend(amt); box.append(dl);
    if (m.instructions) box.append(el("p", "instr", m.instructions));
    const form = el("form", "form"); form.noValidate = true;
    const file = input("file", {accept: "image/jpeg,image/png,image/webp,image/heic,application/pdf"});
    const ref = input("text", {maxlength: "128"}); ref.dir = "ltr";
    form.append(field(M("receipt"), file), field(`${M("reference")} ${m.ref === "required" ? M("refReq") : M("refOpt")}`, ref));
    const err = errorBox(); const send = el("button", "order", M("send")); send.type = "submit";
    form.append(err, send);
    form.onsubmit = async (ev) => {
      ev.preventDefault(); err.hidden = true;
      const f = file.files && file.files[0];
      if (!f) return showErr(err, M("e_file_required"));
      if (f.size > 5 * 1024 * 1024) return showErr(err, M("e_file_too_large"));
      if (m.ref === "required" && !ref.value.trim()) return showErr(err, M("e_reference_required"));
      const fd = new FormData(); fd.append("token", tokenFor(o.code)); fd.append("reference", ref.value.trim()); fd.append("file", f);
      send.disabled = true; send.textContent = M("sending");
      try { await api(`/api/orders/${o.code}/receipt`, {method: "POST", body: fd}); showOrder(o.code); }
      catch (e) { showErr(err, errText(e)); send.disabled = false; send.textContent = M("send"); }
    };
    box.append(form);
    return box;
  }

  function myOrders() {
    const body = openPage(M("my"), "my");
    const list = saved();
    if (!list.length) { body.append(el("p", "empty", M("myEmpty"))); return; }
    list.forEach((x) => {
      const b = el("button", "item"); b.type = "button";
      const meta = el("div", "meta"); meta.append(el("b", "", x.product), el("small", "", `${x.code} • ${x.plan}`));
      const price = el("div", "price"); price.append(S.moneyEl(x.amount));
      b.append(meta, price); b.onclick = () => { location.hash = "o=" + x.code; showOrder(x.code); };
      body.append(b);
    });
  }

  function updateMyButton() {
    const b = $("myorders"); const n = saved().length;
    b.hidden = !n; b.textContent = `🧾 ${M("my")}${n ? ` (${n})` : ""}`;
  }

  function fromHash() {
    const m = /^#o=([A-Z0-9]{8})(?:\.([A-Za-z0-9_-]{20,64}))?$/.exec(location.hash);
    if (!m) return;
    if (m[2] && !tokenFor(m[1])) {  // a shared link on a new device: remember it here too
      const list = saved(); list.unshift({code: m[1], token: m[2], product: m[1], plan: "", amount: "0", at: Date.now()});
      try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30))); } catch (_) {}
    }
    showOrder(m[1]);
  }

  window.Shop = {
    init() {
      S = window.Store; L = S.L; el = S.el;
      if (!API || !(S.data.methods || []).length) return;
      $("page-back").onclick = () => { if (kind === "order" && saved().length > 1) myOrders(); else closePage(); };
      $("myorders").onclick = myOrders;
      updateMyButton();
      fromHash();
    },
    checkout,
  };
})();
