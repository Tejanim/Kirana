const STORAGE_KEY = "kiranavoice_state_v2";

const SEED_STATE = {
  customers: [
    { id: "c1", name: "Ramesh Kumar", balance: 800, phone: "9876543210", aliases: ["ramesh kumar", "रमेश कुमार"] },
    { id: "c2", name: "Ramesh Sharma", balance: 450, phone: "9876543211", aliases: ["ramesh sharma", "रमेश शर्मा"] },
    { id: "c3", name: "Sunita Devi", balance: 1200, phone: "9876543212", aliases: ["sunita", "सुनीता", "சுனிதா"] },
    { id: "c4", name: "Suresh Anna", balance: 350, phone: "9876543213", aliases: ["suresh", "सुरेश", "சுரேஷ்"] },
    { id: "c5", name: "Patil Saheb", balance: 950, phone: "9876543214", aliases: ["patil", "पाटील", "पाटिल", "பாட்டீல்"] }
  ],
  skus: [
    { id: "s1", name: "Fortune Sunflower Oil 1L", price: 140, gst: 5, stock: 15, threshold: 5, aliases: ["tel", "oil", "ennai", "fortune", "तेल", "फॉर्च्यून", "எண்ணெய்"] },
    { id: "s2", name: "Aashirvaad Atta 5kg", price: 235, gst: 5, stock: 14, threshold: 5, aliases: ["atta", "maavu", "aashirvaad", "आटा", "पीठ", "மாவு"] },
    { id: "s3", name: "Tata Salt 1kg", price: 28, gst: 0, stock: 22, threshold: 8, aliases: ["salt", "namak", "uppu", "नमक", "मीठ", "உப்பு"] },
    { id: "s4", name: "Parle-G", price: 10, gst: 18, stock: 40, threshold: 12, aliases: ["parle", "biscuit", "पारले", "बिस्किट", "பிஸ்கட்"] },
    { id: "s5", name: "Amul Taaza Milk", price: 27, gst: 0, stock: 18, threshold: 6, aliases: ["milk", "dudh", "doodh", "paal", "दूध", "பால்"] },
    { id: "s6", name: "Ponni Rice 5kg", price: 310, gst: 5, stock: 11, threshold: 4, aliases: ["rice", "chawal", "arisi", "तांदूळ", "चावल", "அரிசி"] },
    { id: "s7", name: "Maggi 4-Pack", price: 56, gst: 18, stock: 16, threshold: 6, aliases: ["maggi", "noodles", "मैगी", "மேகி"] },
    { id: "s8", name: "Red Label Tea 500g", price: 240, gst: 5, stock: 9, threshold: 4, aliases: ["tea", "chai", "chaha", "dhee", "चाय", "चहा", "டீ"] }
  ],
  suppliers: [
    { id: "sup1", name: "Sharma Distributors", phone: "919820000001" },
    { id: "sup2", name: "Deccan Wholesale Traders", phone: "919820000002" }
  ],
  transactions: [
    { id: "t1", summary: "Ramesh Kumar · Udhar +₹300", amount: 300, type: "credit", gst: 0 },
    { id: "t2", summary: "Aashirvaad Atta 5kg × 2 Sold", amount: 470, type: "sale", gst: 5 },
    { id: "t3", summary: "Sunita Devi · Udhar +₹200", amount: 200, type: "credit", gst: 0 },
    { id: "t4", summary: "Maggi 4-Pack × 3 Sold", amount: 168, type: "sale", gst: 18 }
  ]
};

const DEMO_UTTERANCES = {
  hinglish: "Ramesh bhai ko 450 ka udhar likh lo, aur aaj 12 packet Fortune tel bika.",
  tamil: "Suresh Anna ku 250 kadan podunga, 2 arisi vaanginar.",
  marathi: "Patil Saheb cha 300 udhar liha ani 3 packet tel dya.",
  restock: "Aaj ka hisaab dikhao aur low stock order draft karo."
};

const LANG_CONFIG = {
  english: {
    stt: "en-IN",
    tts: "en-IN",
    retry: "Could not catch a khata or stock update. Please speak again.",
    whichRamesh: "Which Ramesh did you mean?",
    askSave: (parts) => `Should I save ${parts.join(" and ")}?`
  },
  hinglish: {
    stt: "en-IN",
    tts: "hi-IN",
    retry: "Shoor zyada tha ya entry samajh nahi aayi. Ek baar phir boliye.",
    whichRamesh: "Kaun sa Ramesh?",
    askSave: (parts) => `${parts.join(" aur ")} save karoon?`
  },
  hindi: {
    stt: "hi-IN",
    tts: "hi-IN",
    retry: "शोर ज़्यादा था या एंट्री समझ नहीं आई। एक बार फिर बोलिए।",
    whichRamesh: "कौन से रमेश?",
    askSave: (parts) => `${parts.join(" और ")} सेव करूँ?`
  },
  tamil: {
    stt: "ta-IN",
    tts: "ta-IN",
    retry: "Satham athigam allathu entry puriyavillai. Meendum sollungal.",
    whichRamesh: "Endha Ramesh?",
    askSave: (parts) => `${parts.join(" matrum ")} save pannalama?`
  },
  marathi: {
    stt: "mr-IN",
    tts: "mr-IN",
    retry: "Gondhal jasta hota kinva entry samajli nahi. Punha bola.",
    whichRamesh: "Konate Ramesh?",
    askSave: (parts) => `${parts.join(" aani ")} save karu ka?`
  }
};

const WORD_NUMBERS = {
  ek: 1, one: 1, onnu: 1,
  do: 2, two: 2, don: 2, rendu: 2,
  teen: 3, three: 3, moonu: 3,
  chaar: 4, char: 4, four: 4, naalu: 4,
  paanch: 5, panch: 5, five: 5, anju: 5,
  chhe: 6, six: 6, aaru: 6,
  saat: 7, seven: 7, ezhu: 7,
  aath: 8, eight: 8, ettu: 8,
  nau: 9, nine: 9,
  das: 10, ten: 10, paththu: 10,
  barah: 12, twelve: 12,
  bees: 20, twenty: 20,
  pachaas: 50, fifty: 50,
  sau: 100, hundred: 100
};

let state = loadState();
let previousState = null;
let undoTimer = null;
let pendingDraft = null;
let recognition = null;
let isListening = false;
let meterInterval = null;

// Prevent bottom nav bar from clipping Confirmation Card
(function injectLayoutFix() {
  const style = document.createElement("style");
  style.textContent = `
    .tab-panel { padding-bottom: 92px !important; }
    .inline-edit-row { display: flex; gap: 8px; align-items: center; margin-top: 6px; flex-wrap: wrap; }
    .inline-edit-row input { width: 88px; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.9rem; }
    .btn-wa { background: #16a34a; color: #fff; border: none; padding: 7px 12px; border-radius: 8px; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .btn-secondary { background: #f3f4f6; color: #111827; border: 1px solid #d1d5db; padding: 7px 12px; border-radius: 8px; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .btn-confirm:disabled { opacity: 0.45; cursor: not-allowed; }
  `;
  document.head.appendChild(style);
})();

function getSelectedLangKey() {
  const sel = document.getElementById("langSelect") || document.querySelector("select");
  if (!sel) return "hinglish";
  const raw = (sel.value || sel.options[sel.selectedIndex]?.text || "hinglish").toLowerCase();
  if (raw.includes("english") && !raw.includes("hinglish")) return "english";
  if (raw.includes("hindi")) return "hindi";
  if (raw.includes("tamil")) return "tamil";
  if (raw.includes("marathi")) return "marathi";
  return "hinglish";
}

function speakText(text) {
  if (!("speechSynthesis" in window) || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = LANG_CONFIG[getSelectedLangKey()].tts;
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore TTS failures on headless browsers
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
      return structuredClone(SEED_STATE);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(SEED_STATE);
  }
}

function saveState(nextState) {
  state = nextState;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

function formatINR(val) {
  return `₹${Number(val || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function normalizeDigits(text) {
  // Convert Devanagari digits (०-९) to ASCII digits
  let out = text.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 2406));
  // Convert spoken number words
  for (const [word, num] of Object.entries(WORD_NUMBERS)) {
    out = out.replace(new RegExp(`\\b${word}\\b`, "gi"), String(num));
  }
  return out;
}

function matchCustomer(text) {
  const lower = text.toLowerCase();
  const hasKumar = /kumar|कुमार/.test(lower);
  const hasSharma = /sharma|शर्मा/.test(lower);
  if (/ramesh|रमेश|ரமேஷ்/.test(lower)) {
    if (hasKumar) return { ambiguous: false, candidates: [], selected: "Ramesh Kumar" };
    if (hasSharma) return { ambiguous: false, candidates: [], selected: "Ramesh Sharma" };
    return { ambiguous: true, candidates: ["Ramesh Kumar", "Ramesh Sharma"], selected: null };
  }
  const found = state.customers.find((c) => {
    const nameMatch = c.name.toLowerCase().split(" ").some((part) => part.length > 2 && lower.includes(part));
    const aliasMatch = (c.aliases || []).some((a) => lower.includes(a.toLowerCase()));
    return nameMatch || aliasMatch;
  });
  return { ambiguous: false, candidates: [], selected: found ? found.name : null };
}

function matchSku(text) {
  const lower = text.toLowerCase();
  for (const sku of state.skus) {
    if (lower.includes(sku.name.toLowerCase())) return sku;
    if (sku.aliases.some((alias) => lower.includes(alias.toLowerCase()))) return sku;
  }
  return null;
}

function parseUtterance(rawText) {
  const text = normalizeDigits((rawText || "").trim());
  const lower = text.toLowerCase();
  const noisyOrEmpty = !text || lower.includes("noise") || lower.includes("shoor");
  if (noisyOrEmpty) {
    return { unrecognized: true, rawText: rawText || "" };
  }

  const customerMatch = matchCustomer(text);
  const skuMatch = matchSku(text);
  const nums = [...text.matchAll(/\b(\d{1,5})\b/g)].map((m) => Number(m[1]));

  const isRepayment = /wapas|paid|jama|received|diya|diye|koduthar|settled|return|दिया|वापस|जमा/.test(lower);
  const isCredit = !isRepayment && /udhar|kadan|credit|baaki|likh|liha|podunga|उधार|बाकी|लिख|கடன்/.test(lower);
  const isSale = /bika|sale|packet|vaanginar|dya|sold|kg|kilo|bottle|pack|बिका|बेचा|विकल/.test(lower) || Boolean(skuMatch);
  const isSummary = /hisaab|summary|report|hisab|हिसाब/.test(lower);
  const isRestock = /restock|low stock|order|distributor|ऑर्डर|स्टॉक/.test(lower);

  const hasCustomerAction = (isCredit || isRepayment) && (customerMatch.selected || customerMatch.ambiguous);
  const hasSaleAction = Boolean(skuMatch) && isSale;
  const hasUtilityAction = isSummary || isRestock;

  if (!hasCustomerAction && !hasSaleAction && !hasUtilityAction) {
    return { unrecognized: true, rawText: rawText || "" };
  }

  const creditAmount = hasCustomerAction ? (nums[0] || "") : null;
  let soldQty = null;
  if (hasSaleAction) {
    soldQty = hasCustomerAction ? (nums.length > 1 ? nums[1] : 1) : (nums[0] || 1);
  }

  return {
    unrecognized: false,
    rawText: rawText || "",
    customerMatch,
    creditType: isRepayment ? "repayment" : "credit",
    creditAmount,
    sku: skuMatch,
    soldQty,
    openSummary: isSummary,
    showRestockDraft: isRestock
  };
}

function buildRestockMessage(skusList) {
  const items = skusList.length
    ? skusList.map((s) => `${Math.max(10, s.threshold * 3)} ${s.name}`).join(", ")
    : "20 Fortune Sunflower Oil 1L, 10 Tata Salt 1kg";
  return `Namaste ${state.suppliers[0].name}, please send: ${items}.`;
}

function copyTextWithToast(text, label) {
  navigator.clipboard?.writeText(text).catch(() => {});
  showUndoToast(label || "Copied to clipboard");
}

function renderConfirmation(draft) {
  pendingDraft = draft;
  const area = document.getElementById("confirmArea");
  if (!draft) {
    area.innerHTML = "";
    return;
  }

  const lang = LANG_CONFIG[getSelectedLangKey()];

  if (draft.unrecognized) {
    speakText(lang.retry);
    area.innerHTML = `
      <div class="confirm-card">
        <div class="amber-box">
          <strong>${lang.retry}</strong>
          <div style="font-size:0.8rem;margin-top:4px;color:#6b7280;">Heard: "${draft.rawText || "silence"}"</div>
        </div>
        <div class="action-row">
          <button id="retryBtn" class="btn-confirm" type="button">Retry Mic</button>
          <button id="cancelDraftBtn" class="btn-cancel" type="button">Dismiss</button>
        </div>
      </div>
    `;
    document.getElementById("retryBtn").onclick = () => {
      area.innerHTML = "";
      document.getElementById("micBtn").click();
    };
    document.getElementById("cancelDraftBtn").onclick = () => renderConfirmation(null);
    return;
  }

  const cm = draft.customerMatch;
  const activeCustomer = cm.selected;
  const needsCustomerPick = cm.ambiguous && !cm.selected;
  const hasCustomerAction = Boolean(activeCustomer || cm.ambiguous);

  const readbackParts = [];
  if (activeCustomer && draft.creditAmount) {
    readbackParts.push(`${activeCustomer} ${formatINR(draft.creditAmount)} ${draft.creditType === "repayment" ? "payment" : "udhar"}`);
  } else if (needsCustomerPick) {
    readbackParts.push(lang.whichRamesh);
  }
  if (draft.sku && draft.soldQty) {
    readbackParts.push(`${draft.soldQty} ${draft.sku.name}`);
  }
  if (draft.openSummary || draft.showRestockDraft) {
    readbackParts.push("daily summary and low stock order");
  }

  const readbackPrompt = needsCustomerPick ? lang.whichRamesh : lang.askSave(readbackParts);
  speakText(readbackPrompt);

  const customerHtml = needsCustomerPick
    ? `<div class="amber-box">
         <strong>Ambiguous Name:</strong> ${lang.whichRamesh}
         <div class="action-row" style="margin-top:8px;">
           ${cm.candidates.map((name) => `<button type="button" class="chip-btn pick-customer" data-name="${name}">${name}</button>`).join("")}
         </div>
       </div>`
    : hasCustomerAction
      ? `<div class="inline-edit-row">
           <strong>${draft.creditType === "repayment" ? "Payment Received" : "Khata Udhar"}:</strong>
           <span>${activeCustomer}</span>
           <label>₹ <input id="editCreditAmt" type="number" min="1" value="${draft.creditAmount}" placeholder="Amount" /></label>
         </div>`
      : "";

  const projectedLeft = draft.sku && draft.soldQty ? Math.max(0, draft.sku.stock - Number(draft.soldQty)) : null;
  const skuHtml = draft.sku
    ? `<div class="inline-edit-row">
         <strong>Stock Sale:</strong>
         <span>${draft.sku.name}</span>
         <label>Qty <input id="editSoldQty" type="number" min="1" value="${draft.soldQty || 1}" /></label>
         <span style="font-size:0.8rem;color:#4b5563;">(Left: ${projectedLeft})</span>
       </div>`
    : "";

  const lowSkus = state.skus.filter((s) => {
    const left = draft.sku && s.id === draft.sku.id ? projectedLeft : s.stock;
    return left <= s.threshold;
  });

  const shouldShowRestock = draft.showRestockDraft || (projectedLeft !== null && projectedLeft <= draft.sku.threshold);
  const waMsg = buildRestockMessage(lowSkus);
  const restockBanner = shouldShowRestock
    ? `<div class="amber-box">
         <strong>LOW STOCK RESTOCK DRAFT (${state.suppliers[0].name}):</strong>
         <div style="margin-top:6px;font-size:0.82rem;">"${waMsg}"</div>
         <div class="action-row" style="margin-top:8px;">
           <button id="copyWaOrderBtn" class="btn-wa" type="button">Copy WhatsApp Order</button>
           <a class="btn-secondary" style="text-decoration:none;" target="_blank" rel="noopener" href="https://wa.me/${state.suppliers[0].phone}?text=${encodeURIComponent(waMsg)}">Open WhatsApp</a>
         </div>
       </div>`
    : "";

  const canConfirm = !needsCustomerPick && (!hasCustomerAction || Number(draft.creditAmount) > 0 || Boolean(draft.sku) || draft.openSummary);

  area.innerHTML = `
    <div class="confirm-card">
      <div class="section-title">Confirmation Card &amp; Voice Readback</div>
      <p style="margin:0;font-size:0.86rem;color:#374151;">🔊 "${readbackPrompt}"</p>
      ${customerHtml}
      ${skuHtml}
      ${restockBanner}
      <div class="action-row">
        <button id="confirmSaveBtn" class="btn-confirm" type="button" ${canConfirm ? "" : "disabled"}>
          ${draft.openSummary && !hasCustomerAction && !draft.sku ? "Open GST Summary" : "Confirm & Save"}
        </button>
        <button id="cancelDraftBtn" class="btn-cancel" type="button">Cancel</button>
      </div>
    </div>
  `;

  area.querySelectorAll(".pick-customer").forEach((btn) => {
    btn.onclick = () => {
      draft.customerMatch.selected = btn.dataset.name;
      renderConfirmation(draft);
    };
  });

  const creditInput = document.getElementById("editCreditAmt");
  if (creditInput) {
    creditInput.oninput = () => {
      draft.creditAmount = Number(creditInput.value) || 0;
      document.getElementById("confirmSaveBtn").disabled = draft.creditAmount <= 0 && !draft.sku;
    };
  }

  const qtyInput = document.getElementById("editSoldQty");
  if (qtyInput) {
    qtyInput.oninput = () => {
      draft.soldQty = Math.max(1, Number(qtyInput.value) || 1);
    };
  }

  const copyBtn = document.getElementById("copyWaOrderBtn");
  if (copyBtn) {
    copyBtn.onclick = () => copyTextWithToast(waMsg, "WhatsApp restock message copied");
  }

  document.getElementById("confirmSaveBtn").onclick = () => commitDraft(draft);
  document.getElementById("cancelDraftBtn").onclick = () => renderConfirmation(null);
}

function commitDraft(draft) {
  const next = structuredClone(state);
  const summaryParts = [];

  const custName = draft.customerMatch.selected;
  const creditAmt = Number(draft.creditAmount) || 0;
  if (custName && creditAmt > 0) {
    const cust = next.customers.find((c) => c.name === custName);
    if (cust) {
      if (draft.creditType === "repayment") {
        cust.balance = Math.max(0, cust.balance - creditAmt);
        next.transactions.unshift({
          id: `t_${Date.now()}_r`,
          summary: `${cust.name} · Paid -${formatINR(creditAmt)}`,
          amount: creditAmt,
          type: "repayment",
          gst: 0
        });
        summaryParts.push(`${cust.name} Paid ${formatINR(creditAmt)}`);
      } else {
        cust.balance += creditAmt;
        next.transactions.unshift({
          id: `t_${Date.now()}_c`,
          summary: `${cust.name} · Udhar +${formatINR(creditAmt)}`,
          amount: creditAmt,
          type: "credit",
          gst: 0
        });
        summaryParts.push(`${cust.name} +${formatINR(creditAmt)}`);
      }
    }
  }

  const soldQty = Number(draft.soldQty) || 0;
  if (draft.sku && soldQty > 0) {
    const skuItem = next.skus.find((s) => s.id === draft.sku.id);
    if (skuItem) {
      skuItem.stock = Math.max(0, skuItem.stock - soldQty);
      const saleAmt = skuItem.price * soldQty;
      next.transactions.unshift({
        id: `t_${Date.now()}_s`,
        summary: `${skuItem.name} × ${soldQty} Sold`,
        amount: saleAmt,
        type: "sale",
        gst: skuItem.gst
      });
      summaryParts.push(`${skuItem.name} -${soldQty}`);
    }
  }

  renderConfirmation(null);

  if (summaryParts.length > 0) {
    previousState = structuredClone(state);
    saveState(next);
    showUndoToast(`Saved: ${summaryParts.join(" · ")}`);
  }

  if (draft.openSummary) {
    switchTab("summary");
  }
}

function showUndoToast(message) {
  const toast = document.getElementById("undoToast");
  const textEl = document.getElementById("undoText");
  textEl.textContent = message;
  toast.classList.remove("hidden");

  if (undoTimer) clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    toast.classList.add("hidden");
    previousState = null;
  }, 10000);
}

function renderAll() {
  const activityEl = document.getElementById("recentActivityList");
  activityEl.innerHTML = state.transactions
    .slice(0, 6)
    .map((t) => `<li><span>${t.summary}</span><strong>${formatINR(t.amount)}</strong></li>`)
    .join("");

  const khataEl = document.getElementById("khataList");
  khataEl.innerHTML = state.customers
    .map((c) => {
      const msg = `Namaste ${c.name}, your pending khata balance is ${formatINR(c.balance)}. Please pay via UPI when convenient.`;
      return `<li>
        <div>
          <div><strong>${c.name}</strong></div>
          <button type="button" class="btn-secondary khata-remind" data-msg="${encodeURIComponent(msg)}" style="margin-top:4px;padding:4px 8px;font-size:0.75rem;">Copy UPI Reminder</button>
        </div>
        <strong>${formatINR(c.balance)}</strong>
      </li>`;
    })
    .join("");

  khataEl.querySelectorAll(".khata-remind").forEach((btn) => {
    btn.onclick = () => copyTextWithToast(decodeURIComponent(btn.dataset.msg), "Khata reminder copied");
  });

  const stockEl = document.getElementById("stockList");
  stockEl.innerHTML = state.skus
    .map((s) => {
      const low = s.stock <= s.threshold;
      return `<li>
        <div>
          <div><strong>${s.name}</strong></div>
          <div style="font-size:0.78rem;color:#4b5563;">Stock: ${s.stock} · Reorder ≤ ${s.threshold} · GST ${s.gst}%</div>
        </div>
        ${low ? `<span class="badge-low">LOW STOCK</span>` : `<strong>${formatINR(s.price)}</strong>`}
      </li>`;
    })
    .join("");

  const totalSales = state.transactions
    .filter((t) => t.type === "sale")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalCredit = state.transactions
    .filter((t) => t.type === "credit")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalCollected = state.transactions
    .filter((t) => t.type === "repayment")
    .reduce((acc, t) => acc + t.amount, 0);

  const gstBuckets = { 0: 0, 5: 0, 18: 0 };
  state.transactions
    .filter((t) => t.type === "sale")
    .forEach((t) => {
      gstBuckets[t.gst] = (gstBuckets[t.gst] || 0) + t.amount;
    });

  const tax5 = +(gstBuckets[5] * 0.05).toFixed(2);
  const tax18 = +(gstBuckets[18] * 0.18).toFixed(2);
  const summaryShareText = `KiranaVoice Daily Summary\nSales: ${formatINR(totalSales)}\nUdhar Issued: ${formatINR(totalCredit)}\nUdhar Collected: ${formatINR(totalCollected)}\nGST 5% Tax: ${formatINR(tax5)} | GST 18% Tax: ${formatINR(tax18)}`;

  document.getElementById("summaryCard").innerHTML = `
    <h2 class="section-title">Daily GST-Ready Summary</h2>
    <p><strong>Total Sales:</strong> ${formatINR(totalSales)}</p>
    <p><strong>Credit (Udhar) Issued:</strong> ${formatINR(totalCredit)}</p>
    <p><strong>Credit Collected:</strong> ${formatINR(totalCollected)}</p>
    <hr />
    <p><strong>0% Slab Sales:</strong> ${formatINR(gstBuckets[0])} (Tax: ₹0)</p>
    <p><strong>5% Slab Sales:</strong> ${formatINR(gstBuckets[5])} (Est. Tax: ${formatINR(tax5)})</p>
    <p><strong>18% Slab Sales:</strong> ${formatINR(gstBuckets[18])} (Est. Tax: ${formatINR(tax18)})</p>
    <div class="action-row" style="margin-top:12px;">
      <button id="copySummaryBtn" class="btn-wa" type="button">Copy GST Summary</button>
    </div>
  `;

  document.getElementById("copySummaryBtn").onclick = () =>
    copyTextWithToast(summaryShareText, "Daily GST summary copied");
}

function switchTab(tabName) {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });
}

function handleInputText(text) {
  document.getElementById("liveTranscript").textContent = text;
  const draft = parseUtterance(text);
  renderConfirmation(draft);
}

function setupSpeech() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micBtn = document.getElementById("micBtn");
  const statusEl = document.getElementById("micStatus");
  const meterFill = document.getElementById("audioMeterFill");

  micBtn.onclick = () => {
    if (!SpeechRecognition) {
      statusEl.textContent = "Browser speech unavailable—use demo chips or text input.";
      return;
    }
    if (isListening && recognition) {
      recognition.stop();
      return;
    }

    const langKey = getSelectedLangKey();
    recognition = new SpeechRecognition();
    recognition.interimResults = true;
    recognition.lang = LANG_CONFIG[langKey].stt;

    let silenceTimer = null;
    let latestTranscript = "";
    const resetSilenceTimer = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (recognition && isListening) recognition.stop();
      }, 1500);
    };

    recognition.onstart = () => {
      isListening = true;
      latestTranscript = "";
      micBtn.classList.add("listening");
      micBtn.setAttribute("aria-pressed", "true");
      document.getElementById("micLabel").textContent = "Listening...";
      statusEl.textContent = `Listening (${LANG_CONFIG[langKey].stt}) · 1.5s silence auto-stop`;
      meterInterval = setInterval(() => {
        meterFill.style.width = `${35 + Math.floor(Math.random() * 55)}%`;
      }, 180);
      resetSilenceTimer();
    };

    recognition.onresult = (event) => {
      resetSilenceTimer();
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      latestTranscript = transcript;
      document.getElementById("liveTranscript").textContent = transcript;
      if (event.results[event.results.length - 1].isFinal) {
        handleInputText(transcript);
      }
    };

    recognition.onerror = () => {
      handleInputText("");
    };

    recognition.onend = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      if (meterInterval) clearInterval(meterInterval);
      isListening = false;
      micBtn.classList.remove("listening");
      micBtn.setAttribute("aria-pressed", "false");
      document.getElementById("micLabel").textContent = "Tap to Speak";
      statusEl.textContent = "Ready · 1.5s silence auto-stop";
      meterFill.style.width = "18%";
      if (!latestTranscript && !pendingDraft) {
        handleInputText("");
      }
    };

    recognition.start();
  };
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.onclick = () => switchTab(btn.dataset.tab);
});

document.querySelectorAll(".chip-btn[data-demo]").forEach((btn) => {
  btn.onclick = () => {
    const sample = DEMO_UTTERANCES[btn.dataset.demo] || "";
    handleInputText(sample);
  };
});

document.getElementById("parseTextBtn").onclick = () => {
  const input = document.getElementById("textFallbackInput");
  handleInputText(input.value);
};

document.getElementById("undoBtn").onclick = () => {
  if (previousState) {
    saveState(previousState);
    previousState = null;
  }
  document.getElementById("undoToast").classList.add("hidden");
  if (undoTimer) clearTimeout(undoTimer);
};

setupSpeech();
renderAll();