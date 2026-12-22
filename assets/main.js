/* ========== 兜底模块列表：自动收录失败时使用（本地 file:// 预览走这里） ========== */
const FALLBACK_MODULES = [
  {
    icon: "🌱",
    title: "新手入门",
    desc: "市场结构、交易规则、账户与费用，先把「股票是什么、怎么买卖」弄清楚。",
    path: "./basics/",
    tags: ["零基础", "交易规则", "名词解释"],
    accent: "#22d3ee"
  },
  {
    icon: "📊",
    title: "基本面分析",
    desc: "财报三张表、关键财务指标与估值方法，学会判断一家公司值多少钱。",
    path: "./fundamental/",
    tags: ["财报", "估值", "ROE"],
    accent: "#a78bfa"
  },
  {
    icon: "📈",
    title: "技术面分析",
    desc: "K 线、成交量、均线与常见形态，理解价格行为背后的多空博弈。",
    path: "./technical/",
    tags: ["K线", "均线", "量价"],
    accent: "#ffb020"
  },
  {
    icon: "🌀",
    title: "缠论",
    desc: "把缠中说禅的走势分解逻辑做成可交互的图解：分型、笔、线段，逐根 K 线看清楚。",
    path: "./czsc/",
    tags: ["分型", "笔", "线段"],
    accent: "#5ad1c4"
  }
];

/* ========== 规划中的模块（目录上线后自动从列表中移除） ========== */
const PLANNED = [
  { icon: "🛡️", title: "风险管理", desc: "仓位、止损与回撤控制", dir: "risk" },
  { icon: "🧠", title: "交易心理", desc: "认知偏差与执行纪律", dir: "psychology" },
  { icon: "🧪", title: "策略回测", desc: "把想法变成可验证的规则", dir: "backtest" }
];

function escapeHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* ========== 渲染模块卡片 ========== */
function renderModules(modules) {
  const grid = document.getElementById("grid");
  if (!grid) return;
  const list = modules && modules.length ? modules : FALLBACK_MODULES;
  grid.innerHTML = list.map(m => `
    <a class="card" href="${escapeHtml(m.path)}" style="--accent:${escapeHtml(m.accent || "var(--cyan)")}">
      <span class="card-arrow">→</span>
      <div class="card-icon">${escapeHtml(m.icon)}</div>
      <h3>${escapeHtml(m.title)}</h3>
      <p>${escapeHtml(m.desc)}</p>
      <div class="card-tags">${(m.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join("")}</div>
    </a>
  `).join("");

  const countEl = document.getElementById("moduleCount");
  if (countEl) countEl.textContent = String(list.length).padStart(2, "0");
}

/* ========== 渲染规划卡片 ========== */
function renderPlanned(modules) {
  const el = document.getElementById("planned");
  if (!el) return;
  const existing = new Set();
  (modules || []).forEach(m => {
    existing.add(String(m.dir || "").toLowerCase());
    existing.add(String(m.title || "").toLowerCase().replace(/\s+/g, ""));
  });
  const list = PLANNED.filter(p =>
    !existing.has(String(p.dir || "").toLowerCase()) &&
    !existing.has(String(p.title || "").toLowerCase().replace(/\s+/g, ""))
  );
  el.innerHTML = list.map(p => `
    <div class="card soon">
      <div class="card-icon">${escapeHtml(p.icon)}</div>
      <h3>${escapeHtml(p.title)}</h3>
      <p>${escapeHtml(p.desc)}</p>
      <div class="card-tags"><span>COMING SOON</span></div>
    </div>
  `).join("");
}

/* ========== HUD 时钟 ========== */
function startClock() {
  const el = document.getElementById("hudClock");
  if (!el) return;
  const tick = () => {
    el.textContent = new Date().toLocaleTimeString("zh-CN", { hour12: false });
  };
  tick();
  setInterval(tick, 1000);
}

/* ========== 最后同步日期 & 年份 ========== */
function fillMeta() {
  const sync = document.getElementById("lastSync");
  if (sync) {
    const d = new Date();
    sync.textContent = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
}

/* ========== 鼠标光晕 ========== */
function initCursorGlow() {
  const glow = document.getElementById("cursorGlow");
  if (!glow) return;
  window.addEventListener("mousemove", e => {
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
  });
  window.addEventListener("mouseleave", () => { glow.style.opacity = "0"; });
  window.addEventListener("mouseenter", () => { glow.style.opacity = "1"; });
}

/* ========== Canvas 背景：漂浮光点 ========== */
function initBackdrop() {
  const canvas = document.getElementById("bgfx");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, dots = [];

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(120, Math.floor((w * h) / 16000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16,
      a: Math.random() * 0.5 + 0.15
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of dots) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(34,211,238,${p.a})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = "rgba(34,211,238,.5)";
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize);
  resize();
  draw();
}

/* ========== 自动收录：从仓库目录生成模块列表 ========== */
function discoverModules() {
  if (!window.STOCKDOCS) return;
  STOCKDOCS.loadModules(mods => {
    if (mods && mods.length) {
      renderModules(mods);
      renderPlanned(mods);
    }
  }).catch(err => {
    console.warn("[STOCKDOCS] 自动收录失败，使用内置模块列表：", err);
  });
}

/* ========== 启动 ========== */
document.addEventListener("DOMContentLoaded", () => {
  renderModules(FALLBACK_MODULES);
  renderPlanned([]);
  startClock();
  fillMeta();
  initCursorGlow();
  initBackdrop();
  discoverModules();
});
