/* DeepSeek API 适配层（全站共用）
 * - Key 默认只存 sessionStorage；用户勾选「记住此设备」后存 localStorage（跨标签页/重开浏览器）
 * - Key 不写源码、不进导出；设置仅在弹窗中展示脱敏状态
 * - 浏览器直连 https://api.deepseek.com/chat/completions（已实测 CORS 放行）
 */
window.AI = (function () {
  const ENDPOINT = "https://api.deepseek.com/chat/completions";
  const MODEL = "deepseek-chat";
  const KEY_SESSION = "acctlab.ds_key";
  const KEY_LOCAL = "acctlab.ds_key.local";
  const REMEMBER = "acctlab.ds_remember";
  const TIMEOUT_MS = 60000;

  let conn = "unknown"; // unknown | ok | error

  function getKey() {
    try { const local = localStorage.getItem(KEY_LOCAL); if (local) return local; } catch (e) { /* localStorage 可能被隐私设置阻止 */ }
    try { return sessionStorage.getItem(KEY_SESSION) || ""; } catch (e) { return ""; }
  }
  /* 返回 "local" | "session" | false。记住失败时回退到当前标签页，避免看起来保存成功但什么都没存。 */
  function setKey(k, remember) {
    const key = String(k || "").trim();
    if (!key) return false;
    if (remember) {
      try {
        localStorage.setItem(KEY_LOCAL, key);
        localStorage.setItem(REMEMBER, "1");
      } catch (e) {
        try { sessionStorage.setItem(KEY_SESSION, key); } catch (e2) { return false; }
        try { localStorage.removeItem(KEY_LOCAL); localStorage.setItem(REMEMBER, "0"); } catch (e3) {}
        return "session";
      }
      try { sessionStorage.removeItem(KEY_SESSION); } catch (e4) {}
      return "local";
    }
    try { sessionStorage.setItem(KEY_SESSION, key); } catch (e) { return false; }
    try { localStorage.removeItem(KEY_LOCAL); localStorage.setItem(REMEMBER, "0"); } catch (e) {}
    return "session";
  }
  function setRemember(flag) {
    const key = getKey();
    if (!key) return false;
    if (!flag) {
      try { sessionStorage.setItem(KEY_SESSION, key); } catch (e) { return false; }
      try { localStorage.removeItem(KEY_LOCAL); localStorage.setItem(REMEMBER, "0"); } catch (e) {}
      return "session";
    }
    try {
      localStorage.setItem(KEY_LOCAL, key);
      localStorage.setItem(REMEMBER, "1");
    } catch (e) {
      try { sessionStorage.setItem(KEY_SESSION, key); } catch (e2) { return false; }
      try { localStorage.removeItem(KEY_LOCAL); localStorage.setItem(REMEMBER, "0"); } catch (e3) {}
      return "session";
    }
    try { sessionStorage.removeItem(KEY_SESSION); } catch (e4) {}
    return "local";
  }
  function storageHint() {
    if (location.protocol === "file:") return "当前页面是用 file:// 打开的，部分浏览器不允许跨会话保存；请改用 http://localhost:8000 打开。";
    return "";
  }
  function storageInfo() {
    let localOk = false;
    try {
      const probe = "__acctlab_probe__";
      localStorage.setItem(probe, "1");
      localOk = localStorage.getItem(probe) === "1";
      localStorage.removeItem(probe);
    } catch (e) { localOk = false; }
    return { origin: location.protocol === "file:" ? "file://" : location.host, localOk, remembered: remembered(), has: hasKey() };
  }
  function remembered() {
    try { return localStorage.getItem(REMEMBER) === "1" && !!localStorage.getItem(KEY_LOCAL); }
    catch (e) { return false; }
  }
  function clearKey() {
    try { sessionStorage.removeItem(KEY_SESSION); } catch (e) {}
    try { localStorage.removeItem(KEY_LOCAL); localStorage.removeItem(REMEMBER); } catch (e) {}
    conn = "unknown";
  }
  function hasKey() { return !!getKey(); }
  function maskedKey() {
    const k = getKey();
    if (!k) return "";
    return "••••••" + k.slice(-4);
  }
  function setConnState(v) { conn = v === "ok" || v === "error" ? v : "unknown"; }
  function connState() { return conn; }
  function dotClass() {
    if (!hasKey()) return "";
    if (conn === "ok") return " on";
    if (conn === "error") return " err";
    return " saved";
  }

  function friendlyError(status, body) {
    const msg = (body && (body.error && body.error.message)) || "";
    switch (status) {
      case 401: return "API Key 无效或已失效（401）。请在设置中更换 Key。";
      case 402: return "账户余额不足（402）。请在 DeepSeek 平台充值后重试。";
      case 403: return "没有访问权限（403）。请检查 Key 是否可用。";
      case 429: return "请求过于频繁（429）。请稍候再试。";
      case 400: return "请求格式被拒绝（400）：" + msg;
      case 503: return "模型服务繁忙（503）。请稍后重试。";
      default:
        return status >= 500
          ? "模型服务暂时不可用（" + status + "），请稍后重试。规则练习不受影响。"
          : "接口返回错误（" + status + "）：" + msg;
    }
  }

  async function callModel(messages, opts) {
    opts = opts || {};
    const key = getKey();
    if (!key) return { ok: false, error: "no_key", message: "尚未连接 AI 助教。" };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const started = performance.now();
    const body = {
      model: opts.model || MODEL,
      messages,
      temperature: opts.temperature == null ? 0.2 : opts.temperature,
      max_tokens: opts.maxTokens || 900,
      stream: false
    };
    if (opts.json) body.response_format = { type: "json_object" };
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
        body: JSON.stringify(body),
        signal: controller.signal
      });
      const latencyMs = Math.round(performance.now() - started);
      const text = await res.text();
      let json = null;
      try { json = JSON.parse(text); } catch (e) { /* 可能不是 JSON */ }
      if (!res.ok) {
        setConnState("error");
        return { ok: false, error: "http_" + res.status, status: res.status,
                 message: friendlyError(res.status, json), latencyMs };
      }
      if (!json || !json.choices || !json.choices[0] || !json.choices[0].message) {
        setConnState("error");
        return { ok: false, error: "bad_response", message: "接口返回格式异常，未获得有效回复。", latencyMs };
      }
      setConnState("ok");
      return {
        ok: true,
        text: json.choices[0].message.content || "",
        usage: json.usage || null,
        model: json.model || MODEL,
        latencyMs
      };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - started);
      setConnState("error");
      if (err && err.name === "AbortError") {
        return { ok: false, error: "timeout", message: "请求超时（60 秒）。规则练习不受影响。", latencyMs };
      }
      return { ok: false, error: "network",
               message: "网络请求失败：无法连接 DeepSeek，或被浏览器跨域策略拦截。请确认用 http(s) 打开页面并联网。",
               latencyMs };
    } finally {
      clearTimeout(timer);
    }
  }

  /* 从模型回复中抽取 [[src:id]] 并校验是否在允许列表内 */
  function extractSources(text, allowedIds) {
    const found = [];
    const re = /\[\[src:([a-z0-9_]+)\]\]/gi;
    let m;
    while ((m = re.exec(text)) !== null) {
      const id = m[1];
      if (allowedIds.indexOf(id) !== -1 && found.indexOf(id) === -1) found.push(id);
    }
    return found;
  }
  function stripSourceMarkers(text) {
    return text.replace(/\s*\[\[src:[a-z0-9_]+\]\]/gi, "");
  }

  /* 测试连接：一次最小调用，验证 Key、网络与模型名 */
  async function testConnection() {
    return callModel(
      [{ role: "user", content: "只回复两个字：连通" }],
      { maxTokens: 8, temperature: 0 }
    );
  }

  /* ---------- 轻量 Markdown 渲染（先转义，再解析） ---------- */
  function escMarkup(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, m =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function inlineMd(s) {
    return escMarkup(s)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function renderMarkdown(src) {
    let text = String(src || "").replace(/\r\n?/g, "\n");
    const codes = [];
    text = text.replace(/```[^\n]*\n([\s\S]*?)```/g, (m, c) => {
      codes.push(c);
      return "\n@@AICODE" + (codes.length - 1) + "@@\n";
    });
    const lines = text.split("\n");
    const out = [];
    let listType = null, listItems = [], para = [];
    const flushPara = () => { if (para.length) { out.push("<p>" + para.map(inlineMd).join("<br>") + "</p>"); para = []; } };
    const flushList = () => {
      if (listType) { out.push("<" + listType + ">" + listItems.map(x => "<li>" + inlineMd(x) + "</li>").join("") + "</" + listType + ">"); }
      listType = null; listItems = [];
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const cm = line.match(/^@@AICODE(\d+)@@$/);
      if (cm) { flushPara(); flushList(); out.push("<pre><code>" + escMarkup(codes[Number(cm[1])] || "") + "</code></pre>"); continue; }
      if (!line.trim()) { flushPara(); flushList(); continue; }
      const t = line.trim();
      if (t.startsWith("|")) {
        const rows = [];
        let j = i;
        while (j < lines.length && lines[j].trim().startsWith("|")) { rows.push(lines[j].trim()); j++; }
        if (rows.length >= 2 && /^\|?[\s:|-]+\|?$/.test(rows[1])) {
          flushPara(); flushList();
          const cells = r => r.replace(/^\||\|$/g, "").split("|").map(x => x.trim());
          const head = cells(rows[0]), body = rows.slice(2).map(cells);
          out.push('<div class="ai-table-wrap"><table><thead><tr>' + head.map(x => "<th>" + inlineMd(x) + "</th>").join("") + "</tr></thead><tbody>" +
            body.map(r => "<tr>" + r.map(x => "<td>" + inlineMd(x) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>");
          i = j - 1;
          continue;
        }
      }
      let m = t.match(/^(#{1,4})\s+(.*)$/);
      if (m) { flushPara(); flushList(); const lv = m[1].length; out.push("<h" + lv + ">" + inlineMd(m[2]) + "</h" + lv + ">"); continue; }
      m = t.match(/^[-*]\s+(.*)$/);
      if (m) { flushPara(); if (listType !== "ul") { flushList(); listType = "ul"; } listItems.push(m[1]); continue; }
      m = t.match(/^\d+[.、]\s+(.*)$/);
      if (m) { flushPara(); if (listType !== "ol") { flushList(); listType = "ol"; } listItems.push(m[1]); continue; }
      m = t.match(/^>\s?(.*)$/);
      if (m) { flushPara(); flushList(); out.push("<blockquote>" + inlineMd(m[1]) + "</blockquote>"); continue; }
      if (listType) flushList();
      para.push(t);
    }
    flushPara(); flushList();
    return out.join("");
  }
  function renderAnswer(text) {
    return '<div class="ai-md">' + renderMarkdown(text) + '</div><div class="ai-answer-tools"><button type="button" class="ai-copy">复制</button></div>';
  }

  /* ---------- 全站统一样式 ---------- */
  function ensureStyles() {
    if (document.getElementById("aiSharedStyles")) return;
    const st = document.createElement("style");
    st.id = "aiSharedStyles";
    st.textContent = `
      .ai-dot.saved{background:#d39b00!important}
      .ai-dot.err{background:#c0392b!important}
      .ai-md{font-size:14px;line-height:1.78;white-space:normal;overflow-wrap:anywhere}
      .ai-md h1,.ai-md h2,.ai-md h3,.ai-md h4{font-size:15.5px;margin:10px 0 6px;line-height:1.5}
      .ai-md h1{font-size:17px}.ai-md h2{font-size:16px}
      .ai-md p{margin:6px 0}
      .ai-md ul,.ai-md ol{margin:6px 0;padding-left:20px}
      .ai-md li{margin:3px 0}
      .ai-md blockquote{margin:8px 0;padding:6px 10px;border-left:3px solid #cfd8e3;background:#f7f9fb;color:#515154}
      .ai-md pre{margin:8px 0;padding:10px 12px;background:#f5f6f8;border-radius:8px;overflow:auto;font-size:12.5px;line-height:1.65}
      .ai-md code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:#f1f3f5;border-radius:4px;padding:1px 4px;font-size:12.5px}
      .ai-md pre code{background:none;padding:0}
      .ai-table-wrap{overflow-x:auto;margin:8px 0}
      .ai-md table{border-collapse:collapse;width:100%;font-size:13px}
      .ai-md th,.ai-md td{border:1px solid #e2e6ea;padding:5px 8px;text-align:left;vertical-align:top}
      .ai-md th{background:#f7f8fa;font-weight:600}
      .ai-answer-tools{display:flex;gap:10px;margin-top:6px}
      .ai-copy{border:0;background:none;color:#6e6e73;font-size:12px;padding:0;cursor:pointer}
      .ai-copy:hover{color:#0066cc}
      .ai-basis{margin-top:6px;font-size:12px;color:#6e6e73}
      .ai-basis summary{cursor:pointer;color:#0066cc}
      .ai-quote{display:none;margin:0 0 8px;border:1px solid #dfe4ea;border-left:3px solid #0066cc;border-radius:8px;background:#f7fafd;padding:8px 10px;font-size:12.5px;line-height:1.6}
      .ai-quote.show{display:block}
      .ai-quote .q-hd{display:flex;justify-content:space-between;align-items:center;color:#6e6e73;font-size:11.5px;margin-bottom:4px}
      .ai-quote .q-hd button{border:0;background:none;color:#6e6e73;cursor:pointer;font-size:14px;padding:0 2px}
      .ai-quote blockquote{margin:0;color:#2f3338;max-height:108px;overflow:auto;white-space:pre-wrap}
      .ai-quote .q-toggle{border:0;background:none;color:#0066cc;font-size:12px;padding:2px 0 0;cursor:pointer;display:none}
      .ai-quote.long .q-toggle{display:inline-block}
      .sel-toolbar{position:fixed;z-index:80;display:none;gap:2px;background:#1d1d1f;color:#fff;border-radius:8px;box-shadow:0 8px 24px #0003;padding:4px;font-size:13px}
      .sel-toolbar.show{display:flex}
      .sel-toolbar button{border:0;background:none;color:#fff;padding:6px 10px;border-radius:6px;font-size:13px;cursor:pointer;white-space:nowrap}
      .sel-toolbar button:hover{background:#3a3a3c}
      .sel-toolbar .spark{color:#8fc3ff}
      .ai-settings{width:min(460px,calc(100vw - 32px));border:1px solid #dfe4ea;border-radius:16px;padding:22px;background:#fff}
      .ai-settings::backdrop{background:#00000040}
      .ai-settings h2{font-size:19px;margin:0 0 6px}
      .ai-settings .ai-set-note{font-size:12.5px;line-height:1.6;color:#6e6e73;margin:0 0 10px}
      .ai-settings .ai-set-current{font-size:13px;color:#3c3f43;background:#f5f6f8;border-radius:8px;padding:8px 10px;margin:0 0 12px}
      .ai-settings .field-label{display:block;font-size:13px;color:#515154;margin:0 0 6px}
      .ai-settings input[type=password]{width:100%;padding:9px 10px;font-size:14px;border:1px solid #d8dde2;border-radius:8px}
      .ai-settings .ai-remember{display:flex;gap:8px;align-items:flex-start;font-size:13px;color:#3c3f43;margin:10px 0 0;line-height:1.5}
      .ai-settings .ai-remember input{margin-top:3px}
      .ai-settings .settings-actions{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0}
      .ai-settings .settings-actions button{padding:7px 12px;font-size:13px;border:1px solid #d8dde2;background:#fff;border-radius:8px;cursor:pointer}
      .ai-settings .settings-actions button.primary{background:#0066cc;border-color:#0066cc;color:#fff}
      .ai-settings .settings-actions button.close{margin-left:auto}
      .ai-settings .status{font-size:12.5px;color:#6e6e73;margin:10px 0 0;min-height:16px}
      .ai-settings .status.bad{color:#a63a35}
    `;
    document.head.appendChild(st);
  }

  let settingsDlg = null;
  let activeOpts = {};
  function mountSettings(opts) {
    opts = opts || {};
    ensureStyles();
    activeOpts = Object.assign(activeOpts, opts);
    if (settingsDlg) return settingsDlg;
    const dlg = document.createElement("dialog");
    dlg.className = "ai-settings";
    dlg.id = "aiSharedSettings";
    dlg.innerHTML = `<form method="dialog">
      <h2>AI 助教设置</h2>
      <p class="ai-set-note">Key 只保存在本设备浏览器中。勾选「记住此设备」后，刷新或重开浏览器仍有效；不勾选则关闭标签页即清除。浏览器本地存储不是生产级密钥管理，同源脚本可能读取其中的内容，仅建议在个人可信设备上保存。</p>
      <p class="ai-set-current" id="aiSetCurrent"></p>
      <label class="field-label" for="aiSetKey">DeepSeek API Key</label>
      <input id="aiSetKey" type="password" autocomplete="off" placeholder="sk-…（留空则保留现有配置）">
      <label class="ai-remember"><input type="checkbox" id="aiSetRemember" checked> 记住此设备（个人电脑推荐）</label>
      <div class="settings-actions">
        <button type="button" id="aiSetSave" class="primary">保存</button>
        <button type="button" id="aiSetTest">测试连接</button>
        <button type="button" id="aiSetClear">清除本机配置</button>
        <button type="button" id="aiSetClose" class="close">关闭</button>
      </div>
      <p class="status" id="aiSetStatus" role="status"></p>
    </form>`;
    document.body.appendChild(dlg);

    const $ = s => dlg.querySelector(s);
    const setStatus = (t, bad) => { const el = $("#aiSetStatus"); el.textContent = t || ""; el.className = "status" + (bad ? " bad" : ""); };
    function refreshCurrent() {
      const hint = storageHint();
      const info = storageInfo();
      const where = "当前页面：" + info.origin + (info.localOk ? "；本设备存储可用" : "；浏览器阻止了本设备存储（无痕/站点数据限制）");
      if (!hasKey()) { $("#aiSetCurrent").textContent = "当前未配置 AI 助教。" + (hint ? " " + hint : "") + " " + where; return; }
      const state = conn === "ok" ? "已连接" : conn === "error" ? "连接异常" : "已保存，尚未测试";
      $("#aiSetCurrent").textContent = "当前 Key：" + maskedKey() + "（" + (remembered() ? "本设备记住，刷新后仍有效" : "仅本次标签页") + "）· " + state + "。" + (hint ? " " + hint : "") + " " + where;
    }
    function open() {
      refreshCurrent();
      $("#aiSetKey").value = "";
      $("#aiSetRemember").checked = true; // 个人设备保存是推荐选项；当前仅为本次时可在下方直接取消
      setStatus("");
      if (!dlg.open) dlg.showModal();
    }
    $("#aiSetClose").onclick = () => dlg.close();
    $("#aiSetSave").onclick = () => {
      const v = $("#aiSetKey").value.trim();
      const rem = $("#aiSetRemember").checked;
      if (!v) {
        if (hasKey()) {
          const mode = setRemember(rem);
          if (!mode) setStatus("当前浏览器无法保存配置，请检查隐私模式或存储权限。", true);
          else if (rem && mode !== "local") setStatus("浏览器阻止了本设备保存，已改为仅本次标签页。", true);
          else setStatus("已更新保存方式：" + (mode === "local" ? "本设备记住，刷新后仍有效" : "仅本次标签页") + "。");
          refreshCurrent(); activeOpts.onSaved && activeOpts.onSaved();
        } else setStatus("请先填写 Key。", true);
        return;
      }
      const mode = setKey(v, rem);
      if (!mode) { setStatus("当前浏览器无法保存配置，请检查隐私模式、无痕模式或存储权限。", true); return; }
      $("#aiSetKey").value = "";
      if (rem && mode === "local") setStatus("已保存在本设备（" + maskedKey() + "），刷新或重开浏览器后仍有效。");
      else if (rem && mode === "session") setStatus("浏览器阻止了本设备保存，已改为仅本次标签页；关闭标签页会清除。", true);
      else setStatus("已保存在当前标签页（" + maskedKey() + "），关闭标签页会清除。");
      refreshCurrent();
      activeOpts.onSaved && activeOpts.onSaved();
    };
    $("#aiSetTest").onclick = async () => {
      const v = $("#aiSetKey").value.trim();
      if (v) {
        const mode = setKey(v, $("#aiSetRemember").checked);
        if (!mode) { setStatus("无法保存配置，请检查浏览器存储权限。", true); return; }
        if ($("#aiSetRemember").checked && mode !== "local") setStatus("浏览器阻止了本设备保存，已改为仅本次标签页。", true);
        $("#aiSetKey").value = "";
      }
      if (!hasKey()) { setStatus("请先填写 Key。", true); return; }
      $("#aiSetTest").disabled = true; setStatus("正在测试连接……");
      const r = await testConnection();
      $("#aiSetTest").disabled = false;
      if (r.ok) { setStatus("连接成功：" + r.model + " · " + r.latencyMs + " ms"); refreshCurrent(); activeOpts.onSaved && activeOpts.onSaved(); }
      else { setStatus(r.message || "连接失败。", true); refreshCurrent(); activeOpts.onSaved && activeOpts.onSaved(); }
    };
    let clearArmed = false, clearTimer = 0;
    $("#aiSetClear").onclick = () => {
      const btn = $("#aiSetClear");
      if (!clearArmed) {
        clearArmed = true;
        btn.textContent = "再次点击确认清除";
        setStatus("清除后需要重新填写 Key。若只是更换，可直接输入新 Key 保存。", true);
        clearTimeout(clearTimer);
        clearTimer = setTimeout(() => { clearArmed = false; btn.textContent = "清除本机配置"; }, 4000);
        return;
      }
      clearArmed = false; clearTimeout(clearTimer); btn.textContent = "清除本机配置";
      clearKey();
      $("#aiSetKey").value = "";
      $("#aiSetRemember").checked = true;
      setStatus("已清除本机配置。");
      refreshCurrent();
      activeOpts.onCleared && activeOpts.onCleared();
    };
    settingsDlg = { open, dialog: dlg, refresh: refreshCurrent };
    return settingsDlg;
  }

  /* 复制回答（事件委托一次） */
  document.addEventListener("click", e => {
    const btn = e.target.closest && e.target.closest(".ai-copy");
    if (!btn) return;
    const box = btn.closest(".msg, .bubble, .reply, .p-ai-log");
    const md = box && box.querySelector(".ai-md");
    const text = md ? md.innerText : "";
    if (!text) return;
    const done = () => { const old = btn.textContent; btn.textContent = "已复制"; setTimeout(() => { btn.textContent = old; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => {});
    else {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      ta.remove();
    }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensureStyles);
  else ensureStyles();

  return {
    getKey, setKey, setRemember, remembered, clearKey, hasKey, maskedKey,
    setConnState, connState, dotClass, storageHint, storageInfo,
    callModel, extractSources, stripSourceMarkers, testConnection,
    renderMarkdown, renderAnswer, mountSettings, ensureStyles,
    MODEL, ENDPOINT
  };
})();
