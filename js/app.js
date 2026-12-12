// Oberfläche: Bootskarten je Revier, Leaderboard, Abstimmungsformular.
import { BOATS } from "./boats.js";
import { VOTERS, REGIONS } from "./config.js";
import { connect, isLive } from "./store.js";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const eur = (n) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const boatById = Object.fromEntries(BOATS.map((b) => [b.id, b]));
const voterName = Object.fromEntries(VOTERS.map((v) => [v.id, v.name]));
const label = (b) => b.typ + (b.name ? ` „${b.name}“` : "");

let votes = [];
let store = null;

// ---------- Bootskarten ----------
function renderFleet() {
  $("#fleet").innerHTML = REGIONS.map((r) => {
    const boats = BOATS.filter((b) => b.region === r.id).sort((a, b) => a.preis - b.preis);
    return `<section class="region" id="r-${r.id}">
      <div class="region-head"><h2>${esc(r.name)}</h2><p>${esc(r.sub)} · ${boats.length} Boote</p></div>
      <div class="cards">${boats.map(card).join("")}</div>
    </section>`;
  }).join("");
}

function card(b) {
  return `<label class="card" data-boat="${b.id}">
    <input type="radio" name="boat" value="${b.id}">
    <span class="card-top">
      <span class="typ">${esc(b.typ)}</span>
      <span class="name">${b.name ? esc(b.name) : "<i>ohne Namen</i>"}</span>
    </span>
    <span class="price">${eur(b.preis)} <s>${eur(b.listenpreis)}</s></span>
    <dl>
      <div><dt>Baujahr</dt><dd>${b.jahr}</dd></div>
      <div><dt>Länge</dt><dd>${b.laenge} ft</dd></div>
      <div><dt>Kabinen</dt><dd>${esc(b.kabinen.split(/[ (]/)[0])}</dd></div>
      <div><dt>WC</dt><dd>${esc(b.wc.split(/[ (]/)[0])}</dd></div>
    </dl>
    <span class="base">${esc(b.basis)}</span>
    <span class="tally" data-tally="${b.id}"></span>
    ${b.url.startsWith("https://") ? `<a class="more" href="${esc(b.url)}" target="_blank" rel="noopener">Details ↗</a>` : ""}
  </label>`;
}

// ---------- Leaderboard ----------
function renderBoard() {
  const n = votes.length;
  $("#count").textContent = `${n} von ${VOTERS.length} Stimmen abgegeben`;

  const per = {};
  for (const v of votes) (per[v.boat] ||= []).push(voterName[v.voter] || v.voter);
  const ranked = Object.entries(per).filter(([id]) => boatById[id]).sort((a, b) => b[1].length - a[1].length);
  const max = ranked[0]?.[1].length || 1;

  $("#leaders").innerHTML = ranked.length
    ? ranked.map(([id, who], i) => {
        const b = boatById[id];
        const reg = REGIONS.find((r) => r.id === b.region).name;
        const lead = who.length === max ? " lead" : "";
        return `<li class="row${lead}">
          <span class="rank">${i + 1}</span>
          <span class="row-main">
            <span class="row-title">${esc(label(b))}</span>
            <span class="row-meta">${esc(reg)} · ${b.jahr} · ${eur(b.preis)} · ${esc(who.join(", "))}</span>
            <span class="bar"><span style="width:${(who.length / max) * 100}%"></span></span>
          </span>
          <span class="votes">${who.length}</span>
        </li>`;
      }).join("")
    : `<li class="empty">Noch keine Stimmen – sei der Erste!</li>`;

  $("#regions").innerHTML = REGIONS.map((r) => {
    const c = votes.filter((v) => boatById[v.boat]?.region === r.id).length;
    return `<a class="reg" href="#r-${r.id}"><span>${esc(r.name)}</span><b>${c}</b></a>`;
  }).join("");

  const voted = new Set(votes.map((v) => v.voter));
  $("#crew").innerHTML = VOTERS.map((v) =>
    `<span class="chip${voted.has(v.id) ? " done" : ""}">${voted.has(v.id) ? "✓ " : ""}${esc(v.name)}</span>`
  ).join("");

  // Stimmen an den Karten
  for (const el of document.querySelectorAll("[data-tally]")) {
    const c = per[el.dataset.tally]?.length || 0;
    el.textContent = c ? `${c} Stimme${c > 1 ? "n" : ""}` : "";
  }

  // Namensauswahl: nur wer noch nicht abgestimmt hat
  const sel = $("#voter");
  const keep = sel.value;
  sel.innerHTML = `<option value="">${n >= VOTERS.length ? "Alle haben abgestimmt" : "Wer bist Du?"}</option>` +
    VOTERS.filter((v) => !voted.has(v.id)).map((v) => `<option value="${v.id}">${esc(v.name)}</option>`).join("");
  sel.value = voted.has(keep) ? "" : keep;
  sel.disabled = n >= VOTERS.length;
  updateSubmit();
}

// ---------- Formular ----------
function selectedBoat() {
  return document.querySelector('input[name="boat"]:checked')?.value || "";
}

function updateSubmit() {
  const b = boatById[selectedBoat()];
  $("#pick").innerHTML = b ? `Deine Wahl: <b>${esc(label(b))}</b> · ${eur(b.preis)}` : "Noch kein Boot gewählt";
  $("#submit").disabled = !b || !$("#voter").value || !store;
}

async function submit(e) {
  e.preventDefault();
  const boat = selectedBoat(), voter = $("#voter").value;
  if (!boat || !voter) return;
  const btn = $("#submit"), msg = $("#msg");
  btn.disabled = true;
  msg.textContent = "Stimme wird gespeichert …";
  try {
    await store.vote(voter, boat);
    msg.textContent = `Danke, ${voterName[voter]}! Deine Stimme für ${label(boatById[boat])} ist gezählt.`;
    document.querySelector('input[name="boat"]:checked').checked = false;
    $("#voter").value = "";
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  } catch (err) {
    msg.textContent = err.message === "already-voted" || err.code === "permission-denied"
      ? `${voterName[voter]} hat bereits abgestimmt.`
      : "Speichern fehlgeschlagen – bitte nochmal versuchen.";
  }
  updateSubmit();
}

// ---------- Start ----------
renderFleet();
$("#ballot").addEventListener("change", updateSubmit);
$("#ballot").addEventListener("submit", submit);
for (const a of document.querySelectorAll(".more")) a.addEventListener("click", (e) => e.stopPropagation());

if (!isLive) {
  const m = $("#mode");
  m.hidden = false;
  m.textContent = "Demo-Modus: Stimmen werden nur in diesem Browser gespeichert (Firebase noch nicht verbunden).";
}

connect(
  (v) => { votes = v; renderBoard(); },
  () => { $("#count").textContent = "Verbindung zur Datenbank fehlgeschlagen."; }
).then((s) => { store = s; updateSubmit(); })
 .catch(() => { $("#count").textContent = "Verbindung zur Datenbank fehlgeschlagen."; });
