// T3 mods: lanes, compact mode, dictation, recent list, and right-click menus (Kani/Atrium).
import { startDictation } from "./dictation";
import { startCompact } from "./compact";
import { startRecent } from "./recent";

// A lane is narrow (under T3's 639px phone breakpoint), so keep desktop composer layout there.
if (location.search.includes("t3lane") && !(window as any).__t3laneMQ) {
  (window as any).__t3laneMQ = 1;
  const real = window.matchMedia.bind(window);
  window.matchMedia = (q: string) => (/max-width:\s*639(\.\d+)?px|width\s*<\s*40rem/.test(q) ? real("not all") : real(q));
}

const MODS_CFG = (window as any).__t3modsCfg as Record<string, any> | undefined;
const hasExtra = (k: string) => !MODS_CFG || !!MODS_CFG[k];

function projectHue(name: string): number | null {
  const key = name.trim().toLowerCase();
  if (!key) return null;
  let hsh = 2166136261;
  for (const ch of key) hsh = Math.imul(hsh ^ ch.charCodeAt(0), 16777619);
  return (hsh >>> 0) % 360;
}

const ICON_CHECK = `<svg class="t3s-menu-tail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;
const ICON_MORE = `<svg class="t3s-menu-tail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;
const CLOSE_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`;
const COMPACT_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h16M4 15h16"/><path d="M12 2v4l-2-2M12 6l2-2M12 22v-4l-2 2M12 18l2 2"/></svg>`;
const GRID_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14M15 5v14M3 12h18"/></svg>`;

const CSS = `
  html[data-t3-compact] #t3s-compact { background: color-mix(in srgb, var(--foreground) 18%, transparent); color: var(--foreground); }
  #t3s-menu { position: fixed; inset: 0; z-index: 2147483001; }
  #t3s-menu .t3s-menu-list {
    position: fixed; min-width: 220px; max-width: 320px; padding: 5px; border-radius: 12px;
    background: color-mix(in srgb, var(--popover) 92%, transparent); backdrop-filter: blur(18px) saturate(140%);
    border: 1px solid var(--border); box-shadow: 0 14px 44px rgb(0 0 0 / 0.42); color: var(--foreground);
  }
  #t3s-menu .t3s-menu-item {
    display: flex; align-items: center; gap: 10px; width: 100%; height: 32px; padding: 0 10px; border: 0; border-radius: 7px;
    background: none; color: inherit; font: inherit; font-size: 13.5px; text-align: left; cursor: pointer; outline: none;
  }
  #t3s-menu .t3s-menu-item > svg:first-child, #t3s-menu .t3s-menu-item > span:first-child { width: 16px; height: 16px; flex: none; color: var(--muted-foreground); }
  #t3s-menu .t3s-menu-label { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #t3s-menu .t3s-menu-tail { width: 15px; height: 15px; flex: none; color: var(--muted-foreground); }
  #t3s-menu .t3s-menu-item:focus, #t3s-menu .t3s-menu-item:hover { background: color-mix(in srgb, var(--foreground) 8%, transparent); }
  #t3s-menu .t3s-menu-item:disabled { opacity: 0.45; cursor: default; background: none; }
  #t3s-menu .t3s-menu-item.is-danger, #t3s-menu .t3s-menu-item.is-danger > svg { color: var(--app-theme-error, #f87171); }
  #t3s-menu .t3s-menu-item.is-danger:focus, #t3s-menu .t3s-menu-item.is-danger:hover { background: color-mix(in srgb, var(--app-theme-error, #f87171) 14%, transparent); }
  #t3s-menu .t3s-menu-sep { height: 1px; margin: 5px 8px; background: var(--border); }

  html[data-t3-drop-blur] body > * { filter: blur(2.5px); }
  html[data-t3-drop-main] main[data-slot="sidebar-inset"] > * { filter: blur(2.5px); }
  html:not([data-t3-details]) aside[data-thread-details-panel="inline"] { display: none !important; }
  html.t3s-dragging, html.t3s-dragging * { user-select: none !important; cursor: grabbing !important; }

  /* lane mode: no sidebar, hairline on the left */
  html[data-t3-lane] [data-slot="sidebar"], html[data-t3-lane] [class*="left-[var(--workspace-controls-left)]"] { display: none !important; }
  html[data-t3-lane] main[data-slot="sidebar-inset"] { box-shadow: inset 1px 0 0 var(--border); }
  html[data-t3-lane-last] header { padding-right: calc(150px / var(--t3-zoom, 1)) !important; }

  #t3s-lane-grid { position: fixed; inset: 0; pointer-events: none; z-index: 2147482000; }
  #t3s-lane-grid .t3s-lane-handle { position: fixed; pointer-events: auto; }
  #t3s-lane-grid .t3s-lane-handle.is-col { cursor: col-resize; }
  #t3s-lane-grid .t3s-lane-handle.is-row { cursor: row-resize; }
  #t3s-lane-grid .t3s-lane-handle.is-corner { cursor: move; z-index: 1; }
  #t3s-lane-grid .t3s-lane-handle.is-corner::after { inset: 0; }
  #t3s-lane-grid .t3s-lane-handle::after { content: ""; position: absolute; border-radius: 2px; background: var(--app-theme-accent, var(--foreground)); opacity: 0; transition: opacity 120ms; }
  #t3s-lane-grid .t3s-lane-handle.is-col::after { top: 0; bottom: 0; left: calc(50% - 1px); width: 2px; }
  #t3s-lane-grid .t3s-lane-handle.is-row::after { left: 0; right: 0; top: calc(50% - 1px); height: 2px; }
  #t3s-lane-grid .t3s-lane-handle:hover::after, #t3s-lane-grid .t3s-lane-handle:active::after { opacity: 0.7; }
  #t3s-lane-grid .t3s-lane-outline { position: fixed; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--app-theme-accent, var(--foreground)) 45%, transparent); background: color-mix(in srgb, var(--background) 55%, transparent); }
  html.t3s-flash main[data-slot="sidebar-inset"] { box-shadow: inset 0 0 0 2px var(--app-theme-accent, var(--foreground)) !important; }

  html[data-t3-lane] header { padding-left: 46px !important; }
  html[data-t3-has-lanes] main[data-slot="sidebar-inset"] header { padding-left: 46px !important; }
  #t3s-lane-close, #t3s-main-close {
    position: fixed; top: 8px; left: 8px; z-index: 2147483000; width: 30px; height: 30px; display: grid; place-items: center;
    border: 1px solid var(--border); border-radius: 8px; background: color-mix(in srgb, var(--background) 70%, transparent);
    color: var(--foreground); cursor: pointer; -webkit-app-region: no-drag;
  }
  #t3s-main-close { left: calc(var(--t3-main-x, 0px) + 8px); }
  #t3s-lane-close:hover, #t3s-main-close:hover { background: color-mix(in srgb, var(--app-theme-error, #f87171) 22%, transparent); border-color: color-mix(in srgb, var(--app-theme-error, #f87171) 50%, transparent); }
`;

function start() {
  const w = window as any;
  if (typeof w.__t3scenes?.destroy === "function") w.__t3scenes.destroy();
  else if (w.__t3scenes) return;

  const cleanup: Array<() => void> = [];
  const on = (t: EventTarget, type: string, fn: any, opts?: any) => {
    t.addEventListener(type, fn, opts);
    cleanup.push(() => t.removeEventListener(type, fn, opts));
  };
  const root = document.documentElement;
  const IS_LANE = location.search.includes("t3lane");
  root.toggleAttribute("data-t3-lane", IS_LANE);

  if (hasExtra("dictation")) cleanup.push(startDictation());
  const [compactCleanup, compactToggle] = startCompact(IS_LANE);
  cleanup.push(compactCleanup);
  const [recentCleanup, ensureRecent] = startRecent(IS_LANE, projectHue);
  cleanup.push(recentCleanup);

  const style = document.createElement("style");
  style.id = "t3-scene-style";
  style.textContent = CSS;
  document.head.append(style);
  cleanup.push(() => style.remove());

  let alive = true;

  // ── Lanes + main-patch.js bridge ────────────────────────────────────────────
  const T3_MARK = "⁣t3:";
  const tellMain = (kind: string, arg = "") => console.debug(`${T3_MARK}${kind}:${arg}`);
  const laneHash = (key: string) => {
    const cut = key.indexOf(":");
    return `#/${key.slice(0, cut)}/${encodeURIComponent(key.slice(cut + 1))}`;
  };
  const openLane = (key: string) => tellMain("lane", laneHash(key));

  const GAP = 6, MIN_W = 260, MIN_H = 200;
  let laneCount = 0;
  let overlayHid = false;
  let overlaySig = "";

  type Split = { row: number; cols: Record<string, number[]>; top?: number; main?: number; mode?: "cols" | "rows" };
  let split: Split = { row: 0.5, cols: {} };
  try { split = { ...split, ...JSON.parse(localStorage.getItem("t3lanes") || "{}") }; } catch {}
  const saveSplit = () => { try { localStorage.setItem("t3lanes", JSON.stringify(split)); } catch {} };

  const customRows = (panes: number): number[] | null => {
    if (split.top === undefined) return null;
    const rows = split.top >= panes ? [panes] : [split.top, panes - split.top];
    return (rows.length === 1 ? panes <= 4 : Math.abs(rows[0] - rows[1]) <= 1) ? rows : null;
  };
  const shape = (panes: number) => split.mode === "cols" ? [panes]
    : split.mode === "rows" ? (panes < 2 ? [panes] : [Math.ceil(panes / 2), Math.floor(panes / 2)])
    : customRows(panes) ?? (panes <= 3 ? [panes] : [Math.ceil(panes / 2), Math.floor(panes / 2)]);
  const fullHeightMain = (panes: number) => !split.mode && !customRows(panes) && panes >= 5 && panes % 2 === 1;
  const fracs = (r: number, n: number) => {
    const f = split.cols[`${r}:${n}`];
    return f && f.length === n ? f : Array(n).fill(1 / n);
  };

  type Cell = { x: number; y: number; width: number; height: number; row: number; col: number };
  const areaLeft = () => {
    const inset = document.querySelector('main[data-slot="sidebar-inset"]') as HTMLElement | null;
    return inset ? Math.round(inset.getBoundingClientRect().left) : null;
  };
  const cellsFor = (left: number, n = laneCount + 1): Cell[] => {
    const rows = shape(n), W = innerWidth - left, H = innerHeight;
    if (fullHeightMain(n)) {
      const cols = (n - 1) / 2, even = Math.round((W - GAP * cols) / (cols + 1));
      const mainW = split.main === undefined ? even : Math.round(Math.min(W - GAP * cols - MIN_W * cols, Math.max(MIN_W, split.main * W)));
      const top = Math.round((H - GAP) * split.row), hs = [top, H - GAP - top];
      const out: Cell[] = [{ x: left, y: 0, width: mainW, height: H, row: 0, col: 0 }];
      const usable = W - mainW - GAP * cols, f = fracs(-1, cols);
      for (let r = 0; r < 2; r++) {
        let x = left + mainW + GAP;
        for (let i = 0; i < cols; i++) {
          const width = i === cols - 1 ? left + W - x : Math.round(usable * f[i]);
          out.push({ x, y: r ? top + GAP : 0, width, height: hs[r], row: r, col: i + 1 });
          x += width + GAP;
        }
      }
      return out;
    }
    const top = rows.length === 1 ? H : Math.round((H - GAP) * split.row);
    const heights = rows.length === 1 ? [H] : [top, H - GAP - top];
    const cells: Cell[] = [];
    let y = 0;
    rows.forEach((inRow, r) => {
      const f = fracs(r, inRow), usable = W - GAP * (inRow - 1);
      let x = left;
      for (let i = 0; i < inRow; i++) {
        const width = i === inRow - 1 ? left + W - x : Math.round(usable * f[i]);
        cells.push({ x, y, width, height: heights[r], row: r, col: i });
        x += width + GAP;
      }
      y += heights[r] + GAP;
    });
    return cells;
  };

  const laneStyle = document.createElement("style");
  laneStyle.id = "t3-scene-lanes";
  document.head.append(laneStyle);
  const grid = document.createElement("div");
  grid.id = "t3s-lane-grid";
  let dragging = false;

  const drawGrid = (cells: Cell[], outlines: boolean) => {
    const main = cells[0];
    const controlsRight = Math.max(0, Math.round(innerWidth - (main.x + main.width) + 6));
    laneStyle.textContent = `main[data-slot="sidebar-inset"] { flex: 0 0 ${main.width}px !important; max-width: ${main.width}px !important; height: ${main.height}px !important; max-height: ${main.height}px !important; min-height: 0 !important; align-self: flex-start; overflow: hidden; }
      [class*="right-[var(--workspace-controls-right)]"].fixed { right: ${controlsRight}px !important; }`;
    grid.replaceChildren();
    if (!grid.isConnected) document.body.append(grid);
    const left = main.x, W = innerWidth - left, H = innerHeight, n = cells.length;

    const colMove = (row: number, col: number) => (ev: PointerEvent) => {
      const lanes = row === -1, inRow = lanes ? (n - 1) / 2 : shape(n)[row];
      const x0 = lanes ? cells[1].x : left, span = lanes ? left + W - cells[1].x : W;
      const f = [...fracs(row, inRow)], usable = span - GAP * (inRow - 1);
      const before = f.slice(0, col).reduce((t, v) => t + v, 0), pair = f[col] + f[col + 1];
      const at = (ev.clientX - x0 - col * GAP) / usable - before, min = MIN_W / usable;
      f[col] = Math.min(pair - min, Math.max(min, at));
      f[col + 1] = pair - f[col];
      split.cols[`${row}:${inRow}`] = f;
    };
    const rowMove = (ev: PointerEvent) => { split.row = Math.min(1 - MIN_H / H, Math.max(MIN_H / H, ev.clientY / H)); };
    const mainMove = (ev: PointerEvent) => { split.main = (ev.clientX - left) / W; };
    const colReset = (row: number) => () => { delete split.cols[`${row}:${row === -1 ? (n - 1) / 2 : shape(n)[row]}`]; };
    const rowReset = () => { split.row = 0.5; };
    const both = (...fns: Array<(ev: PointerEvent) => void>) => (ev: PointerEvent) => fns.forEach((fn) => fn(ev));
    const corners: Array<[number, number, (ev: PointerEvent) => void, () => void]> = [];

    if (fullHeightMain(n)) {
      const top = cells[1].height, cols = (n - 1) / 2, rx = cells[1].x;
      grid.append(handle("col", main.x + main.width, 0, GAP, H, mainMove, () => { delete split.main; }));
      grid.append(handle("row", rx, top, left + W - rx, GAP, rowMove, rowReset));
      corners.push([main.x + main.width, top, both(mainMove, rowMove), () => { delete split.main; rowReset(); }]);
      for (let i = 0; i < cols - 1; i++) {
        const c = cells[1 + i], x = c.x + c.width;
        grid.append(handle("col", x, 0, GAP, H, colMove(-1, i), colReset(-1)));
        corners.push([x, top, both(colMove(-1, i), rowMove), () => { colReset(-1)(); rowReset(); }]);
      }
    } else {
      const rows = shape(n), top = cells[0].height;
      cells.forEach((c, i) => {
        const next = cells[i + 1];
        if (!next || next.row !== c.row) return;
        const x = c.x + c.width;
        grid.append(handle("col", x, c.y, GAP, c.height, colMove(c.row, c.col), colReset(c.row)));
        if (rows.length === 2) corners.push([x, top, both(colMove(c.row, c.col), rowMove), () => { colReset(c.row)(); rowReset(); }]);
      });
      if (rows.length === 2) grid.append(handle("row", left, top, W, GAP, rowMove, rowReset));
    }
    const ARM = 26;
    for (const [x, y, move, reset] of corners) {
      grid.append(handle("corner", x, y - ARM, GAP, ARM * 2 + GAP, move, reset));
      grid.append(handle("corner", x - ARM, y, ARM * 2 + GAP, GAP, move, reset));
    }
    if (outlines) cells.slice(1).forEach((c) => {
      const o = document.createElement("div");
      o.className = "t3s-lane-outline";
      Object.assign(o.style, { left: `${c.x}px`, top: `${c.y}px`, width: `${c.width}px`, height: `${c.height}px` });
      grid.append(o);
    });
  };

  const handle = (kind: "col" | "row" | "corner", x: number, y: number, width: number, height: number, onMove: (ev: PointerEvent) => void, onReset: () => void) => {
    const h = document.createElement("div");
    h.className = `t3s-lane-handle is-${kind}`;
    Object.assign(h.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
    h.addEventListener("dblclick", () => { onReset(); saveSplit(); layoutLanes(); });
    h.addEventListener("pointerdown", (e) => {
      const left = areaLeft();
      if (e.button !== 0 || left === null) return;
      e.preventDefault();
      dragging = true;
      let frame = 0, last: PointerEvent | null = null;
      const live = () => { frame = 0; if (last) onMove(last); const cells = cellsFor(left); drawGrid(cells, false); sendLayout(cells); };
      const move = (ev: PointerEvent) => { last = ev; if (!frame) frame = requestAnimationFrame(live); };
      const up = () => {
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", up, true);
        if (frame) cancelAnimationFrame(frame);
        if (last) onMove(last);
        dragging = false;
        document.documentElement.style.cursor = "";
        saveSplit();
        layoutLanes();
      };
      document.documentElement.style.cursor = getComputedStyle(h).cursor;
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
    });
    return h;
  };

  const mainClose = document.createElement("button");
  mainClose.id = "t3s-main-close";
  mainClose.type = "button";
  mainClose.title = "Close this pane (Ctrl+Shift+W)";
  mainClose.setAttribute("aria-label", "Close this pane");
  mainClose.innerHTML = CLOSE_ICON;
  mainClose.addEventListener("click", () => tellMain("close-main"));
  const placeMainClose = (cell: Cell | null) => {
    root.toggleAttribute("data-t3-has-lanes", !!cell);
    if (!cell) { mainClose.remove(); return; }
    mainClose.style.setProperty("--t3-main-x", `${cell.x}px`);
    if (!mainClose.isConnected) document.body.append(mainClose);
  };
  if (!IS_LANE) on(window, "keydown", (e: KeyboardEvent) => {
    if (laneCount > 0 && e.ctrlKey && e.shiftKey && e.code === "KeyW") { e.preventDefault(); e.stopPropagation(); tellMain("close-main"); }
  }, true);
  cleanup.push(() => placeMainClose(null));

  const layoutLanes = () => {
    if (IS_LANE || dragging || overlayHid) return;
    const left = areaLeft();
    if (left === null && laneCount > 0) { window.setTimeout(layoutLanes, 200); return; }
    if (left === null || laneCount === 0) { laneStyle.textContent = ""; grid.remove(); placeMainClose(null); return; }
    const cells = cellsFor(left);
    drawGrid(cells, false);
    placeMainClose(cells[0]);
    sendLayout(cells);
  };
  function sendLayout(cells: Cell[]) {
    tellMain("layout", JSON.stringify(cells.slice(1).map((c) => ({ x: c.x, y: c.y, width: c.width, height: c.height, corner: c.y === 0 && c.x + c.width >= innerWidth - 1 }))));
  }

  const overlayCheck = () => {
    if (IS_LANE || (laneCount === 0 && !overlayHid)) return;
    const left = areaLeft();
    const cells = left === null ? [] : cellsFor(left).slice(1);
    const boxes = laneCount === 0 ? [] : [...document.querySelectorAll<HTMLElement>('[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"]')]
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0);
    const hits = cells.map((c, i) => (boxes.some((r) => r.left < c.x + c.width && r.right > c.x && r.top < c.y + c.height && r.bottom > c.y) ? i : -1)).filter((i) => i >= 0);
    const sig = hits.join(",");
    if (hits.length && sig !== overlaySig) { overlayHid = true; overlaySig = sig; tellMain("hide", JSON.stringify(hits)); }
    else if (!hits.length && overlayHid) { overlayHid = false; overlaySig = ""; layoutLanes(); }
  };

  let placing: ((n: number) => void) | null = null;
  const paneClosed = (_closed: number, _n: number) => {
    if (split.top === undefined) return;
    split.top = undefined;
  };
  w.__t3lanes = {
    count(n: number, closed = -1) {
      if (n === 0) split.top = undefined;
      else if (placing && n === laneCount + 1) placing(n);
      else if (closed >= 0 && n === laneCount - 1) paneClosed(closed, n);
      placing = null;
      if (n !== laneCount) split.cols = {};
      laneCount = n;
      saveSplit();
      layoutLanes();
    },
    cells: () => { const l = areaLeft(); return l === null ? [] : cellsFor(l); },
    nextCells: () => { const l = areaLeft(); return l === null ? [] : cellsFor(l, laneCount + 2); },
  };
  if (!IS_LANE) tellMain("hello");
  on(window, "resize", layoutLanes);
  const laneWatch = new ResizeObserver(() => layoutLanes());
  let sidebarEl: Element | null = null;
  const watchSidebar = () => {
    const el = IS_LANE ? null : document.querySelector('[data-slot="sidebar"]');
    if (el === sidebarEl) return;
    if (sidebarEl) laneWatch.unobserve(sidebarEl);
    sidebarEl = el;
    if (el) laneWatch.observe(el);
  };
  watchSidebar();
  cleanup.push(() => { laneWatch.disconnect(); laneStyle.remove(); grid.remove(); delete w.__t3lanes; });

  if (IS_LANE) {
    const close = document.createElement("button");
    close.id = "t3s-lane-close";
    close.type = "button";
    close.title = "Close lane (Ctrl+Shift+W)";
    close.setAttribute("aria-label", "Close lane");
    close.innerHTML = CLOSE_ICON;
    close.addEventListener("click", () => tellMain("close"));
    document.body.append(close);
    on(window, "keydown", (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.code === "KeyW") { e.preventDefault(); e.stopPropagation(); tellMain("close"); }
    }, true);
    w.__t3laneNew = async (project: string) => {
      const label = project ? `New thread in ${project}` : "New thread";
      for (let i = 0; i < 80; i++) {
        const b = [...document.querySelectorAll<HTMLButtonElement>("button[aria-label]")].find((x) => x.getAttribute("aria-label") === label);
        if (b) { b.click(); return true; }
        await new Promise((r) => setTimeout(r, 150));
      }
      return false;
    };
    w.__t3laneFlash = () => { root.classList.remove("t3s-flash"); void root.offsetWidth; root.classList.add("t3s-flash"); window.setTimeout(() => root.classList.remove("t3s-flash"), 700); };
    cleanup.push(() => close.remove());
  }

  const MAIN_HASH = "t3mainhash";
  const dedupe = () => {
    if (IS_LANE) { try { if (Date.now() - Number(localStorage.getItem("t3swapping") || 0) > 4000 && localStorage.getItem(MAIN_HASH) === location.hash && /^#\/[^/]+\/[^/]+/.test(location.hash)) tellMain("close"); } catch {} }
    else try { localStorage.setItem(MAIN_HASH, location.hash); } catch {}
  };
  on(window, "hashchange", dedupe);
  on(window, "storage", (e: StorageEvent) => { if (IS_LANE && e.key === MAIN_HASH) dedupe(); });
  dedupe();

  // Right-click a pane's top bar when lanes are open: Move left / Move right
  let paneMenu: HTMLElement | null = null;
  const closePaneMenu = () => { paneMenu?.remove(); paneMenu = null; };
  on(document, "contextmenu", (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    if (!t.closest?.("header[data-chat-header]") || t.closest("a, input, textarea")) return;
    if (!root.hasAttribute("data-t3-has-lanes") && !IS_LANE) return;
    e.preventDefault(); e.stopPropagation();
    closePaneMenu();
    const m = document.createElement("div");
    m.id = "t3s-ctl-pop";
    m.setAttribute("role", "menu");
    const row = (label: string, fn: () => void) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.addEventListener("click", (ev) => { ev.stopPropagation(); closePaneMenu(); fn(); }); m.append(b); };
    row("Move left", () => tellMain("swap", "-1"));
    row("Move right", () => tellMain("swap", "1"));
    Object.assign(m.style, { left: `${Math.min(e.clientX, innerWidth - 200)}px`, top: `${e.clientY + 4}px` });
    document.body.append(m);
    paneMenu = m;
  }, true);
  on(document, "pointerdown", (e: Event) => { if (paneMenu && !paneMenu.contains(e.target as Node)) closePaneMenu(); }, true);
  on(window, "keydown", (e: KeyboardEvent) => { if (e.key === "Escape" && paneMenu) closePaneMenu(); }, true);

  // ── Right-click menus (Kani / Atrium / Open in new lane) ────────────────────
  const ICONS: Record<string, string> = {
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    sparkles: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
    dot: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
    filter: '<path d="M10 20a1 1 0 0 0 .55.9l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .52-1.34L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.74 1.67l7.22 7.99A2 2 0 0 1 10 14z"/>',
    timer: '<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/>',
    trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    lane: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/>',
    open: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  };
  const iconFor = (label: string) => {
    const l = label.toLowerCase();
    const key = /^(un)?pin/.test(l) ? "pin" : /^(un)?settle/.test(l) ? "check" : /snooze/.test(l) ? "clock" : /^rename/.test(l) ? "pencil"
      : /^regenerate/.test(l) ? "sparkles" : /^mark/.test(l) ? "dot" : /^filter/.test(l) ? "filter" : /auto-settle/.test(l) ? "timer"
      : /^copy/.test(l) ? "copy" : /settings/.test(l) ? "settings" : /^(un)?archive/.test(l) ? "archive" : /^(delete|remove)/.test(l) ? "trash"
      : /lane/.test(l) ? "lane" : /^(open|view)/.test(l) ? "open" : /^(reveal|show in)/.test(l) ? "folder" : "";
    return key ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key]}</svg>` : "<span></span>";
  };
  type MenuItem = { id?: string; label?: string; enabled?: boolean; checked?: boolean; destructive?: boolean; separator?: boolean; children?: MenuItem[] };
  let pointer = { x: 0, y: 0 }, menuRow: string | null = null, menuLink = "";
  on(window, "contextmenu", (e: MouseEvent) => {
    tellMain("menu");
    pointer = { x: e.clientX, y: e.clientY };
    menuRow = (e.target as Element).closest?.("[data-thread-item]")?.getAttribute("data-thread-item") ?? null;
    const a = (e.target as Element).closest?.("a[href]");
    const href = a && !a.closest('[data-slot="sidebar"]') ? a.getAttribute("href")! : "";
    menuLink = /^https?:\/\//i.test(href) || /^[a-z]:[\\/]/i.test(href) ? href : "";
  }, true);

  let closeMenu: ((id: string | null) => void) | null = null, openWith = "";
  const showMenu = (items: MenuItem[], x: number | null, y: number | null) => new Promise<string | null>((resolve) => {
    closeMenu?.(null);
    const row = menuRow, link = menuLink;
    menuRow = null; menuLink = "";
    if (link) {
      const file = /^[a-z]:[\\/]/i.test(link) ? link.replace(/:\d+(:\d+)?$/, "") : "";
      const extra: MenuItem[] = [];
      if (!file || /\.(html?|xhtml|pdf|svg)$/i.test(file)) extra.push({ id: "__kani__", label: "Open in Kani" });
      if (file && hasExtra("atrium")) extra.push({ id: "__atrium__", label: "Show in Atrium" });
      if (extra.length) items = [...extra, { separator: true }, ...items];
      openWith = file || link;
    }
    if (IS_LANE) items = [...items, { separator: true }, { id: "__close__", label: "Close lane (Ctrl+Shift+W)" }];
    if (row) { items = [{ id: "__lane__", label: "Open in new lane" }, { separator: true }, ...items]; tellMain("warm"); }

    const layer = document.createElement("div");
    layer.id = "t3s-menu";
    document.body.append(layer);
    const open: HTMLElement[] = [];
    const onBlur = () => done(null);
    const onKey = (e: KeyboardEvent) => {
      const list = [...(open[open.length - 1]?.querySelectorAll<HTMLButtonElement>(".t3s-menu-item:not(:disabled)") ?? [])];
      const i = list.indexOf(document.activeElement as HTMLButtonElement);
      if (e.key === "Escape") { if (open.length > 1) open.pop()!.remove(); else done(null); }
      else if (e.key === "ArrowDown") list[(i + 1) % list.length]?.focus();
      else if (e.key === "ArrowUp") list[(i - 1 + list.length) % list.length]?.focus();
      else if (e.key === "Enter" || e.key === " ") (document.activeElement as HTMLElement | null)?.click();
      else if (e.key === "ArrowRight") { const b = document.activeElement as HTMLElement | null; if (b?.dataset.sub) b.click(); }
      else if (e.key === "ArrowLeft" && open.length > 1) open.pop()!.remove();
      else return;
      e.preventDefault(); e.stopPropagation();
    };
    function done(id: string | null) {
      if (closeMenu !== done) return;
      closeMenu = null;
      layer.remove();
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("keydown", onKey, true);
      if (id === "__lane__" && row) {
        if (laneHash(row) === location.hash) { root.classList.remove("t3s-flash"); void root.offsetWidth; root.classList.add("t3s-flash"); window.setTimeout(() => root.classList.remove("t3s-flash"), 700); }
        else openLane(row);
        id = null;
      }
      if ((id === "__kani__" || id === "__atrium__") && typeof w.__t3scenesHost === "function") {
        w.__t3scenesHost(`open-with:${JSON.stringify({ app: id === "__kani__" ? "kani" : "atrium", target: openWith })}`);
        id = null;
      }
      if (id === "__close__") { tellMain("close"); id = null; }
      resolve(id);
    }
    closeMenu = done;
    const build = (list: MenuItem[], left: number, top: number, depth: number) => {
      open.splice(depth).forEach((m) => m.remove());
      const m = document.createElement("div");
      m.className = "t3s-menu-list";
      m.setAttribute("role", "menu");
      for (const it of list) {
        if (it.separator) { m.insertAdjacentHTML("beforeend", '<div class="t3s-menu-sep"></div>'); continue; }
        const b = document.createElement("button");
        b.type = "button";
        b.className = "t3s-menu-item" + (it.destructive || /^(delete|remove) /i.test(it.label ?? "") ? " is-danger" : "");
        b.setAttribute("role", "menuitem");
        b.disabled = it.enabled === false;
        if (it.children) b.dataset.sub = "1";
        b.innerHTML = `${iconFor(it.label ?? "")}<span class="t3s-menu-label"></span>${it.checked ? ICON_CHECK : ""}${it.children ? ICON_MORE : ""}`;
        b.querySelector(".t3s-menu-label")!.textContent = it.label ?? "";
        const sub = () => { const r = b.getBoundingClientRect(); build(it.children!, r.right - 4, r.top - 5, depth + 1); };
        b.addEventListener("mouseenter", () => { b.focus({ preventScroll: true }); if (it.children) sub(); else open.splice(depth + 1).forEach((x) => x.remove()); });
        b.addEventListener("click", () => (it.children ? sub() : done(it.id ?? null)));
        m.append(b);
      }
      layer.append(m);
      const r = m.getBoundingClientRect(), parent = open[depth - 1]?.getBoundingClientRect();
      const lx = left + r.width > innerWidth - 8 ? (parent ? parent.left - r.width + 4 : innerWidth - r.width - 8) : left;
      m.style.left = `${Math.max(8, lx)}px`;
      m.style.top = `${Math.max(8, Math.min(top, innerHeight - r.height - 8))}px`;
      open.push(m);
      (m.querySelector(".t3s-menu-item:not(:disabled)") as HTMLElement | null)?.focus({ preventScroll: true });
    };
    layer.addEventListener("mousedown", (e) => { if (e.target === layer) done(null); });
    layer.addEventListener("contextmenu", (e) => { e.preventDefault(); if (e.target === layer) done(null); });
    window.addEventListener("blur", onBlur);
    document.addEventListener("keydown", onKey, true);
    build(items, x ?? pointer.x, y ?? pointer.y, 0);
    overlayCheck();
  });
  w.__t3menu = { show: showMenu };
  cleanup.push(() => { closeMenu?.(null); delete w.__t3menu; });

  const openLayoutMenu = async (x: number, y: number) => {
    const now = split.mode ?? "auto";
    const id = await showMenu([
      { id: "auto", label: "Auto layout", checked: now === "auto" },
      { id: "cols", label: "Side by side", checked: now === "cols" },
      { id: "rows", label: "Two rows", checked: now === "rows" },
    ], x, y);
    if (id !== "auto" && id !== "cols" && id !== "rows") return;
    split = { ...split, mode: id === "auto" ? undefined : id, top: undefined, cols: {}, row: 0.5, main: undefined };
    saveSplit();
    layoutLanes();
  };

  if (!IS_LANE) on(window, "contextmenu", (e: MouseEvent) => {
    const b = (e.target as Element).closest?.('[data-slot="sidebar"] button[aria-label^="New thread"]') as HTMLButtonElement | null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const project = b.getAttribute("aria-label")!.replace(/^New thread( in )?/, "");
    tellMain("warm");
    void showMenu([{ id: "here", label: "Open new chat here" }, { id: "lane", label: "New chat in new lane" }], e.clientX, e.clientY).then((id) => {
      if (id === "here") b.click();
      else if (id === "lane") tellMain("lane-new", project);
    });
  }, true);

  // ── Drag a chat out of the sidebar into a lane ──────────────────────────────
  type Drop = { mode: "open" | "split"; pane: number; index: number; at: Cell; side?: "left" | "right" | "below"; ghosts?: Cell[] };
  type Drag = { key: string; title: string; x: number; y: number; started: boolean; cells: Cell[]; next: Cell[]; drop: Drop | null; sent: string; px: number; py: number; frame: number };
  let drag: Drag | null = null;
  let noClickUntil = 0, releaseAfterEsc = false;
  const hashOf = (key: string) => (key.startsWith("new:") ? "" : laneHash(key));
  const paneAt = (x: number, y: number, cells: Cell[]) => cells.findIndex((c: Cell) => x >= c.x && x < c.x + c.width && y >= c.y && y < c.y + c.height);
  const dropAt = (d: Drag, x: number, y: number): Drop | null => {
    const pane = paneAt(x, y, d.cells);
    if (pane < 0) return null;
    const c = d.cells[pane], panes = laneCount + 1, open: Drop = { mode: "open", pane, index: -1, at: c };
    if (laneCount >= 7) return open;
    const sideBand = Math.min(c.width * 0.25, 180), lowBand = Math.min(c.height * 0.25, 180);
    const nearLeft = x < c.x + sideBand && pane > 0, nearRight = x >= c.x + c.width - sideBand;
    if (fullHeightMain(panes)) {
      const at = d.next[pane];
      return (nearLeft || nearRight) && at ? { mode: "split", pane, index: nearLeft ? pane - 1 : pane, at, ghosts: d.next } : open;
    }
    const low = c.y + c.height - y, side = nearLeft ? x - c.x : c.x + c.width - x;
    if (shape(panes).length === 1 && low <= lowBand && (!(nearLeft || nearRight) || low / lowBand < side / sideBand)) {
      const ghosts = after(d, panes), at = ghosts[panes];
      if (at) return { mode: "split", pane, index: laneCount, side: "below", at, ghosts };
    }
    const half = Math.floor((c.width - GAP) / 2);
    if (half < MIN_W) return open;
    const right = laneCount === 0 || (nearRight && !(nearLeft && x - c.x < c.x + c.width - x));
    if (!right && !nearLeft) return open;
    const rows = shape(panes), top = rows.length === 1 ? panes + 1 : c.row === 0 ? rows[0] + 1 : rows[0];
    const ghosts = after(d, top), lands = right ? pane + 1 : pane;
    const at = ghosts[lands] ?? (right ? { ...c, x: c.x + c.width - half, width: half } : { ...c, width: half });
    return right
      ? { mode: "split", pane, index: pane, side: "right", at, ghosts }
      : { mode: "split", pane, index: pane - 1, side: "left", at, ghosts };
  };
  const after = (d: Drag, top: number): Cell[] => {
    const keep = split.top;
    split.top = top;
    try { return cellsFor(d.cells[0].x, laneCount + 2); } finally { split.top = keep; }
  };
  const placeDrop = (d: Drag, drop: Drop) => {
    const rows = shape(laneCount + 1);
    if (!drop.side) return;
    placing = (n: number) => {
      const panes = n + 1;
      split.mode = undefined;
      if (drop.side === "below") { split.top = panes - 1; return; }
      const c = d.cells[drop.pane];
      split.top = rows.length === 1 ? panes : c.row === 0 ? rows[0] + 1 : rows[0];
    };
  };
  const stopDrag = () => {
    const d = drag;
    drag = null;
    root.removeAttribute("data-t3-drop-main");
    root.classList.remove("t3s-dragging");
    if (d?.started) { cancelAnimationFrame(d.frame); tellMain("drag-end"); }
  };
  const dragMove = (x: number, y: number) => {
    const d = drag;
    if (!d) return;
    const moved = Math.hypot(x - d.x, y - d.y);
    if (!d.started) {
      if (moved <= 12) return;
      d.started = true;
      tellMain("warm"); tellMain("drag-start");
      root.classList.add("t3s-dragging"); window.getSelection()?.removeAllRanges();
      d.cells = w.__t3lanes?.cells() ?? [];
      d.next = w.__t3lanes?.nextCells() ?? [];
    }
    d.px = x; d.py = y;
    if (d.frame) return;
    d.frame = requestAnimationFrame(() => {
      d.frame = 0;
      if (drag !== d) return;
      d.drop = dropAt(d, d.px, d.py);
      const drop = d.drop, label = !drop ? d.title : drop.mode === "split" ? "Open in split view" : "Open here";
      tellMain("drag-chip", `${d.px}:${d.py}:${label}`);
      const sig = drop ? `${drop.mode}:${drop.pane}:${drop.index}` : "";
      if (sig === d.sent) return;
      d.sent = sig;
      root.toggleAttribute("data-t3-drop-main", drop?.mode === "open" && drop.pane === 0);
      tellMain("drag-target", drop ? JSON.stringify({ x: drop.at.x, y: drop.at.y, width: drop.at.width, height: drop.at.height, pill: drop.mode === "split" ? "Split view" : "Open here", blur: drop.mode === "open" ? drop.pane : 0, hash: hashOf(d.key), ghosts: (drop.ghosts ?? []).map((g) => ({ x: g.x, y: g.y, width: g.width, height: g.height })) }) : "null");
    });
  };
  const dragUp = (x: number, y: number) => {
    const d = drag;
    if (!d?.started) {
      drag = null;
      if (releaseAfterEsc) { releaseAfterEsc = false; noClickUntil = Date.now() + 400; }
      return;
    }
    const drop = dropAt(d, x, y);
    if (drop) {
      root.dataset.t3DroppedAt = String(Date.now());
      const fresh = d.key.startsWith("new:"), project = d.key.slice(4);
      if (drop.mode === "split") {
        placeDrop(d, drop);
        tellMain("drag-split", JSON.stringify(fresh ? { project, index: drop.index } : { hash: laneHash(d.key), index: drop.index }));
      } else if (drop.pane === 0) {
        tellMain("drag-end");
        if (fresh) [...document.querySelectorAll<HTMLButtonElement>('[data-slot="sidebar"] button[aria-label^="New thread"]')].find((b) => b.getAttribute("aria-label") === (project ? `New thread in ${project}` : "New thread"))?.click();
        else location.hash = laneHash(d.key);
      } else if (fresh) {
        tellMain("drag-end");
        tellMain("swap-new", `${drop.pane - 1}:${project}`);
      } else tellMain("drag-open", JSON.stringify({ lane: drop.pane - 1, hash: laneHash(d.key) }));
    }
    stopDrag();
    noClickUntil = Date.now() + 400;
  };
  const rowTitle = (row: Element) => {
    const leaf = [...row.querySelectorAll<HTMLElement>("span, div, p")].find((el) => el.children.length === 0 && el.textContent!.trim());
    return leaf?.textContent!.trim() ?? "Chat";
  };
  if (!IS_LANE) {
    on(window, "click", (e: MouseEvent) => { if (Date.now() < noClickUntil) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    on(window, "pointerdown", (e: PointerEvent) => {
      stopDrag();
      releaseAfterEsc = false;
      if (e.button !== 0) return;
      const target = e.target as Element;
      const row = target.closest?.("[data-thread-item], [data-t3-key]");
      const fresh = target.closest?.('[data-slot="sidebar"] button[aria-label^="New thread"]');
      const key = row ? (row.getAttribute("data-thread-item") ?? row.getAttribute("data-t3-key"))! : fresh ? `new:${fresh.getAttribute("aria-label")!.replace(/^New thread( in )?/, "")}` : null;
      if (key) drag = { key, title: row ? rowTitle(row) : "New thread", x: e.clientX, y: e.clientY, started: false, cells: [], next: [], drop: null, sent: "", px: 0, py: 0, frame: 0 };
    }, true);
    on(window, "pointermove", (e: PointerEvent) => { if (!drag) return; if (e.buttons === 0) stopDrag(); else dragMove(e.clientX, e.clientY); }, true);
    on(window, "pointerup", (e: PointerEvent) => dragUp(e.clientX, e.clientY), true);
    on(window, "pointercancel", stopDrag, true);
    on(window, "keydown", (e: KeyboardEvent) => { if (e.key === "Escape" && drag?.started) { e.preventDefault(); e.stopPropagation(); stopDrag(); releaseAfterEsc = true; } }, true);
    w.__t3dragPointer = (type: string, x: number, y: number) => { if (type === "cancel") stopDrag(); else if (type === "pointerup") dragUp(x, y); else dragMove(x, y); };
    cleanup.push(() => { stopDrag(); delete w.__t3dragPointer; });
  }

  // Details card stays shut until toggled
  on(window, "click", (e: MouseEvent) => {
    const b = (e.target as Element).closest?.('button[aria-label="Toggle thread details panel"]');
    if (!b) return;
    const shut = !root.hasAttribute("data-t3-details");
    if (document.querySelector('aside[data-thread-details-panel="inline"]')) {
      e.preventDefault(); e.stopPropagation();
      root.toggleAttribute("data-t3-details", shut);
    } else if (b.getAttribute("data-slot") !== "popover-trigger") root.toggleAttribute("data-t3-details", shut);
  }, true);
  on(window, "hashchange", () => root.removeAttribute("data-t3-details"));

  // Sidebar top-row buttons: Compact toggle + Lane layout grid
  const ensureSidebarButtons = () => {
    const filter = document.querySelector('[data-slot="sidebar"] button[aria-label="Filter threads"], [data-slot="sidebar"] button[title="Filter threads"]') as HTMLButtonElement | null;
    if (!filter) return;
    if (!document.getElementById("t3s-compact")) {
      const btn = document.createElement("button");
      btn.id = "t3s-compact";
      btn.type = "button";
      btn.className = filter.className;
      btn.setAttribute("aria-label", "Compact mode (Ctrl+Alt+C)");
      btn.title = "Compact mode (Ctrl+Alt+C)";
      btn.innerHTML = COMPACT_ICON;
      btn.addEventListener("click", compactToggle);
      filter.before(btn);
    }
    if (!document.getElementById("t3s-grid")) {
      const btn = document.createElement("button");
      btn.id = "t3s-grid";
      btn.type = "button";
      btn.className = filter.className;
      btn.setAttribute("aria-label", "Lane layout");
      btn.title = "Lane layout";
      btn.innerHTML = GRID_ICON;
      btn.addEventListener("click", () => {
        const r = btn.getBoundingClientRect();
        void openLayoutMenu(r.left, r.bottom + 4);
      });
      filter.before(btn);
    }
  };
  cleanup.push(() => {
    document.getElementById("t3s-compact")?.remove();
    document.getElementById("t3s-grid")?.remove();
  });

  // Drop duplicate toasts in lane windows
  const dropLaneToasts = () => {
    if (!IS_LANE) return;
    document.querySelectorAll('[data-sonner-toaster], [data-toast], [role="region"][aria-label*="Notification"]').forEach((el) => el.remove());
  };

  let pending = false;
  const domWatch = new MutationObserver(() => {
    dropLaneToasts();
    overlayCheck();
    if (pending) return;
    pending = true;
    window.setTimeout(() => {
      pending = false;
      if (!alive) return;
      if (!IS_LANE) { ensureSidebarButtons(); ensureRecent(); }
      dropLaneToasts();
      watchSidebar();
    }, 250);
  });
  domWatch.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-label"] });
  cleanup.push(() => domWatch.disconnect());

  if (!IS_LANE) { ensureSidebarButtons(); ensureRecent(); }

  w.__t3scenes = {
    destroy() {
      alive = false;
      for (const fn of cleanup.splice(0).reverse()) try { fn(); } catch {}
      delete w.__t3scenes;
    },
  };
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
else start();
