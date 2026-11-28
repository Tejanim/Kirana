const STORAGE_KEY = "kiranavoice_state_v1";

const SEED_STATE = {
  customers: [
    { id: "c1", name: "Ramesh Kumar", balance: 800, phone: "9876543210" },
    { id: "c2", name: "Ramesh Sharma", balance: 450, phone: "9876543211" },
    { id: "c3", name: "Sunita Devi", balance: 1200, phone: "9876543212" },
    { id: "c4", name: "Suresh Anna", balance: 350, phone: "9876543213" },
    { id: "c5", name: "Patil Saheb", balance: 950, phone: "9876543214" }
  ],
  skus: [
    { id: "s1", name: "Fortune Sunflower Oil 1L", price: 140, gst: 5, stock: 15, threshold: 5, aliases: ["tel", "oil", "ennai", "fortune"] },
    { id: "s2", name: "Aashirvaad Atta 5kg", price: 235, gst: 5, stock: 14, threshold: 5, aliases: ["atta", "maavu", "aashirvaad"] },
    { id: "s3", name: "Tata Salt 1kg", price: 28, gst: 0, stock: 22, threshold: 8, aliases: ["salt", "namak", "uppu"] },
    { id: "s4", name: "Parle-G", price: 10, gst: 18, stock: 40, threshold: 12, aliases: ["parle", "biscuit"] },
    { id: "s5", name: "Amul Taaza Milk", price: 27, gst: 0, stock: 18, threshold: 6, aliases: ["milk", "dudh", "paal"] },
    { id: "s6", name: "Ponni Rice 5kg", price: 310, gst: 5, stock: 11, threshold: 4, aliases: ["rice", "chawal", "arisi"] },
    { id: "s7", name: "Maggi 4-Pack", price: 56, gst: 18, stock: 16, threshold: 6, aliases: ["maggi", "noodles"] },
    { id: "s8", name: "Red Label Tea 500g", price: 240, gst: 5, stock: 9, threshold: 4, aliases: ["tea", "chai", "dhee"] }
  ],
  suppliers: [
    { id: "sup1", name: "Sharma Distributors", phone: "9820000001" },
    { id: "sup2", name: "Deccan Wholesale Traders", phone: "9820000002" }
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

let state = loadState();
let previousState = null;
let undoTimer = null;
let pendingDraft = null;
let recognition = null;
let isListening = false;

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
  return `₹${Number(val || 0).toLocaleString("en-IN")}`;
}

function extractNumber(text) {
  const match = text.match(/\b(\d{1,5})\b/);
  return match ? Number(match[1]) : null;
}

function matchCustomer(text) {
  const lower = text.toLowerCase();
  if (lower.includes("ramesh")) {
    return { ambiguous: true, candidates: ["Ramesh Kumar", "Ramesh Sharma"], selected: null };
  }
  const found = state.customers.find((c) =>
    c.name.toLowerCase().split(" ").some((part) => part.length > 2 && lower.includes(part))
  );
  return { ambiguous: false, candidates: [], selected: found ? found.name : null };
}

function matchSku(text) {
  const lower = text.toLowerCase();
  for (const sku of state.skus) {
    if (lower.includes(sku.name.toLowerCase())) return sku;
    if (sku.aliases.some((alias) => lower.includes(alias))) return sku;
  }
  return null;
}

function parseUtterance(rawText) {
  const text = (rawText || "").trim();
  const noisyOrEmpty = !text || text.toLowerCase().includes("noise") || text.toLowerCase().includes("shoor");
  if (noisyOrEmpty) {
    return { noisy: true, rawText: text };
  }

  const customerMatch = matchCustomer(text);
  const skuMatch = matchSku(text);
  const nums = [...text.matchAll(/\b(\d{1,5})\b/g)].map((m) => Number(m[1]));
  const isCredit = /udhar|kadan|credit|baaki|likh/i.test(text);
  const isSale = /bika|sale|packet|vaanginar|dya|sold/i.test(text);
  const isSummary = /hisaab|summary|report/i.test(text);

  const creditAmount = isCredit ? (nums[0] || 450) : null;
  const soldQty = isSale ? (nums.length > 1 ? nums[1] : nums[0] || 1) : null;

  return {
    noisy: false,
    rawText: text,
    customerMatch,
    creditAmount,
    sku: skuMatch,
    soldQty,
    openSummary: isSummary
  };
}

function renderConfirmation(draft) {
  pendingDraft = draft;
  const area = document.getElementById("confirmArea");
  if (!draft) {
    area.innerHTML = "";
    return;
  }

  if (draft.noisy) {
    area.innerHTML = `
      <div class="confirm-card">
        <div class="amber-box">
          <strong>Shoor zyada tha, ek baar phir boliye.</strong>
        </div>
        <div class="action-row">
          <button id="retryBtn" class="btn-confirm" type="button">Retry</button>
          <button id="cancelDraftBtn" class="btn-cancel" type="button">Cancel</button>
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
  const activeCustomer = cm.selected || (cm.ambiguous ? null : cm.selected);
  const customerHtml = cm.ambiguous && !cm.selected
    ? `<div class="amber-box">
         <strong>Ambiguous Name:</strong> Kaun sa Ramesh?
         <div class="action-row" style="margin-top:8px;">
           ${cm.candidates.map((name) => `<button type="button" class="chip-btn pick-customer" data-name="${name}">${name}</button>`).join("")}
         </div>
       </div>`
    : `<p style="margin:0;"><strong>Khata:</strong> ${activeCustomer || "—"} ${draft.creditAmount ? `+${formatINR(draft.creditAmount)}` : ""}</p>`;

  const skuHtml = draft.sku
    ? `<p style="margin:0;"><strong>Stock:</strong> ${draft.sku.name} ${draft.soldQty ? `-${draft.soldQty} (Left: ${Math.max(0, draft.sku.stock - draft.soldQty)})` : ""}</p>`
    : "";

  const projectedLeft = draft.sku && draft.soldQty ? draft.sku.stock - draft.soldQty : null;
  const restockBanner = projectedLeft !== null && projectedLeft <= draft.sku.threshold
    ? `<div class="amber-box">
         <strong>LOW STOCK:</strong> Draft WhatsApp order for <strong>${state.suppliers[0].name}</strong>?
         <div style="margin-top:6px;font-size:0.82rem;">
           "Namaste ji, 20 ${draft.sku.name} bhej dijiye."
         </div>
       </div>`
    : "";

  area.innerHTML = `
    <div class="confirm-card">
      <div class="section-title">Confirmation Card &amp; Voice Readback</div>
      <p style="margin:0;font-size:0.86rem;color:#374151;">
        "${activeCustomer || "Customer"} ka ${draft.creditAmount ? formatINR(draft.creditAmount) + " udhar" : ""} ${draft.sku && draft.soldQty ? "aur " + draft.soldQty + " " + draft.sku.name : ""} save karoon?"
      </p>
      ${customerHtml}
      ${skuHtml}
      ${restockBanner}
      <div class="action-row">
        <button id="confirmSaveBtn" class="btn-confirm" type="button">Confirm &amp; Save</button>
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

  document.getElementById("confirmSaveBtn").onclick = () => commitDraft(draft);
  document.getElementById("cancelDraftBtn").onclick = () => renderConfirmation(null);
}

function commitDraft(draft) {
  previousState = structuredClone(state);
  const next = structuredClone(state);
  const summaryParts = [];

  const custName = draft.customerMatch.selected;
  if (custName && draft.creditAmount) {
    const cust = next.customers.find((c) => c.name === custName);
    if (cust) {
      cust.balance += draft.creditAmount;
      next.transactions.unshift({
        id: `t_${Date.now()}_c`,
        summary: `${cust.name} · Udhar +${formatINR(draft.creditAmount)}`,
        amount: draft.creditAmount,
        type: "credit",
        gst: 0
      });
      summaryParts.push(`${cust.name} +${formatINR(draft.creditAmount)}`);
    }
  }

  if (draft.sku && draft.soldQty) {
    const skuItem = next.skus.find((s) => s.id === draft.sku.id);
    if (skuItem) {
      skuItem.stock = Math.max(0, skuItem.stock - draft.soldQty);
      const saleAmt = skuItem.price * draft.soldQty;
      next.transactions.unshift({
        id: `t_${Date.now()}_s`,
        summary: `${skuItem.name} × ${draft.soldQty} Sold`,
        amount: saleAmt,
        type: "sale",
        gst: skuItem.gst
      });
      summaryParts.push(`${skuItem.name} -${draft.soldQty}`);
    }
  }

  renderConfirmation(null);
  saveState(next);
  showUndoToast(`Saved: ${summaryParts.join(" · ") || "Entry"}`);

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
    .map((c) => `<li><span>${c.name}</span><strong>${formatINR(c.balance)}</strong></li>`)
    .join("");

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
  const gstBuckets = { 0: 0, 5: 0, 18: 0 };
  state.transactions
    .filter((t) => t.type === "sale")
    .forEach((t) => {
      gstBuckets[t.gst] = (gstBuckets[t.gst] || 0) + t.amount;
    });

  document.getElementById("summaryCard").innerHTML = `
    <h2 class="section-title">Daily GST-Ready Summary</h2>
    <p><strong>Total Sales:</strong> ${formatINR(totalSales)}</p>
    <p><strong>Credit (Udhar) Issued:</strong> ${formatINR(totalCredit)}</p>
    <hr />
    <p><strong>GST 0%:</strong> ${formatINR(gstBuckets[0])}</p>
    <p><strong>GST 5%:</strong> ${formatINR(gstBuckets[5])}</p>
    <p><strong>GST 18%:</strong> ${formatINR(gstBuckets[18])}</p>
  `;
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

    recognition = new SpeechRecognition();
    recognition.interimResults = true;
    recognition.lang = "hi-IN";

    let silenceTimer = null;
    const resetSilenceTimer = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => {
        if (recognition && isListening) recognition.stop();
      }, 1500);
    };

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add("listening");
      micBtn.setAttribute("aria-pressed", "true");
      document.getElementById("micLabel").textContent = "Listening...";
      statusEl.textContent = "Listening · 1.5s silence auto-stop";
      meterFill.style.width = "72%";
      resetSilenceTimer();
    };

    recognition.onresult = (event) => {
      resetSilenceTimer();
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      document.getElementById("liveTranscript").textContent = transcript;
      if (event.results[event.results.length - 1].isFinal) {
        handleInputText(transcript);
      }
    };

    recognition.onerror = () => {
      handleInputText("shoor");
    };

    recognition.onend = () => {
      if (silenceTimer) clearTimeout(silenceTimer);
      isListening = false;
      micBtn.classList.remove("listening");
      micBtn.setAttribute("aria-pressed", "false");
      document.getElementById("micLabel").textContent = "Tap to Speak";
      statusEl.textContent = "Ready · 1.5s silence auto-stop";
      meterFill.style.width = "18%";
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
