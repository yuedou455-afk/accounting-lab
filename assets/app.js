/* Accounting Lab —— 页面逻辑
 * 确定性判题、T 型账户、跨期计算全部在本地完成；AI 只做理解性反馈。
 */
(function () {
  "use strict";

  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));

  function h(tag, attrs, html) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "dataset") Object.assign(n.dataset, attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    if (html != null) n.innerHTML = html;
    return n;
  }
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const money = n => (Math.round(n * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const opposite = side => side === "借" ? "贷" : "借";

  const STATE = {
    tab: "goal",
    caseId: window.CASES[0].id,
    sel: {},           // accountId -> { delta: +1|-1, amount: "" }
    reason: "",
    submitted: null,   // { caseId, sel, reason, result }
    result: null,
    hintsShown: 0,
    revealShown: false,
    expId: window.EXPERIMENTS[0].id,
    expDone: 3,
    expSettled: true,
    aiMode: "hint",
    aiBusy: false,
    aiSeq: 0
  };

  /* ---------------- 通用 ---------------- */

  function sourceChip(id) {
    const s = window.SOURCES_BY_ID[id];
    if (!s) return "";
    return `<span title="${esc(s.excerpt)}">${esc(s.chapter)}第${s.page}页</span>`;
  }

  function sideBadge(side) {
    return `<span class="side-badge ${side === "借" ? "dr" : "cr"}">${side}</span>`;
  }

  function journalTable(lines) {
    const rows = lines.map(l => {
      const a = window.ACCOUNTS_BY_ID[l.accountId];
      const isDebit = l.side === "借";
      return `<tr>
        <td class="${isDebit ? "" : "indent"}">${isDebit ? "" : "　"}${esc(a ? a.name : l.accountId)}</td>
        <td class="num">${isDebit ? money(l.amount) : ""}</td>
        <td class="num">${isDebit ? "" : money(l.amount)}</td>
      </tr>`;
    }).join("");
    const dr = lines.filter(l => l.side === "借").reduce((s, l) => s + l.amount, 0);
    const cr = lines.filter(l => l.side === "贷").reduce((s, l) => s + l.amount, 0);
    return `<table class="journal">
      <thead><tr><th>科目</th><th class="num">借方</th><th class="num">贷方</th></tr></thead>
      <tbody>${rows}
      <tr><td class="muted">合计</td><td class="num">${money(dr)}</td><td class="num">${money(cr)}</td></tr></tbody>
    </table>`;
  }

  /* ---------------- 导航 ---------------- */

  function switchTab(tab) {
    STATE.tab = tab;
    $$("#tabs button").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
    $$("#main .panel").forEach(p => { p.hidden = p.dataset.tab !== tab; });
    if (tab === "map" && !$("#mapGroups").childElementCount) renderMap();
    if (tab === "workbench") renderWorkbenchCase();
    if (tab === "experiment") renderExperiment();
    if (tab === "materials") renderMaterials();
    if (tab === "about") renderSourcesTable();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ---------------- 科目图谱 ---------------- */

  const ELEMENT_COLORS = { "资产": "#1f5f9e", "负债": "#8a3d7a", "所有者权益": "#6b5aa6", "收入": "#1f6f62", "费用": "#a35a12" };

  function renderMap() {
    const wrap = $("#mapGroups");
    wrap.innerHTML = "";
    window.ELEMENTS.forEach(el => {
      const list = window.ACCOUNTS.filter(a => a.element === el);
      const g = h("div", { class: "map-group" });
      g.appendChild(h("h3", {},
        `<span class="swatch" style="background:${ELEMENT_COLORS[el]}"></span>${el}
         <span class="muted small" style="font-weight:400">增加记${el === "资产" || el === "费用" ? "借" : "贷"}方</span>`));
      const chips = h("div", { class: "acc-chips" });
      list.forEach(a => {
        const b = h("button", { class: "acc-chip", type: "button" }, esc(a.name));
        b.addEventListener("click", () => showAccountDetail(a.id, b));
        chips.appendChild(b);
      });
      g.appendChild(chips);
      wrap.appendChild(g);
    });
  }

  function showAccountDetail(id, btn) {
    const a = window.ACCOUNTS_BY_ID[id];
    $$(".acc-chip").forEach(c => c.classList.remove("selected"));
    if (btn) btn.classList.add("selected");
    const inc = a.normalSide, dec = opposite(a.normalSide);
    const relCases = window.CASES.filter(c => c.accounts.some(x => x.accountId === id));
    $("#mapDetail").innerHTML = `
      <h2>${esc(a.name)} ${a.en ? `<span class="muted small" style="font-weight:400">${esc(a.en)}</span>` : ""}</h2>
      <p><span class="side-badge ${a.normalSide === "借" ? "dr" : "cr"}">${a.element}</span></p>
      <dl>
        <dt>定义</dt><dd>${esc(a.definition)}</dd>
        <dt>为什么设置这个科目</dt><dd>${esc(a.why)}</dd>
        <dt>适用条件</dt><dd>${esc(a.condition)}</dd>
        <dt>借贷规则</dt><dd>增加记 <b>${inc}</b> 方，减少记 <b>${dec}</b> 方。</dd>
        <dt>易混淆</dt><dd><ul class="tight" style="padding-left:18px;margin:2px 0">${a.confusions.map(c => `<li>${esc(c)}</li>`).join("")}</ul></dd>
        <dt>课件出处</dt><dd class="srclist">${a.sources.map(s => `<span class="tag" style="display:inline-block;margin:2px 4px 2px 0">${esc(window.SOURCES_BY_ID[s].file)} · 第${window.SOURCES_BY_ID[s].page}页</span>`).join("")}</dd>
        ${relCases.length ? `<dt>相关练习</dt><dd>${relCases.map(c => `<a href="#" data-case="${c.id}">${esc(c.title)}</a>`).join("、")}</dd>` : ""}
      </dl>`;
    const link = $("#mapDetail a[data-case]");
    if (link) link.addEventListener("click", e => {
      e.preventDefault();
      STATE.caseId = link.dataset.case;
      switchTab("workbench");
      $("#caseSelect").value = STATE.caseId;
      resetCase();
    });
  }

  /* ---------------- 分录工作台 ---------------- */

  const currentCase = () => window.CASES_BY_ID[STATE.caseId];

  function renderWorkbenchCase() {
    const c = currentCase();
    $("#casePrompt").innerHTML = `
      <div class="meta">${esc(c.date)} · ${esc(c.currency)} · 来源：${c.sources.map(sourceChip).join(" ")}</div>
      <p>${esc(c.prompt)}</p>`;
    renderChips();
    renderDeltaRows();
    renderAmountRows();
    updateContextLine();
    updateAiQuick();
  }

  function renderChips() {
    const box = $("#accountChips");
    box.innerHTML = "";
    window.ACCOUNTS.forEach(a => {
      const b = h("button", { class: "acc-chip", type: "button" }, esc(a.name));
      if (STATE.sel[a.id]) b.classList.add("selected");
      b.addEventListener("click", () => toggleAccount(a.id));
      box.appendChild(b);
    });
    const n = Object.keys(STATE.sel).length;
    $("#selectedNote").textContent = n ? `已选 ${n} 个科目${n < 2 ? "（至少需要两个）" : ""}` : "";
  }

  function toggleAccount(id) {
    if (STATE.sel[id]) delete STATE.sel[id];
    else {
      const n = Object.keys(STATE.sel).length;
      if (n >= 4) return;
      STATE.sel[id] = { delta: 1, amount: "" };
    }
    STATE.result = null;
    $("#checkResult").hidden = true;
    $("#revealBox").hidden = true;
    $("#taccounts").hidden = true;
    renderChips(); renderDeltaRows(); renderAmountRows();
  }

  function renderDeltaRows() {
    const box = $("#deltaRows");
    const ids = Object.keys(STATE.sel);
    if (!ids.length) { box.innerHTML = '<p class="muted">先在上一步选择科目。</p>'; return; }
    box.innerHTML = "";
    ids.forEach(id => {
      const a = window.ACCOUNTS_BY_ID[id];
      const row = h("div", { class: "delta-row" });
      row.innerHTML = `<span class="acc-name">${esc(a.name)}<span class="el">${a.element}</span></span>
        <span class="seg">
          <button type="button" data-dir="up" class="${STATE.sel[id].delta === 1 ? "on-up" : ""}">增加</button>
          <button type="button" data-dir="down" class="${STATE.sel[id].delta === -1 ? "on-down" : ""}">减少</button>
        </span>`;
      row.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
        STATE.sel[id].delta = btn.dataset.dir === "up" ? 1 : -1;
        renderDeltaRows(); renderAmountRows();
      }));
      box.appendChild(row);
    });
  }

  function renderAmountRows() {
    const box = $("#amountRows");
    const ids = Object.keys(STATE.sel);
    if (!ids.length) { box.innerHTML = '<p class="muted">先在上一步选择科目。</p>'; return; }
    box.innerHTML = "";
    ids.forEach(id => {
      const a = window.ACCOUNTS_BY_ID[id];
      const side = STATE.sel[id].delta === 1 ? a.normalSide : opposite(a.normalSide);
      const row = h("div", { class: "amount-row" });
      row.innerHTML = `<label for="amt_${id}">${esc(a.name)} <span class="muted small">（${STATE.sel[id].delta === 1 ? "增加" : "减少"} → 记${side}方）</span></label>`;
      const inp = h("input", { id: "amt_" + id, type: "number", min: "0", step: "1", placeholder: "金额" });
      inp.value = STATE.sel[id].amount;
      inp.addEventListener("input", () => { STATE.sel[id].amount = inp.value; });
      row.appendChild(inp);
      box.appendChild(row);
    });
  }

  function studentLines() {
    return Object.keys(STATE.sel).map(id => {
      const a = window.ACCOUNTS_BY_ID[id];
      const d = STATE.sel[id];
      return { accountId: id, side: d.delta === 1 ? a.normalSide : opposite(a.normalSide), amount: Number(d.amount) || 0 };
    });
  }

  function checkCase() {
    const c = currentCase();
    const lines = studentLines();
    const ids = Object.keys(STATE.sel);
    if (ids.length < 2) { $("#checkResult").hidden = false; $("#checkResult").className = "result-box fail"; $("#checkResult").innerHTML = "<p>至少选择两个科目。</p>"; return; }
    const missing = c.accounts.filter(e => !STATE.sel[e.accountId]).map(e => window.ACCOUNTS_BY_ID[e.accountId].name);
    const extra = ids.filter(id => !c.accounts.some(e => e.accountId === id)).map(id => window.ACCOUNTS_BY_ID[id].name);
    const accountsOK = missing.length === 0 && extra.length === 0;

    const dirIssues = [];
    c.accounts.forEach(e => {
      const s = STATE.sel[e.accountId];
      if (s && s.delta !== e.delta) {
        const a = window.ACCOUNTS_BY_ID[e.accountId];
        dirIssues.push(`${a.name}应为“${e.delta === 1 ? "增加" : "减少"}”`);
      }
    });

    const amtIssues = [];
    c.lines.forEach(l => {
      const s = STATE.sel[l.accountId];
      if (s) {
        const v = Number(s.amount) || 0;
        if (Math.round(v * 100) !== Math.round(l.amount * 100)) {
          amtIssues.push(`${window.ACCOUNTS_BY_ID[l.accountId].name}金额应为 ${money(l.amount)}`);
        }
      }
    });

    const dr = lines.filter(l => l.side === "借").reduce((s, l) => s + l.amount, 0);
    const cr = lines.filter(l => l.side === "贷").reduce((s, l) => s + l.amount, 0);
    const balanced = Math.round(dr * 100) === Math.round(cr * 100) && dr > 0;

    const ok = accountsOK && dirIssues.length === 0 && amtIssues.length === 0 && balanced;
    STATE.result = { ok, accountsOK, dirIssues, amtIssues, balanced, dr, cr };

    const item = (good, txt) => `<div class="check-item ${good ? "ok" : "no"}"><span class="ico">${good ? "✓" : "✗"}</span><span>${txt}</span></div>`;
    let html = `<h3>${ok ? "全部正确" : "还差一些"}</h3>`;
    html += item(accountsOK, accountsOK ? "科目集合正确"
      : `科目集合不符${missing.length ? "；缺少：" + esc(missing.join("、")) : ""}${extra.length ? "；多出：" + esc(extra.join("、")) : ""}`);
    html += item(dirIssues.length === 0 && Object.keys(STATE.sel).length >= 2,
      dirIssues.length === 0 ? "增减方向与科目性质一致" : esc(dirIssues.join("；")));
    html += item(amtIssues.length === 0, amtIssues.length === 0 ? "金额正确" : esc(amtIssues.join("；")));
    html += item(balanced, balanced ? `借贷平衡（借 ${money(dr)} = 贷 ${money(cr)}）` : `借贷不平衡（借 ${money(dr)} ≠ 贷 ${money(cr)}）`);
    html += `<div class="actions" style="margin-top:10px">
      <button type="button" class="ghost" id="btnReveal">查看解析与标准分录</button></div>
      <div id="revealInner"></div>`;
    const box = $("#checkResult");
    box.className = "result-box " + (ok ? "pass" : "fail");
    box.hidden = false;
    box.innerHTML = html;
    $("#btnReveal").addEventListener("click", revealAnswer);

    STATE.submitted = {
      caseId: STATE.caseId,
      lines, reason: STATE.reason,
      result: { accountsOK, dirIssues, amtIssues, balanced, dr, cr, ok }
    };
    STATE.revealShown = false;
    renderTAccounts(lines);
    updateContextLine();
    aiStatus(AI.hasKey() ? "已提交，可切换到“错因诊断”获取反馈。" : "已提交。填写 API Key 后可获取 AI 错因诊断。");
  }

  function renderTAccounts(lines) {
    const box = $("#taccounts");
    const byAcct = {};
    lines.forEach(l => {
      (byAcct[l.accountId] = byAcct[l.accountId] || []).push(l);
    });
    box.innerHTML = Object.keys(byAcct).map(id => {
      const a = window.ACCOUNTS_BY_ID[id];
      const drs = byAcct[id].filter(l => l.side === "借").map(l => money(l.amount)).join("<br>") || "";
      const crs = byAcct[id].filter(l => l.side === "贷").map(l => money(l.amount)).join("<br>") || "";
      return `<div class="tacct"><h4>${esc(a.name)}</h4><div class="body">
        <div class="side dr-side"><span class="cap">借方</span>${drs}</div>
        <div class="side cr-side"><span class="cap">贷方</span>${crs}</div>
      </div></div>`;
    }).join("") || '<p class="muted">没有分录可过账。</p>';
    box.hidden = false;
  }

  function revealAnswer() {
    const c = currentCase();
    STATE.revealShown = true;
    const inner = $("#revealInner");
    if (!inner) return;
    inner.innerHTML = `<div class="reveal">
      <h3 style="margin-top:0">标准分录</h3>
      ${journalTable(c.lines)}
      <h3>解析</h3>
      <p>${esc(c.reasoning)}</p>
      <p class="muted small">来源：${c.sources.map(id => {
        const s = window.SOURCES_BY_ID[id];
        return `${esc(s.file)} 第${s.page}页`;
      }).join("；")}</p></div>`;
    $("#btnReveal").disabled = true;
  }

  function resetCase() {
    STATE.sel = {}; STATE.reason = ""; STATE.result = null; STATE.submitted = null;
    STATE.hintsShown = 0; STATE.revealShown = false;
    $("#reasonInput").value = "";
    $("#hintBox").hidden = true;
    $("#checkResult").hidden = true;
    $("#taccounts").hidden = true;
    renderWorkbenchCase();
  }

  function showHint() {
    const c = currentCase();
    if (STATE.hintsShown >= c.hints.length) {
      $("#hintBox").hidden = false;
      $("#hintBox").innerHTML = "提示已全部放出。答案在“提交检查”后的“查看解析”里，但你也可以点右侧 AI 助教继续追问。";
      return;
    }
    const hint = c.hints[STATE.hintsShown++];
    $("#hintBox").hidden = false;
    $("#hintBox").innerHTML = `<b>提示 ${STATE.hintsShown}/${c.hints.length}：</b>${esc(hint)}`;
  }

  function initWorkbench() {
    const sel = $("#caseSelect");
    sel.innerHTML = window.CASES.map(c => `<option value="${c.id}">${esc(c.title)}</option>`).join("");
    sel.value = STATE.caseId;
    sel.addEventListener("change", () => {
      STATE.caseId = sel.value;
      resetCase();
      aiStatus("");
    });
    $("#btnCheck").addEventListener("click", checkCase);
    $("#btnHint").addEventListener("click", showHint);
    $("#btnClear").addEventListener("click", resetCase);
    $("#reasonInput").addEventListener("input", e => { STATE.reason = e.target.value; });
    renderWorkbenchCase();
  }

  /* ---------------- 跨期实验 ---------------- */

  function buildStages(exp, done, settled) {
    const monthly = exp.total / exp.periods;
    const stages = [];
    if (exp.id === "exp_prepaid") {
      stages.push({ label: "初始记录（12 月 1 日付款）", lines: [
        { accountId: "prepaid_expense", side: "借", amount: exp.total },
        { accountId: "cash", side: "贷", amount: exp.total }
      ], note: "服务尚未耗用，付款形成资产；现金减少。" });
      if (done > 0) stages.push({ label: `期末调整（已过 ${done} 个月）`, lines: [
        { accountId: "insurance_expense", side: "借", amount: monthly * done },
        { accountId: "prepaid_expense", side: "贷", amount: monthly * done }
      ], note: `每月耗用 ${money(monthly)}，本期把已耗用部分转为费用。` });
      else stages.push({ label: "期末调整（尚未开始受益）", lines: [], note: "服务尚未耗用，暂不转费用。" });
      stages.push({ label: "后续结算", lines: [], note: "没有后续结算——付款已在初始发生。" });
    } else if (exp.id === "rev_unearned") {
      stages.push({ label: "初始记录（1 月 1 日前收款）", lines: [
        { accountId: "cash", side: "借", amount: exp.total },
        { accountId: "unearned_revenue", side: "贷", amount: exp.total }
      ], note: "已收款但未履约，是负债；收款不等于赚取收入。" });
      if (done > 0) stages.push({ label: `期末调整（已过 ${done} 个月）`, lines: [
        { accountId: "unearned_revenue", side: "借", amount: monthly * done },
        { accountId: "rent_revenue", side: "贷", amount: monthly * done }
      ], note: `每月赚取 ${money(monthly)}，履约时负债转为收入。` });
      else stages.push({ label: "期末调整（租期尚未开始）", lines: [], note: "尚未履约，暂不确认收入。" });
      stages.push({ label: "后续结算", lines: [], note: "没有后续结算——收款已在初始发生。" });
    } else if (exp.id === "exp_accrued") {
      stages.push({ label: "期末确认（5 月 31 日）", lines: [
        { accountId: "wages_expense", side: "借", amount: exp.total },
        { accountId: "wages_payable", side: "贷", amount: exp.total }
      ], note: "员工已提供服务，费用发生；尚未支付，形成应付工资。" });
      if (settled) stages.push({ label: "后续结算（6 月 2 日付款 5000）", lines: [
        { accountId: "wages_payable", side: "借", amount: exp.total },
        { accountId: "wages_expense", side: "借", amount: exp.followUp - exp.total },
        { accountId: "cash", side: "贷", amount: exp.followUp }
      ], note: `付款 5000 中，${money(exp.total)} 冲减旧应付，${money(exp.followUp - exp.total)} 是本期新增费用——不能全部冲应付。` });
      else stages.push({ label: "后续结算（尚未付款）", lines: [], note: "应付工资仍挂在账上。" });
    } else if (exp.id === "rev_accrued") {
      stages.push({ label: "期末确认（1 月 31 日）", lines: [
        { accountId: "interest_receivable", side: "借", amount: exp.total },
        { accountId: "interest_revenue", side: "贷", amount: exp.total }
      ], note: "利息已赚取但未收到，形成应收利息。" });
      if (settled) stages.push({ label: "后续结算（2 月 15 日收款 320）", lines: [
        { accountId: "cash", side: "借", amount: exp.followUp },
        { accountId: "interest_receivable", side: "贷", amount: exp.total },
        { accountId: "interest_revenue", side: "贷", amount: exp.followUp - exp.total }
      ], note: `收款 320 中，${money(exp.total)} 冲减应收利息，${money(exp.followUp - exp.total)} 是本期新增收入。` });
      else stages.push({ label: "后续结算（尚未收到）", lines: [], note: "应收利息仍挂在账上。" });
    }
    return stages;
  }

  function expSummary(exp, done, settled) {
    const monthly = exp.total / exp.periods;
    if (exp.id === "exp_prepaid") {
      return [
        { k: "预付费用余额", v: money(exp.total - monthly * done) },
        { k: "已确认保险费用", v: money(monthly * done) },
        { k: "本期利润影响", v: "−" + money(done > 0 ? monthly : 0) }
      ];
    }
    if (exp.id === "rev_unearned") {
      return [
        { k: "递延收入余额", v: money(exp.total - monthly * done) },
        { k: "已确认租金收入", v: money(monthly * done) },
        { k: "本期利润影响", v: "+" + money(done > 0 ? monthly : 0) }
      ];
    }
    if (exp.id === "exp_accrued") {
      return [
        { k: "应付工资余额", v: money(settled ? 0 : exp.total) },
        { k: "累计工资费用", v: money(settled ? exp.followUp : exp.total) },
        { k: "累计付现金额", v: money(settled ? exp.followUp : 0) }
      ];
    }
    return [
      { k: "应收利息余额", v: money(settled ? 0 : exp.total) },
      { k: "累计利息收入", v: money(settled ? exp.followUp : exp.total) },
      { k: "累计收现金额", v: money(settled ? exp.followUp : 0) }
    ];
  }

  const OMIT = {
    exp_prepaid: [["资产（预付费用）", "高估"], ["费用", "低估"], ["利润", "高估"]],
    rev_unearned: [["负债（递延收入）", "高估"], ["收入", "低估"], ["利润", "低估"]],
    exp_accrued: [["负债（应付工资）", "低估"], ["费用", "低估"], ["利润", "高估"]],
    rev_accrued: [["资产（应收利息）", "低估"], ["收入", "低估"], ["利润", "低估"]]
  };

  function renderExperiment() {
    const tabs = $("#expTabs");
    tabs.innerHTML = "";
    window.EXPERIMENTS.forEach(e => {
      const b = h("button", { type: "button", class: e.id === STATE.expId ? "active" : "" }, esc(e.kind));
      b.addEventListener("click", () => { STATE.expId = e.id; STATE.expDone = 3; STATE.expSettled = true; renderExperiment(); });
      tabs.appendChild(b);
    });
    const exp = window.EXPERIMENTS.find(e => e.id === STATE.expId);
    $("#expTitle").textContent = exp.label;
    $("#expStory").textContent = exp.story;

    const ctrl = $("#expControls");
    ctrl.innerHTML = "";
    const isDeferral = exp.id === "exp_prepaid" || exp.id === "rev_unearned";
    if (isDeferral) {
      ctrl.innerHTML = `<label for="expRange">已过 ${STATE.expDone} 个月</label>
        <input id="expRange" type="range" min="0" max="${exp.periods}" step="1" value="${STATE.expDone}">
        <span class="val">${STATE.expDone}/${exp.periods}</span>`;
      const r = $("#expRange");
      r.addEventListener("input", () => { STATE.expDone = Number(r.value); renderExperiment(); });
    } else {
      const cbId = "expSettle";
      ctrl.innerHTML = `<label style="display:flex;gap:8px;align-items:center;cursor:pointer">
        <input id="${cbId}" type="checkbox" ${STATE.expSettled ? "checked" : ""} style="width:auto">
        已完成后续结算（${exp.id === "exp_accrued" ? "付款" : "收款"} ${money(exp.followUp)}）</label>`;
      $("#" + cbId).addEventListener("change", e => { STATE.expSettled = e.target.checked; renderExperiment(); });
    }

    const stages = buildStages(exp, STATE.expDone, STATE.expSettled);
    $("#expTimeline").innerHTML = stages.map(st => `
      <div class="stage">
        <div class="stage-label">${esc(st.label)}</div>
        ${st.lines.length ? journalTable(st.lines) : '<p class="muted small" style="margin:4px 0">本阶段无分录。</p>'}
        <div class="stage-note">${esc(st.note)}</div>
      </div>`).join("");

    $("#expBalance").innerHTML = expSummary(exp, STATE.expDone, STATE.expSettled)
      .map(x => `<div class="bal"><div class="k">${esc(x.k)}</div><div class="v">${x.v}</div></div>`).join("");

    $("#expOmit").querySelector("tbody").innerHTML =
      OMIT[exp.id].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("");
    const s = window.SOURCES_BY_ID[exp.source];
    $("#expSource").textContent = `来源：${s.file} 第${s.page}页。`;
  }

  /* ---------------- 资料与来源 ---------------- */

  const MATERIALS = [
    { file: "01_会计要素与科目.md", title: "会计要素与科目", status: "初版", note: "资产/负债/权益定义与常见科目性质" },
    { file: "02_借贷规则与T型账户.md", title: "借贷规则与 T 型账户", status: "待撰写", note: "复式记账、过账与试算平衡" },
    { file: "03_经济业务分步推理.md", title: "经济业务分步推理", status: "待撰写", note: "从业务到分录的六步法" },
    { file: "04_权责发生制与确认期间.md", title: "权责发生制与确认期间", status: "初版", note: "收付实现 vs 权责发生" },
    { file: "05_四类调整分录.md", title: "四类调整分录", status: "待撰写", note: "应计与递延的四个象限" },
    { file: "06_典型案例与常见误区.md", title: "典型案例与常见误区", status: "待撰写", note: "课件原题与诊断要点" }
  ];

  let materialCache = {};

  function miniMarkdown(md) {
    const lines = esc(md).split(/\r?\n/);
    let out = [], inList = false;
    const inline = t => t
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
    lines.forEach(raw => {
      const line = raw.trimEnd();
      if (/^\s*[-*]\s+/.test(line)) {
        if (!inList) { out.push("<ul>"); inList = true; }
        out.push("<li>" + inline(line.replace(/^\s*[-*]\s+/, "")) + "</li>");
        return;
      }
      if (inList) { out.push("</ul>"); inList = false; }
      if (/^###\s+/.test(line)) out.push("<h3>" + inline(line.replace(/^###\s+/, "")) + "</h3>");
      else if (/^##\s+/.test(line)) out.push("<h2>" + inline(line.replace(/^##\s+/, "")) + "</h2>");
      else if (/^#\s+/.test(line)) out.push("<h1>" + inline(line.replace(/^#\s+/, "")) + "</h1>");
      else if (line === "") out.push("");
      else out.push("<p>" + inline(line) + "</p>");
    });
    if (inList) out.push("</ul>");
    return out.join("\n");
  }

  async function renderMaterials() {
    const wrap = $("#materialList");
    wrap.innerHTML = MATERIALS.map((m, i) => `
      <div class="material-card">
        <div class="status ${m.status === "初版" ? "" : "muted"}">${esc(m.status)}</div>
        <h3>${esc(m.title)}</h3>
        <p class="muted small">${esc(m.note)}</p>
        <button class="ghost" type="button" data-mat="${i}">${m.status === "初版" ? "查看材料" : "尚未生成"}</button>
        <div class="material-viewer" data-viewer="${i}"></div>
      </div>`).join("");
    $$("[data-mat]", wrap).forEach(btn => btn.addEventListener("click", async () => {
      const i = Number(btn.dataset.mat);
      const viewer = wrap.querySelector(`[data-viewer="${i}"]`);
      const m = MATERIALS[i];
      if (m.status !== "初版") {
        viewer.innerHTML = '<p class="muted small">该材料尚未整理。AI 不会使用未列出的内容作答。</p>';
        return;
      }
      if (materialCache[m.file]) { viewer.innerHTML = materialCache[m.file]; return; }
      try {
        const res = await fetch("./knowledge/" + encodeURIComponent(m.file));
        if (!res.ok) throw new Error("HTTP " + res.status);
        const md = await res.text();
        materialCache[m.file] = miniMarkdown(md);
        viewer.innerHTML = materialCache[m.file];
      } catch (e) {
        viewer.innerHTML = '<p class="muted small">读取失败：需要通过本地静态服务器（http://）打开页面，双击 file:// 时浏览器会拦截资料读取。</p>';
      }
    }));
    renderSourcesTable();
  }

  function renderSourcesTable() {
    const tbody = $("#sourceTable") && $("#sourceTable").querySelector("tbody");
    if (!tbody || tbody.childElementCount) return;
    tbody.innerHTML = window.SOURCES.map(s => `
      <tr><td><code>${esc(s.id)}</code></td><td>${esc(s.file)} · 第${s.page}页</td>
      <td>${esc(s.excerpt)}</td><td>${s.verified === "text" ? "已提取文字" : "待视觉核验"}</td></tr>`).join("");
  }

  /* ---------------- AI ---------------- */

  function aiStatus(msg, cls) {
    const el = $("#aiStatus");
    el.textContent = msg || "";
    el.className = "ai-status small " + (cls || "muted");
  }

  function updateApiState() {
    const dot = $("#apiDot"), label = $("#apiLabel");
    if (AI.hasKey()) { dot.className = "dot on"; label.textContent = "已填 Key（浏览器直连）"; }
    else { dot.className = "dot"; label.textContent = "未连接模型"; }
  }

  function updateContextLine() {
    const c = currentCase();
    const sub = STATE.submitted && STATE.submitted.caseId === STATE.caseId ? "已提交" : "未提交";
    $("#aiContext").textContent = `当前题目：${c.title} · ${sub}`;
  }

  const MODE_PLACEHOLDER = {
    hint: "说说你卡在哪一步，或直接点下面的快捷提问",
    diagnose: "先提交检查；然后在诊断模式下点“发送”，AI 会结合你的作答和理由分析",
    qa: "针对课件内容提问；超出范围的会被拒答"
  };

  function updateAiQuick() {
    const box = $("#aiQuick");
    const sets = {
      hint: ["我不知道该选哪个科目", "帮我看业务实质", "方向我拿不准"],
      diagnose: ["分析我的错因"],
      qa: ["预付款项为什么是资产？", "收到现金为什么不算收入？", "计提和支付有什么区别？", "合并报表怎么编？（超范围测试）"]
    };
    const items = sets[STATE.aiMode] || [];
    box.innerHTML = items.map(q => `<button type="button">${esc(q)}</button>`).join("");
    $$("button", box).forEach(b => b.addEventListener("click", () => {
      $("#aiInput").value = b.textContent;
      sendAi();
    }));
    $("#aiInput").placeholder = MODE_PLACEHOLDER[STATE.aiMode];
  }

  function setAiMode(mode) {
    STATE.aiMode = mode;
    $$(".ai-modes button").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
    updateAiQuick();
    updateContextLine();
  }

  function addMsg(role, content, meta) {
    const log = $("#aiLog");
    const wrap = h("div", { class: "msg " + role });
    wrap.innerHTML = `<div class="who">${role === "user" ? "你" : "AI 助教"}</div>
      <div class="bubble">${esc(content)}</div>${meta || ""}`;
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return wrap;
  }

  function addBusy() {
    const log = $("#aiLog");
    const wrap = h("div", { class: "msg assistant busy" });
    wrap.innerHTML = `<div class="who">AI 助教</div><div class="bubble">正在调用 deepseek-chat……</div>`;
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return wrap;
  }

  function msgMeta(r) {
    const bits = [];
    if (r.model) bits.push(r.model);
    if (r.latencyMs != null) bits.push(r.latencyMs + " ms");
    if (r.usage && r.usage.total_tokens) bits.push(r.usage.total_tokens + " tokens");
    return bits.length ? `<div class="meta-line">${bits.join(" · ")}</div>` : "";
  }

  /* —— 材料检索：只用已审核的知识库节点 + 案例 —— */
  function bigrams(s) {
    const t = String(s).replace(/[\s\p{P}]/gu, "");
    const set = new Set();
    for (let i = 0; i < t.length - 1; i++) set.add(t.substr(i, 2));
    return set;
  }

  function buildCorpus() {
    const corpus = [];
    window.ACCOUNTS.forEach(a => corpus.push({
      key: "acct:" + a.id,
      text: `科目「${a.name}」（${a.element}）：${a.definition} 设置原因：${a.why} 适用条件：${a.condition} 易混淆：${a.confusions.join(" ")}`,
      sources: a.sources.slice(0, 2)
    }));
    window.CONCEPTS.forEach(c => corpus.push({
      key: "concept:" + c.id,
      text: `概念「${c.name}」：${c.summary} ${c.body}`,
      sources: c.sources.slice(0, 2)
    }));
    window.CASES.forEach(c => corpus.push({
      key: "case:" + c.id,
      text: `案例「${c.title}」：${c.prompt} 解析：${c.reasoning}`,
      sources: c.sources
    }));
    return corpus;
  }

  function retrieve(query, c) {
    const q = bigrams((query || "") + " " + (c.prompt || "") + " " + c.concepts.join(" "));
    const corpus = buildCorpus();
    const scored = corpus.map(e => {
      const b = bigrams(e.text);
      let score = 0;
      b.forEach(g => { if (q.has(g)) score++; });
      if (e.key === "case:" + c.id) score += 100;
      return { e, score };
    }).sort((a, b) => b.score - a.score);
    return scored.filter(x => x.score > 0).slice(0, 6).map(x => x.e);
  }

  function materialBlock(entries) {
    const lines = entries.map(e => {
      const srcs = e.sources.map(id => {
        const s = window.SOURCES_BY_ID[id];
        return `[来源ID: ${id}]（${s.file} 第${s.page}页）`;
      }).join(" ");
      return `- ${e.text}\n  ${srcs}`;
    });
    return "【教学材料】\n" + lines.join("\n");
  }

  const ERR_LABEL = {
    business_understanding: "业务理解", account_identification: "科目识别", account_nature: "账户性质",
    increase_decrease: "增减方向", debit_credit: "借贷方向", period_recognition: "确认期间",
    amount: "金额计算", none: "无错误"
  };

  function buildUserContent(mode, question) {
    const c = currentCase();
    const sub = STATE.submitted && STATE.submitted.caseId === STATE.caseId ? STATE.submitted : null;
    const entries = retrieve(question + " " + (sub ? sub.reason : ""), c);
    const allowed = Array.from(new Set(entries.flatMap(e => e.sources)));
    const parts = [materialBlock(entries)];
    parts.push(`【题目】${c.title}（${c.date}，${c.currency}）\n${c.prompt}`);
    if (sub) {
      const lines = sub.lines.map(l => `${window.ACCOUNTS_BY_ID[l.accountId].name} ${l.side} ${money(l.amount)}`).join("；");
      parts.push(`【学生分录】${lines || "未填写"}`);
      parts.push(`【学生理由】${sub.reason || "（未填写）"}`);
      const r = sub.result;
      const prog = [];
      prog.push("科目集合：" + (r.accountsOK ? "正确" : "不符"));
      prog.push("增减方向：" + (r.dirIssues.length ? "有误：" + r.dirIssues.join("；") : "正确"));
      prog.push("金额：" + (r.amtIssues.length ? "有误：" + r.amtIssues.join("；") : "正确"));
      prog.push(`借贷平衡：${r.balanced ? "平衡" : "不平衡"}（借 ${money(r.dr)}，贷 ${money(r.cr)}）`);
      parts.push("【程序校验结果】" + prog.join(" | "));
    } else {
      const chosen = Object.keys(STATE.sel).map(id => {
        const a = window.ACCOUNTS_BY_ID[id];
        return `${a.name}（${STATE.sel[id].delta === 1 ? "增加" : "减少"}）`;
      });
      if (chosen.length) parts.push("【学生当前选择】" + chosen.join("、"));
      if (STATE.reason) parts.push("【学生理由】" + STATE.reason);
    }
    if (question) parts.push("【学生提问】" + question);
    parts.push("【合法来源ID】" + allowed.join(", "));
    return { content: parts.join("\n\n"), allowed };
  }

  async function sendAi() {
    if (STATE.aiBusy) return;
    const input = $("#aiInput");
    let question = input.value.trim();
    const mode = STATE.aiMode;
    if (mode === "diagnose" && (!STATE.submitted || STATE.submitted.caseId !== STATE.caseId)) {
      aiStatus("请先在工作台点“提交检查”，再进行错因诊断。", "bad");
      return;
    }
    if (!AI.hasKey()) {
      aiStatus("尚未连接模型：点右上角“API 设置”填写 DeepSeek Key。规则判题不受影响。", "bad");
      $("#keyDialog").showModal();
      return;
    }
    if (mode !== "diagnose" && !question) { input.focus(); return; }
    if (mode === "qa" && !question) { input.focus(); return; }

    const caseIdAtSend = STATE.caseId;
    const seq = ++STATE.aiSeq;
    STATE.aiBusy = true;
    $("#aiSend").disabled = true;
    if (question) addMsg("user", question);
    input.value = "";
    const busyEl = addBusy();
    aiStatus("请求中……");

    const { content, allowed } = buildUserContent(mode, question);
    let system = window.PROMPTS.COMMON;
    if (mode === "hint") system += "\n\n" + window.PROMPTS.HINT;
    if (mode === "diagnose") system += "\n\n" + window.PROMPTS.DIAGNOSE;
    if (mode === "qa") system += "\n\n" + window.PROMPTS.QA;

    const res = await AI.callModel([
      { role: "system", content: system },
      { role: "user", content }
    ], { json: mode === "diagnose", temperature: mode === "diagnose" ? 0.1 : 0.3 });

    busyEl.remove();
    STATE.aiBusy = false;
    $("#aiSend").disabled = false;

    if (seq !== STATE.aiSeq || STATE.caseId !== caseIdAtSend) return; // 切题后丢弃旧反馈

    if (!res.ok) {
      addMsg("assistant", res.message, `<div class="meta-line err">${esc(res.error || "error")}</div>`);
      aiStatus("调用失败：" + (res.error || "未知错误"), "bad");
      return;
    }

    if (mode === "diagnose") {
      renderDiagnosis(res, allowed);
    } else {
      const sources = AI.extractSources(res.text, allowed);
      const clean = AI.stripSourceMarkers(res.text).trim();
      const isRefusal = /无法回答/.test(clean);
      const chips = sources.length
        ? `<div class="srclist">${sources.map(id => `<span>${esc(window.SOURCES_BY_ID[id].file)} 第${window.SOURCES_BY_ID[id].page}页</span>`).join("")}</div>`
        : (isRefusal ? "" : `<div class="meta-line err">未返回可核验来源</div>`);
      addMsg("assistant", clean, chips + msgMeta(res));
      aiStatus(res.latencyMs + " ms · 模型：" + res.model);
    }
    updateContextLine();
  }

  function renderDiagnosis(res, allowed) {
    let data = null;
    try { data = JSON.parse(res.text); } catch (e) { /* 格式异常 */ }
    if (!data || !data.status) {
      addMsg("assistant", AI.stripSourceMarkers(res.text).trim(),
        `<div class="meta-line err">返回格式异常：未通过 JSON 校验，仅供参考</div>` + msgMeta(res));
      aiStatus("返回格式异常（未通过校验）", "bad");
      return;
    }
    const srcs = (data.sourceIds || []).filter(id => allowed.indexOf(id) !== -1);
    const statusLabel = { ok: "诊断完成", insufficient: "资料不足", out_of_scope: "超出范围" }[data.status] || data.status;
    let body = "";
    if (data.status === "ok") {
      body = `主要错因：${ERR_LABEL[data.primaryError] || data.primaryError}` +
        (data.secondaryErrors && data.secondaryErrors.length ? "（次要：" + data.secondaryErrors.map(x => ERR_LABEL[x] || x).join("、") + "）" : "") +
        `\n\n${data.explanation}\n\n引导问题：${data.nextQuestion || "—"}`;
      if (data.evidenceFromStudent) body += `\n\n引用你的理由：“${data.evidenceFromStudent}”`;
    } else {
      body = data.status === "out_of_scope"
        ? "无法回答：当前教学材料不覆盖这个问题，请换一个与本知识点相关的问题。"
        : (data.explanation || "无法回答：当前教学材料不足以判断。");
    }
    const chips = srcs.length
      ? `<div class="srclist">${srcs.map(id => `<span>${esc(window.SOURCES_BY_ID[id].file)} 第${window.SOURCES_BY_ID[id].page}页</span>`).join("")}</div>`
      : "";
    addMsg("assistant", `【${statusLabel}】\n${body}`, chips + msgMeta(res));
    aiStatus(res.latencyMs + " ms · " + srcs.length + " 处来源");
  }

  function initAi() {
    $$(".ai-modes button").forEach(b => b.addEventListener("click", () => setAiMode(b.dataset.mode)));
    $("#aiSend").addEventListener("click", sendAi);
    $("#aiInput").addEventListener("keydown", e => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) sendAi();
    });
    updateAiQuick();
    updateContextLine();
    aiStatus(AI.hasKey() ? "已连接。做题后可获取反馈。" : "未连接模型：判题与讲解可离线使用。");
  }

  /* ---------------- Key 弹窗 ---------------- */

  function initKeyDialog() {
    const dlg = $("#keyDialog");
    $("#openKey").addEventListener("click", () => {
      AI.mountSettings({ onSaved: updateApiState, onCleared: updateApiState }).open();
    });
    $("#btnCloseKey").addEventListener("click", () => dlg.close());
    $("#btnSaveKey").addEventListener("click", () => {
      const v = $("#keyInput").value.trim();
      if (!v) { $("#keyStatus").textContent = "请输入 Key。"; $("#keyStatus").className = "key-status small bad"; return; }
      AI.setKey(v);
      $("#keyInput").value = "";
      $("#keyStatus").textContent = "已保存到本标签页（sessionStorage）。建议点“测试连接”验证。";
      $("#keyStatus").className = "key-status small ok";
      updateApiState();
    });
    $("#btnClearKey").addEventListener("click", () => {
      AI.clearKey();
      $("#keyStatus").textContent = "已清除 Key。";
      $("#keyStatus").className = "key-status small";
      updateApiState();
    });
    $("#btnTest").addEventListener("click", async () => {
      const v = $("#keyInput").value.trim();
      if (v) AI.setKey(v);
      if (!AI.hasKey()) { $("#keyStatus").textContent = "请先输入 Key。"; $("#keyStatus").className = "key-status small bad"; return; }
      $("#keyStatus").textContent = "测试中……";
      $("#keyStatus").className = "key-status small muted";
      $("#btnTest").disabled = true;
      const r = await AI.testConnection();
      $("#btnTest").disabled = false;
      if (r.ok) {
        $("#keyStatus").textContent = `连接成功：${r.model} · ${r.latencyMs} ms · 回复“${r.text.trim()}”`;
        $("#keyStatus").className = "key-status small ok";
        AI.setKey(v || AI.getKey());
        $("#keyInput").value = "";
        $("#apiDot").className = "dot on";
      } else {
        $("#keyStatus").textContent = r.message;
        $("#keyStatus").className = "key-status small bad";
      }
      updateApiState();
    });
    updateApiState();
  }

  /* ---------------- 初始化 ---------------- */

  function init() {
    $$("#tabs button").forEach(b => b.addEventListener("click", () => switchTab(b.dataset.tab)));
    $$("[data-goto]").forEach(b => b.addEventListener("click", () => switchTab(b.dataset.goto)));
    initWorkbench();
    initAi();
    initKeyDialog();
    updateApiState();
    // Allow links from course previews to open the matching existing module.
    const route = new URLSearchParams(window.location.search);
    const view = route.get("view");
    const experiment = route.get("experiment");
    if (window.EXPERIMENTS.some(e => e.id === experiment)) STATE.expId = experiment;
    if (["goal", "map", "workbench", "experiment", "materials", "about"].includes(view)) switchTab(view);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
