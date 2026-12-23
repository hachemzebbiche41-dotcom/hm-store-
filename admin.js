/* H&M Store — admin panel (v1.8). Talks to the Worker with a 12 h panel session; no secret is stored in this file. */
(() => {
  "use strict";
  const API = String(window.STORE_API || "").replace(/\/+$/, "");
  const app = document.getElementById("app");
  const KEY = "hm_panel_v1";
  let tok = sessionStorage.getItem(KEY) || "";
  let tab = "orders", filter = "submitted", sel = null, timer = null;

  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "class") el.className = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(9)) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  };
  const toast = (t) => { const x = document.getElementById("toast"); x.textContent = t; x.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (x.hidden = true), 2600); };
  const money = (a) => `${Number(a).toLocaleString("en-US")} DZD`;
  const when = (s) => { try { return new Date(s).toLocaleString("ar-DZ", {dateStyle: "short", timeStyle: "short"}); } catch (_) { return s; } };

  const ST = {pending_payment: "بانتظار الدفع", submitted: "وصل جديد", confirmed: "مؤكد (لازم تسلّم)", delivered: "تم التسليم", rejected: "مرفوض", cancelled: "ملغى"};
  const TK = {open: "مفتوحة", answered: "تم الرد", closed: "مغلقة"};
  const ERR = {bad_password: "كلمة السر غالطة", too_many_attempts: "محاولات كثيرة، استنى 15 دقيقة", panel_disabled: "لوحة التحكم مازال ما تفعّلتش (ADMIN_PASSWORD)",
    already_processed: "الطلب تبدّل من قبل، حدّث الصفحة", bad_price: "السعر غالط", bad_name: "اكتب الاسم", bad_days: "عدد الأيام غالط",
    bad_category: "اختار القسم", plan_syncing: "هذي الخطة جديدة، استنى دقيقتين حتى يسجلها البوت", nothing_to_change: "ما بدلت والو", catalog_not_ready: "البوت مازال ما بعثش المنتجات", delivery_required: "اكتب معلومات الحساب", unauthorized: "انتهت الجلسة، ادخل من جديد"};

  async function api(path, opt = {}) {
    const headers = Object.assign({}, opt.headers || {}, tok ? {authorization: `Bearer ${tok}`} : {});
    if (opt.body && typeof opt.body === "string") headers["content-type"] = "application/json";
    const r = await fetch(API + path, Object.assign({}, opt, {headers}));
    if (r.status === 401 && tok) { logout(); throw new Error("unauthorized"); }
    if (!r.ok) { const b = await r.json().catch(() => ({})); throw new Error(b.error || `http_${r.status}`); }
    return (r.headers.get("content-type") || "").includes("json") ? r.json() : r.blob();
  }
  const errText = (e) => ERR[e.message] || e.message;
  function logout() { tok = ""; sessionStorage.removeItem(KEY); clearInterval(timer); render(); }

  // ------------------------------------------------------------------ login
  function login() {
    const pw = h("input", {type: "password", autocomplete: "current-password", dir: "ltr"});
    const err = h("p", {class: "err", hidden: true});
    const go = h("button", {class: "btn block", type: "submit"}, "دخول");
    return h("div", {class: "login box"}, h("h1", {style: "margin:0 0 6px;font-size:22px"}, "🔐 لوحة التحكم"),
      h("p", {class: "muted", style: "margin:0 0 14px"}, "H&M Store — الطلبات والمشاكل"),
      h("form", {class: "form", onsubmit: async (e) => {
        e.preventDefault(); err.hidden = true; go.disabled = true;
        try { const r = await api("/api/panel/login", {method: "POST", body: JSON.stringify({password: pw.value})});
          tok = r.token; sessionStorage.setItem(KEY, tok); render(); }
        catch (x) { err.textContent = errText(x); err.hidden = false; go.disabled = false; }
      }}, h("label", {class: "field"}, h("span", {class: "flabel"}, "كلمة السر"), pw), err, go));
  }

  // ------------------------------------------------------------------ shell
  async function render() {
    clearInterval(timer);
    app.replaceChildren();
    if (!API) { app.append(h("p", {class: "err"}, "STORE_API ماشي مضبوط في config.js")); return; }
    if (!tok) { app.append(login()); return; }
    const top = h("div", {class: "adm-top"}, h("h1", {}, "🛠️ لوحة التحكم"),
      h("a", {class: "btn ghost", href: "./", target: "_blank", rel: "noopener"}, "🌐 الموقع"),
      h("button", {class: "btn ghost", type: "button", onclick: logout}, "خروج"));
    const main = h("div", {class: "tabs"},
      h("button", {class: tab === "orders" ? "on" : "", onclick: () => { tab = "orders"; filter = "submitted"; sel = null; render(); }}, "🧾 الطلبات"),
      h("button", {class: tab === "tickets" ? "on" : "", onclick: () => { tab = "tickets"; filter = "open"; sel = null; render(); }}, "🎫 المشاكل / التذاكر"),
      h("button", {class: tab === "prices" ? "on" : "", onclick: () => { tab = "prices"; filter = ""; sel = null; render(); }}, "💰 الأسعار والمنتجات"));
    const body = h("div", {}, h("p", {class: "muted"}, "…"));
    app.append(top, main, body);
    try { body.replaceWith(tab === "orders" ? await ordersView() : tab === "prices" ? await pricesView() : await ticketsView()); }
    catch (e) { body.replaceChildren(h("p", {class: "err"}, errText(e))); }
    if (tab !== "prices") timer = setInterval(() => { if (!document.querySelector("textarea:focus, input:focus")) render(); }, 30000);
  }

  function filters(list, counts) {
    return h("div", {class: "tabs"}, list.map(([k, label]) => h("button", {class: filter === k ? "on" : "", onclick: () => { filter = k; sel = null; render(); }},
      label, k && counts[k] ? h("span", {class: "n"}, counts[k]) : null)));
  }

  // ------------------------------------------------------------------ orders
  async function ordersView() {
    const r = await api(`/api/admin/orders?limit=100${filter ? `&status=${filter}` : ""}`);
    const list = h("div", {class: "rlist"}, r.orders.length ? r.orders.map((o) => h("button", {class: "row-i" + (sel === o.code ? " sel" : ""), type: "button",
      onclick: () => { sel = o.code; render(); }},
      h("b", {}, `${o.product} — ${o.plan}`), h("span", {class: "pill " + o.status}, ST[o.status] || o.status),
      h("small", {}, h("bdi", {}, o.code), ` • ${o.customer_name} • ${when(o.created_at)}`), h("b", {style: "color:var(--accent)"}, h("bdi", {dir: "ltr"}, money(o.amount)))))
      : h("p", {class: "empty"}, "ما كاين حتى طلب هنا"));
    const detail = h("div", {}, sel ? await orderDetail(sel) : h("div", {class: "box muted"}, "اختار طلب باش تشوف التفاصيل"));
    return h("div", {}, filters([["submitted", "🆕 وصل جديد"], ["confirmed", "📦 لازم تسلّم"], ["pending_payment", "⏳ بانتظار الدفع"], ["delivered", "✅ مسلّمة"], ["", "الكل"]], r.counts),
      h("div", {class: "grid2"}, list, detail));
  }

  async function orderDetail(code) {
    const o = await api(`/api/admin/orders/${code}`);
    const act = async (body, ok) => {
      try { await api(`/api/admin/orders/${code}`, {method: "POST", body: JSON.stringify(body)}); toast(ok); render(); }
      catch (e) { toast(errText(e)); }
    };
    const box = h("div", {class: "box"}, h("h3", {}, `طلب `, h("bdi", {}, o.code), " ", h("span", {class: "pill " + o.status}, ST[o.status])),
      h("div", {class: "kv"},
        h("span", {}, "المنتج"), h("b", {}, `${o.product} — ${o.plan}`),
        h("span", {}, "المبلغ"), h("b", {}, h("bdi", {dir: "ltr"}, money(o.amount) + (o.alt_amount ? ` (≈ ${o.alt_amount} ${o.alt_currency})` : ""))),
        h("span", {}, "الدفع"), h("span", {style: "color:var(--text)"}, o.method_name || o.method || "-"),
        h("span", {}, "الزبون"), h("span", {style: "color:var(--text)"}, o.customer_name),
        h("span", {}, "الهاتف"), h("bdi", {dir: "ltr"}, o.phone || "-"),
        o.customer_input ? [h("span", {}, "معلومة"), h("bdi", {dir: "ltr"}, o.customer_input)] : null,
        o.reference ? [h("span", {}, "المرجع"), h("bdi", {dir: "ltr"}, o.reference)] : null,
        h("span", {}, "التاريخ"), h("span", {}, when(o.created_at))));
    if (o.receipt) {
      const slot = h("div", {}, h("p", {class: "muted"}, "…تحميل الوصل"));
      box.append(slot);
      api(`/api/admin/orders/${code}/receipt`).then((b) => {
        const url = URL.createObjectURL(b);
        slot.replaceChildren(b.type === "application/pdf" ? h("a", {class: "btn ghost", href: url, target: "_blank"}, "📄 افتح الوصل (PDF)")
          : h("a", {href: url, target: "_blank"}, h("img", {class: "receipt", src: url, alt: "receipt"})));
      }).catch(() => slot.replaceChildren(h("p", {class: "muted"}, "الوصل راهو في تيليغرام")));
    }
    const acts = h("div", {class: "acts"});
    if (o.status === "submitted") acts.append(
      h("button", {class: "btn green", type: "button", onclick: () => act({action: "confirm"}, "تأكد الطلب ✅")}, "✅ الدراهم وصلو — أكّد"),
      h("button", {class: "btn red", type: "button", onclick: () => { const n = prompt("سبب الرفض (يشوفو الزبون):", "ما لقيناش الدفع"); if (n !== null) act({action: "reject", note: n}, "تم الرفض"); }}, "❌ رفض"));
    if (o.status === "pending_payment") acts.append(
      h("button", {class: "btn red", type: "button", onclick: () => { const n = prompt("سبب الرفض:", ""); if (n !== null) act({action: "reject", note: n}, "تم الرفض"); }}, "❌ رفض"));
    box.append(acts);
    if (o.status === "confirmed") {
      const ta = h("textarea", {class: "big", dir: "ltr", placeholder: "Email: ...\nPassword: ...\nProfile: ..."});
      box.append(h("form", {class: "form", style: "margin-top:12px", onsubmit: (e) => { e.preventDefault();
        if (!ta.value.trim()) return toast(ERR.delivery_required);
        act({action: "deliver", delivery: ta.value}, "تسلّم الطلب 🎉"); }},
        h("label", {class: "field"}, h("span", {class: "flabel"}, "📦 معلومات الحساب (تبان للزبون في الموقع)"), ta),
        h("button", {class: "btn block green", type: "submit"}, "إرسال للزبون")));
    }
    if (o.status === "delivered" && o.delivery) box.append(h("div", {class: "box delivery", style: "margin-top:12px"}, h("b", {}, "اللي تبعث:"), h("pre", {}, o.delivery)));
    if (o.admin_note && o.status === "rejected") box.append(h("p", {class: "muted"}, `سبب الرفض: ${o.admin_note}`));
    return box;
  }

  // ------------------------------------------------------------------ tickets
  async function ticketsView() {
    const r = await api(`/api/admin/tickets?limit=100${filter ? `&status=${filter}` : ""}`);
    const list = h("div", {class: "rlist"}, r.tickets.length ? r.tickets.map((t) => h("button", {class: "row-i" + (sel === t.code ? " sel" : ""), type: "button",
      onclick: () => { sel = t.code; render(); }},
      h("b", {}, t.subject), h("span", {class: "pill " + t.status}, TK[t.status]),
      h("small", {}, h("bdi", {}, t.code), ` • ${t.name} • ${when(t.updated_at)}`), t.order_code ? h("small", {}, h("bdi", {}, t.order_code)) : h("span")))
      : h("p", {class: "empty"}, "ما كاين حتى مشكل 👌"));
    const detail = h("div", {}, sel ? await ticketDetail(sel) : h("div", {class: "box muted"}, "اختار تذكرة باش تشوف المحادثة"));
    return h("div", {}, filters([["open", "🔴 مفتوحة"], ["answered", "💬 تم الرد"], ["closed", "✔️ مغلقة"], ["", "الكل"]], r.counts),
      h("div", {class: "grid2"}, list, detail));
  }

  async function ticketDetail(code) {
    const t = await api(`/api/admin/tickets/${code}`);
    const box = h("div", {class: "box"}, h("h3", {}, t.subject, " ", h("span", {class: "pill " + t.status}, TK[t.status])),
      h("div", {class: "kv"}, h("span", {}, "الزبون"), h("span", {style: "color:var(--text)"}, t.name),
        h("span", {}, "التواصل"), h("bdi", {dir: "ltr"}, t.contact),
        t.order_code ? [h("span", {}, "الطلب"), h("a", {href: "#", style: "color:var(--accent)", onclick: (e) => { e.preventDefault(); tab = "orders"; filter = ""; sel = t.order_code; render(); }}, h("bdi", {}, t.order_code))] : null),
      h("div", {class: "thread"}, t.messages.map((m) => h("div", {class: "msg " + (m.from === "admin" ? "me" : "them")}, m.body,
        h("small", {}, (m.from === "admin" ? "🛡️ أنت • " : "👤 الزبون • ") + when(m.at))))));
    if (t.status !== "closed") {
      const ta = h("textarea", {class: "big", placeholder: "اكتب الرد…"});
      box.append(h("form", {class: "form", style: "margin-top:12px", onsubmit: async (e) => {
        e.preventDefault(); if (!ta.value.trim()) return;
        try { await api(`/api/admin/tickets/${code}/reply`, {method: "POST", body: JSON.stringify({message: ta.value})}); toast("تبعث الرد ✅"); render(); }
        catch (x) { toast(errText(x)); } }},
        h("label", {class: "field"}, h("span", {class: "flabel"}, "الرد (يبان للزبون في الموقع)"), ta),
        h("div", {class: "acts"}, h("button", {class: "btn", type: "submit"}, "إرسال الرد"),
          h("button", {class: "btn ghost", type: "button", onclick: async () => {
            try { await api(`/api/admin/tickets/${code}/close`, {method: "POST", body: "{}"}); toast("تسكّرت التذكرة"); render(); }
            catch (x) { toast(errText(x)); } }}, "✔️ إغلاق التذكرة"))));
    }
    return box;
  }


  // ------------------------------------------------------------------ prices (v1.9)
  async function pricesView() {
    const cat = await api("/api/admin/catalog");
    const q = h("input", {type: "search", placeholder: "🔎 ابحث على منتج…", style: "width:100%"});
    const save = async (path, body, ok) => {
      try { await api(path, {method: "POST", body: JSON.stringify(body)}); toast(ok); render(); }
      catch (e) { toast(errText(e)); }
    };
    const planRow = (pl) => {
      const name = h("input", {type: "text", value: pl.name, maxlength: 64, dir: "auto"});
      const days = h("input", {type: "number", value: pl.days, min: 0, max: 3650, dir: "ltr", style: "width:80px"});
      const price = h("input", {type: "text", inputmode: "decimal", value: pl.price, dir: "ltr", style: "width:110px"});
      const old = h("input", {type: "text", inputmode: "decimal", value: pl.old || "", dir: "ltr", placeholder: "—", style: "width:110px"});
      const pending = pl.pending || pl.id >= 1000000000;
      return h("div", {class: "prow"},
        h("label", {class: "pf grow"}, h("small", {}, "الخطة"), name),
        h("label", {class: "pf"}, h("small", {}, "أيام"), days),
        h("label", {class: "pf"}, h("small", {}, "السعر DZD"), price),
        h("label", {class: "pf"}, h("small", {}, "السعر القديم"), old),
        h("div", {class: "pbtns"},
          pl.id >= 1000000000 ? h("span", {class: "pill"}, "⏳ يتسجّل") : [
            h("button", {class: "btn", type: "button", onclick: () => {
              const b = {};
              if (name.value.trim() !== pl.name) b.name = name.value;
              if (Number(days.value) !== pl.days) b.days = Number(days.value);
              if (price.value.trim() !== String(pl.price)) b.price = price.value;
              if (old.value.trim() !== String(pl.old || "")) b.old = old.value.trim() || null;
              if (!Object.keys(b).length) return toast(ERR.nothing_to_change);
              save(`/api/admin/catalog/plans/${pl.id}`, b, cat.cloud ? "تسجّل ✅" : "تسجّل ✅ (يتزامن مع البوت خلال دقيقتين)");
            }}, "حفظ"),
            h("button", {class: "btn red", type: "button", title: "إخفاء", onclick: () => {
              if (confirm(`نخبّي "${pl.name}" من الموقع والبوت؟`)) save(`/api/admin/catalog/plans/${pl.id}`, {action: "hide"}, "تخبّات");
            }}, "🙈"),
            cat.cloud ? h("button", {class: "btn", type: "button", title: pl.ok ? "اضغط كي يخلاص" : "اضغط كي يرجع",
              onclick: () => save(`/api/admin/catalog/plans/${pl.id}`, {ok: !pl.ok}, pl.ok ? "تسجّل: ما كانش دروك" : "رجع متوفر ✅")}, pl.ok ? "🟢 كاين" : "🔴 ما كانش") : null],
          pending && pl.id < 1000000000 ? h("span", {class: "pill"}, "⏳") : null));
    };
    const addForm = (p) => {
      const name = h("input", {type: "text", maxlength: 64, placeholder: "1 Month", dir: "auto"});
      const days = h("input", {type: "number", value: 30, min: 0, max: 3650, dir: "ltr", style: "width:80px"});
      const price = h("input", {type: "text", inputmode: "decimal", dir: "ltr", placeholder: "1000", style: "width:110px"});
      const old = h("input", {type: "text", inputmode: "decimal", dir: "ltr", placeholder: "—", style: "width:110px"});
      return h("form", {class: "prow add", onsubmit: (e) => { e.preventDefault();
        save("/api/admin/catalog/plans", {product_id: p.id, name: name.value, days: Number(days.value), price: price.value, old: old.value.trim() || null}, "تزادت الخطة ✅"); }},
        h("label", {class: "pf grow"}, h("small", {}, "➕ خطة جديدة"), name),
        h("label", {class: "pf"}, h("small", {}, "أيام"), days),
        h("label", {class: "pf"}, h("small", {}, "السعر DZD"), price),
        h("label", {class: "pf"}, h("small", {}, "السعر القديم"), old),
        h("div", {class: "pbtns"}, h("button", {class: "btn green", type: "submit"}, "زيد")));
    };
    // name / category / description / hide: only when the bot runs in the cloud (otherwise the PC database decides)
    const catSelect = (id) => h("select", {}, (cat.categories || []).map((c) => { const o = h("option", {value: c.id}, `${c.emoji || ""} ${c.name}`); o.selected = c.id === id; return o; }));
    const productForm = (p, c) => {
      const name = h("input", {type: "text", value: p ? p.name : "", maxlength: 64, dir: "auto", placeholder: "Netflix"});
      const desc = h("input", {type: "text", value: p ? p.desc || "" : "", maxlength: 1000, dir: "auto"});
      const input = h("input", {type: "text", value: p ? p.input || "" : "", maxlength: 64, dir: "auto", placeholder: "Player ID"});
      const sel = catSelect(c ? c.id : null);
      return h("form", {class: "prow add", onsubmit: (e) => { e.preventDefault();
        save(p ? `/api/admin/catalog/products/${p.id}` : "/api/admin/catalog/products",
          {name: name.value, desc: desc.value, input: input.value, category_id: Number(sel.value)}, p ? "تسجّل ✅" : "تزاد المنتج ✅ زيدلو خطة وسعر"); }},
        h("label", {class: "pf grow"}, h("small", {}, p ? "اسم المنتج" : "➕ منتج جديد"), name),
        h("label", {class: "pf"}, h("small", {}, "القسم"), sel),
        h("label", {class: "pf grow"}, h("small", {}, "الوصف"), desc),
        h("label", {class: "pf"}, h("small", {}, "معلومة نطلبوها من الزبون (اختياري)"), input),
        h("div", {class: "pbtns"}, h("button", {class: "btn" + (p ? "" : " green"), type: "submit"}, p ? "حفظ المنتج" : "زيد"),
          p ? h("button", {class: "btn" + (p.hidden ? " green" : " red"), type: "button", onclick: () => {
            if (p.hidden || confirm(`نخبّي "${p.name}" من الموقع؟`)) save(`/api/admin/catalog/products/${p.id}`, {hidden: !p.hidden}, p.hidden ? "رجع يبان ✅" : "تخبّى");
          }}, p.hidden ? "👁️ بيّنو" : "🙈 خبّي المنتج") : null,
          p ? h("button", {class: "btn", type: "button", onclick: () => save(`/api/admin/catalog/products/${p.id}`, {soon: !p.soon}, p.soon ? "رجع للبيع ✅" : "ولّى: قريباً ⏳")},
            p.soon ? "🛒 ابدا البيع" : "⏳ قريباً") : null));
    };
    const blocks = [];
    for (const c of cat.categories || []) for (const p of c.products || []) {
      const el = h("details", {class: "box pprod"}, h("summary", {},
        h("b", {}, p.name), " ", h("small", {class: "muted"}, `${c.emoji} ${c.name}`), " ",
        h("span", {class: "pill " + ((p.plans || []).length ? "delivered" : "open")}, (p.plans || []).length ? `${p.plans.length} خطط` : "بلا سعر"),
        p.hidden ? h("span", {class: "pill"}, "🙈 مخبّي") : null, p.soon ? h("span", {class: "pill"}, "⏳ قريباً") : null),
        h("div", {class: "plist"}, (p.plans || []).map(planRow), addForm(p), cat.cloud ? productForm(p, c) : null));
      el.dataset.q = `${p.name} ${c.name}`.toLowerCase();
      blocks.push(el);
    }
    q.addEventListener("input", () => { const v = q.value.trim().toLowerCase(); blocks.forEach((b) => (b.hidden = v && !b.dataset.q.includes(v))); });
    return h("div", {},
      h("p", {class: "muted"}, cat.cloud ? "بدّل واضغط حفظ: يبان في الموقع خلال 30 ثانية." : "بدّل السعر واضغط حفظ: يبان في الموقع ديراكت، والبوت يسجلو عندو خلال دقيقتين ويبعثلك رسالة في تيليغرام. المنتجات الجداد ولا الأقسام زيدهم من البوت (/admin)."),
      cat.cloud ? h("div", {class: "box", style: "margin:10px 0"}, productForm(null, null)) : null,
      h("div", {style: "margin:10px 0"}, q), h("div", {class: "rlist"}, blocks));
  }

  render();
})();
