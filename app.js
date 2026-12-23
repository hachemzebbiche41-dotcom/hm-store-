/* H&M Store website (v1.8): storefront, product pages, checkout, order tracking, support tickets.
   Prices, plans and payment details come from the store API (published by the bot). The browser only sends ids and
   the customer's own details; orders and tickets are remembered on this device with their secret links. */
(() => {
  "use strict";
  const API = (window.STORE_API || "").replace(/\/+$/, "");
  const tg = window.Telegram && window.Telegram.WebApp;
  const inTelegram = !!(tg && tg.initData !== undefined && tg.platform && tg.platform !== "unknown");
  const params = new URLSearchParams(location.search);
  // Telegram puts its launch data in the #hash, which is where our own page address lives: drop it (the SDK has read it)
  if (/^#tgWebApp/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);

  // ------------------------------------------------------------------ texts
  const AR = {
    search: "ابحث عن Netflix، ChatGPT، Spotify…", home: "الرئيسية", cats: "الأقسام", orders: "طلباتي", support: "الدعم",
    heroT: "كل اشتراكاتك في بلاصة وحدة، بالدينار", heroP: "Netflix، ChatGPT، Spotify، Telegram Premium وغيرها. ادفع بـ BaridiMob أو Binance، واستلم حسابك خلال 1-2 ساعات.",
    browse: "تصفح المنتجات", howBtn: "كيفاش نطلب؟",
    t1: "تسليم سريع", t1s: "غالباً خلال 1-2 ساعات", t2: "دفع محلي", t2s: "BaridiMob / Binance / RedotPay", t3: "ضمان", t3s: "نعوضك إذا كان مشكل", t4: "دعم 7/7", t4s: "تيليغرام أو تذكرة",
    allCats: "كل الأقسام", popular: "الأكثر طلباً", hotTag: "الأكثر مبيعاً", pickOffer: "اختار العرض", all: "كل المنتجات", seeAll: "عرض الكل", products: "{n} منتج",
    from: "ابتداءً من", fast: "⚡ خلال 1-2 سا", deal: "عرض", out: "غير متوفر", none: "ما لقينا حتى منتج.",
    howT: "كيفاش تطلب؟", h1: "اختار المنتج", h1s: "والخطة لي تناسبك", h2: "اطلب وادفع", h2s: "BaridiMob، Binance أو RedotPay",
    h3: "نأكدو الدفع", h3s: "تحوّل المبلغ وترفع صورة الوصل", h4: "استلم حسابك", h4s: "يبانلك في صفحة طلبك",
    payT: "طرق الدفع", faqT: "أسئلة شائعة",
    guideT: "كيفاش نشري", policyT: "الاسترجاع والضمان", info: "معلومات", waChat: "راسلنا في واتساب",
    guideIntro: "الشراء من عندنا ساهل وما يلزمكش حساب. هذي الخطوات من الأول للآخر:",
    gd1: "اختار المنتج", gd1s: "حوس بالبحث ولا من الأقسام، ومن بعد اختار العرض (المدة) اللي يناسبك وانقر «اشري».",
    gd2: "عمّر معلوماتك", gd2s: "اسمك ورقم التيليفون، وإذا المنتج يحتاج (مثلاً ID تاع اللعبة) تكتبو هنا.",
    gd3: "خلّص", gd3s: "تحوّل المبلغ بـ BaridiMob ولا Binance ولا RedotPay، وترفع صورة الوصل. نأكدو الدفع بيدنا.",
    gd4: "استنى التسليم", gd4s: "صفحة طلبك فيها شريط يوريك وين وصل الطلب. غالباً خلال 1-2 ساعات بعد تأكيد الدفع.",
    gd5: "استلم حسابك", gd5s: "الإيميل وكلمة السر (ولا الكود) يبانو في صفحة طلبك. احفظ رابط الصفحة باش ترجعلها وقتما تحب.",
    guideTip: "💡 احفظ رابط صفحة طلبك: هو الطريق الوحيد باش تشوف طلبك إذا ما عندكش تيليغرام.",
    pl1: "قبل التسليم", pl1s: "إذا ما سلمناش طلبك بعد ما خلصت، تقدر تلغيه ونرجعولك دراهمك كاملين.",
    pl2: "إذا الحساب ما خدمش", pl2s: "إذا الحساب ولا الكود ما خدمش كي استلمتو، افتح تذكرة دعم ونبدلوهولك خلال 24 حتى 48 ساعة، ولا نرجعولك الدراهم.",
    pl3: "الضمان طول المدة", pl3s: "إذا الاشتراك حبس قبل ما تكمل المدة اللي خلصتها وما كانش بسببك، نعوضوه ولا نرجعولك الجزء اللي بقى.",
    pl4: "اللي ما يدخلش في الضمان", pl4s: "تبديل كلمة السر ولا الإيميل تاع حساب مشترك، مشاركتو مع ناس آخرين، ولا مخالفة شروط الخدمة الأصلية (Netflix، Spotify…).",
    pl5: "كيفاش ترجع دراهمك", pl5s: "نرجعو بنفس الطريقة اللي خلصت بيها، غالباً خلال 48 ساعة من الموافقة.",
    plNote: "عندك سؤال؟ افتح تذكرة من صفحة الدعم ولا راسلنا مباشرة.",
    q1: "قداه ياخذ التسليم؟", a1: "غالباً خلال 1 حتى 2 ساعات بعد ما نأكدو الدفع. تقدر تتبع طلبك من «طلباتي».",
    q2: "كيفاش نستلم الحساب؟", a2: "كي نأكدو الدفع ونسلمو، الإيميل وكلمة السر (ولا الكود) يبانو في صفحة طلبك في الموقع.",
    q3: "واش لازم يكون عندي تيليغرام؟", a3: "لا. تقدر تطلب وتدفع وتتبع طلبك وتحل تذكرة دعم كامل من الموقع.",
    q4: "وإذا كان مشكل في الحساب؟", a4: "افتح تذكرة من صفحة الدعم ولا راسلنا في تيليغرام، ونحلوها في أقرب وقت.",
    plans: "اختار الخطة", buy: "اشتري الآن", total: "المجموع", perk1: "تسليم يدوي غالباً خلال 1-2 ساعات بعد تأكيد الدفع",
    perk2: "معلومات الحساب تبانلك في صفحة طلبك", perk3: "دعم بعد البيع عبر تيليغرام أو تذكرة", noplans: "السعر تاع هذا المنتج نعطيوهولك مباشرة، راسلنا.", soon: "يتوفر قريباً", soonTxt: "هذا المنتج يتوفر قريباً في المتجر. عاود زورنا، ولا راسلنا إذا تحب نعلموك كي يتوفر.", ask: "اسأل عن السعر", price: "السعر", askTg: "✈️ اسأل في تيليغرام",
    life: "مدى الحياة", d: "{n} يوم", m: "{n} شهر", y: "{n} سنة", pick: "اختار خطة",
    checkout: "إتمام الطلب", name: "الاسم الكامل", phone: "رقم الهاتف", method: "طريقة الدفع", next: "متابعة للدفع",
    order: "الطلب", pay: "حوّل المبلغ بالضبط ومن بعد ارفع صورة الوصل", copy: "نسخ", copied: "تم النسخ ✓",
    receipt: "صورة الوصل", reference: "رقم العملية / المرجع", refOpt: "(اختياري)", refReq: "(إجباري)",
    send: "إرسال الوصل", sending: "جاري الإرسال…", cancel: "إلغاء الطلب", cancelSure: "متأكد تحب تلغي هذا الطلب؟",
    link: "احفظ رابط طلبك", tkLink: "احفظ رابط التذكرة باش ترجع تشوف الرد", linkHint: "هذا الرابط يوريك طلبك والحساب كي يتسلم، حتى من جهاز آخر.", delivery: "🎉 معلومات طلبك",
    st_pending_payment: "بانتظار الدفع", st_submitted: "الوصل وصل، قيد المراجعة", st_confirmed: "الدفع تأكد، راهو يتحضر",
    st_delivered: "تم التسليم", st_rejected: "مرفوض", st_cancelled: "ملغى",
    cardT: "ادفع بالبطاقة", cardP: "تخلص في صفحة Chargily الآمنة، والطلب يتأكد وحدو.", payEd: "EDAHABIA (بريد الجزائر)", payCib: "CIB (البنك)",
    cardTest: "وضع التجربة: ما تخلصش بدراهم حقيقية.", cardChecking: "راهو يتأكد الدفع… الصفحة تتحدث وحدها.", cardFailed: "الدفع ما كملش. عاود جرب ولا بدّل البطاقة.",
    cardGo: "راك تتحول لصفحة الدفع…", e_card_unavailable: "الدفع بالبطاقة ما راهوش متوفر دروك. عاود بعد شوية ولا اتصل بالدعم.", e_card_disabled: "الدفع بالبطاقة مطفي.",
    s1: "الطلب", s2: "الدفع", s3: "التأكيد", s4: "التسليم", wait: "غالباً خلال 1-2 ساعات. الصفحة تتحدث وحدها.",
    myEmpty: "ما عندك حتى طلب على هذا الجهاز.", needHelp: "عندك مشكل في هذا الطلب؟",
    supT: "مركز الدعم", supP: "عندك سؤال ولا مشكل في حساب؟ احنا هنا.", tgT: "راسلنا في تيليغرام", tgP: "الأسرع: رد غالباً في دقائق.",
    tgBtn: "فتح تيليغرام", tkT: "افتح تذكرة دعم", tkP: "ما عندكش تيليغرام؟ اكتبلنا هنا ونردو عليك في نفس الصفحة.",
    contact: "رقم الهاتف أو الإيميل", subject: "الموضوع", message: "اشرح المشكل", orderCode: "رقم الطلب (إذا كاين)",
    openTk: "إرسال التذكرة", myTk: "تذاكري", ticket: "تذكرة", reply: "اكتب رسالة…", sendMsg: "إرسال",
    tk_open: "تنتظر الرد", tk_answered: "تم الرد", tk_closed: "مغلقة", closedNote: "هذي التذكرة مغلقة. افتح تذكرة جديدة إذا لزم.",
    rights: "كل الحقوق محفوظة", shop: "المتجر", help: "المساعدة",
    tgOrder: "اطلب عبر تيليغرام", load: "تعذّر تحميل المتجر. عاود بعد شوية.",
    e_bad_name: "اكتب اسمك (حرفين على الأقل).", e_bad_phone: "رقم الهاتف غير صحيح.", e_input_required: "هذي الخانة إجبارية.",
    e_plan_unavailable: "هذي الخطة ما راهيش متوفرة دروك.", e_bad_method: "اختار طريقة الدفع.",
    e_too_many_orders: "طلبات بزاف من نفس الجهاز. عاود بعد ساعة.", e_file_required: "اختار صورة الوصل.",
    e_file_too_large: "الصورة كبيرة بزاف (5MB أقصى حد).", e_bad_file_type: "ارفع صورة (JPG أو PNG) ولا PDF.",
    e_reference_required: "رقم العملية إجباري لهذي الطريقة.", e_already_submitted: "الوصل تبعث من قبل.",
    e_not_found: "ما لقيناهش.", e_cannot_cancel: "ما تقدرش تلغي هذا الطلب دروك.",
    e_admins_unreachable: "ما قدرناش نبعثو دروك. عاود بعد شوية.", e_net: "مشكل في الاتصال. عاود.",
    e_bad_contact: "اكتب رقم هاتف ولا إيميل صحيح.", e_bad_subject: "اكتب الموضوع.", e_bad_message: "اشرح المشكل شوية أكثر.",
    e_bad_order_code: "رقم الطلب غالط (مثال: W7K2M9QX).", e_too_many_tickets: "تذاكر بزاف. عاود بعد ساعة.",
    e_ticket_closed: "التذكرة مغلقة.", e_too_many_messages: "رسائل بزاف. عاود بعد شوية.", e_server: "صرا مشكل. عاود بعد شوية.",
    e_catalog_not_ready: "المتجر راهو يتحضر. عاود بعد دقيقة.",
    dirT: "تصفّح المتجر", trending: "الأكثر بحثاً:", sortBy: "ترتيب", sPop: "الأكثر طلباً", sLow: "السعر: الأرخص أولاً", sHigh: "السعر: الأغلى أولاً", sName: "الاسم",
    onlyOk: "المتوفر فقط", results: "{n} منتج", offers: "العروض", about: "الوصف", getIt: "كيفاش تستلم", colPlan: "الخطة", colSeller: "البائع",
    colDel: "التسليم", colPrice: "السعر", verified: "بائع موثّق", within1h: "خلال 1-2 سا", nOffers: "{n} عروض", buyRow: "اشري",
    g1: "تنقر «اشري» وتعمّر معلوماتك، ويوصلنا إشعار بطلبك.", g2: "تخلص وتبعث إثبات الدفع (صورة الوصل).", g3: "تستنى 1 حتى 2 ساعات حتى نأكدو الدفع.", g4: "تستلم الحساب في صفحة طلبك.", gNote: "🛡️ إذا الحساب ما خدمش، نبدلوهولك خلال 24 حتى 48 ساعة.", buySteps: "كيفاش تشري؟",
    allP: "كل المنتجات",
    dvT: "تسليم طلبك", dvLeft: "باقي تقريباً {n} دقيقة", dvSoon: "راهو قريب يوصل، شوية برك…", dvNow: "تم التسليم ✓",
    dv1: "استلمنا الدفع", dv1r: "استلمنا الوصل", dv2: "نتأكدو من الدفع", dv3: "نحضرو الحساب تاعك", dv4: "المراجعة الأخيرة", dv5: "تم التسليم",
  };
  const EN = {
    search: "Search Netflix, ChatGPT, Spotify…", home: "Home", cats: "Categories", orders: "My orders", support: "Support",
    heroT: "All your subscriptions in one place, in dinar", heroP: "Netflix, ChatGPT, Spotify, Telegram Premium and more. Pay by BaridiMob, Binance or RedotPay and get your account within 1-2 hours.",
    browse: "Browse products", howBtn: "How it works",
    t1: "Fast delivery", t1s: "Usually within 1-2 hours", t2: "Local payment", t2s: "BaridiMob / Binance / RedotPay", t3: "Warranty", t3s: "We fix any issue", t4: "7/7 support", t4s: "Telegram or ticket",
    allCats: "All categories", popular: "Best sellers", hotTag: "Best seller", pickOffer: "Choose an offer", all: "All products", seeAll: "See all", products: "{n} products",
    from: "from", fast: "⚡ within 1-2h", deal: "Deal", out: "Unavailable", none: "No products found.",
    howT: "How to order", h1: "Pick a product", h1s: "and the plan you need", h2: "Order and pay", h2s: "BaridiMob, Binance or RedotPay",
    h3: "We confirm", h3s: "Cards confirm by themselves; transfers need the receipt", h4: "Get your account", h4s: "Shown on your order page",
    payT: "Payment methods", faqT: "FAQ",
    guideT: "How to buy", policyT: "Refunds & warranty", info: "Info", waChat: "Chat on WhatsApp",
    guideIntro: "Buying is simple and needs no account. Here are the steps:",
    gd1: "Pick a product", gd1s: "Search or browse the categories, choose the offer that fits you and tap “Buy”.",
    gd2: "Fill in your details", gd2s: "Your name and phone, plus anything the product needs (a game ID for example).",
    gd3: "Pay", gd3s: "Transfer with BaridiMob, Binance or RedotPay and upload the receipt. We confirm it by hand.",
    gd4: "Wait for delivery", gd4s: "Your order page shows a progress bar. Usually 1-2 hours after payment is confirmed.",
    gd5: "Get your account", gd5s: "The email and password (or code) appear on your order page. Save its link to come back any time.",
    guideTip: "💡 Save your order page link: without Telegram it is the only way back to your order.",
    pl1: "Before delivery", pl1s: "If we have not delivered after you paid, you can cancel and get a full refund.",
    pl2: "If the account does not work", pl2s: "If the account or code does not work on delivery, open a support ticket and we replace it within 24 to 48 hours, or refund you.",
    pl3: "Warranty for the whole period", pl3s: "If the subscription stops before the period you paid for, through no fault of yours, we replace it or refund the remaining part.",
    pl4: "Not covered", pl4s: "Changing the password or email of a shared account, sharing it with others, or breaking the original service's terms.",
    pl5: "How refunds are paid", pl5s: "Back through the method you paid with, usually within 48 hours of approval.",
    plNote: "Questions? Open a ticket from the support page or message us directly.",
    q1: "How long is delivery?", a1: "Usually 1-2 hours after payment is confirmed. Follow it in “My orders”.",
    q2: "How do I receive the account?", a2: "Once confirmed and delivered, the email and password (or code) appear on your order page.",
    q3: "Do I need Telegram?", a3: "No. You can order, pay, track and open a support ticket entirely on the website.",
    q4: "What if the account has a problem?", a4: "Open a ticket from the Support page or message us on Telegram.",
    plans: "Choose a plan", buy: "Buy now", total: "Total", perk1: "Manual delivery, usually within 1-2 hours of payment",
    perk2: "Account details appear on your order page", perk3: "After-sale support via Telegram or ticket", noplans: "Ask us for this product's price.", soon: "Coming soon", soonTxt: "This product is coming to the store soon. Check back, or message us and we will tell you when it is available.", ask: "Ask for price", price: "Price", askTg: "✈️ Ask on Telegram",
    life: "Lifetime", d: "{n} days", m: "{n} months", y: "{n} year(s)", pick: "Pick a plan",
    checkout: "Checkout", name: "Full name", phone: "Phone number", method: "Payment method", next: "Continue to payment",
    order: "Order", pay: "Send the exact amount, then upload a photo of the receipt", copy: "Copy", copied: "Copied ✓",
    receipt: "Receipt photo", reference: "Transaction ID / reference", refOpt: "(optional)", refReq: "(required)",
    send: "Send receipt", sending: "Sending…", cancel: "Cancel order", cancelSure: "Cancel this order?",
    link: "Save your order link", tkLink: "Save this ticket link to check replies later", linkHint: "This link shows your order and account once delivered, even on another device.", delivery: "🎉 Your order details",
    st_pending_payment: "Awaiting payment", st_submitted: "Receipt received, being checked", st_confirmed: "Payment confirmed, being prepared",
    st_delivered: "Delivered", st_rejected: "Rejected", st_cancelled: "Cancelled",
    cardT: "Pay by card", cardP: "You pay on Chargily's secure page and the order is confirmed automatically.", payEd: "EDAHABIA (Algérie Poste)", payCib: "CIB (bank card)",
    cardTest: "Test mode: no real money is charged.", cardChecking: "Checking your payment… this page updates by itself.", cardFailed: "The payment didn't go through. Try again or use another card.",
    cardGo: "Taking you to the payment page…", e_card_unavailable: "Card payment isn't available right now. Try again shortly or contact support.", e_card_disabled: "Card payment is turned off.",
    s1: "Order", s2: "Payment", s3: "Check", s4: "Delivery", wait: "Usually within 1-2 hours. This page updates by itself.",
    myEmpty: "No orders on this device yet.", needHelp: "Problem with this order?",
    supT: "Support center", supP: "A question or a problem with an account? We're here.", tgT: "Message us on Telegram", tgP: "Fastest: replies usually within minutes.",
    tgBtn: "Open Telegram", tkT: "Open a support ticket", tkP: "No Telegram? Write to us here and we answer on the same page.",
    contact: "Phone or email", subject: "Subject", message: "Describe the problem", orderCode: "Order number (if any)",
    openTk: "Send ticket", myTk: "My tickets", ticket: "Ticket", reply: "Write a message…", sendMsg: "Send",
    tk_open: "Waiting for reply", tk_answered: "Answered", tk_closed: "Closed", closedNote: "This ticket is closed. Open a new one if needed.",
    rights: "All rights reserved", shop: "Shop", help: "Help",
    tgOrder: "Order on Telegram", load: "Couldn't load the store. Try again shortly.",
    e_bad_name: "Enter your name.", e_bad_phone: "Invalid phone number.", e_input_required: "This field is required.",
    e_plan_unavailable: "This plan is not available right now.", e_bad_method: "Choose a payment method.",
    e_too_many_orders: "Too many orders. Try again in an hour.", e_file_required: "Choose the receipt photo.",
    e_file_too_large: "File too large (5 MB max).", e_bad_file_type: "Upload an image (JPG/PNG) or a PDF.",
    e_reference_required: "Reference is required for this method.", e_already_submitted: "Receipt already sent.",
    e_not_found: "Not found.", e_cannot_cancel: "This order can't be cancelled now.",
    e_admins_unreachable: "Couldn't send it right now. Try again shortly.", e_net: "Connection problem. Try again.",
    e_bad_contact: "Enter a valid phone or email.", e_bad_subject: "Enter a subject.", e_bad_message: "Describe the problem a bit more.",
    e_bad_order_code: "Invalid order number (e.g. W7K2M9QX).", e_too_many_tickets: "Too many tickets. Try again in an hour.",
    e_ticket_closed: "This ticket is closed.", e_too_many_messages: "Too many messages. Try again shortly.", e_server: "Something went wrong. Try again later.",
    e_catalog_not_ready: "The store is getting ready. Try again in a minute.",
    dirT: "Browse the store", trending: "Trending:", sortBy: "Sort", sPop: "Most popular", sLow: "Price: low to high", sHigh: "Price: high to low", sName: "Name",
    onlyOk: "In stock only", results: "{n} products", offers: "Offers", about: "Description", getIt: "How you get it", colPlan: "Plan", colSeller: "Seller",
    colDel: "Delivery", colPrice: "Price", verified: "Verified seller", within1h: "within 1-2h", nOffers: "{n} offers", buyRow: "Buy",
    g1: "Tap “Buy” and fill in your details; we get notified of your order.", g2: "Pay and send the payment proof (receipt photo).", g3: "Wait 1 to 2 hours while we confirm the payment.", g4: "Get the account on your order page.", gNote: "🛡️ If the account does not work, we replace it within 24 to 48 hours.", buySteps: "How to buy",
    allP: "All products",
    dvT: "Your delivery", dvLeft: "About {n} min left", dvSoon: "Almost there, just a moment…", dvNow: "Delivered ✓",
    dv1: "Payment received", dv1r: "Receipt received", dv2: "Checking the payment", dv3: "Preparing your account", dv4: "Final check", dv5: "Delivered",
  };
  const LANGS = {ar: AR, en: EN, fr: EN};
  const want = (params.get("lang") || (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code) || "ar").slice(0, 2);
  const lang = LANGS[want] ? want : "ar";
  const TX = LANGS[lang];
  const L = (k, v = {}) => String(TX[k] ?? AR[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n]);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  // ------------------------------------------------------------------ dom helpers
  const $ = (id) => document.getElementById(id);
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;  // only used with our own constant strings
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : String(k));
    return e;
  };
  const view = $("view");
  const toast = (text) => { const t = $("toast"); t.textContent = text; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2400); };
  const copyBtn = (value) => h("button", {class: "copy", type: "button", onclick: async () => {
    try { await navigator.clipboard.writeText(value); toast(L("copied")); } catch (_) { toast(value); } }}, L("copy"));

  // ------------------------------------------------------------------ brand tiles
  const BRANDS = [
    [/netflix/i, "#E50914", "#fff", "N", "netflix"], [/spotify/i, "#1DB954", "#06210f", "♫", "spotify"], [/chatgpt|openai/i, "#10A37F", "#fff", "✦", "openai"],
    [/telegram/i, "#229ED9", "#fff", "✈", "telegram"], [/snapchat/i, "#FFFC00", "#111", "👻", "snapchat"], [/crunchyroll/i, "#F47521", "#fff", "C", "crunchyroll"],
    [/prime/i, "#00A8E1", "#fff", "▶", "g-play"], [/notion/i, "#ffffff", "#111", "N", "notion"], [/capcut/i, "#111111", "#fff", "✂", "capcut"],
    [/canva/i, "#00C4CC", "#fff", "C", "g-design"], [/claude/i, "#D97757", "#fff", "✺", "claude"], [/nord/i, "#4687FF", "#fff", "N", "nordvpn"],
    [/duolingo/i, "#58CC02", "#fff", "🦉", "duolingo"], [/figma/i, "#A259FF", "#fff", "F", "figma"], [/free ?fire/i, "#F2A900", "#111", "🔥", "g-flame"],
    [/pubg/i, "#F2A900", "#111", "UC", "pubg"], [/call of duty|cod/i, "#1b1b1b", "#fff", "CP", "activision"], [/efootball/i, "#0033A0", "#fff", "⚽", "konami"],
    [/google play/i, "#01875F", "#fff", "▶", "googleplay"], [/app store|itunes/i, "#0D96F6", "#fff", "", "appstore"], [/playstation/i, "#003791", "#fff", "PS", "playstation"],
    [/steam/i, "#2A475E", "#fff", "S", "steam"], [/manus/i, "#222", "#fff", "M", "manus"], [/runway/i, "#111", "#fff", "R", "runway"], [/replit/i, "#F26207", "#fff", "R", "replit"],
    [/gemini/i, "#1C69FF", "#fff", "G", "gemini"], [/grok/i, "#111", "#fff", "X", "grok"], [/copilot/i, "#111", "#fff", "C", "githubcopilot"],
    [/lovable/i, "#F0386B", "#fff", "♥", "lovable"], [/bolt/i, "#111", "#fff", "b", "g-bolt"], [/eleven ?labs/i, "#111", "#fff", "11", "elevenlabs"],
    [/heygen/i, "#7559FF", "#fff", "H", "g-avatar"], [/gamma/i, "#6C4CF1", "#fff", "G", "g-slides"], [/beautiful/i, "#2D2D7F", "#fff", "B"],
    [/wispr/i, "#1a1a1a", "#fff", "W"], [/n8n/i, "#EA4B71", "#fff", "n", "n8n"], [/warp/i, "#01A4FF", "#fff", "W", "warp"],
    [/youtube/i, "#FF0000", "#fff", "▶", "youtube"], [/disney/i, "#113CCF", "#fff", "D", "g-sparkle"], [/shahid/i, "#1BB76E", "#fff", "S", "g-tv"],
    [/coursera/i, "#0056D2", "#fff", "C", "coursera"], [/udemy/i, "#A435F0", "#fff", "U", "udemy"], [/linkedin/i, "#0A66C2", "#fff", "in"],
    [/open english/i, "#F15A29", "#fff", "E"], [/microsoft|office/i, "#0078D4", "#fff", "M", "microsoft"], [/adobe/i, "#FA0F00", "#fff", "A", "adobe"],
    [/google/i, "#4285F4", "#fff", "G", "google"], [/picsart/i, "#C209C1", "#fff", "P", "picsart"], [/ilovepdf/i, "#E5322D", "#fff", "♥", "ilovepdf"],
    [/quillbot/i, "#499557", "#fff", "Q"], [/zoom/i, "#0B5CFF", "#fff", "Z", "zoom"], [/jetbrains/i, "#000", "#fff", "JB", "jetbrains"],
    [/autodesk/i, "#0696D7", "#fff", "A", "autodesk"], [/corel/i, "#3DA53B", "#fff", "C", "coreldraw"],
  ];
  function brandOf(name) {
    for (const [re, bg, fg, mark, icon] of BRANDS) if (re.test(name)) return {bg, fg, mark: mark || [...name][0], icon};
    const pal = ["#e5484d", "#3e63dd", "#8e4ec6", "#12a594", "#f76b15", "#d6409f"];
    return {bg: pal[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % pal.length], fg: "#fff", mark: [...name.trim()][0] || "?"};
  }
  const tile = (name, cls = "") => { const b = brandOf(name);
    const t = h("span", {class: "tile " + cls}, b.icon ? h("i", {class: "ico", style: `--ico:url("icons/${b.icon}.svg")`, "aria-hidden": "true"}) : b.mark);
    t.style.background = b.bg; t.style.color = b.fg; return t; };
  const artBg = (name) => { const b = brandOf(name);
    return `radial-gradient(70% 110% at 50% 45%, color-mix(in srgb, ${b.bg} 55%, transparent), transparent 75%), linear-gradient(160deg, color-mix(in srgb, ${b.bg} 22%, #0f2042), #0b1731)`; };

  // ------------------------------------------------------------------ data
  let data = null;
  const money = (v) => Number(v).toLocaleString("en-US", {maximumFractionDigits: 2}) + " " + ((data && data.currency) || "DZD");
  const moneyEl = (v, cls) => h("bdi", {class: cls || "", dir: "ltr"}, money(v));
  const dur = (d) => !d ? L("life") : d % 365 === 0 ? L("y", {n: d / 365}) : d % 30 === 0 ? L("m", {n: d / 30}) : L("d", {n: d});
  const products = () => data.categories.flatMap((c) => c.products.map((p) => Object.assign({cat: c}, p)));
  const available = (p) => p.plans.some((x) => x.ok);
  const minPrice = (p) => { const ok = p.plans.filter((x) => x.ok); const src = ok.length ? ok : p.plans; return Math.min(...src.map((x) => Number(x.price))); };
  const norm = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[ً-ٟ̀-ͯ]/g, "").trim();
  const webShop = () => (!inTelegram || (data && data.cloud)) && API && data && (data.methods || []).length > 0;
  const supportUrl = () => data && (data.support ? `https://t.me/${data.support}` : data.bot ? `https://t.me/${data.bot}` : null);

  async function api(path, opts = {}) {
    let r;
    try { r = await fetch(API + path, opts); } catch (_) { throw new Error("e_net"); }
    const body = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error("e_" + (body.error || "server")); e.detail = body.detail; throw e; }
    return body;
  }
  const errText = (e) => { const k = e && e.message; return TX[k] || AR[k] ? L(k) : L("e_server"); };

  // local memory of this device's orders / tickets
  const store = (key) => ({
    all() { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) { return []; } },
    put(item) { const l = this.all().filter((x) => x.code !== item.code); l.unshift(item);
      try { localStorage.setItem(key, JSON.stringify(l.slice(0, 40))); } catch (_) {} renderNav(); },
    token(code) { return (this.all().find((x) => x.code === code) || {}).token; },
  });
  const ORD = store("hm_orders_v1"), TKS = store("hm_tickets_v1");

  // ------------------------------------------------------------------ layout chrome
  function renderNav() {
    const r = location.hash || "#/";
    const n = ORD.all().length;
    const items = [["#/", "🏠", L("home")], ["#/all", "🗂️", L("cats")], ["#/orders", "🧾", L("orders"), n], ["#/support", "💬", L("support")]];
    const on = (href) => href === "#/" ? r === "#/" || r === "#" || r === "" : r.startsWith(href) ||
      (href === "#/orders" && r.startsWith("#/o/")) || (href === "#/support" && r.startsWith("#/t/")) ||
      (href === "#/all" && (r.startsWith("#/c/") || r.startsWith("#/p/")));
    $("hnav").replaceChildren(...items.map(([href, , label, badge]) =>
      h("a", {href, class: on(href) ? "on" : ""}, label, badge ? h("span", {class: "badge"}, badge) : null)));
    $("tabbar").replaceChildren(...items.map(([href, icon, label, badge]) =>
      h("a", {href, class: on(href) ? "on" : ""}, h("span", {}, icon), h("span", {}, label, badge ? h("span", {class: "badge"}, badge) : null))));
  }

  function renderWa() {
    const url = waUrl(); let b = document.getElementById("wa-fab");
    if (!url || inTelegram) { if (b) b.remove(); return; }
    if (!b) { b = h("a", {id: "wa-fab", class: "wa-fab", target: "_blank", rel: "noopener", "aria-label": L("waChat"), title: L("waChat")},
      h("span", {"aria-hidden": "true", html: '<svg viewBox="0 0 24 24" width="28" height="28"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2l-.4-.2z"/></svg>'})); document.body.append(b); }
    b.href = url;
  }

  function renderFooter() {
    const sup = supportUrl();
    $("ftr").replaceChildren(h("div", {class: "wrap"},
      h("div", {class: "cols"},
        h("div", {}, h("h4", {}, (data && data.brand) || "H&M Store"), h("p", {}, L("heroP"))),
        h("div", {}, h("h4", {}, L("shop")), h("a", {href: "#/all"}, L("all")),
          ...((data && data.categories) || []).slice(0, 4).map((c) => h("a", {href: `#/c/${c.id}`}, `${c.emoji} ${c.name}`))),
        h("div", {}, h("h4", {}, L("help")), h("a", {href: "#/support"}, L("support")), h("a", {href: "#/orders"}, L("orders")),
          sup ? h("a", {href: sup, target: "_blank", rel: "noopener"}, "Telegram") : null,
          waUrl() ? h("a", {href: waUrl(), target: "_blank", rel: "noopener"}, "WhatsApp") : null),
        h("div", {}, h("h4", {}, L("info")), h("a", {href: "#/policy"}, L("policyT")))),
      h("p", {class: "center", style: "margin-top:18px"}, `© ${new Date().getFullYear()} ${(data && data.brand) || "H&M Store"} — ${L("rights")}`)));
  }

  // ------------------------------------------------------------------ components
  function productCard(p, hot) {
    const art = h("div", {class: "art"}, tile(p.name));
    art.style.background = artBg(p.name);
    if (hot && available(p)) art.append(h("span", {class: "tag hot"}, "🔥 " + L("hotTag")));
    else if (!p.plans.length) art.append(h("span", {class: "tag"}, L("soon")));
    else if (!available(p)) art.append(h("span", {class: "tag"}, L("out")));
    else if (p.plans.some((x) => x.old)) art.append(h("span", {class: "tag hot"}, L("deal")));
    return h("a", {class: "card", href: `#/p/${p.id}`}, art,
      h("div", {class: "body"}, h("div", {class: "name"}, p.name), h("div", {class: "sub"}, `${p.cat.emoji} ${p.cat.name}`),
        p.plans.length ? h("div", {class: "foot"}, h("div", {}, h("div", {class: "from"}, L("from")), h("div", {class: "price"}, moneyEl(minPrice(p)))),
          h("span", {class: "fast"}, L("fast")))
          : h("div", {class: "foot"}, h("div", {}, h("div", {class: "from"}, L("price")), h("div", {class: "price soon"}, L(p.soon ? "soon" : "ask"))), h("span", {class: "fast"}, p.soon ? "⏳" : "💬"))));
  }
  const grid = (items) => items.length ? h("div", {class: "grid"}, items.map(productCard)) : h("p", {class: "empty"}, L("none"));
  const secHead = (title, link) => h("div", {class: "sec-h"}, h("h2", {}, title), link ? h("a", {href: link}, L("seeAll") + " ›") : null);
  const wrap = (...kids) => h("div", {class: "wrap"}, ...kids);

  const waUrl = () => { const n = String(window.WHATSAPP || "").replace(/\D/g, ""); return n ? `https://wa.me/${n}` : null; };
  function pagePolicy() {
    const sup = supportUrl(), wa = waUrl();
    return wrap(h("div", {class: "crumbs"}, h("a", {href: "#/"}, L("home")), "›", L("policyT")),
      h("section", {class: "section doc"}, h("h1", {}, L("policyT")),
        h("div", {class: "doc-list"}, [1, 2, 3, 4, 5].map((i) => h("div", {class: "box"}, h("h3", {}, L("pl" + i)), h("p", {}, L("pl" + i + "s"))))),
        h("p", {class: "muted"}, L("plNote")),
        h("div", {class: "doc-cta"}, h("a", {class: "btn", href: "#/support"}, "🎫 " + L("tkT")),
          wa ? h("a", {class: "btn ghost", href: wa, target: "_blank", rel: "noopener"}, "WhatsApp") : null,
          sup ? h("a", {class: "btn ghost", href: sup, target: "_blank", rel: "noopener"}, "Telegram") : null)));
  }

  function howSection() {
    return h("section", {class: "section", id: "how"}, secHead(L("howT")),
      h("div", {class: "how"}, ...[["h1", "h1s"], ["h2", "h2s"], ["h3", "h3s"], ["h4", "h4s"]].map(([a, b]) => h("div", {}, h("b", {}, L(a)), h("small", {}, L(b))))));
  }
  function paySection() {
    const ms = (data.methods || []).length ? data.methods : [{emoji: "🏦", name: "BaridiMob"}, {emoji: "🟡", name: "Binance"}];
    return h("section", {class: "section"}, secHead(L("payT")),
      h("div", {class: "pays"}, ms.map((m) => h("div", {class: "pay"}, h("span", {class: "pay-e", "aria-hidden": "true"}, m.emoji || "💳"), h("bdi", {}, m.name)))));
  }
  function faqSection() {
    return h("section", {class: "section faq"}, secHead(L("faqT")),
      ...[1, 2, 3, 4].map((i) => h("details", {}, h("summary", {}, L("q" + i)), h("p", {}, L("a" + i)))));
  }

  // ------------------------------------------------------------------ directory (G2G-style compact list)
  let sortMode = "pop", onlyOk = false;
  function dirItem(p) {
    const ok = available(p);
    return h("a", {class: "di" + (ok ? "" : " di-off"), href: `#/p/${p.id}`},
      tile(p.name, "di-tile"),
      h("span", {class: "di-main"}, h("b", {class: "di-name"}, p.name), h("small", {class: "di-cat"}, p.cat.name)),
      h("span", {class: "di-side"}, p.plans.length
        ? [h("small", {}, L("from")), moneyEl(minPrice(p), "di-price")]
        : [h("span", {class: "di-ask"}, p.soon ? "⏳ " + L("soon") : "💬 " + L("ask"))]));
  }
  const dir = (items) => items.length ? h("div", {class: "dir"}, items.map(dirItem)) : h("p", {class: "empty"}, L("none"));
  function sorted(items) {
    const a = items.slice();
    const priced = (p) => p.plans.length ? minPrice(p) : Infinity;
    if (sortMode === "low") a.sort((x, y) => priced(x) - priced(y));
    else if (sortMode === "high") a.sort((x, y) => (y.plans.length ? minPrice(y) : -1) - (x.plans.length ? minPrice(x) : -1));
    else if (sortMode === "name") a.sort((x, y) => x.name.localeCompare(y.name));
    else a.sort((x, y) => Number(available(y)) - Number(available(x)) || Number(!!y.featured) - Number(!!x.featured));
    return a;
  }
  function popularList(ps) {
    const ok = sorted(ps.filter(available));
    return (ok.length ? ok : ps).slice(0, 18);
  }

  // ------------------------------------------------------------------ pages
  function pageHome() {
    const ps = products();
    // logo wall: every brand we sell, in four drifting rows
    const seen = new Set(), brands = ps.filter((p) => { const k = brandOf(p.name).bg + brandOf(p.name).mark; return !seen.has(k) && seen.add(k); });
    const rows = [0, 1, 2, 3].map((r) => { const part = brands.filter((_, i) => i % 4 === r); const set = part.concat(part).concat(part);
      return h("div", {class: "wall-row"}, set.map((p) => h("a", {href: `#/p/${p.id}`, tabindex: "-1", title: p.name}, tile(p.name)))); });
    const heroLogos = h("div", {class: "hero-wall", "aria-hidden": "true"}, h("div", {class: "wall-tilt"}, rows));
    // big search, G2G-style: typing here is the same as typing in the header search
    const big = h("input", {type: "search", autocomplete: "off", placeholder: L("search"), "aria-label": L("search")});
    const go = () => { $("q").value = big.value; location.hash = "#/all"; };
    big.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
    const trending = popularList(ps).slice(0, 5).map((p) => h("a", {class: "tr", href: `#/p/${p.id}`}, p.name));
    // tabbed directory: popular + one tab per category
    // only products that can be bought right now on the home page; the rest stay in their category page
    const okOr = (list) => { const ok = list.filter(available); return ok.length ? ok : list; };
    const picks = sorted(ps.filter(available)).slice(0, 6);
    const tabs = [{id: "pop", name: L("popular"), items: () => popularList(ps)}]
      .concat(data.categories.map((c) => ({id: c.id, name: c.name, emoji: c.emoji, items: () => sorted(okOr(ps.filter((p) => p.cat.id === c.id)))})))
      .filter((t) => t.id === "pop" || t.items().length);
    const body = h("div", {});
    const bar = h("div", {class: "dtabs", role: "tablist"});
    const pick = (t) => {
      bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.id === String(t.id))));
      const more = t.id === "pop" ? "#/all" : `#/c/${t.id}`;
      body.replaceChildren(dir(t.items()), h("a", {class: "btn ghost dmore", href: more}, L("seeAll") + " ›"));
    };
    tabs.forEach((t) => bar.append(h("button", {type: "button", role: "tab", "data-id": t.id, onclick: () => pick(t)},
      t.emoji ? h("span", {"aria-hidden": "true"}, t.emoji) : null, t.name,
      t.id !== "pop" ? h("small", {}, String(t.items().length)) : null)));
    if (!tabs[0].items().length) tabs.shift();
    pick(tabs[0]);
    return wrap(
      h("section", {class: "hero"}, h("div", {class: "hero-copy"}, h("span", {class: "hero-count"}, L("products", {n: ps.length})),
        h("h1", {}, L("heroT")), h("p", {}, L("heroP")),
        h("div", {class: "bigsearch"}, h("span", {"aria-hidden": "true"}, "🔎"), big, h("button", {class: "btn", type: "button", onclick: go}, L("browse"))),
        trending.length ? h("div", {class: "trending"}, h("small", {}, L("trending")), trending) : null),
        heroLogos),
      h("div", {class: "trust"}, ...[["⚡", "t1"], ["💳", "t2"], ["🛡️", "t3"], ["💬", "t4"]].map(([e, k]) =>
        h("div", {}, h("span", {}, e), h("div", {}, h("b", {}, L(k)), h("small", {}, L(k + "s")))))),
      picks.length ? h("section", {class: "section picks"}, secHead("🔥 " + L("popular"), "#/all"), h("div", {class: "grid"}, picks.map((p, i) => productCard(p, i < 3)))) : null,
      h("section", {class: "section"}, secHead(L("dirT")), bar, body),
      howSection(), paySection(), faqSection());
  }

  function pageList(catId) {
    const cat = catId ? data.categories.find((c) => String(c.id) === String(catId)) : null;
    const q = norm($("q").value || "");
    let items = products();
    if (cat) items = items.filter((p) => p.cat.id === cat.id);
    if (q) items = items.filter((p) => norm(p.name).includes(q) || norm(p.cat.name).includes(q));
    if (onlyOk) items = items.filter(available);
    items = sorted(items);
    const title = cat ? `${cat.emoji} ${cat.name}` : L("allP");
    const side = h("aside", {class: "lside"},
      h("h3", {}, L("cats")),
      h("a", {class: "lcat" + (cat ? "" : " on"), href: "#/all"}, h("span", {}, L("allP")), h("small", {}, String(products().length))),
      data.categories.map((c) => h("a", {class: "lcat" + (cat && cat.id === c.id ? " on" : ""), href: `#/c/${c.id}`},
        h("span", {}, `${c.emoji} ${c.name}`), h("small", {}, String(c.products.length)))));
    const chips = h("div", {class: "chips lchips"}, h("a", {class: "chip" + (cat ? "" : " on"), href: "#/all"}, L("allP")),
      data.categories.map((c) => h("a", {class: "chip" + (cat && cat.id === c.id ? " on" : ""), href: `#/c/${c.id}`}, `${c.emoji} ${c.name}`)));
    const sel = h("select", {"aria-label": L("sortBy"), onchange: (e) => { sortMode = e.target.value; route(true); }},
      [["pop", "sPop"], ["low", "sLow"], ["high", "sHigh"], ["name", "sName"]].map(([v, k]) => h("option", {value: v, selected: sortMode === v}, L(k))));
    const tog = h("label", {class: "tog"}, h("input", {type: "checkbox", checked: onlyOk, onchange: (e) => { onlyOk = e.target.checked; route(true); }}), L("onlyOk"));
    return wrap(h("div", {class: "crumbs"}, h("a", {href: "#/"}, L("home")), "›", title),
      h("div", {class: "lst"}, side,
        h("section", {class: "lmain"},
          h("div", {class: "ltop"}, h("h2", {}, title), h("span", {class: "muted"}, L("results", {n: items.length}))),
          chips,
          h("div", {class: "ltools"}, tog, h("label", {class: "lsort"}, h("span", {class: "muted"}, L("sortBy")), sel)),
          dir(items))));
  }

  function pageProduct(id) {
    const p = products().find((x) => String(x.id) === String(id));
    if (!p) return wrap(h("p", {class: "empty"}, L("e_not_found")));
    const brand = (data && data.brand) || "H&M Store";
    let order = "low";
    const rowsBox = h("div", {class: "offers", role: "table"});
    const drawRows = () => {
      const pls = p.plans.slice().sort((a, b) => order === "low" ? a.price - b.price : order === "high" ? b.price - a.price : 0);
      rowsBox.replaceChildren(
        h("div", {class: "orow ohead", role: "row"}, ...["colPlan", "colSeller", "colDel", "colPrice", ""].map((k) => h("span", {role: "columnheader"}, k ? L(k) : ""))),
        ...pls.map((pl) => h("div", {class: "orow" + (pl.ok ? "" : " off"), role: "row"},
          h("span", {class: "oplan", role: "cell"}, h("b", {}, pl.name), h("small", {}, pl.ok ? dur(pl.days) : L("out"))),
          h("span", {class: "oseller", role: "cell"}, h("img", {src: "logo.svg?v=1", alt: "", width: "32", height: "32"}), h("span", {}, h("b", {}, brand), h("small", {}, "✓ " + L("verified")))),
          h("span", {class: "odel", role: "cell"}, "⚡ " + L("within1h")),
          h("span", {class: "oprice", role: "cell"}, pl.old ? moneyEl(pl.old, "old") : null, moneyEl(pl.price)),
          h("span", {class: "obuy", role: "cell"}, h("button", {class: "btn", type: "button", disabled: !pl.ok, onclick: () => startOrder(p, pl)},
            webShop() || inTelegram ? L("buyRow") : L("tgOrder"))))));
    };
    const ask = h("div", {class: "box"}, h("p", {class: "muted", style: "margin:0 0 12px"}, L(p.soon ? "soonTxt" : "noplans")),
      supportUrl() ? h("a", {class: "btn tg block", href: supportUrl(), target: "_blank", rel: "noopener"}, L("askTg")) : null,
      h("a", {class: "btn ghost block", style: "margin-top:8px", href: "#/support"}, "🎫 " + L("tkT")));
    const sel = h("select", {"aria-label": L("sortBy"), onchange: (e) => { order = e.target.value; drawRows(); }},
      [["low", "sLow"], ["high", "sHigh"]].map(([v, k]) => h("option", {value: v}, L(k))));
    const panels = {
      offers: p.plans.length ? h("div", {}, h("div", {class: "otools"}, h("span", {class: "muted"}, L("nOffers", {n: p.plans.length})),
        h("label", {class: "lsort"}, h("span", {class: "muted"}, L("sortBy")), sel)), rowsBox) : ask,
      about: h("div", {class: "box"}, p.desc ? h("p", {class: "desc", dir: "auto"}, p.desc) : null,
        h("ul", {class: "perks"}, ["perk1", "perk2", "perk3"].map((k) => h("li", {}, h("span", {"aria-hidden": "true"}, "✅"), L(k))))),
    };
    const panelBox = h("div", {class: "ppanel"});
    const tabs = h("div", {class: "ptabs", role: "tablist"});
    const show = (k) => { tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k))); panelBox.replaceChildren(panels[k]); };
    [["offers", p.plans.length ? `${L("offers")} (${p.plans.length})` : L("offers")], ["about", L("about")]].forEach(([k, label]) =>
      tabs.append(h("button", {type: "button", role: "tab", "data-k": k, onclick: () => show(k)}, label)));
    if (p.plans.length) drawRows();
    show("offers");
    const cheapest = p.plans.filter((x) => x.ok).sort((a, b) => a.price - b.price)[0];
    const sticky = cheapest ? h("div", {class: "sbuy"},
      h("div", {class: "sbuy-in"}, h("span", {}, h("small", {}, L("from")), moneyEl(cheapest.price)),
        h("button", {class: "btn", type: "button", onclick: () => { show("offers"); tabs.scrollIntoView({behavior: "smooth", block: "start"}); }}, L("pickOffer")))) : null;
    const art = h("div", {class: "ph-art"}, tile(p.name)); art.style.background = artBg(p.name);
    return wrap(
      h("div", {class: "crumbs"}, h("a", {href: "#/"}, L("home")), "›", h("a", {href: `#/c/${p.cat.id}`}, `${p.cat.emoji} ${p.cat.name}`), "›", h("bdi", {}, p.name)),
      h("div", {class: "ph"}, art,
        h("div", {class: "ph-info"}, h("h1", {}, p.name),
          h("div", {class: "badges"}, h("span", {class: "badge-s ok"}, p.soon ? "⏳ " + L("soon") : L("fast")), h("span", {class: "badge-s"}, `${p.cat.emoji} ${p.cat.name}`),
            h("span", {class: "badge-s"}, "🛡️ " + L("t3"))),
          p.plans.length ? h("div", {class: "ph-from"}, h("small", {}, L("from")), moneyEl(minPrice(p))) : null)),
      tabs, panelBox,
      p.soon ? null : h("section", {class: "buysteps"}, h("h3", {}, L("buySteps")),
        h("ol", {class: "gsteps"}, ["g1", "g2", "g3", "g4"].map((k) => h("li", {}, L(k)))),
        h("p", {class: "doc-tip"}, L("gNote"))),
      sticky);
  }

  function startOrder(p, pl) {
    if (webShop()) { location.hash = `#/checkout/${pl.id}`; return; }
    const link = data.bot ? `https://t.me/${data.bot}?start=plan_${pl.id}` : null;
    if (inTelegram) {
      if (!(tg.initDataUnsafe && tg.initDataUnsafe.query_id)) { tg.sendData(JSON.stringify({a: "order", plan: pl.id})); return; }
      if (link) { tg.openTelegramLink(link); tg.close(); }
      return;
    }
    if (link) window.open(link, "_blank", "noopener");
  }

  function field(label, input) { return h("label", {class: "field"}, h("span", {class: "flabel"}, label), input); }
  const errBox = () => h("p", {class: "err", hidden: true});
  const showErr = (box, text) => { box.textContent = text; box.hidden = false; box.scrollIntoView({block: "nearest", behavior: "smooth"}); };

  function pageCheckout(planId) {
    const hit = products().flatMap((p) => p.plans.map((pl) => [p, pl])).find(([, pl]) => String(pl.id) === String(planId));
    if (!hit || !webShop()) return wrap(h("p", {class: "empty"}, L("e_plan_unavailable")));
    const [p, pl] = hit;
    const name = h("input", {type: "text", autocomplete: "name", maxlength: 64});
    const phone = h("input", {type: "tel", autocomplete: "tel", inputmode: "tel", maxlength: 20, placeholder: "05XX XX XX XX", dir: "ltr"});
    const extra = p.input ? h("input", {type: "text", maxlength: 64, dir: "ltr"}) : null;
    const hp = h("input", {type: "text", class: "hp", tabindex: "-1", autocomplete: "off", "aria-hidden": "true"});
    let method = data.methods.length === 1 ? data.methods[0] : null;
    const mbox = h("div", {class: "plans"}, data.methods.map((m) => h("button", {class: "plan", type: "button", role: "radio",
      "aria-checked": String(method === m), onclick: (e) => { method = m; mbox.querySelectorAll(".plan").forEach((x) => x.setAttribute("aria-checked", String(x === e.currentTarget))); }},
      h("span", {class: "dot"}), h("span", {class: "pm"}, h("b", {}, `${m.emoji || "💳"} ${m.name}`)))));
    const err = errBox();
    const go = h("button", {class: "btn block", type: "submit"}, L("next"));
    const form = h("form", {class: "form", novalidate: true, onsubmit: async (ev) => {
      ev.preventDefault(); err.hidden = true;
      if (name.value.trim().length < 2) return showErr(err, L("e_bad_name"));
      if (phone.value.replace(/\D/g, "").length < 8) return showErr(err, L("e_bad_phone"));
      if (extra && !extra.value.trim()) return showErr(err, L("e_input_required"));
      if (!method) return showErr(err, L("e_bad_method"));
      go.disabled = true;
      try {
        const o = await api("/api/orders", {method: "POST", headers: {"content-type": "application/json"},
          body: JSON.stringify({plan: pl.id, method: method.code, name: name.value, phone: phone.value, input: extra ? extra.value : undefined, hp: hp.value,
            tg: inTelegram && tg.initData ? tg.initData : undefined})});
        ORD.put({code: o.code, token: o.token, product: o.product, plan: o.plan, amount: o.amount, at: Date.now()});
        location.hash = `#/o/${o.code}`;
      } catch (e) { showErr(err, errText(e)); go.disabled = false; }
    }}, field(L("name"), name), field(L("phone"), phone), extra ? field(p.input, extra) : null, hp,
      h("span", {class: "flabel"}, L("method")), mbox, err, go);
    return h("div", {class: "wrap"}, h("div", {class: "narrow"},
      h("div", {class: "page-h"}, h("h1", {}, L("checkout"))),
      h("div", {class: "box summary"}, tile(p.name), h("div", {class: "meta"}, h("b", {}, p.name), h("small", {}, `${pl.name} • ${dur(pl.days)}`)),
        h("span", {class: "amt"}, moneyEl(pl.price))),
      h("div", {class: "box"}, form)));
  }

  let poll = null, tick = null;
  async function pageOrder(code, token, qs) {
    if (token && !ORD.token(code)) ORD.put({code, token, product: code, plan: "", amount: "0", at: Date.now()});
    token = token || ORD.token(code);
    // opened from the bot on a device that has no secret link: Telegram's signature identifies the customer
    const viaTg = !token && inTelegram && !!tg.initData;
    if (viaTg) token = "tg:" + tg.initData;
    if (!token) return pageOrders();
    let o;
    try { o = await api(`/api/orders/${encodeURIComponent(code)}`, {headers: {"x-order-token": token}}); }
    catch (e) { return wrap(h("div", {class: "narrow"}, h("p", {class: "err"}, errText(e)))); }
    if (!viaTg) ORD.put({code: o.code, token, product: o.product, plan: o.plan, amount: o.amount, status: o.status, at: Date.now()});
    const STEPS = {pending_payment: 1, submitted: 2, confirmed: 3, delivered: 4};
    const n = STEPS[o.status] || 0;
    const parts = [
      h("div", {class: "page-h"}, h("h1", {}, `${L("order")} `, h("bdi", {}, o.code))),
      h("div", {class: "box summary"}, tile(o.product), h("div", {class: "meta"}, h("b", {}, o.product), h("small", {}, o.plan)),
        h("span", {class: "amt"}, moneyEl(o.amount), o.alt_amount ? h("div", {class: "muted", style: "font-size:12px;text-align:end"}, h("bdi", {dir: "ltr"}, `≈ ${o.alt_amount} ${o.alt_currency}`)) : null)),
      n ? h("ol", {class: "steps"}, ["s1", "s2", "s3", "s4"].map((k, i) => h("li", {class: i < n - (o.status === "delivered" ? 0 : 1) ? "done" : i === n - 1 ? "now" : ""}, L(k)))) : null,
      h("p", {class: "status st-" + o.status}, L("st_" + o.status)),
    ];
    const back = qs && qs.get("paid");
    if (o.status === "pending_payment" && o.method_info && o.method_info.card) {
      if (back === "1") parts.push(h("p", {class: "muted center"}, L("cardChecking")));
      else { if (back === "0") parts.push(h("p", {class: "err"}, L("cardFailed"))); parts.push(cardBox(o, token)); }
    } else if (o.status === "pending_payment" && o.method_info) parts.push(payBox(o, token));
    if (o.status === "submitted" || o.status === "confirmed" || o.status === "delivered") parts.push(deliveryBar(o));
    if (o.status === "rejected" && o.note) parts.push(h("div", {class: "box"}, o.note));
    if (o.status === "delivered" && o.delivery) parts.push(h("div", {class: "box delivery"}, h("h3", {}, L("delivery")), h("pre", {}, o.delivery), h("div", {style: "height:10px"}), copyBtn(o.delivery)));
    const url = `${location.origin}${location.pathname}#/o/${o.code}.${token}`;
    if (!viaTg) parts.push(h("div", {class: "box"}, h("b", {}, L("link")), h("p", {class: "muted", style: "margin:6px 0 10px"}, L("linkHint")), copyBtn(url)));
    const actions = h("div", {class: "row"}, h("a", {class: "btn ghost", href: `#/support?order=${o.code}`}, "💬 " + L("needHelp")));
    if (o.status === "pending_payment") actions.append(h("button", {class: "btn ghost", type: "button", onclick: async () => {
      if (!confirm(L("cancelSure"))) return;
      try { await api(`/api/orders/${o.code}/cancel`, {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({token})}); route(); }
      catch (e) { toast(errText(e)); } }}, L("cancel")));
    parts.push(actions);
    if (o.status === "submitted" || o.status === "confirmed") poll = setInterval(() => route(true), 20000);
    else if (o.status === "pending_payment" && back === "1") poll = setInterval(() => route(true), 5000);
    return h("div", {class: "wrap"}, h("div", {class: "narrow"}, parts));
  }

  // GG-style delivery tracker: fills little by little over the promised 1-2 hours, stage by stage.
  // Time comes from the server (paid_at / now) so a wrong phone clock can't jump it.
  const DV_MIN = 120, DV_STAGES = [[0, "dv1"], [10, "dv2"], [30, "dv3"], [90, "dv4"]];
  function deliveryBar(o) {
    const done = o.status === "delivered";
    const start = Date.parse(o.paid_at || o.updated_at || o.created_at);
    const skew = o.now ? Date.parse(o.now) - Date.now() : 0;
    const fill = h("span", {class: "dv-fill"});
    const pct = h("b", {class: "dv-pct"});
    const left = h("small", {class: "dv-left"});
    const list = h("ol", {class: "dv-list"}, DV_STAGES.map(([, k], i) => h("li", {}, L(i === 0 && o.receipt ? "dv1r" : k))), h("li", {}, L("dv5")));
    const draw = () => {
      const mins = Math.max(0, (Date.now() + skew - start) / 60000);
      // eases toward 95% across the two hours and waits there until we really deliver
      const p = done ? 100 : Math.min(95, Math.round(95 * (1 - Math.pow(1 - Math.min(mins, DV_MIN) / DV_MIN, 1.6))));
      fill.style.width = p + "%";
      pct.textContent = p + "%";
      const rest = Math.ceil(DV_MIN - mins);
      left.textContent = done ? L("dvNow") : rest > 1 ? L("dvLeft", {n: rest}) : L("dvSoon");
      let stage = 0;
      DV_STAGES.forEach(([at], i) => { if (mins >= at) stage = i; });
      if (done) stage = DV_STAGES.length;
      [...list.children].forEach((li, i) => { li.className = i < stage ? "done" : i === stage ? (done ? "done" : "now") : ""; });
    };
    draw();
    if (!done) tick = setInterval(draw, 1000);
    return h("div", {class: "box dv" + (done ? " dv-done" : "")},
      h("div", {class: "dv-top"}, h("h3", {}, "🚚 " + L("dvT")), pct),
      h("div", {class: "dv-bar", role: "progressbar", "aria-label": L("dvT")}, fill),
      left, list);
  }

  function cardBox(o, token) {
    const m = o.method_info;
    const err = errBox();
    const btns = [["edahabia", L("payEd")], ["cib", L("payCib")]].map(([via, label]) => h("button", {class: "btn block", type: "button", onclick: async (e) => {
      err.hidden = true; btns.forEach((b) => { b.disabled = true; }); e.currentTarget.textContent = L("cardGo");
      try { const r = await api(`/api/orders/${o.code}/pay`, {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({token, via})});
        location.href = r.url; }
      catch (ex) { showErr(err, errText(ex) + (m.test && ex.detail ? ` (${ex.detail})` : "")); btns.forEach((b, i) => { b.disabled = false; b.textContent = i ? L("payCib") : L("payEd"); }); }
    }}, "💳 " + label));
    btns[1].classList.add("ghost");
    return h("div", {class: "box"}, h("h3", {}, `💳 ${L("cardT")}`), h("p", {class: "muted", style: "margin:0 0 12px"}, L("cardP")),
      h("div", {class: "drow"}, h("span", {class: "dlabel"}, L("total")), moneyEl(o.amount, "dval")),
      m.test ? h("p", {class: "err", style: "margin-top:10px"}, L("cardTest")) : null,
      h("div", {style: "height:12px"}), h("div", {class: "form"}, btns), err);
  }

  function payBox(o, token) {
    const m = o.method_info;
    const rows = [h("div", {class: "drow"}, h("span", {class: "dlabel"}, L("total")), moneyEl(o.amount, "dval"),
      o.alt_amount ? h("bdi", {class: "dval", dir: "ltr"}, `${o.alt_amount} ${o.alt_currency}`) : null, copyBtn(o.alt_amount || String(o.amount)))];
    (m.details || []).forEach((d) => rows.push(h("div", {class: "drow"}, h("span", {class: "dlabel"}, d.label), h("bdi", {class: "dval", dir: "ltr"}, d.value), d.copy ? copyBtn(d.value) : null)));
    const file = h("input", {type: "file", accept: "image/jpeg,image/png,image/webp,image/heic,application/pdf"});
    const ref = h("input", {type: "text", maxlength: 128, dir: "ltr"});
    const err = errBox();
    const send = h("button", {class: "btn block", type: "submit"}, L("send"));
    const form = h("form", {class: "form", novalidate: true, onsubmit: async (ev) => {
      ev.preventDefault(); err.hidden = true;
      const f = file.files && file.files[0];
      if (!f) return showErr(err, L("e_file_required"));
      if (f.size > 5 * 1024 * 1024) return showErr(err, L("e_file_too_large"));
      if (m.ref === "required" && !ref.value.trim()) return showErr(err, L("e_reference_required"));
      const fd = new FormData(); fd.append("token", token); fd.append("reference", ref.value.trim()); fd.append("file", f);
      send.disabled = true; send.textContent = L("sending");
      try { await api(`/api/orders/${o.code}/receipt`, {method: "POST", body: fd}); route(); }
      catch (e) { showErr(err, errText(e)); send.disabled = false; send.textContent = L("send"); }
    }}, field(L("receipt"), file), field(`${L("reference")} ${m.ref === "required" ? L("refReq") : L("refOpt")}`, ref), err, send);
    return h("div", {class: "box"}, h("h3", {}, `${m.emoji || "💳"} ${m.name}`), h("p", {class: "muted", style: "margin:0 0 12px"}, L("pay")),
      h("div", {class: "details"}, rows), m.instructions ? h("p", {class: "instr", style: "margin-top:12px"}, m.instructions) : null,
      h("div", {style: "height:14px"}), form);
  }

  function pageOrders() {
    const list = ORD.all();
    return wrap(h("div", {class: "narrow"}, h("div", {class: "page-h"}, h("h1", {}, L("orders"))),
      list.length ? h("div", {class: "list"}, list.map((x) => h("a", {class: "li", href: `#/o/${x.code}`}, tile(x.product),
        h("div", {class: "meta"}, h("b", {}, x.product), h("small", {}, h("bdi", {}, x.code), x.plan ? ` • ${x.plan}` : "")),
        x.status ? h("span", {class: "pill " + x.status}, L("st_" + x.status)) : null))) : h("p", {class: "empty"}, L("myEmpty")),
      h("a", {class: "btn ghost", href: "#/all"}, L("browse"))));
  }

  function pageSupport(orderCode) {
    const sup = supportUrl();
    const name = h("input", {type: "text", maxlength: 64, autocomplete: "name"});
    const contact = h("input", {type: "text", maxlength: 80, dir: "ltr", autocomplete: "tel"});
    const order = h("input", {type: "text", maxlength: 12, dir: "ltr", value: orderCode || "", placeholder: "W7K2M9QX"});
    const subject = h("input", {type: "text", maxlength: 120});
    const message = h("textarea", {maxlength: 2000});
    const hp = h("input", {type: "text", class: "hp", tabindex: "-1", autocomplete: "off", "aria-hidden": "true"});
    const err = errBox(); const go = h("button", {class: "btn block", type: "submit"}, L("openTk"));
    const form = h("form", {class: "form", novalidate: true, onsubmit: async (ev) => {
      ev.preventDefault(); err.hidden = true;
      if (name.value.trim().length < 2) return showErr(err, L("e_bad_name"));
      if (contact.value.trim().length < 5) return showErr(err, L("e_bad_contact"));
      if (subject.value.trim().length < 3) return showErr(err, L("e_bad_subject"));
      if (message.value.trim().length < 5) return showErr(err, L("e_bad_message"));
      go.disabled = true;
      try {
        const t = await api("/api/tickets", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({
          name: name.value, contact: contact.value, order_code: order.value.trim().toUpperCase() || undefined,
          subject: subject.value, message: message.value, hp: hp.value})});
        TKS.put({code: t.code, token: t.token, subject: subject.value.trim(), status: "open", at: Date.now()});
        location.hash = `#/t/${t.code}`;
      } catch (e) { showErr(err, errText(e)); go.disabled = false; }
    }}, field(L("name"), name), field(L("contact"), contact), field(L("orderCode"), order), field(L("subject"), subject),
      field(L("message"), message), hp, err, go);
    const mine = TKS.all();
    return wrap(h("div", {class: "section"},
      h("div", {class: "page-h"}, h("h1", {}, L("supT"))), h("p", {class: "muted"}, L("supP")),
      h("div", {class: "sup"},
        h("div", {class: "box", style: "display:grid;gap:10px;align-content:start"}, h("h3", {}, "✈️ " + L("tgT")), h("p", {class: "muted", style: "margin:0"}, L("tgP")),
          sup ? h("a", {class: "btn tg", href: sup, target: "_blank", rel: "noopener"}, L("tgBtn")) : null,
          mine.length ? h("div", {class: "list", style: "margin-top:10px"}, h("b", {}, L("myTk")), mine.map((t) => h("a", {class: "li", href: `#/t/${t.code}`},
            h("div", {class: "meta"}, h("b", {}, t.subject), h("small", {}, h("bdi", {}, t.code))), h("span", {class: "pill " + (t.status || "open")}, L("tk_" + (t.status || "open")))))) : null),
        API ? h("div", {class: "box"}, h("h3", {}, "🎫 " + L("tkT")), h("p", {class: "muted", style: "margin:0 0 12px"}, L("tkP")), form) : null),
      faqSection()));
  }

  async function pageTicket(code, token) {
    if (token && !TKS.token(code)) TKS.put({code, token, subject: code, status: "open", at: Date.now()});
    token = token || TKS.token(code);
    if (!token) return pageSupport();
    let t;
    try { t = await api(`/api/tickets/${encodeURIComponent(code)}`, {headers: {"x-ticket-token": token}}); }
    catch (e) { return wrap(h("div", {class: "narrow"}, h("p", {class: "err"}, errText(e)))); }
    TKS.put({code: t.code, token, subject: t.subject, status: t.status, at: Date.now()});
    const fmt = (s) => { try { return new Date(s).toLocaleString(lang === "ar" ? "ar-DZ" : "en-GB", {dateStyle: "short", timeStyle: "short"}); } catch (_) { return s; } };
    const thread = h("div", {class: "thread"}, t.messages.map((m) => h("div", {class: "msg " + (m.from === "customer" ? "me" : "them")}, m.body, h("small", {}, (m.from === "customer" ? "👤 " : "🛡️ ") + fmt(m.at)))));
    const parts = [h("div", {class: "page-h"}, h("h1", {}, `${L("ticket")} `, h("bdi", {}, t.code))),
      h("div", {class: "box"}, h("b", {}, t.subject), " ", h("span", {class: "pill " + t.status}, L("tk_" + t.status)),
        t.order_code ? h("p", {class: "muted", style: "margin:6px 0 0"}, `${L("order")}: `, h("a", {href: `#/o/${t.order_code}`}, h("bdi", {}, t.order_code))) : null),
      h("div", {class: "box"}, thread)];
    if (t.status === "closed") parts.push(h("p", {class: "muted center"}, L("closedNote")));
    else {
      const msg = h("textarea", {maxlength: 2000, placeholder: L("reply")});
      const err = errBox(); const go = h("button", {class: "btn block", type: "submit"}, L("sendMsg"));
      parts.push(h("form", {class: "form box", novalidate: true, onsubmit: async (ev) => {
        ev.preventDefault(); err.hidden = true;
        if (!msg.value.trim()) return;
        go.disabled = true;
        try { await api(`/api/tickets/${t.code}/messages`, {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({token, message: msg.value})}); route(); }
        catch (e) { showErr(err, errText(e)); go.disabled = false; }
      }}, field(L("reply"), msg), err, go));
    }
    const url = `${location.origin}${location.pathname}#/t/${t.code}.${token}`;
    parts.push(h("div", {class: "box"}, h("b", {}, L("tkLink")), h("div", {style: "height:8px"}), copyBtn(url)));
    if (t.status !== "closed") poll = setInterval(() => route(true), 20000);
    return h("div", {class: "wrap"}, h("div", {class: "narrow"}, parts));
  }

  // ------------------------------------------------------------------ router
  let busy = 0;
  async function route(quiet) {
    clearInterval(poll); poll = null; clearInterval(tick); tick = null;
    const raw = (location.hash || "#/").slice(1);
    const [path, query] = raw.split("?");
    const qs = new URLSearchParams(query || "");
    const seg = path.split("/").filter(Boolean);
    const ticket = ++busy;
    let node;
    if (!data) node = wrap(h("p", {class: "empty"}, L("load")));
    else if (!seg.length) node = pageHome();
    else if (seg[0] === "all") node = pageList(null);
    else if (seg[0] === "c") node = pageList(seg[1]);
    else if (seg[0] === "p") node = pageProduct(seg[1]);
    else if (seg[0] === "checkout") node = pageCheckout(seg[1]);
    else if (seg[0] === "orders") node = pageOrders();
    else if (seg[0] === "o") { const [c, tk] = (seg[1] || "").split("."); node = await pageOrder(c, tk, qs); }
    else if (seg[0] === "policy") node = pagePolicy();
    else if (seg[0] === "support") node = pageSupport(qs.get("order"));
    else if (seg[0] === "t") { const [c, tk] = (seg[1] || "").split("."); node = await pageTicket(c, tk); }
    else node = pageHome();
    if (ticket !== busy) return;  // a newer navigation won
    view.replaceChildren(node);
    renderNav(); renderWa();
    if (!quiet) window.scrollTo(0, 0);
    if (inTelegram) { if (seg.length) tg.BackButton.show(); else tg.BackButton.hide(); }
  }

  // legacy links: ?p=<product id> and #o=CODE.TOKEN
  function legacy() {
    const p = params.get("p");
    const once = (to) => { if (!location.hash) location.replace(to); };
    if (p) once(`#/p/${p.replace(/\D/g, "")}`);
    // links sent by the bot: ?buy=<plan id> and ?order=CODE
    if (/^\d{1,9}$/.test(params.get("buy") || "")) once(`#/checkout/${params.get("buy")}`);
    if (/^W[A-Z2-9]{7}$/.test(params.get("order") || "")) once(`#/o/${params.get("order")}`);
    const m = /^#o=([A-Z0-9]{8})(?:\.([A-Za-z0-9_-]{20,64}))?$/.exec(location.hash);
    if (m) location.replace(`#/o/${m[1]}${m[2] ? "." + m[2] : ""}`);
  }

  // catalog: show the last copy from this device at once, then refresh from the server
  const CAT_KEY = "hm_catalog_v1";
  function prepare(raw) {
    const d = raw || {};
    d.categories = (d.categories || []).map((c) => Object.assign({}, c, {products: (c.products || []).map((p) => Object.assign({plans: []}, p))}))
      .filter((c) => c.products.length);
    d.methods = d.methods || [];
    return d;
  }
  function chrome() {
    if (data) { $("brand").textContent = data.brand || "H&M Store"; document.title = `${data.brand || "H&M Store"} — ${L("heroT").replace(/<[^>]+>/g, "")}`; }
    renderFooter();
  }
  async function fetchCatalog() {
    let r = null;
    if (API) { try { r = await fetch(API + "/api/catalog", {cache: "no-store"}); } catch (_) { r = null; } if (r && !r.ok) r = null; }
    if (!r) r = await fetch("catalog.json?t=" + Date.now(), {cache: "no-store"});
    return await r.text();
  }
  async function load() {
    let cached = null;
    try { cached = localStorage.getItem(CAT_KEY); } catch (_) {}
    if (cached) { try { data = prepare(JSON.parse(cached)); } catch (_) { data = null; cached = null; } }
    if (data) { chrome(); legacy(); route(); }
    else view.replaceChildren(wrap(h("div", {class: "grid", style: "margin-top:20px"}, [1, 2, 3, 4].map(() => h("div", {class: "skel"})))));
    let fresh = null;
    try { fresh = await fetchCatalog(); JSON.parse(fresh); } catch (_) { fresh = null; }
    if (fresh && fresh !== cached) {
      try { localStorage.setItem(CAT_KEY, fresh); } catch (_) {}
      const first = !data, couldOrder = !!webShop();
      data = prepare(JSON.parse(fresh));
      chrome();
      // re-draw only pages that hold no half-filled form
      if (first) { legacy(); route(); }
      else if (/^(#\/?|#\/all|#\/c\/\d+|#\/p\/\d+)?$/.test(location.hash) || (!couldOrder && webShop())) route(true);
    } else if (!data) { chrome(); route(); }
  }

  $("q").placeholder = L("search");
  $("q").addEventListener("input", () => { if (!/^#\/(all|c\/)/.test(location.hash)) location.hash = "#/all"; else route(true); });
  window.addEventListener("hashchange", () => route());
  if (inTelegram) {
    document.body.classList.add("tg");
    tg.ready(); tg.expand();
    try { tg.setHeaderColor("#0a1328"); tg.setBackgroundColor("#0a1328"); } catch (_) {}
    tg.BackButton.onClick(() => history.length > 1 ? history.back() : (location.hash = "#/"));
  }
  renderNav();
  load();
})();
