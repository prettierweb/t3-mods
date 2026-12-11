// T3 Code 95™ DELUXE CASINO EDITION — toggleable chaos mod for real T3 Code.
// Off by default. Toggle via the sidebar slot button or Ctrl+Alt+7 (synced across lanes via localStorage).

const STORAGE_KEY = "t3casino";

const CASINO_CSS = `
  html[data-t3-casino] {
    --background: #1a002b !important;
    --foreground: #ffff00 !important;
    --sidebar: #000080 !important;
    --sidebar-foreground: #ffff00 !important;
    --border: #ffd700 !important;
    --muted: #c0c0c0 !important;
    --muted-foreground: #00ff00 !important;
    --accent: #ff00ff !important;
    --accent-foreground: #ffff00 !important;
    --popover: #c0c0c0 !important;
    --popover-foreground: #000000 !important;
    --card: #000000 !important;
    --card-foreground: #00ff00 !important;
    font-family: "Comic Sans MS", "MS Sans Serif", Tahoma, sans-serif !important;
  }

  html[data-t3-casino] body {
    padding-top: 26px !important;
    padding-bottom: 32px !important;
    background-color: #008080 !important;
    background-image:
      repeating-linear-gradient(45deg, rgba(255,0,255,0.22) 0px, rgba(255,0,255,0.22) 12px, transparent 12px, transparent 24px),
      repeating-linear-gradient(-45deg, rgba(255,215,0,0.22) 0px, rgba(255,215,0,0.22) 12px, transparent 12px, transparent 24px),
      radial-gradient(circle at 50% 50%, #4b0082 0%, #190033 70%, #000 100%) !important;
  }

  /* Sidebar: Win95 + Vegas */
  html[data-t3-casino] [data-slot="sidebar"] {
    background: linear-gradient(180deg, #000080 0%, #4b0082 55%, #800040 100%) !important;
    border-right: 4px ridge #ffd700 !important;
  }
  html[data-t3-casino] [data-slot="sidebar"] [data-thread-item] {
    background: #c0c0c0 !important;
    color: #000000 !important;
    border-top: 2px solid #ffffff !important;
    border-left: 2px solid #ffffff !important;
    border-right: 2px solid #404040 !important;
    border-bottom: 2px solid #404040 !important;
    border-radius: 0 !important;
    margin-bottom: 3px !important;
  }
  html[data-t3-casino] [data-slot="sidebar"] [data-thread-item] * {
    color: #000000 !important;
  }
  html[data-t3-casino] [data-slot="sidebar"] [data-thread-item]:hover {
    background: #ffff00 !important;
  }
  html[data-t3-casino] [data-slot="sidebar"] [data-thread-item]:hover * {
    color: #cc0000 !important;
  }

  /* Main chat pane */
  html[data-t3-casino] main[data-slot="sidebar-inset"] {
    background: transparent !important;
  }
  html[data-t3-casino] header[data-chat-header] {
    background: linear-gradient(90deg, #000080, #1084d0, #ff00ff, #ffd700) !important;
    color: #ffffff !important;
    border-bottom: 3px ridge #ffd700 !important;
    text-shadow: 1px 1px 0 #000 !important;
  }
  html[data-t3-casino] header[data-chat-header] * {
    color: #ffffff !important;
  }

  /* Messages stay readable in Win95 / CRT terminal cards */
  html[data-t3-casino] .chat-markdown {
    background: rgba(0, 0, 0, 0.86) !important;
    color: #00ff00 !important;
    border: 3px ridge #ffd700 !important;
    padding: 10px 12px !important;
    box-shadow: 4px 4px 0 #ff00ff !important;
  }
  html[data-t3-casino] .chat-markdown a {
    color: #00ffff !important;
    text-decoration: underline !important;
  }
  html[data-t3-casino] .chat-markdown code {
    background: #1a002b !important;
    color: #ffff00 !important;
    border: 1px solid #ff00ff !important;
  }

  /* Real T3 Composer dressed as a Vegas slot machine box */
  html[data-t3-casino] [data-slot="composer-shell"] {
    background: linear-gradient(180deg, #c0c0c0 0%, #dfdfdf 100%) !important;
    color: #000080 !important;
    border: 4px ridge #ffd700 !important;
    border-radius: 0 !important;
    box-shadow: 0 0 18px #ff00ff, 0 0 28px rgba(255,215,0,0.7) !important;
  }
  html[data-t3-casino] [data-composer-rich-text],
  html[data-t3-casino] [data-slot="composer-shell"] textarea,
  html[data-t3-casino] [data-slot="composer-shell"] [contenteditable="true"] {
    background: #ffffcc !important;
    color: #000080 !important;
    font-weight: bold !important;
    border: 2px inset #808080 !important;
    padding: 4px 6px !important;
  }
  html[data-t3-casino] [data-slot="composer-shell"] button {
    background: #c0c0c0 !important;
    color: #000000 !important;
    border-top: 2px solid #ffffff !important;
    border-left: 2px solid #ffffff !important;
    border-right: 2px solid #404040 !important;
    border-bottom: 2px solid #404040 !important;
    border-radius: 0 !important;
  }

  /* Sidebar toggle button highlight when active */
  html[data-t3-casino] #t3s-casino-btn {
    background: linear-gradient(45deg, #ff00ff, #ffd700) !important;
    color: #000000 !important;
    box-shadow: 0 0 10px #ffd700 !important;
  }

  /* Top rainbow marquee */
  #t3c-marquee {
    position: fixed; top: 0; left: 0; right: 0; height: 26px; z-index: 2147483500;
    background: linear-gradient(90deg, #ff0000, #ff9900, #ffff00, #00ff00, #00ffff, #ff00ff, #ff0000);
    background-size: 200% 100%;
    animation: t3cRainbow 1.4s linear infinite;
    color: #000; font-weight: 900; font-size: 13px; line-height: 26px;
    overflow: hidden; white-space: nowrap;
    border-bottom: 3px ridge #ffd700;
    text-shadow: 1px 1px 0 #fff;
    pointer-events: auto;
    -webkit-app-region: no-drag;
  }
  #t3c-marquee > span {
    display: inline-block; padding-left: 100%;
    animation: t3cScroll 16s linear infinite;
  }
  @keyframes t3cScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-100%); } }
  @keyframes t3cRainbow { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }

  /* Floating compact Slot Machine HUD */
  #t3c-slot-hud {
    position: fixed; right: 16px; bottom: 44px; z-index: 2147483510;
    width: 310px;
    background: linear-gradient(180deg, #b8860b 0%, #ffd700 18%, #8b0000 35%, #3a0000 80%, #ffd700 100%);
    border: 4px ridge #ffd700; border-radius: 10px; padding: 8px;
    box-shadow: 0 0 22px #ff00ff, 6px 6px 0 rgba(0,0,0,0.75);
    color: #ffff00; font-family: "MS Sans Serif", Tahoma, sans-serif;
    user-select: none;
  }
  #t3c-slot-head {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 11px; font-weight: 900; color: #000; background: #ffd700;
    padding: 2px 6px; margin-bottom: 6px; cursor: move; border: 1px solid #000;
  }
  #t3c-reels {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px;
    background: #111; border: 3px inset #ffd700; padding: 5px; margin-bottom: 6px;
  }
  .t3c-reel {
    height: 54px; background: linear-gradient(180deg, #ddd, #fff 25%, #fff 75%, #bbb);
    border: 2px solid #222; display: flex; flex-direction: column;
    align-items: center; justify-content: center; color: #000; font-weight: 900;
  }
  .t3c-reel .e { font-size: 22px; line-height: 1; }
  .t3c-reel .l { font-size: 10px; letter-spacing: 0.5px; margin-top: 2px; font-family: Impact, sans-serif; }
  .t3c-reel.spin { filter: blur(1px); background: linear-gradient(180deg, #ff00ff, #ffff00, #00ffff); }
  #t3c-stats {
    display: flex; justify-content: space-between; align-items: center;
    background: #000; border: 2px inset #00ff00; padding: 3px 6px;
    font-family: "Courier New", monospace; font-size: 11px; color: #00ff00; margin-bottom: 6px;
  }
  #t3c-spin-btn {
    width: 100%; background: linear-gradient(180deg, #00ff00, #008000);
    color: #ffff00; border: 3px outset #aaffaa; font-family: Impact, sans-serif;
    font-size: 15px; letter-spacing: 1px; padding: 4px; cursor: pointer;
    text-shadow: 1px 1px 0 #000;
  }
  #t3c-spin-btn:active { transform: translateY(1px); }

  /* Win95 Taskbar */
  #t3c-taskbar {
    position: fixed; bottom: 0; left: 0; right: 0; height: 32px; z-index: 2147483520;
    background: #c0c0c0; border-top: 2px solid #fff;
    display: flex; align-items: center; gap: 6px; padding: 0 6px;
    font-family: "MS Sans Serif", Tahoma, sans-serif; color: #000;
    -webkit-app-region: no-drag;
  }
  .t3c-w95-btn {
    background: #c0c0c0; color: #000; font-weight: bold; font-size: 11px;
    border-top: 2px solid #fff; border-left: 2px solid #fff;
    border-right: 2px solid #404040; border-bottom: 2px solid #404040;
    padding: 3px 8px; cursor: pointer; font-family: "MS Sans Serif", Tahoma, sans-serif;
    white-space: nowrap;
  }
  .t3c-w95-btn:active {
    border-top: 2px solid #404040; border-left: 2px solid #404040;
    border-right: 2px solid #fff; border-bottom: 2px solid #fff;
  }
  .t3c-w95-btn.stop {
    background: #cc0000; color: #ffff00; margin-left: auto;
    border-top: 2px solid #ff8888; border-left: 2px solid #ff8888;
  }

  /* Win95 Spam Popup */
  .t3c-popup {
    position: fixed; width: 295px; z-index: 2147483550;
    background: #c0c0c0; color: #000;
    border-top: 2px solid #fff; border-left: 2px solid #fff;
    border-right: 2px solid #404040; border-bottom: 2px solid #404040;
    box-shadow: 6px 6px 0 rgba(0,0,0,0.65);
    font-family: "MS Sans Serif", Tahoma, sans-serif;
  }
  .t3c-popup-bar {
    background: linear-gradient(90deg, #000080, #1084d0); color: #fff;
    font-weight: bold; font-size: 12px; padding: 3px 6px;
    display: flex; justify-content: space-between; align-items: center; cursor: move;
  }
  .t3c-popup-bar.red { background: linear-gradient(90deg, #cc0000, #ff6600); }
  .t3c-popup-body { padding: 10px; font-size: 12px; display: flex; gap: 10px; align-items: flex-start; line-height: 1.35; }
  .t3c-popup-icon { font-size: 26px; line-height: 1; flex: none; }
  .t3c-popup-acts { display: flex; justify-content: flex-end; gap: 6px; padding: 0 10px 9px; }

  /* Jackpot Banner */
  #t3c-jackpot {
    position: fixed; top: 45%; left: 50%; transform: translate(-50%, -50%) scale(0);
    background: linear-gradient(45deg, #ff0000, #ffd700, #ff00ff);
    border: 6px ridge #fff; padding: 14px 30px; z-index: 2147483600;
    font-family: Impact, sans-serif; font-size: 40px; color: #ffff00;
    text-shadow: 3px 3px 0 #000; text-align: center; pointer-events: none;
    transition: transform 0.2s cubic-bezier(.2, 1.8, .4, 1);
  }
  #t3c-jackpot.show { transform: translate(-50%, -50%) scale(1) rotate(-3deg); }

  /* Coin Rain Canvas */
  #t3c-coins { position: fixed; inset: 0; pointer-events: none; z-index: 2147483590; }

  /* Window Shake */
  @keyframes t3cShake {
    0%, 100% { transform: translate(0, 0); }
    20% { transform: translate(-7px, 5px) rotate(-0.8deg); }
    40% { transform: translate(7px, -5px) rotate(0.8deg); }
    60% { transform: translate(-5px, -3px); }
    80% { transform: translate(5px, 3px); }
  }
  html.t3c-shaking body { animation: t3cShake 0.3s linear 2; }
`;

const SYMBOLS = [
  { e: "7️⃣", l: "DEPLOY" },
  { e: "💎", l: "REFACTOR" },
  { e: "💣", l: "RM -RF" },
  { e: "🔥", l: "FORCE PUSH" },
  { e: "🍒", l: "READ FILE" },
  { e: "💸", l: "BURN $12" },
  { e: "🤖", l: "HALLUCINATE" },
];

const SPAM_TEMPLATES = [
  {
    title: "📎 Clippy Assistant 95",
    red: false,
    icon: "📎",
    text: "It looks like you're shipping to prod! Would you like me to delete node_modules and force push to main?",
    btns: ["YES", "NO (SPAWNS MORE)"],
  },
  {
    title: "⚠️ CRITICAL CONTEXT ALERT",
    red: true,
    icon: "🚨",
    text: "WARNING: Context window is 99.9% FULL! Spin the slot machine to unlock 4MB of bonus RAM!",
    btns: ["BUY TOKENS", "PANIC"],
  },
  {
    title: "🎉 CONGRATULATIONS WINNER!!",
    red: false,
    icon: "🏆",
    text: "YOU ARE THE 1,000,000th VIBE CODER TODAY! Click CLAIM for 0.0002% faster TTFT!",
    btns: ["CLAIM PRIZE", "CLOSE"],
  },
  {
    title: "🔥 HOT SINGLE MCP SERVERS",
    red: true,
    icon: "💋",
    text: "14 unverified MCP servers in your local subnet want to read your .env file RIGHT NOW!",
    btns: ["ALLOW ALL", "CONNECT"],
  },
  {
    title: "💸 MARGIN CALL - T3 CASINO",
    red: true,
    icon: "📉",
    text: "Your agent just called read_file 47 times in a loop. Insert $20.00 to continue or accept bankruptcy.",
    btns: ["DOUBLE DOWN", "CRY"],
  },
  {
    title: "🪟 Windows 95 System Alert",
    red: true,
    icon: "💣",
    text: "Are you sure you want to permanently delete 'System32' to save 12 tokens?",
    btns: ["DELETE", "YES TO ALL"],
  },
];

export function startCasino(IS_LANE: boolean): [() => void, () => void] {
  const root = document.documentElement;
  const style = document.createElement("style");
  style.id = "t3-casino-style";
  style.textContent = CASINO_CSS;
  document.head.append(style);

  let active = false;
  let muted = false;
  let spinning = false;
  let credits = 420.69;
  let tokens = 69420;
  let zTop = 2147483550;
  let audioCtx: AudioContext | null = null;
  let spamTimer: number | null = null;
  let coinRaf = 0;
  let coins: Array<{ x: number; y: number; vx: number; vy: number; s: number; c: string }> = [];
  const activeCleanup: Array<() => void> = [];

  const getAudio = () => {
    if (!audioCtx) audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    return audioCtx;
  };
  const beep = (freq: number, dur: number, type: OscillatorType = "square", vol = 0.06) => {
    if (muted) return;
    try {
      const ctx = getAudio();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch {}
  };
  const bonk = () => {
    beep(180, 0.12, "sawtooth", 0.09);
    window.setTimeout(() => beep(130, 0.18, "sawtooth", 0.09), 100);
  };
  const fanfare = () => {
    [523, 659, 784, 1046, 784, 1046].forEach((n, i) => window.setTimeout(() => beep(n, 0.14, "square", 0.08), i * 85));
  };

  const makeDraggable = (box: HTMLElement, handle: HTMLElement) => {
    handle.addEventListener("pointerdown", (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      e.preventDefault();
      box.style.zIndex = String(++zTop);
      const rect = box.getBoundingClientRect();
      const ox = e.clientX - rect.left;
      const oy = e.clientY - rect.top;
      box.style.right = "auto";
      box.style.bottom = "auto";
      box.style.left = `${rect.left}px`;
      box.style.top = `${rect.top}px`;
      const move = (ev: PointerEvent) => {
        box.style.left = `${Math.max(0, Math.min(window.innerWidth - 60, ev.clientX - ox))}px`;
        box.style.top = `${Math.max(26, Math.min(window.innerHeight - 60, ev.clientY - oy))}px`;
      };
      const up = () => {
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", up, true);
      };
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
    });
  };

  const spawnSpam = () => {
    if (!active || IS_LANE) return;
    // Cap at 5 popups so the app stays usable while fighting you
    const existing = document.querySelectorAll(".t3c-popup");
    if (existing.length >= 5) existing[0].remove();

    bonk();
    const tpl = SPAM_TEMPLATES[Math.floor(Math.random() * SPAM_TEMPLATES.length)];
    const el = document.createElement("div");
    el.className = "t3c-popup";
    const maxX = Math.max(40, window.innerWidth - 315);
    const maxY = Math.max(80, window.innerHeight - 210);
    el.style.left = `${Math.floor(Math.random() * maxX)}px`;
    el.style.top = `${36 + Math.floor(Math.random() * (maxY - 40))}px`;
    el.style.zIndex = String(++zTop);

    el.innerHTML = `
      <div class="t3c-popup-bar ${tpl.red ? "red" : ""}">
        <span>${tpl.title}</span>
        <button class="t3c-w95-btn" style="padding:0 5px;font-size:10px;" data-x="1">X</button>
      </div>
      <div class="t3c-popup-body">
        <div class="t3c-popup-icon">${tpl.icon}</div>
        <div>${tpl.text}</div>
      </div>
      <div class="t3c-popup-acts">
        <button class="t3c-w95-btn" data-b="0">${tpl.btns[0]}</button>
        <button class="t3c-w95-btn" data-b="1">${tpl.btns[1]}</button>
      </div>
    `;
    el.querySelector("[data-x]")?.addEventListener("click", () => el.remove());
    el.querySelector('[data-b="0"]')?.addEventListener("click", () => { beep(880, 0.08); el.remove(); });
    el.querySelector('[data-b="1"]')?.addEventListener("click", () => { el.remove(); window.setTimeout(spawnSpam, 180); });
    makeDraggable(el, el.querySelector(".t3c-popup-bar") as HTMLElement);
    document.body.append(el);
  };

  const clearSpam = () => document.querySelectorAll(".t3c-popup").forEach((el) => el.remove());

  const mountUI = () => {
    if (IS_LANE) return; // Lanes get the disgusting CSS reskin, main window gets the HUD/popups/taskbar

    // Coin rain canvas
    const canvas = document.createElement("canvas");
    canvas.id = "t3c-coins";
    const ctx = canvas.getContext("2d")!;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    document.body.append(canvas);
    activeCleanup.push(() => { window.removeEventListener("resize", resize); canvas.remove(); cancelAnimationFrame(coinRaf); coins = []; });

    const loopCoins = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      coins = coins.filter((c) => c.y < canvas.height + 40);
      for (const c of coins) {
        c.x += c.vx; c.y += c.vy;
        ctx.font = `${c.s}px sans-serif`;
        ctx.fillText(c.c, c.x, c.y);
      }
      if (active) coinRaf = requestAnimationFrame(loopCoins);
    };
    coinRaf = requestAnimationFrame(loopCoins);

    const launchCoins = () => {
      for (let i = 0; i < 60; i++) {
        coins.push({
          x: Math.random() * canvas.width,
          y: -20 - Math.random() * 220,
          vx: (Math.random() - 0.5) * 3,
          vy: 4 + Math.random() * 6,
          s: 18 + Math.random() * 14,
          c: Math.random() < 0.5 ? "🪙" : "💵",
        });
      }
    };

    // Top rainbow marquee
    const marquee = document.createElement("div");
    marquee.id = "t3c-marquee";
    marquee.innerHTML = `<span>🎰 T3 CODE 95™ DELUXE CASINO EDITION!! 🎰 YOU ARE THE 1,000,000th VIBE CODER!! 💸 FREE 200K CONTEXT WINDOW!! ⚠️ HOT SINGLE MCP SERVERS IN YOUR AREA!! 🔥 PULL LEVER OR PRESS ENTER TO GAMBLE ON PRODUCTION!! 🎰</span>`;
    document.body.append(marquee);
    activeCleanup.push(() => marquee.remove());

    // Jackpot banner
    const jackpot = document.createElement("div");
    jackpot.id = "t3c-jackpot";
    jackpot.innerHTML = `🎰 JACKPOT!! 🎰<br><span style="font-size:20px;">+1 FORCE PUSH TO MAIN!!</span>`;
    document.body.append(jackpot);
    activeCleanup.push(() => jackpot.remove());

    // Floating Draggable Slot Machine HUD
    const hud = document.createElement("div");
    hud.id = "t3c-slot-hud";
    hud.innerHTML = `
      <div id="t3c-slot-head">
        <span>🎰 T3 SLOT MACHINE 95™</span>
        <span style="color:#cc0000;">VIP HIGH ROLLER</span>
      </div>
      <div id="t3c-reels">
        <div class="t3c-reel" id="t3c-r0"><div class="e">🍒</div><div class="l">READ</div></div>
        <div class="t3c-reel" id="t3c-r1"><div class="e">💎</div><div class="l">EDIT</div></div>
        <div class="t3c-reel" id="t3c-r2"><div class="e">7️⃣</div><div class="l">DEPLOY</div></div>
      </div>
      <div id="t3c-stats">
        <span>CREDITS: <b id="t3c-cred">$${credits.toFixed(2)}</b></span>
        <span>TOKENS: <b id="t3c-tok">${tokens.toLocaleString()}</b></span>
      </div>
      <button id="t3c-spin-btn" type="button">🎰 PULL LEVER ($5.00)</button>
    `;
    document.body.append(hud);
    makeDraggable(hud, hud.querySelector("#t3c-slot-head") as HTMLElement);
    activeCleanup.push(() => hud.remove());

    const triggerJackpot = () => {
      fanfare();
      jackpot.classList.add("show");
      launchCoins();
      window.setTimeout(() => jackpot.classList.remove("show"), 1800);
    };

    const spinReels = () => {
      if (spinning || !active) return;
      spinning = true;
      credits = Math.max(0, credits - 5);
      tokens += Math.floor(Math.random() * 12000) + 2500;
      const credEl = document.getElementById("t3c-cred");
      const tokEl = document.getElementById("t3c-tok");
      if (credEl) credEl.textContent = `$${credits.toFixed(2)}`;
      if (tokEl) tokEl.textContent = tokens.toLocaleString();

      const reels = [0, 1, 2].map((i) => document.getElementById(`t3c-r${i}`)!);
      reels.forEach((r) => r?.classList.add("spin"));

      let ticks = 0;
      const iv = window.setInterval(() => {
        ticks++;
        beep(320 + (ticks % 5) * 90, 0.035, "square", 0.04);
        reels.forEach((r) => {
          if (!r) return;
          const s = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
          r.querySelector(".e")!.textContent = s.e;
          r.querySelector(".l")!.textContent = s.l;
        });
      }, 60);

      window.setTimeout(() => {
        window.clearInterval(iv);
        reels.forEach((r) => r?.classList.remove("spin"));
        if (!active) { spinning = false; return; }
        if (Math.random() < 0.6) {
          reels.forEach((r) => {
            if (!r) return;
            r.querySelector(".e")!.textContent = "7️⃣";
            r.querySelector(".l")!.textContent = "DEPLOY";
          });
          triggerJackpot();
          spawnSpam();
        } else {
          bonk();
          root.classList.add("t3c-shaking");
          window.setTimeout(() => root.classList.remove("t3c-shaking"), 650);
          spawnSpam();
          window.setTimeout(spawnSpam, 220);
        }
        spinning = false;
      }, 950);
    };

    hud.querySelector("#t3c-spin-btn")?.addEventListener("click", spinReels);

    // Win95 Taskbar with instant STOP button
    const bar = document.createElement("div");
    bar.id = "t3c-taskbar";
    bar.innerHTML = `
      <button class="t3c-w95-btn" data-act="start">🪟 Start</button>
      <button class="t3c-w95-btn" data-act="spin">🎰 SPIN</button>
      <button class="t3c-w95-btn" data-act="spam">⚠️ MORE SPAM</button>
      <button class="t3c-w95-btn" data-act="clear">🧹 CLEAR POPUPS</button>
      <button class="t3c-w95-btn" data-act="mute">🔊 SFX: ON</button>
      <button class="t3c-w95-btn stop" data-act="stop">🛑 STOP CASINO (Ctrl+Alt+7)</button>
    `;
    bar.addEventListener("click", (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-act]");
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === "start" || act === "spam") spawnSpam();
      else if (act === "spin") spinReels();
      else if (act === "clear") clearSpam();
      else if (act === "mute") {
        muted = !muted;
        btn.textContent = muted ? "🔇 SFX: OFF" : "🔊 SFX: ON";
      } else if (act === "stop") toggle();
    });
    document.body.append(bar);
    activeCleanup.push(() => bar.remove());

    // Hook real T3 composer typing & Enter key without blocking it!
    const onKey = (e: KeyboardEvent) => {
      if (!active) return;
      const inComposer = !!(e.target as HTMLElement)?.closest?.('[data-slot="composer-shell"]');
      if (!inComposer) return;
      if (e.key === "Enter" && !e.shiftKey) {
        spinReels();
      } else if (e.key.length === 1) {
        tokens += Math.floor(Math.random() * 15) + 3;
        const tokEl = document.getElementById("t3c-tok");
        if (tokEl) tokEl.textContent = tokens.toLocaleString();
        beep(700 + Math.random() * 250, 0.02, "triangle", 0.02);
      }
    };
    window.addEventListener("keydown", onKey, true);
    activeCleanup.push(() => window.removeEventListener("keydown", onKey, true));

    // Fight you periodically with Win95 popups
    window.setTimeout(() => { if (active) spawnSpam(); }, 700);
    spamTimer = window.setInterval(() => {
      if (active && Math.random() < 0.75) spawnSpam();
    }, 10000);
    activeCleanup.push(() => {
      if (spamTimer !== null) { window.clearInterval(spamTimer); spamTimer = null; }
      clearSpam();
    });
  };

  const apply = (on: boolean) => {
    if (on === active) return;
    active = on;
    root.toggleAttribute("data-t3-casino", on);
    if (on) {
      mountUI();
    } else {
      for (const fn of activeCleanup.splice(0).reverse()) try { fn(); } catch {}
      root.classList.remove("t3c-shaking");
    }
  };

  const toggle = () => {
    const next = !active;
    try { localStorage.setItem(STORAGE_KEY, next ? "1" : "0"); } catch {}
    apply(next);
  };

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) apply(e.newValue === "1");
  };
  const onShortcut = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.altKey && e.code === "Digit7") {
      e.preventDefault();
      e.stopPropagation();
      toggle();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("keydown", onShortcut, true);

  // Restore if already active in another pane
  try { if (localStorage.getItem(STORAGE_KEY) === "1") apply(true); } catch {}

  const destroy = () => {
    apply(false);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("keydown", onShortcut, true);
    style.remove();
  };

  return [destroy, toggle];
}
