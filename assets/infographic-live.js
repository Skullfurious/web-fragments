(() => {
  "use strict";

  function fmtGold(copper, signed = false) {
    if (copper === null || copper === undefined || Number.isNaN(copper)) return "N/A";
    const neg = copper < 0;
    const sign = neg ? "−" : signed && copper > 0 ? "+" : "";
    const abs = Math.abs(Math.round(copper));
    const g = Math.floor(abs / 10000);
    const s = Math.floor((abs % 10000) / 100);
    const c = abs % 100;
    if (g >= 100) return `${sign}${g.toLocaleString()}g`;
    if (g > 0) return `${sign}${g}g ${String(s).padStart(2, "0")}s`;
    if (s > 0) return `${sign}${s}s ${String(c).padStart(2, "0")}c`;
    return `${sign}${c}c`;
  }

  function fmtRate(spd) {
    if (!spd) return "0/d";
    if (spd >= 10000) return `${(spd / 1000).toFixed(1)}k/d`;
    if (spd >= 1000) return `${Math.round(spd).toLocaleString()}/d`;
    return spd >= 100 ? `${Math.round(spd)}/d` : `${spd.toFixed(1)}/d`;
  }

  function fmtUpdated(iso) {
    if (!iso) return "Live snapshot";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Live snapshot";
    const mins = Math.round((Date.now() - d.getTime()) / 60000);
    const rel = mins < 2 ? "just now" : mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.round(mins / 60)}h ago` : `${Math.round(mins / 1440)}d ago`;
    return `Prices updated ${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })} ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })} (${rel})`;
  }

  window.initWoWInfographic = async function initWoWInfographic(cfg) {
    const storageKey = `wowForever.checklist.${cfg.profession}`;
    const done = new Set(JSON.parse(localStorage.getItem(storageKey) || "[]"));
    let mode = cfg.modes ? cfg.modes[0].id : "ah";
    let minSkill = 1;
    let live = null;

    const els = {
      updated: document.getElementById("live-updated"),
      kpiNet: document.getElementById("kpi-net"),
      kpiNetSub: document.getElementById("kpi-net-sub"),
      kpiVend: document.getElementById("kpi-vend"),
      kpiVendSub: document.getElementById("kpi-vend-sub"),
      kpiProg: document.getElementById("kpi-prog"),
      steps: document.getElementById("steps"),
      goldList: document.getElementById("gold-list"),
    };

    try {
      const res = await fetch("../assets/wow-forever-prices.json", { cache: "no-cache" });
      if (res.ok) {
        const data = await res.json();
        live = {
          updatedAt: data.updatedAt,
          prof: (data.professions || {})[cfg.profession] || null,
        };
      }
    } catch {
      // Fall back to static baseline if offline
    }

    if (els.updated) {
      els.updated.textContent = live && live.updatedAt ? fmtUpdated(live.updatedAt) : "Cached baseline";
    }

    if (live && live.prof && live.prof.vendorBaseline && els.kpiVend) {
      const vb = live.prof.vendorBaseline;
      if (vb.afterVendor != null) {
        els.kpiVend.textContent = fmtGold(-vb.afterVendor);
      }
      if (vb.cost != null && els.kpiVendSub) {
        const back = vb.cost - (vb.afterVendor || 0);
        els.kpiVendSub.textContent = `${fmtGold(vb.cost)} upfront, ${fmtGold(back)} vendor back`;
      }
    }

    function getRecipe(name) {
      return (live && live.prof && live.prof.recipes && live.prof.recipes[name]) || null;
    }

    function renderGoldMakers() {
      if (!els.goldList || !cfg.goldMakers) return;
      els.goldList.textContent = "";
      for (const gm of cfg.goldMakers) {
        const r = getRecipe(gm.name);
        const profit = r && r.profit != null ? r.profit : gm.fallbackProfit;
        const spd = r ? r.spd : gm.fallbackSpd;
        const st = r ? r.st : gm.fallbackSt;
        const cost = r && r.cost != null ? r.cost : null;
        const gphStr = gm.castSec && profit > 0 ? ` • ${fmtGold(profit * (3600 / gm.castSec))}/hr` : "";
        const costStr = !gm.castSec && cost != null ? ` • Cost ${fmtGold(cost)}` : "";
        const extra = gm.extra ? ` • ${gm.extra}` : "";

        const row = document.createElement("div");
        row.className = "mini-row";

        const left = document.createElement("div");
        const title = document.createElement("div");
        title.className = "mini-title";
        title.textContent = `${gm.name} (${gm.skill})`;
        const sub = document.createElement("div");
        sub.className = "mini-sub";
        sub.textContent = `${fmtRate(spd)} • ${Math.round(st)}% ST${gphStr}${costStr}${extra}`;
        left.append(title, sub);

        const right = document.createElement("div");
        right.className = `mono ${profit >= 0 ? "c-ok" : "c-err"}`;
        right.textContent = `${fmtGold(profit, true)}/craft`;

        row.append(left, right);
        els.goldList.appendChild(row);
      }
    }

    function computeStep(s) {
      const r = getRecipe(s.name);
      const unitCost = r && r.cost != null ? r.cost : s.fallbackCost;
      const ahVal = r && r.value != null ? r.value : s.fallbackAh;
      const spd = r ? r.spd : s.fallbackSpd;
      const countAvg = r ? r.countAvg : (s.countAvg || 1);
      const vendVal = s.vendorCopper || 0;
      const patCost = s.patternCopper || 0;

      // Handle reused armor kits (e.g., 10 Rugged Armor Kits feeding Mystic Rugged Armor Kit)
      let matTotal = unitCost * s.qty;
      if (s.reusedCreditFrom) {
        const creditR = getRecipe(s.reusedCreditFrom.name);
        if (creditR && creditR.value != null) {
          matTotal -= creditR.value * s.reusedCreditFrom.qty;
        }
      }

      const sellViaVendor = s.alwaysVendor || (mode === "vend" && !s.keepAhInVendMode);
      let stepNet = 0;
      if (s.reuseNext) {
        stepNet = -matTotal - patCost;
      } else if (sellViaVendor) {
        stepNet = vendVal * s.qty - matTotal - patCost;
      } else {
        stepNet = ahVal * 0.95 * s.qty - matTotal - patCost;
      }

      const mktPct = spd > 0 ? Math.round(((s.qty * countAvg) / spd) * 1000) / 10 : 0;
      return { unitCost, ahVal, spd, vendVal, stepNet, mktPct, sellViaVendor };
    }

    function renderSteps() {
      els.steps.textContent = "";
      let totalNet = -(cfg.trainFeeCopper || 0);

      cfg.steps.forEach((s, idx) => {
        const calc = computeStep(s);
        totalNet += calc.stepNet;

        if ((s.min || 1) < minSkill) return;

        const isDone = done.has(idx);
        const fillClass =
          calc.mktPct <= 25 ? "bg-ok" : calc.mktPct <= 80 ? "bg-pri" : calc.mktPct > 400 ? "bg-err" : "bg-warn";

        const el = document.createElement("div");
        el.className = "step" + (isDone ? " done" : "");
        el.addEventListener("click", () => {
          if (done.has(idx)) done.delete(idx);
          else done.add(idx);
          localStorage.setItem(storageKey, JSON.stringify([...done]));
          renderSteps();
        });

        const top = document.createElement("div");
        top.className = "step-top";

        const left = document.createElement("div");
        left.className = "step-left";

        const chk = document.createElement("div");
        chk.className = "check";
        chk.textContent = isDone ? "✓" : String(idx + 1);

        const info = document.createElement("div");
        const titleRow = document.createElement("div");
        titleRow.className = "title-row";

        const rangePill = document.createElement("span");
        rangePill.className = "range-pill";
        rangePill.textContent = s.range;

        const nameEl = document.createElement("span");
        nameEl.className = "step-name";
        nameEl.textContent = s.name;

        const qtyEl = document.createElement("span");
        qtyEl.className = "qty";
        qtyEl.textContent = `×${s.qty}`;

        titleRow.append(rangePill, nameEl, qtyEl);

        const meta = document.createElement("div");
        meta.className = "step-meta";
        const sellLabel = s.reuseNext
          ? s.sell
          : calc.sellViaVendor
          ? `Vendor (${fmtGold(calc.vendVal)}/ea)`
          : s.sell;
        meta.append(document.createTextNode(`${s.source} • `));
        const strong = document.createElement("strong");
        strong.textContent = sellLabel;
        meta.append(strong);

        info.append(titleRow, meta);
        if (s.note) {
          const noteEl = document.createElement("div");
          noteEl.className = "step-meta";
          noteEl.textContent = s.note;
          info.append(noteEl);
        }

        left.append(chk, info);

        const right = document.createElement("div");
        right.className = "step-right";

        const netEl = document.createElement("div");
        if (s.reuseNext) {
          netEl.className = "net c-pri";
          netEl.textContent = "Feeds Next";
        } else {
          netEl.className = `net ${calc.stepNet >= 0 ? "c-ok" : "c-err"}`;
          netEl.textContent = fmtGold(calc.stepNet, true);
        }

        const pricesEl = document.createElement("div");
        pricesEl.className = "prices";
        pricesEl.textContent = s.reuseNext
          ? `Cost ${fmtGold(calc.unitCost)} • Reused`
          : `Cost ${fmtGold(calc.unitCost)} • AH ${fmtGold(calc.ahVal)} • Vend ${fmtGold(calc.vendVal)}`;

        right.append(netEl, pricesEl);
        top.append(left, right);

        const barWrap = document.createElement("div");
        barWrap.className = "bar-wrap";
        const barLabels = document.createElement("div");
        barLabels.className = "bar-labels";
        const lblL = document.createElement("span");
        lblL.textContent = `Share of 1-day market (${fmtRate(calc.spd)})`;
        const lblR = document.createElement("span");
        lblR.className = "mono";
        lblR.textContent = `${calc.mktPct}%`;
        barLabels.append(lblL, lblR);

        const track = document.createElement("div");
        track.className = "bar-track";
        const fill = document.createElement("div");
        fill.className = `bar-fill ${fillClass}`;
        fill.style.width = `${Math.min(100, calc.mktPct)}%`;
        track.append(fill);

        barWrap.append(barLabels, track);
        el.append(top, barWrap);
        els.steps.appendChild(el);
      });

      if (els.kpiProg) els.kpiProg.textContent = `${done.size} / ${cfg.steps.length}`;
      if (els.kpiNet) {
        els.kpiNet.textContent = fmtGold(totalNet, true);
        els.kpiNet.className = `kpi-val ${totalNet >= 0 ? "c-ok" : totalNet > -200000 ? "c-warn" : "c-err"}`;
      }
      if (els.kpiNetSub) {
        const activeMode = (cfg.modes || []).find((m) => m.id === mode);
        els.kpiNetSub.textContent = activeMode ? activeMode.sub : "Live AH prices (−5% cut)";
      }
    }

    // Bind mode or skill filter buttons
    if (cfg.modes) {
      cfg.modes.forEach((m) => {
        const btn = document.getElementById(m.btnId);
        if (!btn) return;
        btn.addEventListener("click", () => {
          mode = m.id;
          cfg.modes.forEach((other) => {
            const ob = document.getElementById(other.btnId);
            if (ob) ob.classList.toggle("active", other.id === mode);
          });
          renderSteps();
        });
      });
    }

    if (cfg.filters) {
      cfg.filters.forEach((f) => {
        const btn = document.getElementById(f.btnId);
        if (!btn) return;
        btn.addEventListener("click", () => {
          minSkill = f.min;
          cfg.filters.forEach((other) => {
            const ob = document.getElementById(other.btnId);
            if (ob) ob.classList.toggle("active", other.min === minSkill);
          });
          renderSteps();
        });
      });
    }

    renderGoldMakers();
    renderSteps();
  };
})();
