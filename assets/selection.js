/* 划词引用：选中正文 → 浮动工具栏（复制 / 询问 AI 助教）
 * 与 AI 模块共用；页面通过以下方式接入：
 *   AIQuote.attach(panelAskHost)          在提问框上方挂引用条
 *   window.TutorOpenWithQuote = () => …   打开本页 AI 面板并聚焦输入
 *   window.AI_SELECT_SCOPES = [选择器…]   限定允许划词的内容区域
 */
window.AIQuote = (function () {
  let text = "";
  const bars = [];

  function set(t) {
    text = String(t || "").replace(/\s+/g, " ").trim().slice(0, 1500);
    bars.forEach(b => b.render());
    document.dispatchEvent(new CustomEvent("aiquotechange"));
  }
  function get() { return text; }
  function clear() { set(""); }

  function attach(host) {
    const el = document.createElement("div");
    el.className = "ai-quote";
    el.innerHTML = '<div class="q-hd"><span>引用原文</span><button type="button" class="q-remove" aria-label="取消引用">×</button></div>' +
      '<blockquote></blockquote><button type="button" class="q-toggle">展开全文</button>';
    if (host) host.insertBefore(el, host.firstChild);
    const quote = el.querySelector("blockquote");
    const toggle = el.querySelector(".q-toggle");
    let expanded = false;
    const api = {
      el,
      get,
      set,
      clear,
      render() {
        quote.textContent = text;
        el.classList.toggle("show", !!text);
        el.classList.toggle("long", text.length > 240);
        el.classList.toggle("expanded", expanded && text.length > 240);
        toggle.textContent = expanded ? "收起" : "展开全文";
      }
    };
    el.querySelector(".q-remove").addEventListener("click", () => clear());
    toggle.addEventListener("click", () => { expanded = !expanded; api.render(); });
    bars.push(api);
    api.render();
    return api;
  }

  return { set, get, clear, attach };
})();

/* 浮动工具栏 */
(() => {
  const EXCLUDE = 'input,textarea,select,button,a,[contenteditable="true"],dialog,.im-help,.p-ai,.tutor,.help-fab,.site-header,.im-top,.im-nav,.im-toc,.im-quick,.chips,.ask,.p-ai-ask,.p-ai-log,.im-practice .opts,.sel-toolbar,.ai-settings,.paper-tabs,.ai-jump,.p-ai-fab,.top,.help-panel';
  const DEFAULT_SCOPES = ["main", "article", "#imCard", ".im-card", ".paper", "#pFeedback", ".p-feedback", ".p-workspace", ".content", ".resource"];
  const bar = document.createElement("div");
  bar.className = "sel-toolbar";
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "选中文字的快捷操作");
  bar.innerHTML = '<button type="button" data-act="copy">复制</button><button type="button" data-act="ask"><span class="spark">✦</span> 询问 AI 助教</button>';
  document.body.appendChild(bar);

  let current = null, hideTimer = 0;

  function scopes() {
    const s = window.AI_SELECT_SCOPES;
    return Array.isArray(s) && s.length ? s : DEFAULT_SCOPES;
  }
  function info() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    const raw = sel.toString().replace(/\s+/g, " ").trim();
    if (raw.length < 3) return null;
    const range = sel.getRangeAt(0);
    const node = range.commonAncestorContainer;
    const el = node && node.nodeType === 3 ? node.parentElement : node;
    if (!el || !el.closest) return null;
    if (el.closest(EXCLUDE)) return null;
    if (!el.closest(scopes().join(","))) return null;
    return { text: raw.slice(0, 1500), rect: range.getBoundingClientRect(), sel };
  }
  function hide() {
    bar.classList.remove("show");
    current = null;
  }
  function show(at) {
    current = at;
    bar.classList.add("show");
    requestAnimationFrame(() => {
      const w = bar.offsetWidth, h = bar.offsetHeight;
      const r = at.rect;
      const cx = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
      let top = r.top - h - 8;
      if (top < 8) top = Math.min(window.innerHeight - h - 8, r.bottom + 8);
      bar.style.left = cx + "px";
      bar.style.top = top + "px";
    });
  }
  function check() {
    clearTimeout(hideTimer);
    const at = info();
    if (at) show(at); else hide();
  }
  function schedule() { clearTimeout(hideTimer); hideTimer = setTimeout(check, 10); }

  bar.addEventListener("mousedown", e => e.preventDefault());
  bar.addEventListener("click", e => {
    const btn = e.target.closest("button[data-act]");
    if (!btn || !current) return;
    if (btn.dataset.act === "copy") {
      const t = current.text;
      const done = () => { const old = btn.textContent; btn.textContent = "已复制"; setTimeout(() => { btn.textContent = old; }, 1200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(() => {});
      else {
        const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (err) {}
        ta.remove();
      }
      return;
    }
    const t = current.text;
    hide();
    if (window.AIQuote) window.AIQuote.set(t);
    if (typeof window.TutorOpenWithQuote === "function") window.TutorOpenWithQuote();
    else {
      const opener = document.getElementById("openTutor");
      if (opener) opener.click();
    }
  });

  document.addEventListener("mouseup", e => {
    if (bar.contains(e.target)) return;
    schedule();
  });
  document.addEventListener("keyup", e => {
    if (e.key === "Escape") { hide(); return; }
    if (e.shiftKey || /^Arrow/.test(e.key)) schedule();
  });
  document.addEventListener("touchend", () => setTimeout(schedule, 350), { passive: true });
  document.addEventListener("selectionchange", () => {
    const sel = window.getSelection();
    if (sel && sel.isCollapsed) hide();
  });
  document.addEventListener("mousedown", e => { if (!bar.contains(e.target)) hide(); });
  window.addEventListener("scroll", hide, { passive: true, capture: true });
  window.addEventListener("resize", hide);
})();
