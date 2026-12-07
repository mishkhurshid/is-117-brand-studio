"use strict";
(() => {
  const KEY = "star_demo_orders_v1";
  const PRICE = 2800;
  const sizes = ["S", "M", "L", "XL"];
  const form = document.querySelector("#order-form");
  if (!form) return;
  const size = document.querySelector("#size");
  const quantity = document.querySelector("#quantity");
  const error = document.querySelector("#error");
  const review = document.querySelector("#review");
  const confirmation = document.querySelector("#confirmation");
  const history = document.querySelector("#history-list");
  const historyStatus = document.querySelector("#history-status");
  const clear = document.querySelector("#clear-history");
  const result = document.querySelector("#style-result");
  const style = document.querySelector("#style");
  let reviewed = false;
  const money = cents => "$" + (cents / 100).toFixed(2);
  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      const value = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(value)) throw Error("Bad data");
      return {ok: true, data: value.filter(o => o && typeof o.reference === "string" && sizes.includes(o.size) && Number.isInteger(o.quantity) && o.quantity >= 1 && o.quantity <= 5 && o.unitPriceCents === PRICE && o.totalCents === o.quantity * PRICE)};
    } catch { return {ok:false, data:[]}; }
  }
  function drawHistory() {
    const saved = read();
    history.replaceChildren();
    historyStatus.textContent = !saved.ok ? "Saved history is unavailable or invalid." : saved.data.length ? saved.data.length + " browser-only order(s) saved." : "No demo orders saved in this browser.";
    clear.disabled = saved.ok && saved.data.length === 0;
    saved.data.slice().reverse().forEach(o => {
      const li = document.createElement("li");
      li.textContent = o.reference + " — STAR white T-shirt — " + o.size + " × " + o.quantity + " — " + money(o.totalCents);
      history.append(li);
    });
  }
  function validate() {
    if (!sizes.includes(size.value)) {
      error.textContent = "Please choose a shirt size.";
      size.focus();
      return null;
    }
    const raw = quantity.value.trim();
    if (!/^[1-5]$/.test(raw)) {
      error.textContent = "Please enter a whole quantity between 1 and 5.";
      quantity.focus();
      return null;
    }
    error.textContent = "";
    return {size:size.value, quantity:Number(raw), totalCents:Number(raw)*PRICE};
  }
  function renderReview(d) {
    document.querySelector("#review-size").textContent = d.size;
    document.querySelector("#review-quantity").textContent = String(d.quantity);
    document.querySelector("#review-total").textContent = money(d.totalCents);
    review.hidden = false;
    reviewed = true;
    document.querySelector("#place-order").disabled = false;
    review.scrollIntoView({block:"nearest",behavior:"smooth"});
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d=validate();
    if (!d) return;
    confirmation.hidden=true;
    renderReview(d);
  });
  function invalidateReview() {
    reviewed=false;
    review.hidden=true;
    document.querySelector("#place-order").disabled=true;
    confirmation.hidden=true;
  }
  size.addEventListener("change", invalidateReview);
  quantity.addEventListener("input", invalidateReview);
  document.querySelector("#edit").addEventListener("click", () => { invalidateReview(); size.focus(); });
  document.querySelector("#place-order").addEventListener("click", () => {
    if (!reviewed) return;
    const d = validate();
    if (!d) return;
    const button=document.querySelector("#place-order");
    button.disabled=true;
    const reference="STAR-"+(globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)+"-"+Math.random().toString(36).slice(2));
    const order={reference,item:"STAR white T-shirt",size:d.size,quantity:d.quantity,unitPriceCents:PRICE,totalCents:d.totalCents,createdAt:new Date().toISOString()};
    const saved=read();
    if (!saved.ok) {
      error.textContent="Saved history is invalid or unavailable. No demo order was placed.";
      button.disabled=false;
      return;
    }
    try { localStorage.setItem(KEY,JSON.stringify([...saved.data,order])); }
    catch { error.textContent="Unable to save demo order in this browser. No order was placed."; button.disabled=false; return; }
    reviewed=false;
    review.hidden=true;
    confirmation.hidden=false;
    document.querySelector("#confirmation-reference").textContent=reference;
    document.querySelector("#confirmation-total").textContent=money(order.totalCents);
    drawHistory();
    confirmation.focus();
  });
  clear.addEventListener("click", () => {
    if (!window.confirm("Clear all saved STAR demo orders in this browser?")) return;
    try { localStorage.removeItem(KEY); } catch { historyStatus.textContent="Browser storage could not be cleared."; return; }
    drawHistory();
  });
  style?.addEventListener("change",() => {
    const ideas={relaxed:"Try straight-leg denim and sneakers.",layered:"Try an open overshirt and relaxed trousers.",polished:"Try tailored trousers and a simple belt."};
    result.textContent=ideas[style.value] ?? "Style selection is optional.";
  });
  drawHistory();
})();
