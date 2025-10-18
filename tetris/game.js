(function () {
  'use strict';

  // Constants
  const COLS = 10;
  const ROWS = 20;
  const PREVIEW_COUNT = 5; // number of next pieces to preview
  const SPAWN_X = 3; // spawn column for 4x4 matrix pieces
  const SPAWN_Y = -2; // spawn rows above the visible board
  const LOCK_DELAY_MS = 500; // soft lock delay
  const CLEAR_ANIM_MS = 150; // line clear flash
  const DAS = 160; // delayed auto shift (ms)
  const ARR = 40; // auto repeat rate (ms)
  const SOFT_DROP_MS = 30;
  const LINES_PER_LEVEL = 10;
  // Gravity per level (ms per row drop)
  const GRAVITY_MS = [
    0, 800, 720, 630, 550, 470, 380, 300, 220, 150,
    120, 100, 90, 80, 70, 60, 50, 45, 40, 35, 30
  ];
  const SCORE_TABLE = { 1: 100, 2: 300, 3: 500, 4: 800 };

  // Colors
  const COLORS = {
    I: '#00f0f0', O: '#f0f000', T: '#a000f0', S: '#00d000', Z: '#e00000', J: '#0000f0', L: '#f0a000'
  };

  // Shapes (4x4) for SRS
  const SHAPES = {
    I: [
      [
        [0,0,0,0],
        [1,1,1,1],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,0,1,0],
        [0,0,1,0],
        [0,0,1,0],
        [0,0,1,0]
      ],
      [
        [0,0,0,0],
        [0,0,0,0],
        [1,1,1,1],
        [0,0,0,0]
      ],
      [
        [0,1,0,0],
        [0,1,0,0],
        [0,1,0,0],
        [0,1,0,0]
      ]
    ],
    O: [
      [
        [0,1,1,0],
        [0,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,1,0],
        [0,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,1,0],
        [0,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,1,0],
        [0,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ]
    ],
    T: [
      [
        [0,1,0,0],
        [1,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,0,0],
        [0,1,1,0],
        [0,1,0,0],
        [0,0,0,0]
      ],
      [
        [0,0,0,0],
        [1,1,1,0],
        [0,1,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,0,0],
        [1,1,0,0],
        [0,1,0,0],
        [0,0,0,0]
      ]
    ],
    S: [
      [
        [0,1,1,0],
        [1,1,0,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,0,0],
        [0,1,1,0],
        [0,0,1,0],
        [0,0,0,0]
      ],
      [
        [0,0,0,0],
        [0,1,1,0],
        [1,1,0,0],
        [0,0,0,0]
      ],
      [
        [1,0,0,0],
        [1,1,0,0],
        [0,1,0,0],
        [0,0,0,0]
      ]
    ],
    Z: [
      [
        [1,1,0,0],
        [0,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,0,1,0],
        [0,1,1,0],
        [0,1,0,0],
        [0,0,0,0]
      ],
      [
        [0,0,0,0],
        [1,1,0,0],
        [0,1,1,0],
        [0,0,0,0]
      ],
      [
        [0,1,0,0],
        [1,1,0,0],
        [1,0,0,0],
        [0,0,0,0]
      ]
    ],
    J: [
      [
        [1,0,0,0],
        [1,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,1,0],
        [0,1,0,0],
        [0,1,0,0],
        [0,0,0,0]
      ],
      [
        [0,0,0,0],
        [1,1,1,0],
        [0,0,1,0],
        [0,0,0,0]
      ],
      [
        [0,1,0,0],
        [0,1,0,0],
        [1,1,0,0],
        [0,0,0,0]
      ]
    ],
    L: [
      [
        [0,0,1,0],
        [1,1,1,0],
        [0,0,0,0],
        [0,0,0,0]
      ],
      [
        [0,1,0,0],
        [0,1,0,0],
        [0,1,1,0],
        [0,0,0,0]
      ],
      [
        [0,0,0,0],
        [1,1,1,0],
        [1,0,0,0],
        [0,0,0,0]
      ],
      [
        [1,1,0,0],
        [0,1,0,0],
        [0,1,0,0],
        [0,0,0,0]
      ]
    ]
  };

  // SRS kick tables
  const KICKS_JLSTZ = {
    '0>R': [ [0,0], [-1,0], [-1,1], [0,-2], [-1,-2] ],
    'R>0': [ [0,0], [1,0], [1,-1], [0,2], [1,2] ],
    'R>2': [ [0,0], [1,0], [1,1], [0,-2], [1,-2] ],
    '2>R': [ [0,0], [-1,0], [-1,-1], [0,2], [-1,2] ],
    '2>L': [ [0,0], [1,0], [1,-1], [0,2], [1,2] ],
    'L>2': [ [0,0], [-1,0], [-1,1], [0,-2], [-1,-2] ],
    'L>0': [ [0,0], [-1,0], [-1,-1], [0,2], [-1,2] ],
    '0>L': [ [0,0], [1,0], [1,1], [0,-2], [1,-2] ]
  };
  const KICKS_I = {
    '0>R': [ [0,0], [-2,0], [1,0], [-2,-1], [1,2] ],
    'R>0': [ [0,0], [2,0], [-1,0], [2,1], [-1,-2] ],
    'R>2': [ [0,0], [-1,0], [2,0], [-1,2], [2,-1] ],
    '2>R': [ [0,0], [1,0], [-2,0], [1,-2], [-2,1] ],
    '2>L': [ [0,0], [2,0], [-1,0], [2,1], [-1,-2] ],
    'L>2': [ [0,0], [-2,0], [1,0], [-2,-1], [1,2] ],
    'L>0': [ [0,0], [1,0], [-2,0], [1,-2], [-2,1] ],
    '0>L': [ [0,0], [-1,0], [2,0], [-1,2], [2,-1] ]
  };

  // Utility
  const rand = (n) => Math.floor(Math.random() * n);
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Sound manager (simple WebAudio beeps)
  class Sound {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }
    ensure() {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }
    play(type) {
      if (this.muted) return;
      try {
        this.ensure();
      } catch (_) { return; }
      const ctx = this.ctx;
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g).connect(ctx.destination);
      const now = ctx.currentTime;
      let freq = 440, dur = 0.06, typeOsc = 'square';
      switch (type) {
        case 'rotate': freq = 540; break;
        case 'move': freq = 320; dur = 0.04; break;
        case 'drop': freq = 200; dur = 0.05; typeOsc = 'sawtooth'; break;
        case 'hard': freq = 180; dur = 0.07; typeOsc = 'sawtooth'; break;
        case 'line': freq = 660; dur = 0.1; break;
        case 'hold': freq = 480; dur = 0.05; break;
        case 'gameover': freq = 100; dur = 0.4; typeOsc = 'triangle'; break;
      }
      o.type = typeOsc;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.start(now);
      o.stop(now + dur + 0.02);
    }
  }

  // Bag generator
  class SevenBag {
    constructor() {
      this.pool = [];
    }
    next() {
      if (this.pool.length === 0) {
        this.pool = shuffle(['I','O','T','S','Z','J','L']);
      }
      return this.pool.pop();
    }
  }

  function createMatrix(rows, cols, fill = 0) {
    const m = new Array(rows);
    for (let r = 0; r < rows; r++) m[r] = new Array(cols).fill(fill);
    return m;
  }

  function copyMatrix(m) { return m.map(row => row.slice()); }

  // Renderer draws board and panels
  class Renderer {
    constructor(boardCanvas, holdCanvas, nextContainer) {
      this.canvas = boardCanvas;
      this.ctx = boardCanvas.getContext('2d');
      this.holdCanvas = holdCanvas;
      this.holdCtx = holdCanvas.getContext('2d');
      this.nextContainer = nextContainer;
      this.nextCanvases = [];
      this.block = 24; // updated by resize
      this.dpr = Math.max(1, window.devicePixelRatio || 1);
      this.ensureNextCanvases(PREVIEW_COUNT);
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }
    ensureNextCanvases(n) {
      this.nextContainer.innerHTML = '';
      this.nextCanvases = [];
      for (let i = 0; i < n; i++) {
        const c = document.createElement('canvas');
        c.width = 120; c.height = 120; c.style.width = '100%'; c.style.height = 'auto';
        this.nextContainer.appendChild(c);
        this.nextCanvases.push(c);
      }
    }
    resize() {
      const wrapper = document.getElementById('board-wrapper');
      const w = Math.max(200, Math.floor(wrapper.clientWidth));
      const h = Math.max(200, Math.floor(wrapper.clientHeight));
      this.block = Math.floor(Math.min(w / COLS, h / ROWS));
      const cssW = this.block * COLS;
      const cssH = this.block * ROWS;
      const dpr = this.dpr;
      this.canvas.style.width = cssW + 'px';
      this.canvas.style.height = cssH + 'px';
      this.canvas.width = Math.floor(cssW * dpr);
      this.canvas.height = Math.floor(cssH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // hold canvas
      this._resizeSquareCanvas(this.holdCanvas);
      this.nextCanvases.forEach(c => this._resizeSquareCanvas(c));
    }
    _resizeSquareCanvas(c) {
      const dpr = this.dpr;
      const rect = c.getBoundingClientRect();
      const css = Math.max(100, Math.floor(rect.width));
      c.style.width = css + 'px';
      c.style.height = css + 'px';
      c.width = Math.floor(css * dpr);
      c.height = Math.floor(css * dpr);
      const ctx = c.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    clearBoard(bg) {
      this.ctx.fillStyle = bg;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    drawGrid() {
      const ctx = this.ctx;
      const b = this.block;
      ctx.save();
      ctx.strokeStyle = getVar('--grid');
      ctx.lineWidth = 1;
      for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * b, 0); ctx.lineTo(x * b, ROWS * b); ctx.stroke();
      }
      for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * b); ctx.lineTo(COLS * b, y * b); ctx.stroke();
      }
      ctx.restore();
    }
    drawCell(x, y, color) {
      const b = this.block;
      const ctx = this.ctx;
      const px = x * b; const py = y * b;
      // body
      ctx.fillStyle = color;
      ctx.fillRect(px + 1, py + 1, b - 2, b - 2);
      // light/shadow
      const light = shade(color, 0.3);
      const dark = shade(color, -0.3);
      ctx.fillStyle = light;
      ctx.fillRect(px + 1, py + 1, b - 2, Math.max(2, Math.floor(b * 0.2)));
      ctx.fillRect(px + 1, py + 1, Math.max(2, Math.floor(b * 0.2)), b - 2);
      ctx.fillStyle = dark;
      ctx.fillRect(px + 1, py + b - Math.max(2, Math.floor(b * 0.2)) - 1, b - 2, Math.max(2, Math.floor(b * 0.2)));
      ctx.fillRect(px + b - Math.max(2, Math.floor(b * 0.2)) - 1, py + 1, Math.max(2, Math.floor(b * 0.2)), b - 2);
    }
    drawBoard(state) {
      const ctx = this.ctx;
      const bg = getVar('--panel');
      this.clearBoard(bg);
      // locked blocks
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = state.board[r][c];
          if (cell) {
            if (state.clearingRows && state.clearingRows.includes(r)) {
              // flash effect
              const t = (performance.now() - state.clearingStart) / CLEAR_ANIM_MS;
              const alpha = Math.max(0, 1 - t);
              this.drawCell(c, r, cell);
              ctx.save();
              ctx.globalAlpha = 0.4 * alpha;
              ctx.fillStyle = '#fff';
              ctx.fillRect(c * this.block + 1, r * this.block + 1, this.block - 2, this.block - 2);
              ctx.restore();
            } else {
              this.drawCell(c, r, cell);
            }
          }
        }
      }
      // ghost piece
      if (state.active && state.ghost) {
        const g = state.ghost;
        const color = shade(COLORS[state.active.type], -0.5);
        this.drawPieceAt(g.x, g.y, g.rot, state.active.type, color, true);
      }
      // active piece
      if (state.active) {
        this.drawPieceAt(state.active.x, state.active.y, state.active.rot, state.active.type, COLORS[state.active.type]);
      }
      this.drawGrid();
      if (state.paused) this.overlayText('暂停');
      if (state.over) this.overlayText('游戏结束');
    }
    drawPieceAt(px, py, rot, type, color, ghost = false) {
      const shape = SHAPES[type][rot];
      const b = this.block;
      const ctx = this.ctx;
      ctx.save();
      if (ghost) ctx.globalAlpha = 0.35;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (shape[r][c]) {
            const x = px + c;
            const y = py + r;
            if (y >= 0) this.drawCell(x, y, color);
          }
        }
      }
      ctx.restore();
    }
    overlayText(text) {
      const ctx = this.ctx;
      const w = this.canvas.width / this.dpr;
      const h = this.canvas.height / this.dpr;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, h / 2);
      ctx.restore();
    }
    drawPreview(canvas, type) {
      const ctx = canvas.getContext('2d');
      const bg = getVar('--panel');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (!type) return;
      const shape = SHAPES[type][0];
      const size = Math.min(canvas.width, canvas.height) / this.dpr;
      const b = Math.floor(size / 6);
      const offsetX = Math.floor((size - b * 4) / 2);
      const offsetY = Math.floor((size - b * 4) / 2);
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (shape[r][c]) drawSmallCell(ctx, offsetX + c * b, offsetY + r * b, b, COLORS[type]);
        }
      }
      ctx.restore();
    }
  }

  function drawSmallCell(ctx, x, y, b, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + 1, b - 2, b - 2);
    const light = shade(color, 0.3);
    const dark = shade(color, -0.3);
    ctx.fillStyle = light;
    ctx.fillRect(x + 1, y + 1, b - 2, Math.max(2, Math.floor(b * 0.2)));
    ctx.fillRect(x + 1, y + 1, Math.max(2, Math.floor(b * 0.2)), b - 2);
    ctx.fillStyle = dark;
    ctx.fillRect(x + 1, y + b - Math.max(2, Math.floor(b * 0.2)) - 1, b - 2, Math.max(2, Math.floor(b * 0.2)));
    ctx.fillRect(x + b - Math.max(2, Math.floor(b * 0.2)) - 1, y + 1, Math.max(2, Math.floor(b * 0.2)), b - 2);
  }

  function getVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#000';
  }
  function shade(hex, lum) {
    // shade color by lum fraction
    let c = hex.replace(/[^0-9a-f]/gi, '');
    if (c.length < 6) c = c[0]+c[0]+c[1]+c[1]+c[2]+c[2];
    let result = '#';
    for (let i = 0; i < 3; i++) {
      const v = parseInt(c.substr(i*2,2), 16);
      const nv = Math.max(0, Math.min(255, Math.round(v + (v * lum))));
      result += ('00' + nv.toString(16)).substr(-2);
    }
    return result;
  }

  class Game {
    constructor(renderer, sound) {
      this.r = renderer;
      this.s = sound;
      this.reset();
      this.bindUI();
    }
    reset() {
      this.board = createMatrix(ROWS, COLS, 0);
      this.bag = new SevenBag();
      this.nextQueue = [];
      this._fillNext();
      this._fillNext();
      this.hold = null;
      this.holdUsed = false;
      this.active = null;
      this.ghost = null;
      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.high = Number(localStorage.getItem('tetris_high_score') || 0);
      this.paused = false;
      this.over = false;
      this.clearingRows = null;
      this.clearingStart = 0;
      this.gravityTimer = 0;
      this.dropInterval = GRAVITY_MS[this.level];
      this.lockStart = null;
      this.grounded = false;
      this.input = this.makeInput();
      this.spawn();
      this.updatePanels();
    }
    bindUI() {
      const btnStart = document.getElementById('btn-start');
      const btnPause = document.getElementById('btn-pause');
      const btnRestart = document.getElementById('btn-restart');
      const btnMute = document.getElementById('btn-mute');
      btnStart.addEventListener('click', () => { if (!this.active || this.over) this.reset(); this.resume(); });
      btnPause.addEventListener('click', () => this.togglePause());
      btnRestart.addEventListener('click', () => this.reset());
      btnMute.addEventListener('click', () => {
        const muted = this.s.toggleMute();
        btnMute.textContent = muted ? '🔇' : '🔊';
        btnMute.setAttribute('aria-pressed', String(muted));
      });
      // touch controls
      const tc = document.getElementById('touch-controls');
      tc.addEventListener('pointerdown', (e) => this._handleTouch(e, true));
      tc.addEventListener('pointerup', (e) => this._handleTouch(e, false));
      tc.addEventListener('pointercancel', (e) => this._handleTouch(e, false));
      tc.addEventListener('pointerleave', (e) => this._handleTouch(e, false));
    }
    _handleTouch(e, down) {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      e.preventDefault();
      const set = (k, v) => { this.input.keys[k] = v; if (v) this.input.timestamps[k] = performance.now(); };
      switch (action) {
        case 'left': set('left', down); break;
        case 'right': set('right', down); break;
        case 'down': set('down', down); break;
        case 'rotate-cw': if (down) this.rotate(1); break;
        case 'rotate-ccw': if (down) this.rotate(-1); break;
        case 'hard-drop': if (down) this.hardDrop(); break;
        case 'hold': if (down) this.holdSwap(); break;
        case 'pause': if (down) this.togglePause(); break;
      }
    }
    makeInput() {
      const input = {
        keys: { left: false, right: false, down: false },
        timestamps: { left: 0, right: 0, down: 0 },
        lastRepeat: { left: 0, right: 0, down: 0 },
      };
      const keyMapDown = {
        ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down'
      };
      const preventKeys = new Set(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' ']);
      window.addEventListener('keydown', (e) => {
        if (preventKeys.has(e.key)) e.preventDefault();
        if (e.repeat) return;
        switch (e.code) {
          case 'ArrowLeft': this.pressDir('left'); break;
          case 'ArrowRight': this.pressDir('right'); break;
          case 'ArrowDown': this.pressDir('down'); break;
          case 'Space': this.hardDrop(); break;
          case 'ArrowUp': this.rotate(1); break;
          case 'KeyX': this.rotate(1); break;
          case 'KeyZ': this.rotate(-1); break;
          case 'ShiftLeft':
          case 'ShiftRight': this.holdSwap(); break;
          case 'KeyP': this.togglePause(); break;
          case 'KeyR': this.reset(); break;
        }
        const k = keyMapDown[e.key];
        if (k) { input.keys[k] = true; input.timestamps[k] = performance.now(); }
      });
      window.addEventListener('keyup', (e) => {
        const k = keyMapDown[e.key];
        if (k) { input.keys[k] = false; input.lastRepeat[k] = 0; }
      });
      return input;
    }
    pressDir(dir) {
      if (this.paused || this.over || this.clearingRows) return;
      if (dir === 'left') this.move(-1, 0);
      if (dir === 'right') this.move(1, 0);
      if (dir === 'down') this.softDropOnce();
    }
    updatePanels() {
      qs('#score').textContent = String(this.score);
      qs('#level').textContent = String(this.level);
      qs('#lines').textContent = String(this.lines);
      qs('#high').textContent = String(this.high);
      // hold
      this.r.drawPreview(this.r.holdCanvas, this.hold);
      // next
      for (let i = 0; i < this.r.nextCanvases.length; i++) {
        this.r.drawPreview(this.r.nextCanvases[i], this.nextQueue[i] || null);
      }
    }
    _fillNext() {
      while (this.nextQueue.length < PREVIEW_COUNT + 2) this.nextQueue.push(this.bag.next());
    }
    spawn() {
      this._fillNext();
      const type = this.nextQueue.shift();
      const piece = { type, x: SPAWN_X, y: SPAWN_Y, rot: 0 };
      if (!this.canPlace(piece.x, piece.y, type, piece.rot)) {
        this.over = true;
        this.s.play('gameover');
        return;
      }
      this.active = piece;
      this.holdUsed = false;
      this.updateGhost();
    }
    canPlace(px, py, type, rot) {
      const shape = SHAPES[type][rot];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (!shape[r][c]) continue;
          const x = px + c, y = py + r;
          if (x < 0 || x >= COLS || y >= ROWS) return false;
          if (y >= 0 && this.board[y][x]) return false;
        }
      }
      return true;
    }
    move(dx, dy) {
      if (!this.active || this.paused || this.over || this.clearingRows) return false;
      const nx = this.active.x + dx;
      const ny = this.active.y + dy;
      if (this.canPlace(nx, ny, this.active.type, this.active.rot)) {
        this.active.x = nx; this.active.y = ny;
        this.grounded = false; this.lockStart = null;
        if (dx !== 0) this.s.play('move');
        this.updateGhost();
        return true;
      }
      if (dy > 0) {
        if (!this.grounded) { this.grounded = true; this.lockStart = performance.now(); }
      }
      return false;
    }
    softDropOnce() {
      if (this.move(0, 1)) {
        this.score += 1; // soft drop point per cell
        this.updatePanels();
      }
    }
    hardDrop() {
      if (!this.active || this.paused || this.over || this.clearingRows) return;
      let dist = 0;
      while (this.canPlace(this.active.x, this.active.y + 1, this.active.type, this.active.rot)) {
        this.active.y += 1;
        dist++;
      }
      if (dist > 0) {
        this.score += dist * 2; // hard drop points
        this.s.play('hard');
      }
      this.lockPiece();
      this.updatePanels();
    }
    rotate(dir) {
      if (!this.active || this.paused || this.over || this.clearingRows) return;
      const from = this.active.rot;
      const to = (from + (dir > 0 ? 1 : 3)) % 4;
      const type = this.active.type;
      const key = `${idxName(from)}> ${idxName(to)}`.replace('> ', '>');
      const table = (type === 'I') ? KICKS_I : KICKS_JLSTZ;
      const kicks = table[key];
      if (!kicks) {
        // O piece: no kicks (or minimal)
        if (type === 'O') {
          if (this.canPlace(this.active.x, this.active.y, type, to)) {
            this.active.rot = to; this.updateGhost(); this.s.play('rotate');
          }
        }
        return;
      }
      for (let i = 0; i < kicks.length; i++) {
        const [dx, dy] = kicks[i];
        if (this.canPlace(this.active.x + dx, this.active.y + dy, type, to)) {
          this.active.x += dx; this.active.y += dy; this.active.rot = to;
          this.grounded = false; this.lockStart = null;
          this.updateGhost(); this.s.play('rotate');
          return;
        }
      }
    }
    updateGhost() {
      if (!this.active) { this.ghost = null; return; }
      const g = { x: this.active.x, y: this.active.y, rot: this.active.rot };
      while (this.canPlace(g.x, g.y + 1, this.active.type, g.rot)) g.y++;
      this.ghost = g;
    }
    lockPiece() {
      const { type, x, y, rot } = this.active;
      const shape = SHAPES[type][rot];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (!shape[r][c]) continue;
          const gx = x + c, gy = y + r;
          if (gy >= 0 && gy < ROWS && gx >= 0 && gx < COLS) {
            this.board[gy][gx] = COLORS[type];
          }
        }
      }
      this.active = null;
      this.lockStart = null;
      this.grounded = false;
      this.holdUsed = false;
      this.checkLines();
    }
    checkLines() {
      const full = [];
      for (let r = 0; r < ROWS; r++) {
        let ok = true;
        for (let c = 0; c < COLS; c++) if (!this.board[r][c]) { ok = false; break; }
        if (ok) full.push(r);
      }
      if (full.length) {
        this.clearingRows = full;
        this.clearingStart = performance.now();
        this.s.play('line');
      } else {
        this.spawn();
      }
    }
    performClearIfDue(now) {
      if (!this.clearingRows) return;
      if (now - this.clearingStart >= CLEAR_ANIM_MS) {
        const rows = this.clearingRows.slice().sort((a, b) => b - a);
        const count = rows.length;
        for (let i = 0; i < count; i++) {
          const row = rows[i];
          this.board.splice(row, 1);
          this.board.unshift(new Array(COLS).fill(0));
        }
        this.lines += count;
        const base = SCORE_TABLE[count] || 0;
        this.score += base * this.level;
        const newLevel = Math.floor(this.lines / LINES_PER_LEVEL) + 1;
        if (newLevel !== this.level) {
          this.level = newLevel;
          this.dropInterval = GRAVITY_MS[Math.min(this.level, GRAVITY_MS.length - 1)];
        }
        if (this.score > this.high) {
          this.high = this.score;
          localStorage.setItem('tetris_high_score', String(this.high));
        }
        this.clearingRows = null;
        this.spawn();
        this.updatePanels();
      }
    }
    holdSwap() {
      if (!this.active || this.holdUsed || this.paused || this.over || this.clearingRows) return;
      const cur = this.active.type;
      if (this.hold == null) {
        this.hold = cur;
        this.active = null;
        this.spawn();
      } else {
        const t = this.hold;
        this.hold = cur;
        const newPiece = { type: t, x: SPAWN_X, y: SPAWN_Y, rot: 0 };
        if (!this.canPlace(newPiece.x, newPiece.y, newPiece.type, newPiece.rot)) {
          this.over = true; this.s.play('gameover'); return;
        }
        this.active = newPiece;
        this.updateGhost();
      }
      this.holdUsed = true;
      this.s.play('hold');
      this.updatePanels();
    }
    togglePause() {
      if (this.over) return;
      this.paused = !this.paused;
    }
    resume() { this.paused = false; }
    update(dt, now) {
      if (this.paused || this.over) return;
      // clearing animation check
      this.performClearIfDue(now);
      if (this.clearingRows) return;
      // input repeats
      this.handleRepeats(now);
      // gravity
      const interval = this.dropInterval;
      this.gravityTimer += dt;
      if (this.gravityTimer >= interval) {
        this.gravityTimer = 0;
        if (!this.move(0, 1)) {
          // grounded
          if (this.grounded) {
            if (this.lockStart && now - this.lockStart >= LOCK_DELAY_MS) this.lockPiece();
          } else {
            this.grounded = true;
            this.lockStart = now;
          }
        }
      }
    }
    handleRepeats(now) {
      const i = this.input;
      ['left','right'].forEach(dir => {
        if (i.keys[dir]) {
          const t0 = i.timestamps[dir];
          if (now - t0 >= DAS) {
            if (now - (i.lastRepeat[dir] || 0) >= ARR) {
              this.move(dir === 'left' ? -1 : 1, 0);
              i.lastRepeat[dir] = now;
            }
          }
        }
      });
      if (i.keys.down) {
        const t0 = i.timestamps.down;
        if (now - (i.lastRepeat.down || 0) >= SOFT_DROP_MS) {
          this.softDropOnce();
          i.lastRepeat.down = now;
        }
      }
    }
    loop() {
      const now = performance.now();
      if (!this._last) this._last = now;
      const dt = now - this._last;
      this._last = now;
      this.update(dt, now);
      this.r.drawBoard(this);
      requestAnimationFrame(() => this.loop());
    }
  }

  function idxName(idx) { return ['0','R','2','L'][idx]; }
  function qs(sel) { return document.querySelector(sel); }

  // Bootstrap
  const renderer = new Renderer(qs('#board'), qs('#hold-canvas'), qs('#next-container'));
  const sound = new Sound();
  const game = new Game(renderer, sound);
  game.loop();
})();
