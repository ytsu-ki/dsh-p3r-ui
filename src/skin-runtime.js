/**
 * P3R Makoto Yuki Custom Backdrop & Skin Runtime for DeepSeek Harness (Desktop & Web)
 * - Supports built-in P3R underwater video (with optional splash intro), custom local video, or custom local static image.
 * - Independent frosted-glass controls for Chat Session Area & Left Menu, adjustable down to 0% transparent.
 */
(function () {
  if (window.__P3R_DSH_SKIN_INSTALLED__) return;
  window.__P3R_DSH_SKIN_INSTALLED__ = true;

  var STORAGE_KEY = "p3r_dsh_desktop_skin_v2";
  var LEGACY_KEY = "p3r_dsh_desktop_skin_v1";
  var POS_STORAGE_KEY = "p3r_dsh_widget_pos_v1";
  var INTRO_URL = "/p3r-skin/intro.mp4?v=4k60";
  var LOOP_URL = "/p3r-skin/loop.mp4?v=fv2_60fps_v1";
  var DEFAULT_IMG_URL = "/p3r-skin/default-bg.png?v=2";
  var BOOT_URL = "/p3r-skin/boot-state";
  var INTRO_START_SEC = 0.92;
  var MAX_PANEL_ALPHA = 0.92;
  var MAX_BLUR_PX = 24;
  var MIN_BG_SCALE = 0.3;
  var MAX_BG_SCALE = 3.0;
  var MAX_BG_OFFSET_PCT = 150;

  var customPos = { dock: null, board: null };
  try {
    var savedPosRaw = localStorage.getItem(POS_STORAGE_KEY);
    if (savedPosRaw) {
      var parsedPos = JSON.parse(savedPosRaw);
      if (parsedPos && typeof parsedPos === "object") {
        if (parsedPos.dock && typeof parsedPos.dock.left === "number" && typeof parsedPos.dock.top === "number") {
          customPos.dock = { left: Math.round(parsedPos.dock.left), top: Math.round(parsedPos.dock.top) };
        }
        if (parsedPos.board && typeof parsedPos.board.left === "number" && isFinite(parsedPos.board.left)) {
          customPos.board = { left: Math.round(parsedPos.board.left) };
        }
      }
    }
  } catch (e) {}

  function saveCustomPos() {
    try {
      localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(customPos));
    } catch (e) {}
  }

  function sanitizeBgTransform(raw) {
    var x = raw && typeof raw.x === "number" && isFinite(raw.x) ? raw.x : 0;
    var y = raw && typeof raw.y === "number" && isFinite(raw.y) ? raw.y : 0;
    var scale = raw && typeof raw.scale === "number" && isFinite(raw.scale) ? raw.scale : 1;
    return {
      x: Math.round(Math.max(-MAX_BG_OFFSET_PCT, Math.min(MAX_BG_OFFSET_PCT, x)) * 10) / 10,
      y: Math.round(Math.max(-MAX_BG_OFFSET_PCT, Math.min(MAX_BG_OFFSET_PCT, y)) * 10) / 10,
      scale: Math.round(Math.max(MIN_BG_SCALE, Math.min(MAX_BG_SCALE, scale)) * 100) / 100,
    };
  }

  var cfg = {
    enabled: true,
    bgType: "video",
    bgSubmenuOpen: false,
    bgCustomImageName: "",
    bgCustomVideoName: "",
    bgTransform: {
      image: { x: 0, y: 0, scale: 1 },
      video: { x: 0, y: 0, scale: 1 },
    },
    chatGlass: true,
    chatScrim: true,
    sidebarGlass: true,
    sidebarScrim: true,
    panelAlpha: 0.48,
    blurPx: 14,
    btnFx: true,
    btnSfx: false,
    watermark: false,
    moonHud: true,
    walletHud: true,
    boardFlipped: false,
    boardCollapsed: false,
    triStyle: "b",
    peek: false,
    dockExpanded: false,
  };

  try {
    var saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.enabled === "boolean") cfg.enabled = parsed.enabled;
        if (parsed.bgType === "image" || parsed.bgType === "video") cfg.bgType = parsed.bgType;
        if (typeof parsed.bgSubmenuOpen === "boolean") cfg.bgSubmenuOpen = parsed.bgSubmenuOpen;
        if (typeof parsed.bgCustomImageName === "string") cfg.bgCustomImageName = parsed.bgCustomImageName.slice(0, 260);
        if (typeof parsed.bgCustomVideoName === "string") cfg.bgCustomVideoName = parsed.bgCustomVideoName.slice(0, 260);
        if (parsed.bgTransform && typeof parsed.bgTransform === "object") {
          cfg.bgTransform = {
            image: sanitizeBgTransform(parsed.bgTransform.image),
            video: sanitizeBgTransform(parsed.bgTransform.video),
          };
        }
        if (typeof parsed.chatGlass === "boolean") cfg.chatGlass = parsed.chatGlass;
        if (typeof parsed.chatScrim === "boolean") cfg.chatScrim = parsed.chatScrim;
        if (typeof parsed.sidebarGlass === "boolean") cfg.sidebarGlass = parsed.sidebarGlass;
        if (typeof parsed.sidebarScrim === "boolean") cfg.sidebarScrim = parsed.sidebarScrim;
        if (typeof parsed.btnFx === "boolean") cfg.btnFx = parsed.btnFx;
        if (typeof parsed.btnSfx === "boolean") cfg.btnSfx = parsed.btnSfx;
        if (typeof parsed.watermark === "boolean") cfg.watermark = parsed.watermark;
        if (typeof parsed.moonHud === "boolean") cfg.moonHud = parsed.moonHud;
        if (typeof parsed.walletHud === "boolean") cfg.walletHud = parsed.walletHud;
        if (typeof parsed.boardFlipped === "boolean") cfg.boardFlipped = parsed.boardFlipped;
        if (typeof parsed.boardCollapsed === "boolean") cfg.boardCollapsed = parsed.boardCollapsed;
        if (parsed.triStyle === "a" || parsed.triStyle === "b" || parsed.triStyle === "c") cfg.triStyle = parsed.triStyle;
        if (typeof parsed.panelAlpha === "number" && isFinite(parsed.panelAlpha)) {
          cfg.panelAlpha = Math.max(0, Math.min(MAX_PANEL_ALPHA, parsed.panelAlpha));
        }
        if (typeof parsed.blurPx === "number" && isFinite(parsed.blurPx)) {
          cfg.blurPx = Math.max(0, Math.min(MAX_BLUR_PX, Math.round(parsed.blurPx)));
        }
      }
    }
  } catch (e) {}

  function saveCfg() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          enabled: cfg.enabled,
          bgType: cfg.bgType,
          bgSubmenuOpen: cfg.bgSubmenuOpen,
          bgCustomImageName: cfg.bgCustomImageName,
          bgCustomVideoName: cfg.bgCustomVideoName,
          bgTransform: {
            image: sanitizeBgTransform(cfg.bgTransform && cfg.bgTransform.image),
            video: sanitizeBgTransform(cfg.bgTransform && cfg.bgTransform.video),
          },
          chatGlass: cfg.chatGlass,
          chatScrim: cfg.chatScrim,
          sidebarGlass: cfg.sidebarGlass,
          sidebarScrim: cfg.sidebarScrim,
          btnFx: cfg.btnFx,
          btnSfx: cfg.btnSfx,
          watermark: cfg.watermark,
          moonHud: cfg.moonHud,
          walletHud: cfg.walletHud,
          boardFlipped: cfg.boardFlipped,
          boardCollapsed: cfg.boardCollapsed,
          triStyle: cfg.triStyle,
          panelAlpha: cfg.panelAlpha,
          blurPx: cfg.blurPx,
        })
      );
    } catch (e) {}
  }

  /* ========================================================================
     STYLESHEET INJECTION — P3R RELOAD SIGNATURE (A2 + M1 + G2)
     Zero red-on-blue chromostereopsis: crimson (#ff175a) is strictly white/ink buffered.
     ======================================================================== */
  var CSS_TEXT = [
    ":root{--p3r-ink:#070c1c;--p3r-cobalt:#0628d8;--p3r-cobalt-hi:#0d4dff;--p3r-cyan:#3cf2ff;--p3r-cyan-soft:#8df5ff;--p3r-white:#ffffff;--p3r-sp-yellow:#f4e818;--p3r-crimson-edge:#ff175a;--p3r-crimson-ghost:rgba(255,23,90,0.72);--p3r-danger:#e6193c;--p3r-font-display:'Futura','Avenir Next Condensed','Helvetica Neue',-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;--p3r-font-ui:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Noto Sans CJK SC',sans-serif;--p3r-ease-out:cubic-bezier(0.22,1,0.36,1);--p3r-ease-snap:cubic-bezier(0.16,1,0.3,1);--p3r-text-head:15px;--p3r-text-body:12.5px;--p3r-text-meta:11px}",
    "#p3r-dsh-stage{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;-webkit-app-region:initial!important;app-region:initial!important;",
    "background:linear-gradient(180deg,#42c9fd 0%,#029eeb 34%,#002ea8 75%,#00188c 100%);transition:opacity .32s ease}",
    "#p3r-dsh-stage *{-webkit-app-region:initial!important;app-region:initial!important}",
    "#p3r-dsh-stage.p3r-off{opacity:0;visibility:hidden}",
    ".p3r-dsh-vid{position:absolute;left:0;top:50%;width:100%;height:100%;max-width:none!important;max-height:none!important;object-fit:cover;object-position:left center;transform:translate3d(0,-50%,0);transform-origin:0% 50%;pointer-events:none;user-select:none}",
    ".p3r-dsh-vid.p3r-custom-media{left:50%;object-position:center center;transform:translate3d(-50%,-50%,0);transform-origin:50% 50%}",
    ".p3r-dsh-bg-img{position:absolute;left:0;top:50%;width:100%;height:100%;max-width:none!important;max-height:none!important;object-fit:cover;object-position:left center;transform:translate3d(0,-50%,0);transform-origin:0% 50%;pointer-events:none;user-select:none;z-index:1;display:none}",
    ".p3r-dsh-bg-img.p3r-custom-media{left:50%;object-position:center center;transform:translate3d(-50%,-50%,0);transform-origin:50% 50%}",
    "#p3r-vid-loop{z-index:1;opacity:1}",
    "#p3r-vid-intro{z-index:2;opacity:1;display:none;transition:opacity .26s ease}",
    "#p3r-dsh-watermark{display:none;position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;opacity:0;visibility:hidden;user-select:none;-webkit-app-region:initial!important;app-region:initial!important;transition:opacity .28s var(--p3r-ease-out)}",
    "html.p3r-skin-on.p3r-wm-on:not(.p3r-peek):not(.p3r-modal-open) #p3r-dsh-watermark{display:block;opacity:1;visibility:visible}",
    ".p3r-wm-slash{position:absolute;right:18vw;top:-12vh;width:1.5px;height:130vh;background:linear-gradient(180deg,rgba(141,245,255,0.22) 0%,rgba(60,242,255,0.08) 60%,transparent 100%);transform:skewX(-16deg)}",
    ".p3r-wm-word{position:absolute;right:-18px;bottom:-26px;font-family:var(--p3r-font-display);font-size:clamp(112px,14.5vw,216px);font-weight:800;font-style:italic;letter-spacing:.02em;line-height:.84;color:transparent;-webkit-text-stroke:1.6px rgba(141,245,255,0.18);transform:rotate(-6deg) skewX(-8deg)}",
    "html.p3r-skin-on,html.p3r-skin-on body{background:transparent!important;background-color:transparent!important;background-image:none!important}",
    "html.p3r-skin-on body{--dsw-specific-sidebar-fill:transparent!important;--dsw-specific-sidebar-tint:transparent!important;--dsw-specific-sidebar-wash-top:transparent!important;--dsw-specific-sidebar-wash-bottom:transparent!important}",
    "html.p3r-skin-on #root [class*='_centerCol'] [data-phase],html.p3r-skin-on #root [class*='_centerCol'] [class*='_scrollBody'],html.p3r-skin-on #root [class*='_centerCol'] [class*='_viewArea']{background:transparent!important;background-color:transparent!important}",
    "html.p3r-skin-on [class*='_overlay']>[class*='_mask'],html.p3r-skin-on [class*='_backdrop']>[class*='_mask'],html.p3r-skin-on body>div>[class*='_mask']{background:rgba(2,8,30,0.74)!important;backdrop-filter:blur(18px) saturate(1.1)!important;-webkit-backdrop-filter:blur(18px) saturate(1.1)!important}",
    "html.p3r-skin-on [class*='_overlay']>[class*='_mask']::after,html.p3r-skin-on [class*='_backdrop']>[class*='_mask']::after{background:rgba(2,8,30,0.52)!important}",
    "html.p3r-skin-on body[data-ds-dark-theme] [role='dialog']:not(#p3r-dsh-card):not(#p3r-bg-preview-dialog),html.p3r-skin-on body[data-ds-dark-theme] [role='alertdialog']{--dsw-alias-bg-base:#07123c;--dsw-alias-bg-layer-1:#0b1b56;--dsw-alias-bg-layer-2:#081544;--dsw-alias-bg-layer-3:#10246b;--dsw-alias-bg-layer-4:#163082;--dsw-alias-settings-card-fill:rgba(13,30,88,0.95);--dsw-alias-settings-card-stroke:rgba(60,242,255,0.32);--dsw-alias-card-fill:rgba(13,30,88,0.95);--dsw-alias-card-fill-hover:rgba(20,44,120,0.96);--dsw-alias-label-primary:#f2f7ff;--dsw-alias-label-secondary:#c8dcff;--dsw-alias-label-tertiary:#96b8ec;--dsw-alias-label-caption:#7fa7e2;--dsw-alias-border-l1:rgba(102,182,255,0.16);--dsw-alias-border-l2:rgba(102,182,255,0.24);--dsw-alias-border-l3:rgba(102,182,255,0.34);--dsw-alias-border-l4:rgba(120,200,255,0.44);--dsw-specific-sidebar-nav-item-active:rgba(26,86,232,0.38);--dsw-alias-interactive-bg-hover:rgba(60,242,255,0.16);--dsw-alias-interactive-bg-active:rgba(26,86,232,0.44);background:linear-gradient(162deg,rgba(8,21,66,0.98) 0%,rgba(4,12,40,0.99) 100%)!important;background-color:#081544!important;border:1.5px solid rgba(60,242,255,0.62)!important;border-left:4px solid #ffffff!important;border-radius:0!important;box-shadow:8px 8px 0 rgba(7,12,28,0.88),0 24px 64px rgba(0,6,32,0.86)!important;color:#f2f7ff!important}",
    "html.p3r-skin-on body:not([data-ds-dark-theme]) [role='dialog']:not(#p3r-dsh-card):not(#p3r-bg-preview-dialog),html.p3r-skin-on body:not([data-ds-dark-theme]) [role='alertdialog']{background:rgba(250,252,255,0.985)!important;background-color:#fafcff!important;border:1.5px solid #070c1c!important;border-left:4px solid #0628d8!important;border-top:2.5px solid #ff175a!important;border-radius:0!important;box-shadow:8px 8px 0 rgba(7,12,28,0.26),0 24px 64px rgba(0,12,56,0.32)!important}",
    "html.p3r-skin-on.p3r-modal-open #p3r-dsh-wallet,html.p3r-skin-on.p3r-modal-open #p3r-dsh-moon,html.p3r-skin-on.p3r-modal-open #p3r-dsh-board{z-index:900!important;opacity:0.15!important;pointer-events:none!important}",
    "html.p3r-skin-on.p3r-modal-open #p3r-dsh-dock:not(:has(#p3r-dsh-card.open)){z-index:910!important;opacity:0.35!important}",
    "html.p3r-skin-on #root,html.p3r-skin-on #app{position:relative;z-index:1;background:transparent!important;background-color:transparent!important;background-image:none!important;transition:opacity .25s ease}",
    "html.p3r-skin-on.p3r-peek #root,html.p3r-skin-on.p3r-peek #app{opacity:0.06!important;pointer-events:none!important}",
    "html.p3r-skin-on [class$='_frame'],html.p3r-skin-on [class*='_frame '],html.p3r-skin-on [class*='_frame_'],html.p3r-skin-on [class$='_mainPanel'],html.p3r-skin-on [class*='_mainPanel '],html.p3r-skin-on [class*='_mainPanel_']{background:transparent!important;background-color:transparent!important}",
    "html.p3r-skin-on [class$='_frame']:before,html.p3r-skin-on [class*='_frame ']:before,html.p3r-skin-on [class*='_frame_']:before{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html.p3r-skin-on [class$='_sidebarCol'],html.p3r-skin-on [class*='_sidebarCol '],html.p3r-skin-on [class*='_sidebarCol_']{position:relative;background-color:var(--p3r-sidebar-bg,transparent)!important;background-image:var(--p3r-sidebar-scrim,none)!important;backdrop-filter:var(--p3r-sidebar-blur,none)!important;-webkit-backdrop-filter:var(--p3r-sidebar-blur,none)!important;border-color:var(--p3r-sidebar-border,transparent)!important}",
    "html.p3r-skin-on [class$='_sidebarCol']::after,html.p3r-skin-on [class*='_sidebarCol ']::after,html.p3r-skin-on [class*='_sidebarCol_']::after{content:'';position:absolute;right:0;top:0;bottom:0;width:2.5px;background:linear-gradient(180deg,#3cf2ff 0%,rgba(13,77,255,0.58) 52%,rgba(255,255,255,0.68) 100%);pointer-events:none;z-index:3}",
    "html.p3r-skin-on [class$='_centerCol'],html.p3r-skin-on [class*='_centerCol '],html.p3r-skin-on [class*='_centerCol_'],html.p3r-skin-on [class$='_rightbarCol'],html.p3r-skin-on [class*='_rightbarCol '],html.p3r-skin-on [class*='_rightbarCol_'],html.p3r-skin-on [class$='_bottomRow'],html.p3r-skin-on [class*='_bottomRow '],html.p3r-skin-on [class*='_bottomRow_']{background:var(--p3r-session-bg,transparent)!important;background-color:var(--p3r-session-bg,transparent)!important;background-image:var(--p3r-session-scrim,none)!important;backdrop-filter:var(--p3r-session-blur,none)!important;-webkit-backdrop-filter:var(--p3r-session-blur,none)!important;border-color:var(--p3r-session-border,transparent)!important}",
    "html.p3r-skin-on [class*='_tabHost_']:not([class*='_float_']),html.p3r-skin-on [class*='_emptyTabHost_']{background:transparent!important;background-color:transparent!important}",
    "html.p3r-skin-on [data-p3r-region='outer']{background:transparent!important;background-color:transparent!important;background-image:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html.p3r-skin-on [data-p3r-region='sidebar-inner'],html.p3r-skin-on [data-p3r-region='session-inner']{background:transparent!important;background-color:transparent!important;background-image:none!important}",
    "html.p3r-skin-on [data-p3r-region='sidebar-surface']{background-color:var(--p3r-sidebar-bg,transparent)!important;background-image:none!important;backdrop-filter:var(--p3r-sidebar-blur,none)!important;-webkit-backdrop-filter:var(--p3r-sidebar-blur,none)!important;border-color:var(--p3r-sidebar-border,transparent)!important}",
    "html.p3r-skin-on [class*='_sidebarCol'] [data-p3r-region='sidebar-surface']{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html.p3r-skin-on [data-p3r-region='session-surface']{background-color:var(--p3r-session-bg,transparent)!important;background-image:none!important;backdrop-filter:var(--p3r-session-blur,none)!important;-webkit-backdrop-filter:var(--p3r-session-blur,none)!important;border-color:var(--p3r-session-border,transparent)!important}",
    "html.p3r-skin-on [class*='_centerCol'] [data-p3r-region='session-surface']{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html.p3r-skin-on [class*='_frame'][data-animating] [class*='_sidebarCol'],html.p3r-skin-on [class*='_frame'][data-animating] [data-p3r-region='sidebar-surface'],html.p3r-skin-on [class*='_frame'][data-animating] [class*='_centerCol'],html.p3r-skin-on [class*='_frame'][data-animating] [class*='_rightbarCol'],html.p3r-skin-on [class*='_frame'][data-animating] [class*='_bottomRow'],html.p3r-skin-on [class*='_frame'][data-animating] [data-p3r-region='session-surface'],html.p3r-skin-on [class*='_frame'][data-animating] [data-p3r-region='session-card'],html.p3r-skin-on [class*='_frame'][data-animating] [data-p3r-bubble],html.p3r-skin-on [class*='_frame'][data-animating] [data-disclosure-header],html.p3r-skin-on [class*='_frame'][data-animating] [class*='_composerStack']>div[class*='_card'],html.p3r-skin-on [class*='_frame'][data-animating] [class*='_composerSeat'] div[class*='_card']{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important}",
    "html.p3r-skin-on [data-p3r-region='session-card']{background:var(--p3r-card-bg,rgba(5,20,76,0.72))!important;background-color:var(--p3r-card-bg,rgba(5,20,76,0.72))!important;backdrop-filter:var(--p3r-session-blur,blur(14px))!important;-webkit-backdrop-filter:var(--p3r-session-blur,blur(14px))!important;border-color:var(--p3r-session-border,rgba(94,186,255,0.42))!important}",
    "html.p3r-skin-on body[data-ds-dark-theme] [class*='_rightbarCol'] [data-dockkit-host='dock'],html.p3r-skin-on body[data-ds-dark-theme] [class*='_rightbarCol'] [class*='_tabHost_']:not([class*='_float_']),html.p3r-skin-on body[data-ds-dark-theme] [class*='_bottomRow'] [data-dockkit-host],html.p3r-skin-on body[data-ds-dark-theme] [class*='_bottomRow'] [class*='_tabHost_']:not([class*='_float_']),html.p3r-skin-on body[data-ds-dark-theme] [class*='_emptyTabHost_'],html.p3r-skin-on body [data-p3r-dock-surface='1'],html.p3r-skin-on body[data-ds-dark-theme] [class*='_centerCol']>[class*='_page']:has([class*='_pageBody'],[class*='_pageScroll']),html.p3r-skin-on body[data-ds-dark-theme] [class*='_centerCol'] [class*='_page'][class*='_page']:has([class*='_pageBody'],[class*='_pageScroll']){--dsw-alias-bg-base:rgba(4,16,66,0.90);--dsw-alias-bg-layer-1:rgba(8,24,84,0.92);--dsw-alias-bg-layer-2:rgba(8,22,76,0.95);--dsw-alias-card-fill:rgba(10,28,96,0.90);--dsw-alias-border-l1:rgba(60,242,255,0.28);--dsw-alias-border-l2:rgba(60,242,255,0.38);background:linear-gradient(168deg,rgba(6,22,82,0.92) 0%,rgba(3,10,40,0.96) 100%)!important;background-color:#05144a!important;backdrop-filter:blur(16px)!important;-webkit-backdrop-filter:blur(16px)!important}",
    "html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_rightbarCol'] [data-dockkit-host='dock'],html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_rightbarCol'] [class*='_tabHost_']:not([class*='_float_']),html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_bottomRow'] [data-dockkit-host],html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_bottomRow'] [class*='_tabHost_']:not([class*='_float_']),html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_emptyTabHost_'],html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_centerCol']>[class*='_page']:has([class*='_pageBody'],[class*='_pageScroll']),html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_centerCol'] [class*='_page'][class*='_page']:has([class*='_pageBody'],[class*='_pageScroll']){background:rgba(248,252,255,0.92)!important;backdrop-filter:blur(16px)!important;-webkit-backdrop-filter:blur(16px)!important}",
    "html.p3r-skin-on [class*='_bottomRow'],html.p3r-skin-on body [data-p3r-dock-surface='1']{border-top:2px solid #3cf2ff!important;box-shadow:inset 0 1px 0 rgba(141,245,255,0.28),0 -10px 28px rgba(0,8,44,0.56)!important}",
    "html.p3r-skin-on body [data-p3r-dock-grid='1']{background:transparent!important;background-color:transparent!important}",
    "html.p3r-skin-on [class*='_bottomRow'] [class*='_tabBar'],html.p3r-skin-on [class*='_bottomRow'] [class*='_tabStrip'],html.p3r-skin-on [class*='_bottomRow'] [class*='_tabHostHeader'],html.p3r-skin-on [class*='_bottomRow'] [class*='_header'],html.p3r-skin-on body [data-p3r-dock-header='1']{border-bottom:1.5px solid rgba(60,242,255,0.38)!important;background:linear-gradient(90deg,rgba(6,34,140,0.78) 0%,rgba(4,12,48,0.92) 100%)!important;background-color:rgba(5,20,80,0.88)!important}",
    "html.p3r-skin-on body [data-p3r-dock-header='1'] button{border-radius:0!important;color:#8df5ff!important}",
    "html.p3r-skin-on body [data-p3r-dock-header='1'] button:hover{background:#ffffff!important;color:#061cc4!important;box-shadow:inset 0 2px 0 #ff175a!important}",
    "html.p3r-skin-on body [data-p3r-dock-tile='1'],html.p3r-skin-on [class*='_emptyTabHost_'] button:not(:has(>svg:only-child)){position:relative!important;overflow:hidden!important;border-radius:0!important;background:linear-gradient(112deg,rgba(10,36,136,0.88) 0%,rgba(5,16,66,0.94) 100%)!important;background-color:rgba(8,28,108,0.92)!important;border:1.5px solid rgba(102,210,255,0.48)!important;border-left:4px solid #3cf2ff!important;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)!important;color:#f4f8ff!important;font-style:italic!important;font-weight:800!important;letter-spacing:.03em!important;box-shadow:4px 4px 0 rgba(7,12,28,0.74),inset 0 1px 0 rgba(255,255,255,0.16)!important;transition:transform .14s cubic-bezier(0.34,1.38,0.64,1),background .12s ease,color .12s ease,border-color .12s ease,box-shadow .12s ease!important}",
    "html.p3r-skin-on body [data-p3r-dock-tile='1'] span,html.p3r-skin-on [class*='_emptyTabHost_'] button:not(:has(>svg:only-child)) span{color:inherit!important;font-style:italic!important;font-weight:800!important}",
    "html.p3r-skin-on body [data-p3r-dock-tile='1']:hover,html.p3r-skin-on body [data-p3r-dock-tile='1']:focus-visible,html.p3r-skin-on [class*='_emptyTabHost_'] button:not(:has(>svg:only-child)):hover,html.p3r-skin-on [class*='_emptyTabHost_'] button:not(:has(>svg:only-child)):focus-visible{background:#ffffff!important;background-color:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;border-top:2.5px solid #ff175a!important;border-left:4px solid #061cc4!important;box-shadow:4px 4px 0 #070c1c!important;transform:translate(2px,-2px)!important;z-index:3}",
    "html.p3r-skin-on body [data-p3r-dock-tile='1']:hover *,html.p3r-skin-on body [data-p3r-dock-tile='1']:focus-visible *,html.p3r-skin-on [class*='_emptyTabHost_'] button:not(:has(>svg:only-child)):hover *,html.p3r-skin-on [class*='_emptyTabHost_'] button:not(:has(>svg:only-child)):focus-visible *{color:#061cc4!important;text-shadow:none!important}",
    "html.p3r-skin-on body [data-p3r-dock-tile='1']:active,html.p3r-skin-on [class*='_emptyTabHost_'] button:not(:has(>svg:only-child)):active{transform:scale(0.97)!important}",
    "html.p3r-skin-on body[data-ds-dark-theme] [class*='_float_']{--dsw-alias-bg-base:#07123c;--dsw-alias-bg-layer-1:#0b1b56;--dsw-alias-bg-layer-2:#081544;--dsw-alias-card-fill:rgba(13,30,88,0.94);background:rgba(8,21,66,0.97)!important;border:1.5px solid rgba(60,242,255,0.56)!important;border-left:3.5px solid #ffffff!important;border-radius:0!important;color:#f2f7ff!important}",
    "html.p3r-skin-on body:not([data-ds-dark-theme]) [class*='_float_']{background:rgba(250,252,255,0.98)!important;border:1.5px solid rgba(7,12,28,0.34)!important;border-left:3.5px solid #0628d8!important;border-radius:0!important}",
    "html.p3r-skin-on.p3r-chat-scrim body{--dsw-specific-bubble:rgba(6,32,128,0.74)!important;--dsw-specific-bubble-highlight:rgba(12,50,168,0.84)!important;--dsw-alias-bg-document-preview:rgba(3,16,68,0.84)!important;--dsw-alias-turn-trigger-bg:rgba(6,28,118,0.54)!important;--dsw-alias-turn-trigger-bg-hover:rgba(10,42,152,0.74)!important;--dsw-alias-brand-text:#f8fbff!important;--dsw-alias-hovercard-label-secondary:#e4efff!important;--dsw-alias-hovercard-label-tertiary:#c8dcff!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol']{color:#f4f8ff!important}",
    "html.p3r-skin-on header[class*='_header']{border-bottom:1.5px solid rgba(123,238,255,0.28)!important;background:linear-gradient(90deg,rgba(3,18,94,0.46) 0%,rgba(4,24,118,0.18) 65%,transparent 100%)!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_titleCluster'],html.p3r-skin-on [class*='_root'] [class*='_titleCluster']{padding:8px 12px!important;margin:-8px -12px!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_crumbs'],html.p3r-skin-on [class*='_centerCol'] [class*='_crumbSeg'],html.p3r-skin-on [class*='_root'] [class*='_crumbs'],html.p3r-skin-on [class*='_root'] [class*='_crumbSeg']{overflow:visible!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_headline']:not([class*='_pageBody'] *):not([class*='_pageScroll'] *):not([data-dockkit-host] *):not([class*='_tabHost_'] *):not([class*='_float_'] *):not([role='dialog'] *):not([role='alertdialog'] *),html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header[class*='_header'] :is([class*='_titleGroup'],[class*='_crumb'],[class*='_crumbCurrent'],[class*='_crumbSep']):not([role='dialog']):not([role='dialog'] *):not([role='menu']):not([role='menu'] *):not([role='listbox']):not([role='listbox'] *):not([role='tooltip']):not([role='tooltip'] *):not([data-portal]):not([data-portal] *):not([class*='_float_']):not([class*='_float_'] *):not([class*='_pageBody'] *):not([class*='_pageScroll'] *):not([data-dockkit-host] *):not([class*='_tabHost_'] *),html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header[class*='_header'] [class*='_titleRow']>:is(span,a,h1,h2,h3):not([class*='_previewBadge']):not([class*='_headerUtilities']),html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header[class*='_header'] :is([class*='_titleCluster'],[class*='_titleGroup'])>:is(span,a,h1,h2,h3):not([class*='_previewBadge']):not([class*='_headerUtilities']),html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header[class*='_header'] :is([class*='_titleCluster'],[class*='_titleGroup'],[class*='_crumbs'],[class*='_crumbSeg'])>button:not([class*='_headerUtilities'] *){color:#ffffff!important;font-family:var(--p3r-font-display)!important;font-weight:700!important;font-style:normal!important;letter-spacing:.02em!important;text-shadow:0 1px 3px rgba(2,10,48,0.64)!important}",
    "html.p3r-skin-on :is([role='dialog'],[role='alertdialog'],[role='menu'],[role='listbox'],[role='tooltip'],[data-portal],[class*='_float_'],[class*='_pageBody'],[class*='_pageScroll'],[data-dockkit-host='dock']):not(#p3r-dsh-card):not(#p3r-bg-preview-dialog){text-shadow:none}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_fish'],html.p3r-skin-on [class*='_root'] [class*='_fish']{color:#ffffff!important;filter:drop-shadow(1.5px 2px 0 #04136e) drop-shadow(0 0 6px rgba(4,19,110,0.55))!important}",
    "html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header[class*='_header'] :is([class*='_titleCluster'],[class*='_titleGroup'],[class*='_crumbs'],[class*='_crumb']) svg:not([class*='_headerUtilities'] *):not([role='dialog'] *):not([role='menu'] *):not([data-portal] *){color:#ffffff!important;overflow:visible!important;filter:drop-shadow(1.5px 2px 0 #04136e) drop-shadow(0 0 6px rgba(4,19,110,0.55))!important}",
    "html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header[class*='_header'] :is([class*='_titleCluster'],[class*='_titleGroup'],[class*='_crumbs'],[class*='_crumbSeg'])>button:not([class*='_headerUtilities'] *){background:transparent!important;border:none!important;box-shadow:none!important;overflow:visible!important}",
    "html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header[class*='_header'] :is([class*='_titleCluster'],[class*='_titleGroup'],[class*='_crumbs'],[class*='_crumbSeg'])>button:not([class*='_headerUtilities'] *):hover{color:#3cf2ff!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_previewBadge']{background:#070c1c!important;border:1.5px solid #3cf2ff!important;color:#ffffff!important;border-radius:0!important;clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%);padding-left:10px!important;padding-right:10px!important;font-style:italic;font-weight:900;text-shadow:none!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_heroWorkspaceRow'] button{background:rgba(7,12,28,0.88)!important;border:1.5px solid rgba(100,194,255,0.52)!important;border-left:3px solid #3cf2ff!important;color:#f4f8ff!important;border-radius:0!important;box-shadow:3px 3px 0 rgba(7,12,28,0.68);font-weight:800;font-style:italic}",
    "html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header :is([class*='_headerUtilities'] button:not([class*='_primary']),button:not([class*='_primary']):not([class*='_crumb']):not([class*='_titleCluster'] *):not([class*='_titleGroup'] *):not([class*='_crumbs'] *):not([class*='_crumbSeg'] *):is(:has(>svg:only-child),:has(>span:only-child>svg:only-child))){background:rgba(7,12,28,0.86)!important;border:1.5px solid rgba(100,194,255,0.62)!important;color:#f4f8ff!important;border-radius:0!important;box-shadow:2px 2px 0 rgba(7,12,28,0.72)!important;margin:0!important;text-shadow:none!important;font-style:normal!important;font-weight:800}",
    "html.p3r-skin-on :is([class*='_centerCol'],[class*='_root']) header :is([class*='_headerUtilities'] button:not([class*='_primary']),button:not([class*='_primary']):not([class*='_crumb']):not([class*='_titleCluster'] *):not([class*='_titleGroup'] *):not([class*='_crumbs'] *):not([class*='_crumbSeg'] *):is(:has(>svg:only-child),:has(>span:only-child>svg:only-child))) svg{color:currentColor!important;filter:none!important}",
    "html.p3r-skin-on #root :is([class*='_centerCol'],[class*='_root']) header :is([class*='_headerUtilities'] button:not([class*='_primary']),button:not([class*='_primary']):not([class*='_crumb']):not([class*='_titleCluster'] *):not([class*='_titleGroup'] *):not([class*='_crumbs'] *):not([class*='_crumbSeg'] *):is(:has(>svg:only-child),:has(>span:only-child>svg:only-child))):hover{background:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;box-shadow:inset 0 2px 0 #ff175a,2px 2px 0 #070c1c!important}",
    "html.p3r-skin-on [class*='_scrollBody'] [class*='_viewArea']{padding-bottom:22px!important}",
    "html.p3r-skin-on [class*='_composerSeat']{--dsw-alias-label-primary:#f4f8ff;--dsw-alias-label-secondary:#e2eeff;--dsw-alias-label-tertiary:#b8d4ff;--dsw-alias-label-caption:#9ee8ff;z-index:28!important;overflow:visible!important;padding-top:16px!important;padding-bottom:6px!important;background:linear-gradient(180deg,rgba(4,16,70,0) 0%,rgba(4,16,70,0.22) 55%,rgba(3,12,56,0.42) 100%)!important;background-color:transparent!important;border:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html.p3r-skin-on [class*='_composerHero']{--dsw-alias-label-primary:#f4f8ff;--dsw-alias-label-secondary:#e2eeff;--dsw-alias-label-tertiary:#b8d4ff;--dsw-alias-label-caption:#9ee8ff;overflow:visible!important}",
    "html.p3r-skin-on [class*='_composerStack']{overflow:visible!important;background:transparent!important;background-color:transparent!important;border:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html.p3r-skin-on [class*='_composerStack']>div[class*='_card'],html.p3r-skin-on [class*='_composerHero'] div[class*='_card'],html.p3r-skin-on [class*='_composerSeat'] div[class*='_card']:not([class*='_overlayAnchor'] *){position:relative!important;z-index:2;isolation:isolate;overflow:visible!important;padding:18px 24px 14px 26px!important;border-radius:0!important;background:transparent!important;background-color:transparent!important;background-image:none!important;border:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html.p3r-skin-on :is([class*='_composerSeat'],[class*='_composerHero'],[class*='_composerStack']) div[class*='_card']:not([class*='_overlayAnchor'] *) :is(.cm-editor,.cm-scroller,.cm-content,[class*='_editor'],[class*='_inputWrap'],[class*='_box'],[class*='_surface'],[data-p3r-region='session-card']){background:transparent!important;background-color:transparent!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "html:not(.p3r-skin-on) .p3r-composer-frame{display:none!important}",
    "html.p3r-skin-on .p3r-composer-frame{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:visible}",
    "html.p3r-skin-on .p3r-composer-dlg{position:absolute;inset:-14px -18px -4px -16px;width:calc(100% + 34px);height:calc(100% + 18px);overflow:visible;filter:drop-shadow(0 12px 26px rgba(2,6,28,0.56))}",
    "html.p3r-skin-on .p3r-composer-dlg .p3r-dlg-back{transition:transform .2s cubic-bezier(0.34,1.38,0.64,1),opacity .18s ease}",
    "html.p3r-skin-on .p3r-composer-dlg .p3r-dlg-body{transition:stroke .18s ease}",
    "html.p3r-skin-on :is([class*='_composerStack']>div[class*='_card'],[class*='_composerHero'] div[class*='_card'],[class*='_composerSeat'] div[class*='_card']:not([class*='_overlayAnchor'] *)):focus-within .p3r-dlg-body{stroke:rgba(116,216,255,0.82)!important}",
    "html.p3r-skin-on :is([class*='_composerStack']>div[class*='_card'],[class*='_composerHero'] div[class*='_card'],[class*='_composerSeat'] div[class*='_card']:not([class*='_overlayAnchor'] *)):focus-within .p3r-dlg-back{transform:translate(2px,-1.5px)}",
    "html.p3r-skin-on .p3r-composer-tag{position:absolute;left:-10px;top:-18px;width:176px;height:48px;overflow:visible;z-index:2;pointer-events:none;filter:drop-shadow(0 4px 8px rgba(0,6,36,0.52))}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_overlayAnchor']>*,html.p3r-skin-on [class*='_composerHero'] [class*='_overlayAnchor']>*{--dsw-alias-bg-layer-1:rgba(6,20,72,0.97);--dsw-alias-bg-layer-2:rgba(6,20,72,0.97);--dsw-alias-label-primary:#f0f6ff;--dsw-alias-label-secondary:#cbe0ff;--dsw-alias-label-tertiary:#9dc2f5;--dsw-alias-interactive-bg-hover:rgba(60,242,255,0.20);background:linear-gradient(162deg,rgba(6,20,72,0.97) 0%,rgba(4,11,40,0.98) 100%)!important;background-color:#061448!important;border:2px solid #070c1c!important;border-left:4px solid #3cf2ff!important;border-top:2px solid #ffffff!important;border-radius:0!important;color:#f0f6ff!important;box-shadow:6px 6px 0 rgba(7,12,28,0.88),0 18px 40px rgba(0,10,48,0.58)!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_card'] :is(textarea,[contenteditable='true'],.cm-editor,.cm-content,.cm-line,.cm-line *,.cm-placeholder,[class*='_placeholder']),html.p3r-skin-on [class*='_composerHero'] [class*='_card'] :is(textarea,[contenteditable='true'],.cm-editor,.cm-content,.cm-line,.cm-line *,.cm-placeholder,[class*='_placeholder']){font-family:var(--p3r-font-ui)!important;font-weight:500!important;font-style:normal!important;letter-spacing:normal!important;line-height:1.55}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_card'] :is(textarea,[contenteditable='true'],.cm-editor,.cm-content,.cm-line),html.p3r-skin-on [class*='_composerHero'] [class*='_card'] :is(textarea,[contenteditable='true'],.cm-editor,.cm-content,.cm-line){color:#ffffff!important;caret-color:#f4e818!important}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_card'] :is(.cm-placeholder,[class*='_placeholder']),html.p3r-skin-on [class*='_composerSeat'] [class*='_card'] textarea::placeholder,html.p3r-skin-on [class*='_composerHero'] [class*='_card'] :is(.cm-placeholder,[class*='_placeholder']),html.p3r-skin-on [class*='_composerHero'] [class*='_card'] textarea::placeholder{color:rgba(218,236,255,0.78)!important;font-style:normal!important;text-shadow:0 1px 2px rgba(0,8,40,0.55)!important}",
    "html.p3r-skin-on [class*='_composerSeat'] button,html.p3r-skin-on [class*='_composerSeat'] button *,html.p3r-skin-on [class*='_composerHero'] button,html.p3r-skin-on [class*='_composerHero'] button *,html.p3r-skin-on [class*='_composerSeat'] [class*='_dock'],html.p3r-skin-on [class*='_composerSeat'] [class*='_dock'] *,html.p3r-skin-on [class*='_composerHero'] [class*='_dock'],html.p3r-skin-on [class*='_composerHero'] [class*='_dock'] *{font-family:var(--p3r-font-ui)!important;font-weight:700!important;font-style:normal!important;letter-spacing:.01em!important}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort'],html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort']{position:relative;display:inline-flex!important;align-items:center;gap:3px;margin-left:4px;padding:1px 6px 3px;border:1px solid rgba(60,242,255,0.48);border-left:2.5px solid #3cf2ff;border-radius:0!important;background:rgba(7,20,76,0.78);color:#8df5ff!important;font-family:var(--p3r-font-display)!important;font-weight:700!important;font-style:italic!important;letter-spacing:.03em;text-shadow:none!important;cursor:ew-resize;transform:none!important;transition:background .14s ease,color .14s ease,border-color .14s ease,box-shadow .14s ease}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort']::before,html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort']::before{content:'‹';font-style:normal;font-weight:900;font-size:11px;line-height:1;opacity:0.62;transition:transform .14s ease,opacity .14s ease}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort']::after,html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort']::after{content:'›';font-style:normal;font-weight:900;font-size:11px;line-height:1;opacity:0.62;transition:transform .14s ease,opacity .14s ease}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort']:hover::before,html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort']:hover::before{opacity:1;transform:translateX(-1.5px)}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort']:hover::after,html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort']:hover::after{opacity:1;transform:translateX(1.5px)}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort']:hover,html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort']:hover{box-shadow:0 0 0 1.5px #3cf2ff!important}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort'][data-p3r-effort-tier='0'],html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort'][data-p3r-effort-tier='0']{border-color:rgba(141,245,255,0.45);border-left-color:#8df5ff;color:#b8f4ff!important;background:linear-gradient(90deg,rgba(141,245,255,0.85) 0 24%,rgba(141,245,255,0.16) 24% 100%) bottom/100% 2px no-repeat,rgba(10,32,96,0.72)}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort'][data-p3r-effort-tier='1'],html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort'][data-p3r-effort-tier='1']{border-color:rgba(60,242,255,0.58);border-left-color:#3cf2ff;color:#3cf2ff!important;background:linear-gradient(90deg,#3cf2ff 0 50%,rgba(60,242,255,0.18) 50% 100%) bottom/100% 2px no-repeat,rgba(6,34,116,0.80)}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort'][data-p3r-effort-tier='2'],html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort'][data-p3r-effort-tier='2']{border-color:rgba(244,232,24,0.68);border-left-color:#f4e818;color:#f4e818!important;background:linear-gradient(90deg,#3cf2ff 0%,#f4e818 76%,rgba(244,232,24,0.18) 76% 100%) bottom/100% 2px no-repeat,rgba(14,22,58,0.90)}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_triggerEffort'][data-p3r-effort-tier='3'],html.p3r-skin-on [class*='_composerHero'] [class*='_triggerEffort'][data-p3r-effort-tier='3']{border:1px solid #070c1c;border-top:2px solid #ff175a;border-left:3px solid #061cc4;background:linear-gradient(90deg,#3cf2ff 0%,#f4e818 60%,#ff175a 100%) bottom/100% 2px no-repeat,#ffffff!important;color:#061cc4!important;text-shadow:none!important;box-shadow:2px 2px 0 #070c1c}",
    "html.p3r-skin-on [class*='_triggerEffort'].p3r-effort-pulse{animation:p3rEffortPulse .28s cubic-bezier(0.16,1,0.3,1)}",
    "@keyframes p3rEffortPulse{0%{transform:scale(1)}40%{transform:scale(1.14)}100%{transform:scale(1)}}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_dock'],html.p3r-skin-on [class*='_composerHero'] [class*='_dock']{position:relative!important;z-index:5!important;margin-top:10px!important}",
    "html.p3r-skin-on [class*='_composerSeat'] [class*='_dock'],html.p3r-skin-on [class*='_composerSeat'] [class*='_dock'] *:not([class*='_overlayAnchor'] *):not([role='menu'] *):not([role='listbox'] *):not(button:hover):not(button:hover *):not(button[aria-pressed='true']):not(button[aria-pressed='true'] *),html.p3r-skin-on [class*='_composerHero'] [class*='_dock'],html.p3r-skin-on [class*='_composerHero'] [class*='_dock'] *:not([class*='_overlayAnchor'] *):not([role='menu'] *):not([role='listbox'] *):not(button:hover):not(button:hover *):not(button[aria-pressed='true']):not(button[aria-pressed='true'] *){color:#e6f2ff!important;text-shadow:0 1px 2px rgba(0,8,38,0.58)}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [data-p3r-region='session-card'],html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_changedFiles'] [class*='_card'],html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_ApprovalPanel'] [class*='_card'],html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_fileCard']{--dsw-alias-label-primary:#f4f8ff;--dsw-alias-label-secondary:#d4e6ff;--dsw-alias-label-tertiary:#a6c4f0;background:linear-gradient(155deg,rgba(4,16,68,0.86) 0%,rgba(7,26,102,0.80) 100%)!important;border:1.5px solid rgba(94,186,255,0.52)!important;border-left:3.5px solid #3cf2ff!important;border-radius:0!important;color:#f4f8ff!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_modes']{gap:8px!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_modes'] button{background:rgba(5,16,60,0.62)!important;border:1px solid rgba(164,224,255,0.30)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.14)!important;color:#eef6ff!important;border-radius:0!important;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)!important;transition:color .12s ease,background .12s ease,border-color .12s ease,box-shadow .12s ease!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_modes'] button:is(:hover,:focus-visible,[aria-pressed='true'],[data-active='true'],[class*='_active']){background:#ffffff!important;background-color:#ffffff!important;border-color:#070c1c!important;box-shadow:inset 0 2.5px 0 #ff175a!important;color:#061cc4!important;font-weight:700!important;text-shadow:none!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_modes'] button:is(:hover,:focus-visible,[aria-pressed='true'],[data-active='true'],[class*='_active']) *{color:#061cc4!important;font-weight:700!important;text-shadow:none!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_trailing'] button[class*='_trigger']{background:rgba(5,16,60,0.68)!important;border:1px solid rgba(164,224,255,0.34)!important;color:#eef6ff!important;border-radius:0!important;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_trailing'] button[class*='_trigger']:hover{background:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;box-shadow:inset 0 2.5px 0 #ff4f93!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_trailing'] button[class*='_trigger']:hover *:not([class*='_triggerEffort']){color:#061cc4!important;text-shadow:none!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] button[class*='_add']{background:#0628d8!important;border:1.5px solid #3cf2ff!important;color:#ffffff!important;border-radius:0!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] button[class*='_primary']{background:#3cf2ff!important;border:1.5px solid #070c1c!important;color:#070c1c!important;border-radius:0!important;clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%);box-shadow:3px 3px 0 #070c1c}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] button[class*='_primary'] *{color:#070c1c!important;text-shadow:none!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] button[class*='_primary']:hover{background:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;box-shadow:inset 0 2.5px 0 #ff175a,3px 3px 0 #070c1c!important}",
    "html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] button[class*='_primary']:hover *{color:#061cc4!important}",
    "html.p3r-skin-on #root button[data-p3r-attach='1']{border-radius:0!important;background:rgba(8,22,78,0.82)!important;background-color:rgba(8,22,78,0.82)!important;border:1.5px solid rgba(60,242,255,0.56)!important;color:#8df5ff!important;box-shadow:2px 2px 0 rgba(7,12,28,0.68)!important}",
    "html.p3r-skin-on #root button[data-p3r-attach='1']:hover{background:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;box-shadow:inset 0 2px 0 #ff175a,2px 2px 0 #070c1c!important}",
    "html.p3r-skin-on #root button[data-p3r-stop='1']{border-radius:0!important;background:#f21a10!important;border:1.5px solid #070c1c!important;color:#ffffff!important;box-shadow:2.5px 2.5px 0 #070c1c!important}",
    "html.p3r-skin-on [data-p3r-bubble='assistant'] :is(p,li,h1,h2,h3,h4,h5,h6,strong,em,blockquote,td,th),html.p3r-skin-on.p3r-chat-scrim [class*='_centerCol'] [class*='_scrollBody'] :is(p,li,h1,h2,h3,h4,blockquote,td,th){color:#f4f8ff!important;text-shadow:0 1px 3px rgba(0,10,56,0.48)}",
    "html.p3r-skin-on [data-p3r-bubble='user'],html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_userStack'] [class*='_bubble']:not([data-portal]):not([role='tooltip']),html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_userRow'] [class*='_bubble']:not([data-portal]):not([role='tooltip']){--dsw-alias-label-primary:#f8fbff;--dsw-alias-label-secondary:#dcebff;position:relative!important;z-index:1;overflow:visible!important;isolation:isolate;margin:10px 10px 14px 12px!important;padding:12px 18px!important;border-radius:0!important;background:linear-gradient(155deg,rgba(4,15,66,0.90) 0%,rgba(7,26,108,0.84) 100%)!important;background-color:rgba(4,15,66,0.88)!important;border:1.5px solid rgba(102,212,255,0.74)!important;border-right:4px solid #3cf2ff!important;color:#f8fbff!important;font-family:var(--p3r-font-ui)!important;font-weight:500!important;font-style:normal!important;letter-spacing:normal!important;line-height:1.6!important;box-shadow:5px 5px 0 rgba(7,12,28,0.68),0 10px 24px rgba(0,8,52,0.44),inset 0 1px 0 rgba(164,226,255,0.20)!important;backdrop-filter:var(--p3r-session-blur,blur(14px))!important;-webkit-backdrop-filter:var(--p3r-session-blur,blur(14px))!important;text-shadow:0 1px 2px rgba(0,8,44,0.45)}",
    "html.p3r-skin-on [data-p3r-bubble='user']::before,html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_userStack'] [class*='_bubble']:not([data-portal]):not([role='tooltip'])::before,html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_userRow'] [class*='_bubble']:not([data-portal]):not([role='tooltip'])::before{content:'';position:absolute;top:-5px;left:-7px;right:12px;bottom:8px;border-top:2px solid rgba(60,242,255,0.86);border-left:2px solid rgba(13,77,255,0.86);z-index:-1;pointer-events:none}",
    "html.p3r-skin-on [data-p3r-bubble='user']::after,html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_userStack'] [class*='_bubble']:not([data-portal]):not([role='tooltip'])::after,html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_userRow'] [class*='_bubble']:not([data-portal]):not([role='tooltip'])::after{content:'';position:absolute;right:14px;bottom:-10px;width:20px;height:11px;background:linear-gradient(180deg,#3cf2ff 0%,#0628d8 100%);clip-path:polygon(0 0,100% 0,84% 100%);pointer-events:none;z-index:1}",
    "html.p3r-skin-on [data-p3r-bubble='user'] *:not(code):not(pre):not(kbd){color:#f8fbff!important;font-style:normal!important}",
    "html.p3r-skin-on [data-p3r-bubble='assistant']{--dsw-alias-label-primary:#f4f8ff;--dsw-alias-label-secondary:#d8e9ff;--dsw-alias-label-tertiary:#a8c7f5;--dsw-alias-label-caption:#90b4e8;position:relative!important;z-index:1;overflow:visible!important;isolation:isolate;margin:12px 8px 14px 12px!important;padding:16px 22px 16px!important;border-radius:0!important;background:linear-gradient(155deg,rgba(4,14,62,0.86) 0%,rgba(6,22,88,0.80) 100%)!important;background-color:rgba(4,14,62,0.84)!important;border:1.5px solid rgba(98,198,255,0.56)!important;border-left:3px solid rgba(60,242,255,0.82)!important;color:#f4f8ff!important;box-shadow:5px 5px 0 rgba(7,12,28,0.58),0 10px 26px rgba(0,8,52,0.40),inset 0 1px 0 rgba(164,226,255,0.16)!important;backdrop-filter:var(--p3r-session-blur,blur(14px))!important;-webkit-backdrop-filter:var(--p3r-session-blur,blur(14px))!important}",
    "html.p3r-skin-on [data-p3r-bubble='assistant'][data-p3r-latest='1']{margin:22px 8px 16px 12px!important;padding:22px 24px 18px!important;background:linear-gradient(155deg,rgba(4,14,62,0.90) 0%,rgba(6,22,88,0.85) 100%)!important;border-color:rgba(98,198,255,0.74)!important;border-left:4px solid #ffffff!important;box-shadow:7px 7px 0 rgba(7,12,28,0.72),0 12px 32px rgba(0,8,52,0.48),inset 0 1px 0 rgba(164,226,255,0.22)!important}",
    "html.p3r-skin-on [data-p3r-bubble='assistant'][data-p3r-latest='1']::before{content:'';position:absolute;top:-6px;left:-10px;right:16px;bottom:8px;border-top:2.5px solid #3cf2ff;border-left:2.5px solid #0d4dff;z-index:-1;pointer-events:none}",
    "html.p3r-skin-on [data-p3r-bubble='assistant'][data-p3r-latest='1']::after{content:'DEEPSEEK  //  TALK';position:absolute;top:-15px;left:10px;padding:3px 20px 3px 18px;background:#ffffff;color:#0628d8;border-top:2.5px solid #ff175a;font-family:var(--p3r-font-display);font-size:11px;font-weight:900;font-style:italic;letter-spacing:.10em;line-height:1.25;clip-path:polygon(10px 0%,100% 0%,calc(100% - 10px) 100%,0% 100%);box-shadow:4px 4px 0 #070c1c;pointer-events:none;z-index:2;transition:background .16s var(--p3r-ease-out),color .16s var(--p3r-ease-out)}",
    "html.p3r-skin-on.p3r-streaming [data-p3r-bubble='assistant'][data-p3r-latest='1']::after{content:'DEEPSEEK  //  LIVE SYNC';background:#3cf2ff;color:#070c1c;border-top-color:#ffffff;animation:p3rTalkPulse .85s ease-in-out infinite alternate}",
    "@keyframes p3rTalkPulse{from{opacity:.92;transform:translateX(0)}to{opacity:1;transform:translateX(2px)}}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [data-chat-flow-kind='turn-process'] [data-disclosure-header]{background:rgba(7,12,28,0.76)!important;border:1px solid rgba(60,242,255,0.44)!important;border-left:3.5px solid #f4e818!important;border-radius:0!important;padding:3px 12px!important;color:#e6f4ff!important;clip-path:polygon(0 0,100% 0,calc(100% - 8px) 100%,0 100%);backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [data-open] [data-disclosure-header]{background:rgba(6,20,74,0.92)!important;color:#ffffff!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_thinkBody']{margin:6px 0 8px 0!important;padding:8px 14px!important;border-left:2.5px solid #3cf2ff!important;background:rgba(2,10,52,0.78)!important;border-radius:0!important;color:#dceaff!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_sourceCard'],html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_instructionsCard'],html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] div[class*='_message']{background:rgba(3,14,62,0.78)!important;border:1px solid rgba(60,242,255,0.44)!important;border-left:3px solid #3cf2ff!important;border-radius:0!important;color:#e8f2ff!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] pre{background:rgba(2,9,44,0.90)!important;border:1px solid rgba(60,242,255,0.34)!important;border-left:3px solid #3cf2ff!important;border-radius:0!important;overflow-x:auto!important;color:#eaf3ff!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] [class*='_bannerWrap']{background:rgba(3,14,58,0.96)!important;color:#dceeff!important;border-bottom:1px solid rgba(60,242,255,0.30)!important}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] code:not(pre code){background:rgba(10,52,184,0.62)!important;border:1px solid rgba(123,238,255,0.38);border-radius:2px;color:#8df5ff!important;padding:1px 5px}",
    "html.p3r-skin-on [class*='_centerCol'] [class*='_scrollBody'] a{color:#66efff!important}",
    "html.p3r-skin-on.p3r-btn-fx [class*='_centerCol'] [data-chat-flow-kind='turn-tail'] button:hover,html.p3r-skin-on.p3r-btn-fx [class*='_centerCol'] [class*='_heroWorkspaceRow'] button:hover{background:#ffffff!important;background-color:#ffffff!important;color:#061cc4!important;font-style:italic!important;font-weight:800!important;border-color:#070c1c!important;box-shadow:inset 0 2.5px 0 0 #ff175a,3px 3px 0 #070c1c!important}",
    "html.p3r-skin-on ::-webkit-scrollbar-thumb{background:#ffffff!important;border:1.5px solid #070c1c!important;border-radius:0!important}",
    "html.p3r-skin-on ::-webkit-scrollbar-thumb:hover{background:#3cf2ff!important;border-color:#070c1c!important}",
    "html.p3r-skin-on ::selection{background:rgba(60,242,255,0.34);color:#ffffff}",
    "html.p3r-skin-on [class*='_selected'] ::selection,html.p3r-skin-on [aria-current='page'] ::selection,html.p3r-skin-on [aria-selected='true'] ::selection{background:rgba(6,40,216,0.22);color:#061cc4}",
    "#p3r-dsh-board{position:fixed;z-index:2147482990;top:0;right:24px;width:192px;user-select:none;-webkit-app-region:no-drag;pointer-events:none;transition:opacity .2s var(--p3r-ease-out)}",
    "#p3r-dsh-board.p3r-hidden{opacity:0;pointer-events:none}",
    "#p3r-dsh-board.p3r-hidden .p3r-board-slide{transform:translateY(-118%)}",
    ".p3r-board-mount{position:absolute;top:0;left:50%;transform:translateX(-50%);width:48px;height:7px;z-index:4;pointer-events:none;background:linear-gradient(180deg,#070c1c 0%,#0c2068 100%);border-bottom:2px solid #3cf2ff;clip-path:polygon(0 0,100% 0,calc(100% - 5px) 100%,5px 100%);box-shadow:0 2px 8px rgba(0,8,38,0.65)}",
    ".p3r-board-mount::after{content:'';position:absolute;left:50%;bottom:-4.5px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#070c1c;border:1.8px solid #8df5ff;box-shadow:0 1px 4px rgba(0,8,38,0.8);transition:opacity .2s ease}",
    "#p3r-dsh-board.p3r-collapsed .p3r-board-mount::after{opacity:0}",
    ".p3r-board-slide{position:relative;display:flex;flex-direction:column;align-items:center;pointer-events:none;transition:transform .42s cubic-bezier(0.22,1.12,0.36,1)}",
    "#p3r-dsh-board.p3r-collapsed .p3r-board-slide{transform:translateY(calc(-100% + 25px))}",
    ".p3r-board-pendulum{position:relative;width:192px;display:flex;flex-direction:column;align-items:center;transform-origin:50% 6px;will-change:transform;pointer-events:none}",
    ".p3r-board-scene{position:relative;width:192px;height:92px;perspective:880px;cursor:grab;touch-action:none;pointer-events:auto;outline:none}",
    "#p3r-dsh-board.p3r-dragging .p3r-board-scene,#p3r-dsh-board.p3r-dragging .p3r-board-tab{cursor:grabbing}",
    ".p3r-board-flipper{position:relative;width:100%;height:100%;transform-style:preserve-3d;will-change:transform}",
    ".p3r-board-cords{position:absolute;top:0;left:0;width:192px;height:22px;z-index:3;pointer-events:none;overflow:visible;transform:translateZ(0px)}",
    ".p3r-board-face{position:absolute;top:20px;left:0;width:192px;height:72px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;border-radius:2px;box-shadow:0 8px 16px rgba(2,8,38,0.46)}",
    ".p3r-board-grommet{position:absolute;top:5px;z-index:4;width:9px;height:9px;border-radius:50%;background:#070c1c;border:1.8px solid #8df5ff;box-shadow:inset 0 1px 2px rgba(0,0,0,0.85),0 1px 3px rgba(0,8,38,0.65);pointer-events:none}",
    ".p3r-board-grommet-l{left:10px}",
    ".p3r-board-grommet-r{right:10px}",
    ".p3r-board-back .p3r-board-grommet{border-color:#0628d8;background:#eaf4ff;box-shadow:inset 0 0 0 2px #070c1c,0 1px 2px rgba(0,8,38,0.35)}",
    ".p3r-board-sheen{position:absolute;inset:-20% -40%;z-index:5;pointer-events:none;background:linear-gradient(108deg,transparent 32%,rgba(255,255,255,0.48) 50%,transparent 68%);opacity:0;transform:translateX(-70%)}",
    ".p3r-board-front{transform:rotateY(0deg) translateZ(1.5px);display:flex;flex-direction:column;background:linear-gradient(142deg,#0d3ce0 0%,#061a74 56%,#040c36 100%);color:#ffffff;font-family:var(--p3r-font-display);box-shadow:0 8px 16px rgba(2,8,38,0.46),inset 0 0 0 1.8px rgba(141,245,255,0.72),inset 0 2px 0 #3cf2ff,inset 0 -2.5px 0 #070c1c}",
    ".p3r-board-front::before{content:'';position:absolute;right:-12px;top:0;bottom:0;width:42px;background:linear-gradient(160deg,rgba(60,242,255,0.20) 0%,rgba(6,40,216,0.06) 100%);transform:skewX(-18deg);pointer-events:none}",
    ".p3r-board-front-bar{position:relative;z-index:2;min-height:20px;padding:0 24px;display:flex;align-items:center;justify-content:center;background:rgba(4,10,42,0.76);border-bottom:1px solid rgba(60,242,255,0.46);font-size:10px;font-weight:800;font-style:italic;letter-spacing:.06em;white-space:nowrap;color:#8df5ff}",
    ".p3r-board-front-body{position:relative;z-index:2;flex:1;display:flex;align-items:center;gap:8px;padding:4px 10px 5px 11px}",
    ".p3r-board-back{transform:rotateY(180deg) translateZ(1.5px);display:flex;flex-direction:column;background:linear-gradient(145deg,#ffffff 0%,#eef5ff 100%);color:#070c1c;font-family:var(--p3r-font-display);box-shadow:0 8px 16px rgba(2,8,38,0.46),inset 0 0 0 1.8px #070c1c,inset 0 2.5px 0 #ff175a,inset 0 -2.5px 0 #0628d8}",
    ".p3r-board-back::before{content:'';position:absolute;left:-12px;top:0;bottom:0;width:42px;background:linear-gradient(160deg,rgba(6,40,216,0.12) 0%,rgba(6,40,216,0.03) 100%);transform:skewX(-18deg);pointer-events:none}",
    ".p3r-board-back-bar{position:relative;z-index:2;min-height:20px;padding:0 24px;display:flex;align-items:center;justify-content:center;background:linear-gradient(90deg,#0624b8 0%,#070c1c 100%);border-bottom:1.5px solid #ff175a;font-size:10px;font-weight:800;font-style:italic;letter-spacing:.06em;white-space:nowrap;color:#ffffff}",
    ".p3r-board-back-body{position:relative;z-index:2;flex:1;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 9px 5px 11px}",
    ".p3r-wallet-card{position:relative;z-index:1;display:flex;flex-direction:column;justify-content:center;min-width:0}",
    ".p3r-wallet-refresh{position:relative;z-index:3;width:22px;height:22px;flex-shrink:0;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid #061cc4;background:rgba(6,28,196,0.08);color:#061cc4;font-size:12px;font-weight:800;line-height:1;cursor:pointer;clip-path:polygon(3px 0,100% 0,calc(100% - 3px) 100%,0 100%);transition:background .12s ease,color .12s ease,transform .22s ease}",
    ".p3r-wallet-refresh:hover{background:#061cc4;color:#ffffff;transform:rotate(150deg)}",
    ".p3r-board-flip-cue{position:absolute;right:8px;bottom:3px;z-index:3;font-family:var(--p3r-font-display);font-size:10px;font-weight:800;font-style:italic;letter-spacing:.02em;color:rgba(141,245,255,0.82);pointer-events:none}",
    ".p3r-board-flip-cue-dark{color:rgba(6,28,196,0.62);right:8px;bottom:3px}",
    "#p3r-dsh-board.p3r-board-single .p3r-board-flip-cue,#p3r-dsh-board.p3r-board-single .p3r-tab-sep{display:none}",
    "#p3r-dsh-board.p3r-moon-only .p3r-tab-yen,#p3r-dsh-board.p3r-wallet-only .p3r-tab-moon{display:none}",
    ".p3r-board-tab{position:relative;margin-top:2px;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:20px;padding:0 12px;background:linear-gradient(108deg,#0624b8 0%,#070c1c 100%);border:1px solid rgba(60,242,255,0.78);border-top:none;clip-path:polygon(0 0,100% 0,calc(100% - 6px) 100%,6px 100%);color:#8df5ff;font-family:var(--p3r-font-display);font-size:10px;font-weight:800;letter-spacing:.05em;cursor:pointer;touch-action:none;pointer-events:auto;box-shadow:0 3px 10px rgba(2,8,38,0.48);transition:background .14s ease,color .14s ease}",
    ".p3r-board-tab:hover{background:#ffffff;color:#061cc4;border-color:#070c1c}",
    ".p3r-board-tab-ind{display:inline-flex;align-items:center;gap:3px}",
    ".p3r-tab-moon,.p3r-tab-yen{display:inline-block;transition:color .22s ease,opacity .22s ease,transform .22s ease,text-shadow .22s ease}",
    ".p3r-tab-sep{color:rgba(141,245,255,0.34);font-size:10px}",
    "#p3r-dsh-board:not(.p3r-flipped) .p3r-tab-moon{color:#f4e818;opacity:1;transform:scale(1.12);text-shadow:0 0 8px rgba(244,232,24,0.88)}",
    "#p3r-dsh-board:not(.p3r-flipped) .p3r-tab-yen{color:rgba(141,245,255,0.42);opacity:0.34;transform:scale(0.92);text-shadow:none}",
    "#p3r-dsh-board.p3r-flipped .p3r-tab-moon{color:rgba(141,245,255,0.42);opacity:0.34;transform:scale(0.92);text-shadow:none}",
    "#p3r-dsh-board.p3r-flipped .p3r-tab-yen{color:#ffffff;opacity:1;transform:scale(1.12);text-shadow:0 0 8px rgba(60,242,255,0.92)}",
    ".p3r-board-tab:hover .p3r-tab-sep{color:rgba(6,28,196,0.34)}",
    "#p3r-dsh-board:not(.p3r-flipped) .p3r-board-tab:hover .p3r-tab-moon,#p3r-dsh-board.p3r-flipped .p3r-board-tab:hover .p3r-tab-yen{color:#061cc4;opacity:1;text-shadow:none}",
    "#p3r-dsh-board:not(.p3r-flipped) .p3r-board-tab:hover .p3r-tab-yen,#p3r-dsh-board.p3r-flipped .p3r-board-tab:hover .p3r-tab-moon{color:rgba(6,28,196,0.36);opacity:0.36;text-shadow:none}",
    ".p3r-board-tab-ico{display:inline-block;font-size:10px;transition:transform .28s cubic-bezier(0.22,1.2,0.36,1)}",
    "#p3r-dsh-board.p3r-collapsed .p3r-board-tab-ico{transform:rotate(180deg)}",
    ".p3r-moon-disc{position:relative;width:22px;height:22px;border-radius:50%;background:#070c1c;border:1.8px solid #ffffff;overflow:hidden;flex-shrink:0;box-shadow:0 0 8px rgba(244,232,24,0.32),0 0 0 1px #070c1c}",
    ".p3r-moon-lit{position:absolute;inset:1px;border-radius:50%;background:#f4e818}",
    ".p3r-moon-shadow{position:absolute;inset:1px;border-radius:50%;background:#070c1c;transition:transform .3s var(--p3r-ease-out)}",
    "html.p3r-streaming .p3r-board-front{box-shadow:0 8px 16px rgba(2,8,38,0.46),inset 0 0 0 1.8px #3cf2ff,inset 0 2px 0 #f4e818,inset 0 -2.5px 0 #070c1c}",
    "html.p3r-streaming .p3r-moon-disc{border-color:#f4e818;animation:p3rMoonPulse .9s ease-in-out infinite alternate}",
    "@keyframes p3rMoonPulse{from{opacity:.84}to{opacity:1}}",
    ".p3r-moon-meta{display:flex;flex-direction:column;gap:2px;line-height:1.1;min-width:0}",
    ".p3r-moon-date{font-size:12.5px;font-weight:800;font-style:italic;letter-spacing:.04em;color:#ffffff;font-variant-numeric:tabular-nums}",
    ".p3r-moon-sub{font-family:var(--p3r-font-ui);font-size:10px;font-weight:700;letter-spacing:.02em;color:#8df5ff;border-bottom:1.5px solid #3cf2ff;padding-bottom:1px;width:fit-content;white-space:nowrap}",
    "html.p3r-streaming .p3r-moon-sub{color:#f4e818;border-bottom-color:#f4e818}",
    ".p3r-wallet-top{display:flex;align-items:baseline;gap:2px;line-height:1;color:#070c1c}",
    ".p3r-wallet-cur{font-size:14px;font-weight:800;letter-spacing:-0.02em;color:#061cc4}",
    ".p3r-wallet-amt{font-size:17px;font-weight:800;letter-spacing:-0.02em;font-variant-numeric:tabular-nums}",
    ".p3r-wallet-sub{margin-top:2px;padding-right:18px;font-family:var(--p3r-font-ui);font-size:10px;font-weight:700;font-style:italic;letter-spacing:.02em;line-height:1.15;color:#1b2a4e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#p3r-dsh-wallet.p3r-wallet-loading .p3r-wallet-amt{opacity:.55}",
    "#p3r-dsh-wallet.p3r-wallet-error{box-shadow:0 8px 16px rgba(2,8,38,0.46),inset 0 0 0 2px #e6193c,inset 0 2.5px 0 #e6193c!important}",
    "#p3r-dsh-wallet.p3r-wallet-error .p3r-board-back-bar{border-bottom-color:#e6193c}",
    "#p3r-dsh-wallet.p3r-wallet-error .p3r-wallet-sub{color:#e6193c}",
    "#p3r-dsh-dock{position:fixed;top:62px;right:20px;z-index:2147483000;font-family:var(--p3r-font-ui);user-select:none;-webkit-app-region:no-drag;pointer-events:auto}",
    "#p3r-dsh-dock *{-webkit-app-region:no-drag;box-sizing:border-box}",
    "#p3r-dsh-pill{position:relative;display:inline-flex;align-items:center;justify-content:center;width:74px;height:78px;padding:0;border:none;background:transparent;cursor:grab;touch-action:none;filter:drop-shadow(0 5px 14px rgba(0,18,86,0.52));transition:transform .18s var(--p3r-ease-snap),filter .18s var(--p3r-ease-out)}",
    "#p3r-dsh-pill svg{width:74px;height:78px;display:block;overflow:visible;pointer-events:none;user-select:none;-webkit-user-drag:none}",
    "#p3r-dsh-pill:hover{transform:translateY(-2px) scale(1.06);filter:drop-shadow(0 8px 18px rgba(60,242,255,0.65))}",
    "#p3r-dsh-pill.p3r-open{transform:translateY(-1px) scale(1.04);filter:drop-shadow(0 8px 18px rgba(60,242,255,0.78))}",
    "#p3r-dsh-pill:active{transform:scale(0.95)}",
    "html.p3r-streaming #p3r-dsh-pill .p3r-mk-hp{animation:p3rBarPulse .7s ease-in-out infinite alternate}",
    "html.p3r-streaming #p3r-dsh-pill .p3r-mk-sp{animation:p3rBarPulse .95s ease-in-out infinite alternate-reverse}",
    "@keyframes p3rBarPulse{from{opacity:.76}to{opacity:1}}",
    "#p3r-dsh-card{position:absolute;right:0;top:84px;bottom:auto;width:302px;max-height:calc(100vh - 168px);overflow-y:auto;padding:0 14px 12px;border-radius:0;border:2px solid #070c1c;border-left:4.5px solid #3cf2ff;background:linear-gradient(164deg,rgba(6,20,72,0.97) 0%,rgba(4,11,40,0.985) 100%);color:#eaf6ff;box-shadow:7px 7px 0 rgba(7,12,28,0.90),0 18px 42px rgba(0,10,48,0.64);display:none;flex-direction:column;gap:3px;transform-origin:top right;animation:p3rCardInDown .17s var(--p3r-ease-out)}",
    "#p3r-dsh-dock.p3r-dock-bottom #p3r-dsh-card{top:auto;bottom:84px;transform-origin:bottom right;animation:p3rCardIn .17s var(--p3r-ease-out)}",
    "#p3r-dsh-dock.p3r-dock-left #p3r-dsh-card{left:0;right:auto;transform-origin:top left}",
    "#p3r-dsh-dock.p3r-dock-bottom.p3r-dock-left #p3r-dsh-card{transform-origin:bottom left}",
    "#p3r-dsh-card.open{display:flex}",
    "@keyframes p3rCardIn{from{opacity:0;transform:translateY(8px) skewX(-2deg) scale(0.96)}to{opacity:1;transform:translateY(0) skewX(0deg) scale(1)}}",
    "@keyframes p3rCardInDown{from{opacity:0;transform:translateY(-8px) skewX(-2deg) scale(0.96)}to{opacity:1;transform:translateY(0) skewX(0deg) scale(1)}}",
    ".p3r-card-head{position:sticky;top:0;z-index:8;display:flex;align-items:center;justify-content:space-between;margin:0 -14px 4px -14px;padding:9px 14px;background:linear-gradient(108deg,#0044dc 0%,#072296 72%,#070c1c 100%);border-bottom:2px solid #3cf2ff;font-family:var(--p3r-font-display);font-size:var(--p3r-text-head);font-weight:900;font-style:italic;letter-spacing:.06em;color:#ffffff}",
    ".p3r-head-close{width:24px;height:24px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid rgba(102,198,255,0.48);background:#070c1c;color:#eaf6ff;font-family:var(--p3r-font-ui);font-size:15px;font-weight:700;font-style:normal;line-height:1;cursor:pointer;transform:skewX(-10deg);transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out)}",
    ".p3r-head-close>span{display:inline-block;transform:skewX(10deg)}",
    ".p3r-head-close:hover{background:#ffffff;color:#061cc4;border-color:#070c1c;border-top-color:#ff175a}",
    ".p3r-sec-title{display:flex;align-items:center;gap:6px;margin-top:4px;padding:4px 2px 1px;border-top:1px solid rgba(60,242,255,0.18);font-size:var(--p3r-text-meta);font-weight:700;letter-spacing:.02em;color:rgba(141,245,255,0.82)}",
    ".p3r-sec-title.p3r-sec-first{margin-top:2px;padding-top:2px;border-top:none}",
    ".p3r-row{display:flex;align-items:center;justify-content:space-between;font-size:var(--p3r-text-body);font-weight:600;color:#e6f2ff;gap:8px;padding:4px 12px 4px 9px;margin:0 -4px;border-radius:0;border-top:2px solid transparent;cursor:pointer;transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out),transform .15s var(--p3r-ease-snap)}",
    ".p3r-row:hover{background:#ffffff;color:#061cc4;border-top-color:#ff175a;clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%);transform:translateX(3px)}",
    ".p3r-master-group{display:flex;flex-direction:column}",
    ".p3r-row-master{padding-top:5px;padding-bottom:5px;cursor:default}",
    ".p3r-master-expand{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:7px;padding:0;margin:0;border:none;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
    ".p3r-master-expand:disabled{cursor:default}",
    ".p3r-chevron{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;flex-shrink:0;color:#3cf2ff;transition:transform .16s var(--p3r-ease-snap),color .14s var(--p3r-ease-out),opacity .14s var(--p3r-ease-out)}",
    ".p3r-chevron svg{display:block;width:10px;height:10px}",
    ".p3r-master-expand[aria-expanded='true'] .p3r-chevron{transform:rotate(90deg)}",
    ".p3r-master-expand:disabled .p3r-chevron{opacity:0.32}",
    ".p3r-row-master:hover .p3r-chevron{color:#061cc4}",
    ".p3r-row-text{display:flex;flex-direction:column;gap:2px;min-width:0}",
    ".p3r-row-title{line-height:1.25;font-weight:700}",
    ".p3r-row-sub{font-size:var(--p3r-text-meta);font-weight:500;line-height:1.3;color:rgba(184,218,255,0.82);font-style:normal}",
    ".p3r-row:hover .p3r-row-sub{color:rgba(6,28,196,0.78)}",
    ".p3r-bg-submenu{display:grid;grid-template-rows:1fr;opacity:1;margin:2px -4px 4px 10px;transition:grid-template-rows .18s var(--p3r-ease-out),opacity .15s var(--p3r-ease-out),margin .18s var(--p3r-ease-out)}",
    ".p3r-bg-submenu.p3r-bg-collapsed{grid-template-rows:0fr;opacity:0;margin-top:0;margin-bottom:0;pointer-events:none;visibility:hidden}",
    ".p3r-bg-submenu-inner{overflow:hidden;min-height:0}",
    "#p3r-bg-source{display:flex;flex-direction:column;gap:7px;padding:7px 8px 8px 10px;background:rgba(3,10,36,0.48);border-left:2.5px solid #3cf2ff}",
    ".p3r-bg-seg{display:flex;gap:2px;padding:2px;background:#070c1c;border:1.5px solid rgba(102,198,255,0.42);transform:skewX(-10deg)}",
    ".p3r-bg-seg-btn{flex:1 1 50%;padding:5px 6px;border-radius:0;border:none;border-top:2px solid transparent;background:transparent;color:#cfe6ff;font-size:var(--p3r-text-body);font-weight:700;cursor:pointer;text-align:center;white-space:nowrap;transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out)}",
    ".p3r-bg-seg-btn>span{display:inline-block;transform:skewX(10deg)}",
    ".p3r-bg-seg-btn:hover{color:#ffffff;background:rgba(60,242,255,0.12)}",
    ".p3r-bg-seg-btn[aria-checked='true']{background:#ffffff;color:#061cc4;border-top-color:#ff175a;box-shadow:2px 2px 0 rgba(7,12,28,0.65)}",
    ".p3r-bg-thumb-card{position:relative;display:flex;align-items:center;gap:9px;width:100%;padding:5px 7px;border:1px solid rgba(102,198,255,0.34);background:rgba(7,14,42,0.84);color:#eaf6ff;text-align:left;cursor:pointer;transition:border-color .15s var(--p3r-ease-out),background .15s var(--p3r-ease-out),transform .15s var(--p3r-ease-snap)}",
    ".p3r-bg-thumb-card:hover{border-color:#3cf2ff;background:rgba(10,24,72,0.94);transform:translateX(2px)}",
    ".p3r-bg-thumb-media{position:relative;width:62px;height:38px;flex-shrink:0;overflow:hidden;border:1px solid rgba(60,242,255,0.48);background:linear-gradient(155deg,#12a6f0 0%,#0628d8 68%,#040e38 100%)}",
    ".p3r-bg-thumb-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}",
    ".p3r-bg-thumb-img.p3r-bg-hidden{display:none}",
    ".p3r-bg-thumb-vid-mark{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(155deg,rgba(4,16,66,0.28) 0%,rgba(4,12,48,0.62) 100%);color:#3cf2ff;font-size:13px;pointer-events:none}",
    ".p3r-bg-thumb-vid-mark.p3r-bg-hidden{display:none}",
    ".p3r-bg-thumb-meta{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}",
    ".p3r-bg-file{font-size:var(--p3r-text-meta);font-weight:600;line-height:1.25;color:#eaf6ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".p3r-bg-thumb-sub{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:var(--p3r-text-meta);font-weight:700;color:#8df5ff;line-height:1.2}",
    ".p3r-bg-thumb-scale{font-variant-numeric:tabular-nums;color:#f4e818;flex-shrink:0}",
    ".p3r-bg-thumb-scale.p3r-bg-hidden{display:none}",
    ".p3r-bg-actions{display:flex;gap:6px}",
    ".p3r-bg-btn{flex:1 1 auto;padding:5px 8px;border-radius:0;border:1.5px solid rgba(102,198,255,0.44);border-left:3px solid #3cf2ff;background:#070c1c;color:#eaf6ff;font-size:var(--p3r-text-body);font-weight:700;cursor:pointer;text-align:center;white-space:nowrap;transform:skewX(-10deg);transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out),transform .14s var(--p3r-ease-snap)}",
    ".p3r-bg-btn>span{display:inline-block;transform:skewX(10deg)}",
    ".p3r-bg-btn:hover{background:#ffffff;color:#061cc4;border-color:#070c1c;border-top-color:#ff175a;box-shadow:2px 2px 0 #070c1c}",
    ".p3r-bg-btn.p3r-bg-btn-clear{flex:0 0 auto;border-left-color:#f4e818;color:#f4e818}",
    ".p3r-bg-btn.p3r-bg-btn-clear:hover{background:#f4e818;color:#070c1c;border-color:#070c1c;border-left-color:#070c1c}",
    ".p3r-bg-btn.p3r-bg-hidden{display:none}",
    ".p3r-bg-status{font-size:var(--p3r-text-meta);line-height:1.35;padding:4px 7px;background:#070c1c;border-left:2.5px solid #8df5ff;color:#cfe6ff}",
    ".p3r-bg-status.p3r-bg-hidden{display:none}",
    ".p3r-bg-status[data-tone='warn']{border-left-color:#f4e818;color:#f4e818}",
    ".p3r-bg-status[data-tone='error']{background:#ffffff;border:1px solid #070c1c;border-left:3px solid #e6193c;color:#070c1c;font-weight:700}",
    "#p3r-bg-preview-modal{position:fixed;inset:0;z-index:2147483300;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(2,8,30,0.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-family:var(--p3r-font-ui);user-select:none;-webkit-app-region:no-drag;pointer-events:auto;animation:p3rModalFade .16s var(--p3r-ease-out)}",
    "#p3r-bg-preview-modal.open{display:flex}",
    "#p3r-bg-preview-modal *{-webkit-app-region:no-drag;box-sizing:border-box}",
    "@keyframes p3rModalFade{from{opacity:0}to{opacity:1}}",
    "@keyframes p3rDialogIn{from{opacity:0;transform:translateY(10px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}",
    "#p3r-bg-preview-dialog{width:min(740px,calc(100vw - 36px));max-height:calc(100vh - 36px);overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:0 16px 14px;background:linear-gradient(164deg,rgba(6,20,72,0.98) 0%,rgba(4,11,40,0.99) 100%);border:2px solid #070c1c;border-left:4.5px solid #3cf2ff;box-shadow:8px 8px 0 rgba(7,12,28,0.92),0 24px 64px rgba(0,8,44,0.76);color:#eaf6ff;outline:none;animation:p3rDialogIn .18s var(--p3r-ease-out)}",
    ".p3r-pv-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 -16px;padding:10px 16px;background:linear-gradient(108deg,#0044dc 0%,#072296 72%,#070c1c 100%);border-bottom:2px solid #3cf2ff;font-family:var(--p3r-font-display);font-size:var(--p3r-text-head);font-weight:900;font-style:italic;letter-spacing:.05em;color:#ffffff}",
    ".p3r-pv-close{width:26px;height:26px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1.5px solid rgba(102,198,255,0.52);background:#070c1c;color:#eaf6ff;font-family:var(--p3r-font-ui);font-size:15px;font-weight:700;font-style:normal;line-height:1;cursor:pointer;transform:skewX(-10deg);transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out)}",
    ".p3r-pv-close>span{display:inline-block;transform:skewX(10deg)}",
    ".p3r-pv-close:hover{background:#ffffff;color:#061cc4;border-color:#070c1c;border-top-color:#ff175a}",
    ".p3r-pv-file{font-size:var(--p3r-text-meta);color:#8df5ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".p3r-pv-stage-wrap{display:flex;align-items:center;justify-content:center;width:100%;padding:10px;background:rgba(3,9,32,0.82);border:1px solid rgba(102,198,255,0.28)}",
    "#p3r-pv-viewport{position:relative;overflow:hidden;border:2px solid #3cf2ff;box-shadow:4px 4px 0 #070c1c;background:linear-gradient(180deg,#42c9fd 0%,#029eeb 34%,#002ea8 75%,#00188c 100%);cursor:grab;touch-action:none}",
    "#p3r-pv-viewport.p3r-dragging{cursor:grabbing}",
    ".p3r-pv-media{position:absolute;left:0;top:50%;width:100%;height:100%;max-width:none!important;max-height:none!important;object-fit:cover;pointer-events:none;user-select:none;display:none}",
    ".p3r-pv-guides{position:absolute;inset:0;pointer-events:none;z-index:2;transition:opacity .16s var(--p3r-ease-out)}",
    "#p3r-pv-viewport.p3r-guides-off .p3r-pv-guides{opacity:0}",
    ".p3r-pv-sidebar-guide{position:absolute;left:0;top:0;bottom:0;width:20%;background:rgba(4,16,74,0.30);border-right:1.5px dashed rgba(60,242,255,0.72)}",
    ".p3r-pv-chat-guide{position:absolute;top:16%;bottom:24%;border:1px dashed rgba(141,245,255,0.34);background:rgba(4,16,66,0.16)}",
    ".p3r-pv-composer-guide{position:absolute;bottom:6%;height:13%;border:1px dashed rgba(60,242,255,0.48);border-top:2px solid rgba(60,242,255,0.62);background:rgba(4,16,66,0.24)}",
    ".p3r-pv-cross-h{position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(255,255,255,0.16)}",
    ".p3r-pv-cross-v{position:absolute;top:0;bottom:0;left:50%;width:1px;background:rgba(255,255,255,0.16)}",
    "#p3r-pv-readout{position:absolute;right:8px;bottom:8px;z-index:3;padding:2px 8px;background:rgba(7,12,28,0.88);border:1px solid rgba(60,242,255,0.60);color:#8df5ff;font-family:var(--p3r-font-ui);font-size:var(--p3r-text-meta);font-weight:700;letter-spacing:.03em;font-variant-numeric:tabular-nums;pointer-events:none}",
    ".p3r-pv-toolbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}",
    ".p3r-pv-presets{display:inline-flex;gap:2px;padding:2px;background:#070c1c;border:1px solid rgba(102,198,255,0.38);transform:skewX(-10deg)}",
    ".p3r-pv-preset-btn{padding:4px 10px;border:none;background:transparent;color:#cfe6ff;font-size:var(--p3r-text-meta);font-weight:700;cursor:pointer;white-space:nowrap;transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out)}",
    ".p3r-pv-preset-btn>span{display:inline-block;transform:skewX(10deg)}",
    ".p3r-pv-preset-btn:hover{background:#ffffff;color:#061cc4}",
    ".p3r-pv-guide-btn{padding:4px 10px;border:1px solid rgba(102,198,255,0.42);background:#070c1c;color:#8df5ff;font-size:var(--p3r-text-meta);font-weight:700;cursor:pointer;white-space:nowrap;transform:skewX(-10deg);transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out)}",
    ".p3r-pv-guide-btn>span{display:inline-block;transform:skewX(10deg)}",
    ".p3r-pv-guide-btn[aria-pressed='true']{background:rgba(60,242,255,0.18);border-color:#3cf2ff;color:#ffffff}",
    ".p3r-pv-guide-btn:hover{border-color:#ffffff;color:#ffffff}",
    ".p3r-pv-controls{display:flex;flex-direction:column;gap:8px}",
    ".p3r-pv-xy{display:grid;grid-template-columns:1fr 1fr;gap:12px}",
    ".p3r-pv-hint{font-size:var(--p3r-text-meta);color:rgba(190,224,255,0.80)}",
    ".p3r-pv-footer{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid rgba(102,198,255,0.22)}",
    ".p3r-pv-footer-right{display:flex;gap:8px}",
    ".p3r-pv-btn{min-width:78px;padding:7px 14px;border-radius:0;border:1.5px solid rgba(102,198,255,0.48);border-left:3.5px solid #3cf2ff;background:#070c1c;color:#eaf6ff;font-size:var(--p3r-text-body);font-weight:700;letter-spacing:.03em;cursor:pointer;white-space:nowrap;transform:skewX(-12deg);transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out),transform .14s var(--p3r-ease-snap)}",
    ".p3r-pv-btn>span{display:inline-block;transform:skewX(12deg)}",
    ".p3r-pv-btn:hover{background:#ffffff;color:#061cc4;border-color:#070c1c;border-top-color:#ff175a;box-shadow:2.5px 2.5px 0 #070c1c}",
    ".p3r-pv-btn.primary{background:#ffffff;color:#061cc4;border-color:#070c1c;border-left:4px solid #ff175a;box-shadow:2.5px 2.5px 0 #070c1c}",
    ".p3r-pv-btn.primary:hover{background:#3cf2ff;color:#070c1c;border-color:#ffffff;border-left-color:#070c1c}",
    ".p3r-switch{position:relative;display:inline-flex;align-items:center;width:38px;height:18px;flex-shrink:0}",
    ".p3r-switch input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer;z-index:2}",
    ".p3r-switch-track{position:relative;width:100%;height:100%;background:#070c1c;border:1.5px solid #486ca8;border-radius:0;transform:skewX(-16deg);transition:background .15s var(--p3r-ease-out),border-color .15s var(--p3r-ease-out),box-shadow .15s var(--p3r-ease-out)}",
    ".p3r-switch-track::after{content:'';position:absolute;top:2px;left:2px;width:12px;height:11px;background:#9bb8e8;border-radius:0;transition:transform .16s var(--p3r-ease-snap),background .15s var(--p3r-ease-out)}",
    ".p3r-switch input:checked+.p3r-switch-track{background:#3cf2ff;border-color:#ffffff;box-shadow:0 0 10px rgba(60,242,255,0.36)}",
    ".p3r-switch input:checked+.p3r-switch-track::after{transform:translateX(18px);background:#070c1c}",
    ".p3r-slider-wrap{display:flex;flex-direction:column;gap:5px;font-size:var(--p3r-text-body);padding-top:3px}",
    ".p3r-slider-head{display:flex;align-items:center;justify-content:space-between;font-size:var(--p3r-text-body);font-weight:600;color:#dbeafe}",
    ".p3r-slider-head b{color:#8df5ff;font-weight:700;font-variant-numeric:tabular-nums}",
    ".p3r-slider-wrap input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:0;background:linear-gradient(90deg,#0628d8 0%,#3cf2ff var(--p3r-pct,0%),#070c1c var(--p3r-pct,0%),#070c1c 100%);border:1px solid rgba(102,198,255,0.44);outline:none;cursor:pointer}",
    ".p3r-slider-wrap input[type=range].p3r-range-bipolar{background:linear-gradient(90deg,#070c1c 0%,#070c1c var(--p3r-lo,50%),#3cf2ff var(--p3r-lo,50%),#3cf2ff var(--p3r-hi,50%),#070c1c var(--p3r-hi,50%),#070c1c 100%)}",
    ".p3r-slider-wrap input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:13px;height:13px;background:#f4e818;border:2px solid #070c1c;border-radius:0;transform:rotate(45deg);cursor:pointer;transition:transform .14s var(--p3r-ease-snap),background .14s var(--p3r-ease-out)}",
    ".p3r-slider-wrap input[type=range]::-webkit-slider-thumb:hover{background:#3cf2ff;border-color:#ffffff;transform:rotate(45deg) scale(1.16)}",
    ".p3r-btn-row{display:flex;flex-wrap:wrap;gap:6px;padding-top:6px;margin-top:4px;border-top:1px solid rgba(60,242,255,0.18)}",
    ".p3r-mini-btn{position:relative;flex:1 1 calc(50% - 4px);padding:6px 8px;border-radius:0;border:1.5px solid rgba(102,198,255,0.44);border-left:3.5px solid #3cf2ff;background:#070c1c;color:#eaf6ff;font-size:var(--p3r-text-body);font-weight:700;letter-spacing:.03em;cursor:pointer;text-align:center;white-space:nowrap;transform:skewX(-12deg);overflow:hidden;transition:transform .14s var(--p3r-ease-snap),background .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out)}",
    ".p3r-mini-btn>span{display:inline-block;transform:skewX(12deg)}",
    ".p3r-mini-btn:hover{transform:skewX(-12deg) translateY(-1px);background:#ffffff;color:#061cc4;border-color:#070c1c;border-top-color:#ff175a;box-shadow:2.5px 2.5px 0 #070c1c}",
    ".p3r-mini-btn:active{transform:skewX(-12deg) scale(0.95)}",
    ".p3r-mini-btn.primary{flex:1 1 100%;background:#ffffff;border-color:#070c1c;border-left:4px solid #ff175a;color:#061cc4;font-weight:800;box-shadow:2.5px 2.5px 0 #070c1c}",
    ".p3r-mini-btn.primary:hover{background:#3cf2ff;color:#070c1c;border-color:#ffffff;border-left-color:#070c1c}",
    ".p3r-mini-btn:disabled{opacity:0.42;cursor:not-allowed;pointer-events:none}",
    "html.p3r-btn-fx #root button:not(:disabled),html.p3r-btn-fx #root [role='button']:not([aria-disabled='true']),html.p3r-btn-fx #root [role='tab'],html.p3r-btn-fx #root [role='menuitem'],html.p3r-btn-fx [role='dialog']:not(#p3r-bg-preview-dialog) button:not(:disabled),html.p3r-btn-fx [role='menu'] [role='menuitem'],html.p3r-btn-fx [role='menu'] [role='menuitemradio'],html.p3r-btn-fx [role='menu'] [role='menuitemcheckbox'],html.p3r-btn-fx [role='listbox'] [role='option']{transition:transform .15s cubic-bezier(0.16,1,0.3,1),box-shadow .18s ease,border-color .18s ease,background .18s ease,background-color .18s ease,color .15s ease,filter .15s ease}",
    "html.p3r-btn-fx #root button:not(:disabled):not([class*='_sidebarCol'] *):not([class*='_modes'] *):not([class*='_primary']):not([aria-current='page']):hover,html.p3r-btn-fx #root [role='button']:not([aria-disabled='true']):not([class*='_sidebarCol'] *):hover,html.p3r-btn-fx #root [role='tab']:hover,html.p3r-btn-fx [role='dialog']:not(#p3r-bg-preview-dialog) button:not(:disabled):hover{border-color:#3cf2ff!important;box-shadow:inset 3px 0 0 #3cf2ff,3px 3px 0 rgba(7,12,28,0.72)!important}",
    "html.p3r-btn-fx #root [role='tab'][aria-selected='true'],html.p3r-btn-fx #root button[aria-pressed='true']:not([class*='_sidebarCol'] *):not([class*='_modes'] *){background:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;text-shadow:none!important;box-shadow:inset 0 2.5px 0 #ff175a,3px 2px 0 #070c1c!important}",
    "html.p3r-btn-fx #root [role='tab'][aria-selected='true'] *,html.p3r-btn-fx #root button[aria-pressed='true']:not([class*='_sidebarCol'] *):not([class*='_modes'] *) *{color:#061cc4!important;text-shadow:none!important}",
    "html.p3r-btn-fx #root button:not(:disabled):active,html.p3r-btn-fx #root [role='button']:not([aria-disabled='true']):active,html.p3r-btn-fx #root [role='tab']:active,html.p3r-btn-fx [role='dialog']:not(#p3r-bg-preview-dialog) button:not(:disabled):active{transform:scale(0.97)!important}",
    "html.p3r-btn-fx #root button:focus-visible,html.p3r-btn-fx #root [role='button']:focus-visible,html.p3r-btn-fx #p3r-dsh-dock button:focus-visible,html.p3r-btn-fx #p3r-bg-preview-modal button:focus-visible,html.p3r-btn-fx #p3r-dsh-wallet:focus-visible,html.p3r-btn-fx #p3r-dsh-moon:focus-visible{outline:2px solid #3cf2ff!important;outline-offset:2px!important}",
    "html.p3r-btn-fx [class*='_panelEntryActive']{background:transparent!important;background-color:transparent!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']){position:relative!important;overflow:hidden!important;background:rgba(4,16,66,0.56)!important;background-image:none!important;border:1px solid rgba(102,210,255,0.44)!important;border-left:3.5px solid #3cf2ff!important;border-radius:0!important;clip-path:polygon(0 0,100% 0,calc(100% - 10px) 100%,0 100%)!important;color:#ffffff!important;font-style:italic!important;font-weight:800!important;letter-spacing:.02em;text-shadow:0 1px 2px rgba(2,10,44,0.44)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,0.18)!important;transition:transform .14s cubic-bezier(0.34,1.38,0.64,1),background .12s ease,color .12s ease,border-color .12s ease,box-shadow .12s ease!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']) *{color:inherit!important;font-style:italic!important;text-shadow:inherit!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']):is(:hover,:focus-visible){background:#ffffff!important;background-color:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;border-top:2.5px solid #ff175a!important;border-left:3.5px solid #061cc4!important;text-shadow:none!important;box-shadow:3px 3px 0 #070c1c!important;font-weight:800!important;transform:translateX(3px)!important;z-index:3}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']):is(:hover,:focus-visible) *{color:#061cc4!important;font-weight:800!important;text-shadow:none!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button[class$='_panelRow'],button[class*='_panelRow '],button[class*='_panelRow_'],[class*='_footArea'] button[class$='_trigger'],[class*='_footArea'] button[class*='_trigger '],[class*='_footArea'] button[class*='_trigger_'],[class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_']){position:relative!important;isolation:isolate;overflow:visible!important;background:transparent!important;background-color:transparent!important;background-image:none!important;border:none!important;border-radius:0!important;color:var(--p3r-sb-idle-color,#ffffff)!important;font-style:italic!important;font-weight:700!important;letter-spacing:.01em;text-shadow:var(--p3r-sb-idle-shadow,0 1px 4px rgba(0,12,72,0.56))!important;transition:transform .14s cubic-bezier(0.34,1.38,0.64,1),color .11s ease!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button[class$='_panelRow'],button[class*='_panelRow '],button[class*='_panelRow_'],[class*='_footArea'] button[class$='_trigger'],[class*='_footArea'] button[class*='_trigger '],[class*='_footArea'] button[class*='_trigger_'],[class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_'])::before{content:'';position:absolute;inset:0 2px 0 0;z-index:-2;pointer-events:none;background:rgba(255,23,90,0.82);clip-path:polygon(0 0,100% 0,calc(100% - 11px) 100%,0 100%);transform-origin:left center;transform:scaleX(0.14);opacity:0;transition:transform .16s ease,opacity .12s ease}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button[class$='_panelRow'],button[class*='_panelRow '],button[class*='_panelRow_'],[class*='_footArea'] button[class$='_trigger'],[class*='_footArea'] button[class*='_trigger '],[class*='_footArea'] button[class*='_trigger_'],[class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_'])::after{content:'';position:absolute;inset:0 2px 0 0;z-index:-1;pointer-events:none;background:#ffffff;border-top:2.5px solid #ff175a;clip-path:polygon(0 0,100% 0,calc(100% - 11px) 100%,0 100%);transform-origin:left center;transform:scaleX(0.18);opacity:0;transition:transform .14s ease,opacity .10s ease}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button[class$='_panelRow'],button[class*='_panelRow '],button[class*='_panelRow_'],[class*='_footArea'] button[class$='_trigger'],[class*='_footArea'] button[class*='_trigger '],[class*='_footArea'] button[class*='_trigger_'],[class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_']) *{color:inherit!important;font-style:italic!important;text-shadow:inherit!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']){position:relative!important;isolation:isolate;overflow:visible!important;background:transparent!important;background-color:transparent!important;background-image:none!important;border:none!important;border-radius:0!important;color:var(--p3r-sb-idle-color,#ffffff)!important;font-style:italic!important;font-weight:700!important;letter-spacing:.01em;text-shadow:var(--p3r-sb-idle-shadow,0 1px 4px rgba(0,12,72,0.56))!important;transform-origin:left center!important;transition:transform .15s cubic-bezier(0.34,1.38,0.64,1),color .11s ease!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_'])::before{content:'';position:absolute;inset:-9px 18px -9px -4px;z-index:-1;pointer-events:none;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpolygon points='12,56 100,15 89,100' fill='%23ff3b8d' fill-opacity='0.92'/%3E%3Cpolygon points='0,52 93,4 85,92' fill='%23ffffff'/%3E%3C/svg%3E\");background-size:100% 100%;background-repeat:no-repeat;transform-origin:0% 52%;transform:scaleX(0.06);opacity:0;transition:transform .14s cubic-bezier(0.34,1.38,0.64,1),opacity .07s ease}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_'])::after{content:'';position:absolute;inset:-9px 18px -9px -4px;z-index:2;pointer-events:none;background:#f00814;clip-path:polygon(0% 52%,93% 4%,85% 92%);mix-blend-mode:screen;transform-origin:0% 52%;transform:scaleX(0.06);opacity:0;transition:transform .14s cubic-bezier(0.34,1.38,0.64,1),opacity .07s ease}",
    "html.p3r-btn-fx[data-p3r-tri='a'] [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_'])::before{inset:-2px 16px -2px -2px;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpolygon points='0,96 21,12 100,46' fill='%23ff125a'/%3E%3Cpolygon points='0,56 100,6 79,88' fill='%23ffffff'/%3E%3C/svg%3E\");transform-origin:0% 56%}",
    "html.p3r-btn-fx[data-p3r-tri='a'] [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_'])::after{inset:-2px 16px -2px -2px;clip-path:polygon(0% 56%,100% 6%,79% 88%);transform-origin:0% 56%}",
    "html.p3r-btn-fx[data-p3r-tri='a'] [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']):is(:hover,:focus-visible,[class*='_selected']){transform:translateX(2px) scale(1.01) rotate(-0.6deg)!important}",
    "html.p3r-btn-fx[data-p3r-tri='c'] [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_'])::before{inset:-10px 18px -10px -4px;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cpolygon points='20,0 85,98 34,62' fill='%23ff2a7f'/%3E%3Cpolygon points='78,0 26,64 62,36' fill='%23ff2a7f'/%3E%3Cpolygon points='0,34 100,14 23,98' fill='%23ffffff'/%3E%3C/svg%3E\");transform-origin:0% 34%}",
    "html.p3r-btn-fx[data-p3r-tri='c'] [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_'])::after{inset:-10px 18px -10px -4px;clip-path:polygon(0% 34%,100% 14%,23% 98%);transform-origin:0% 34%}",
    "html.p3r-btn-fx[data-p3r-tri='c'] [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']):is(:hover,:focus-visible,[class*='_selected']){transform:translateX(2px) scale(1.015) rotate(-1.8deg)!important}",
    ".p3r-tri-row{display:flex;flex-direction:column;gap:5px;padding:4px 2px 6px}",
    ".p3r-tri-lbl{font-size:var(--p3r-text-meta);font-weight:700;color:#dbeafe}",
    ".p3r-tri-seg{display:flex;gap:2px;padding:2px;background:#070c1c;border:1.5px solid rgba(102,198,255,0.42);transform:skewX(-10deg)}",
    ".p3r-tri-btn{flex:1 1 33.33%;padding:4px 4px;border-radius:0;border:none;border-top:2px solid transparent;background:transparent;color:#cfe6ff;font-size:11px;font-weight:800;cursor:pointer;text-align:center;white-space:nowrap;transition:background .14s var(--p3r-ease-out),color .14s var(--p3r-ease-out),border-color .14s var(--p3r-ease-out)}",
    ".p3r-tri-btn>span{display:inline-block;transform:skewX(10deg)}",
    ".p3r-tri-btn:hover{color:#ffffff;background:rgba(60,242,255,0.12)}",
    ".p3r-tri-btn[aria-checked='true']{background:#ffffff;color:#061cc4;border-top-color:#ff175a;box-shadow:2px 2px 0 rgba(7,12,28,0.65)}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']) *{color:inherit!important;font-style:italic!important;text-shadow:inherit!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']) :is([class*='_time'],[class*='_meta']),html.p3r-btn-fx [class*='_sidebarCol'] [class*='_newSessionShortcut']{color:var(--p3r-sb-idle-sub,#8df5ff)!important;font-style:italic!important;font-weight:600!important;background:transparent!important;border:none!important;box-shadow:none!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']) kbd{background:rgba(60,242,255,0.14)!important;border:1px solid rgba(60,242,255,0.44)!important;color:#8df5ff!important;text-shadow:none!important;box-shadow:none!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_toggle'],[class*='_toggle '],[class*='_toggle_'],[class$='_searchButton'],[class*='_searchButton '],[class*='_searchButton_'],[class$='_iconButton'],[class*='_iconButton '],[class*='_iconButton_'],[class$='_panelUnpin'],[class*='_panelUnpin '],[class*='_panelUnpin_'],[class$='_brand'],[class*='_brand '],[class*='_brand_']){color:var(--p3r-sb-idle-color,#ffffff)!important;font-style:italic!important;border-radius:0!important}",
    "html.p3r-skin-on.p3r-btn-fx kbd{font-family:'Futura','Avenir Next Condensed','Helvetica Neue',sans-serif!important;font-weight:800!important;text-transform:uppercase}",
    "html.p3r-skin-on.p3r-btn-fx [data-p3r-en='1']{font-family:'Futura','Avenir Next Condensed','Helvetica Neue','Arial',sans-serif!important;font-weight:800!important;text-transform:uppercase!important;letter-spacing:.03em!important;font-style:normal!important;display:inline-block;transform:skewX(-12deg)}",
    "html.p3r-skin-on.p3r-btn-fx body[data-ds-dark-theme] [data-p3r-en='1'],html.p3r-skin-on.p3r-btn-fx [class*='_centerCol'] [data-p3r-en='1']:not([class*='_pageBody'] *):not([class*='_pageScroll'] *):not([data-dockkit-host] *):not([class*='_tabHost_'] *):not([class*='_float_'] *),html.p3r-skin-on.p3r-btn-fx [class*='_sidebarCol'] [data-p3r-en='1']{text-shadow:0 1px 2px rgba(2,10,48,0.52)}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']):is(:hover,:focus-visible,[aria-current='page'],[aria-expanded='true']),[class*='_panelEntryActive'] button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']),[class*='_footArea'] button:is([class$='_trigger'],[class*='_trigger '],[class*='_trigger_']):is(:hover,:focus-visible,[aria-expanded='true']),:is([class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_']):is(:hover,:focus-visible,[aria-selected='true'])){color:#061cc4!important;font-style:italic!important;font-weight:700!important;text-shadow:none!important;transform:translateX(3px)!important;z-index:3}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']):is(:hover,:focus-visible,[aria-current='page'],[aria-expanded='true']),[class*='_panelEntryActive'] button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']),[class*='_footArea'] button:is([class$='_trigger'],[class*='_trigger '],[class*='_trigger_']):is(:hover,:focus-visible,[aria-expanded='true']),:is([class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_']):is(:hover,:focus-visible,[aria-selected='true']))::after{opacity:1!important;transform:scaleX(1)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']):is(:hover,:focus-visible,[aria-current='page'],[aria-expanded='true']),[class*='_panelEntryActive'] button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']),[class*='_footArea'] button:is([class$='_trigger'],[class*='_trigger '],[class*='_trigger_']):is(:hover,:focus-visible,[aria-expanded='true']),:is([class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_']):is(:hover,:focus-visible,[aria-selected='true']))::before{opacity:0.86!important;transform:translate(3.5px,2.5px) scaleX(1)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']):is(:hover,:focus-visible,[aria-current='page'],[aria-expanded='true']),[class*='_panelEntryActive'] button:is([class$='_panelRow'],[class*='_panelRow '],[class*='_panelRow_']),[class*='_footArea'] button:is([class$='_trigger'],[class*='_trigger '],[class*='_trigger_']):is(:hover,:focus-visible,[aria-expanded='true']),:is([class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_']):is(:hover,:focus-visible,[aria-selected='true'])) *{color:#061cc4!important;font-weight:700!important;text-shadow:none!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']):is(:hover,:focus-visible,[class*='_selected']){color:#000000!important;font-style:italic!important;font-weight:900!important;text-shadow:none!important;transform:translateX(2px) scale(1.02) rotate(-2deg)!important;z-index:3}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']):is(:hover,:focus-visible,[class*='_selected'])::after,html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']):is(:hover,:focus-visible,[class*='_selected'])::before{opacity:1!important;transform:scaleX(1)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is([class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_']):is(:hover,:focus-visible,[class*='_selected']) *{color:#000000!important;font-style:italic!important;font-weight:900!important;text-shadow:none!important}",
    "html.p3r-skin-on.p3r-btn-fx :is(button,[role='button'],[role='tab'],[role='menuitem'],[role='option'],[class*='_sessionRow'],[class*='_projectRow'],[class*='_panelRow']):is(:hover,:focus-visible,[class*='_selected'],[aria-selected='true'],[aria-pressed='true'],[aria-current='page'],[aria-expanded='true'],[data-active='true'],[class*='_active'],[class*='_primary']) [data-p3r-en='1'],html.p3r-skin-on.p3r-btn-fx [data-p3r-en='1']:is(:hover,:focus-visible,[aria-selected='true'],[aria-pressed='true']){text-shadow:none!important;font-style:normal!important}",
    "html.p3r-skin-on.p3r-btn-fx [class*='_sidebarCol'] [data-p3r-en='1']{font-style:normal!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] :is(button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']),:is(button[class$='_panelRow'],button[class*='_panelRow '],button[class*='_panelRow_'],[class*='_footArea'] button[class$='_trigger'],[class*='_footArea'] button[class*='_trigger '],[class*='_footArea'] button[class*='_trigger_'],[class$='_projectRow'],[class*='_projectRow '],[class*='_projectRow_'],[class$='_sessionRow'],[class*='_sessionRow '],[class*='_sessionRow_'])):active{transform:translateX(2px) scale(0.98)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']):is(:hover,:focus-visible) [class*='_newSessionShortcut']{background:transparent!important;border:none!important;color:#061cc4!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:is([class$='_newSession'],[class*='_newSession '],[class*='_newSession_']):is(:hover,:focus-visible) kbd{background:rgba(6,28,196,0.10)!important;color:#061cc4!important;border:1px solid rgba(6,28,196,0.38)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] [class*='_panelRow'] [class*='_panelUnpin'],html.p3r-btn-fx [class*='_sidebarCol'] [class*='_projectRow'] [class*='_iconButton'],html.p3r-btn-fx [class*='_sidebarCol'] [class*='_sessionRow'] [class*='_iconButton']{background:transparent!important;box-shadow:none!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] [class*='_panelRow'] [class*='_panelUnpin']:hover,html.p3r-btn-fx [class*='_sidebarCol'] [class*='_projectRow'] [class*='_iconButton']:hover,html.p3r-btn-fx [class*='_sidebarCol'] [class*='_sessionRow'] [class*='_iconButton']:hover{background:rgba(6,28,196,0.12)!important;color:#061cc4!important;box-shadow:none!important}",
    "html.p3r-btn-fx [class*='_collapsed'] [class*='_newSession']{width:36px!important;height:36px!important;justify-content:center!important;padding:0!important;clip-path:none!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:not([class*='_newSession']):not([class*='_panelRow']):not([class*='_projectRow']):not([class*='_sessionRow']):not([class*='_brand']):not([class*='_trigger']):not([class*='_panelUnpin']):not([class*='_sessionRow'] *):not([class*='_projectRow'] *){background:transparent!important;background-color:transparent!important;border:1px solid transparent!important;border-radius:0!important;color:var(--p3r-sb-idle-color,#ffffff)!important;box-shadow:none!important;transition:background .12s ease,color .12s ease,border-color .12s ease,box-shadow .12s ease,transform .14s cubic-bezier(0.34,1.38,0.64,1)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:not([class*='_newSession']):not([class*='_panelRow']):not([class*='_projectRow']):not([class*='_sessionRow']):not([class*='_brand']):not([class*='_trigger']):not([class*='_panelUnpin']):not([class*='_sessionRow'] *):not([class*='_projectRow'] *) svg{color:currentColor!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] button:not([class*='_newSession']):not([class*='_panelRow']):not([class*='_projectRow']):not([class*='_sessionRow']):not([class*='_brand']):not([class*='_trigger']):not([class*='_panelUnpin']):not([class*='_sessionRow'] *):not([class*='_projectRow'] *):is(:hover,:focus-visible,[aria-pressed='true'],[aria-expanded='true']){background:#ffffff!important;background-color:#ffffff!important;color:#061cc4!important;border-color:#070c1c!important;border-radius:0!important;box-shadow:inset 0 2.5px 0 0 #ff175a,2px 2px 0 #070c1c!important;transform:scale(1.06)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] [class*='_brand']{overflow:visible!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] [class*='_brand']:hover{transform:translateX(2px) scale(1.02)!important;color:#ffffff!important;filter:drop-shadow(0 0 8px rgba(60,242,255,0.72))}",
    "html.p3r-skin-on [class*='_sidebarCol'] [class*='_brandMark'] svg{color:#ffffff!important;transform:skewX(-10deg) scale(1.05);filter:drop-shadow(2px 2px 0 #04136e) drop-shadow(0 0 8px rgba(60,242,255,0.48));transition:transform .16s ease,filter .16s ease}",
    "html.p3r-skin-on [class*='_sidebarCol'] [class*='_brandName']{overflow:visible!important;display:inline-flex!important;align-items:center!important}",
    "html.p3r-skin-on [class*='_sidebarCol'] [class*='_brandName']:has(>.p3r-brand-wordmark){font-size:0!important;color:transparent!important;text-shadow:none!important}",
    "html.p3r-skin-on [class*='_sidebarCol'] [class*='_brandName']>:not(.p3r-brand-wordmark),html.p3r-skin-on [class*='_sidebarCol'] [class*='_brandName'] [data-slot='sidebar.brand.name']{display:none!important}",
    "html:not(.p3r-skin-on) .p3r-brand-wordmark{display:none!important}",
    "html.p3r-skin-on .p3r-brand-wordmark{display:inline-flex;align-items:center;gap:6px;margin-left:2px;overflow:visible;line-height:1;user-select:none}",
    "html.p3r-skin-on .p3r-brand-ds{font-family:'Futura','Avenir Next Condensed','Helvetica Neue',sans-serif!important;font-weight:800!important;font-size:17px;letter-spacing:.02em;color:#ffffff!important;text-transform:uppercase;font-style:normal!important;display:inline-block;transform:skewX(-14deg) rotate(-2deg);text-shadow:0 2px 8px rgba(0,14,88,0.54)!important}",
    "html.p3r-skin-on .p3r-brand-har{position:relative;display:inline-flex;align-items:center;padding:1px 4px;margin-left:1px;overflow:visible}",
    "html.p3r-skin-on .p3r-brand-orb{position:absolute;left:10px;top:50%;width:24px;height:24px;margin-top:-12px;border-radius:50%;background:#0c8aff;box-shadow:0 0 10px rgba(60,242,255,0.58);z-index:0;pointer-events:none;transition:transform .16s ease,box-shadow .16s ease}",
    "html.p3r-skin-on [class*='_sidebarCol'] [class*='_brand']:hover .p3r-brand-orb{transform:scale(1.14);box-shadow:0 0 16px rgba(60,242,255,0.88)}",
    "html.p3r-skin-on .p3r-brand-har-txt{position:relative;z-index:1;font-family:'Futura','Avenir Next Condensed','Helvetica Neue',sans-serif!important;font-weight:800!important;font-size:12px;letter-spacing:.03em;color:#ffffff!important;text-transform:uppercase;font-style:normal!important;display:inline-block;transform:skewX(-14deg) rotate(-2deg) translateY(1px);text-shadow:0 2px 8px rgba(0,12,72,0.54)!important}",
    "html.p3r-btn-fx [class*='_sidebarCol'] [class*='_sectionHeader'] [class*='_sectionLabel']{letter-spacing:.10em;font-style:italic!important;font-weight:800!important;color:var(--p3r-sb-idle-sub,#8df5ff)!important;text-shadow:var(--p3r-sb-idle-shadow,0 1px 4px rgba(0,12,72,0.52))!important;text-transform:uppercase}",
    "html.p3r-btn-fx [class*='_folderActive']{color:#061cc4!important}",
    "html.p3r-btn-fx [role='menu'],html.p3r-btn-fx [role='listbox']{border:2px solid #070c1c!important;border-left:4px solid #3cf2ff!important;border-top:2px solid #ffffff!important;border-radius:0!important;background:linear-gradient(162deg,rgba(6,20,72,0.97) 0%,rgba(4,11,40,0.98) 100%)!important;color:#eaf6ff!important;box-shadow:6px 6px 0 rgba(7,12,28,0.88),0 18px 40px rgba(0,10,48,0.58)!important;backdrop-filter:blur(14px)!important;-webkit-backdrop-filter:blur(14px)!important;animation:p3rMenuPopIn .14s cubic-bezier(0.16,1,0.3,1)}",
    "html.p3r-btn-fx body[data-ds-dark-theme] [role='menu'],html.p3r-btn-fx body[data-ds-dark-theme] [role='listbox']{background:linear-gradient(162deg,rgba(6,20,72,0.98) 0%,rgba(4,11,40,0.99) 100%)!important;color:#eaf6ff!important;box-shadow:6px 6px 0 rgba(7,12,28,0.92),0 20px 44px rgba(0,10,48,0.64)!important}",
    "html.p3r-btn-fx [role='menu'][data-menu-material]>[aria-hidden='true']{background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
    "@keyframes p3rMenuPopIn{from{opacity:0;clip-path:inset(0 0 22% 0)}to{opacity:1;clip-path:inset(0 0 0 0)}}",
    "html.p3r-btn-fx [role='menu'] [role^='menuitem'],html.p3r-btn-fx [role='listbox'] [role='option']{position:relative;overflow:hidden;border-radius:0!important;color:#e2f0ff!important;font-weight:700;border:none!important;border-top:2px solid transparent!important}",
    "html.p3r-btn-fx [role='menu'] [role^='menuitem']:not([data-danger='true']):hover,html.p3r-btn-fx [role='menu'] [role^='menuitem']:not([data-danger='true']):focus-visible,html.p3r-btn-fx [role='menu'] [role^='menuitem'][data-highlighted]:not([data-danger='true']),html.p3r-btn-fx [role='listbox'] [role='option']:hover,html.p3r-btn-fx [role='listbox'] [role='option'][aria-selected='true']{background:#ffffff!important;color:#061cc4!important;border-top-color:#ff175a!important;clip-path:polygon(0 0,100% 0,calc(100% - 8px) 100%,0 100%);font-style:italic!important;transform:translateX(3px)}",
    "html.p3r-btn-fx [role='menu'] [role^='menuitem']:not([data-danger='true']):hover *,html.p3r-btn-fx [role='menu'] [role^='menuitem'][data-highlighted]:not([data-danger='true']) *,html.p3r-btn-fx [role='listbox'] [role='option']:hover *,html.p3r-btn-fx [role='listbox'] [role='option'][aria-selected='true'] *{color:#061cc4!important}",
    "html.p3r-btn-fx [role='menu'] [role='menuitemradio'][aria-checked='true'],html.p3r-btn-fx [role='menu'] [role='menuitemcheckbox'][aria-checked='true']{background:#3cf2ff!important;color:#070c1c!important;border-top-color:#ffffff!important;box-shadow:3px 2px 0 #070c1c!important}",
    "html.p3r-btn-fx [role='menu'] [role='menuitemradio'][aria-checked='true'] *,html.p3r-btn-fx [role='menu'] [role='menuitemcheckbox'][aria-checked='true'] *{color:#070c1c!important}",
    "html.p3r-btn-fx [role='menu'] [role^='menuitem'][data-danger='true']{color:#ff8aa4!important}",
    "html.p3r-btn-fx [role='menu'] [role^='menuitem'][data-danger='true']:hover,html.p3r-btn-fx [role='menu'] [role^='menuitem'][data-danger='true']:focus-visible{background:#e6193c!important;color:#ffffff!important;box-shadow:3px 2px 0 #070c1c!important;transform:translateX(3px)}",
    "html.p3r-btn-fx [role='menu'] [role^='menuitem']:active,html.p3r-btn-fx [role='listbox'] [role='option']:active{transform:translateX(2px) scale(0.97)!important}",
    "html.p3r-btn-fx [role='menu'] [role='separator']{background:rgba(60,242,255,0.28)!important}",
    "#p3r-fx-layer{position:fixed;inset:0;z-index:2147483400;pointer-events:none;overflow:hidden;-webkit-app-region:initial!important;app-region:initial!important}",
    "#p3r-fx-layer *{-webkit-app-region:initial!important;app-region:initial!important}",
    ".p3r-burst{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none}",
    ".p3r-burst-ring{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border:2px solid #3cf2ff;transform:skewX(-12deg) rotate(45deg) scale(0.32);animation:p3rRingOut .28s cubic-bezier(0.16,1,0.3,1) forwards}",
    ".p3r-burst-slash{position:absolute;left:-26px;top:-1.5px;width:52px;height:3px;background:linear-gradient(90deg,transparent 0%,#3cf2ff 24%,#ffffff 52%,#ff175a 78%,transparent 100%);transform:rotate(-18deg) scaleX(0.2);animation:p3rSlashCut .22s cubic-bezier(0.16,1,0.3,1) forwards}",
    ".p3r-burst-shard{position:absolute;left:0;top:0;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;background:#3cf2ff;clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%);animation:p3rShardFly .30s cubic-bezier(0.16,1,0.3,1) forwards}",
    ".p3r-burst-shard.alt{background:#ffffff;width:5px;height:9px;clip-path:polygon(50% 0%,100% 35%,45% 100%,0% 30%)}",
    ".p3r-burst-shard.sp{background:#f4e818;width:5px;height:5px;clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%)}",
    "@keyframes p3rRingOut{0%{opacity:1;transform:skewX(-12deg) rotate(45deg) scale(0.32)}100%{opacity:0;transform:skewX(-12deg) rotate(45deg) scale(1.85)}}",
    "@keyframes p3rSlashCut{0%{opacity:1;transform:rotate(-18deg) scaleX(0.2)}55%{opacity:1;transform:rotate(-18deg) scaleX(1.18)}100%{opacity:0;transform:rotate(-18deg) scaleX(1.42)}}",
    "@keyframes p3rShardFly{0%{opacity:1;transform:translate(0,0) rotate(0deg) scale(1)}100%{opacity:0;transform:translate(var(--tx,22px),var(--ty,-18px)) rotate(var(--rot,90deg)) scale(0.15)}}",
    "#p3r-effort-canvas{position:fixed;left:0;top:0;z-index:2147483450;pointer-events:none;visibility:hidden;-webkit-app-region:initial!important;app-region:initial!important}",
    "#p3r-effort-float{position:fixed;left:0;top:0;z-index:2147483420;min-width:258px;max-width:340px;padding:10px 14px 11px;background:linear-gradient(156deg,rgba(6,20,76,0.97) 0%,rgba(4,10,36,0.99) 100%);border:2px solid #070c1c;border-top:2.5px solid #3cf2ff;border-left:4px solid #ffffff;box-shadow:6px 6px 0 rgba(7,12,28,0.92),0 18px 40px rgba(0,10,56,0.62);color:#eef6ff;opacity:0;visibility:hidden;transform:translate3d(0,8px,0) scale(0.95);pointer-events:none;contain:layout style;transition:opacity .12s ease,transform .14s cubic-bezier(0.16,1,0.3,1),border-top-color .14s ease;-webkit-app-region:initial!important;app-region:initial!important}",
    "#p3r-effort-float::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:#ff175a;opacity:0;pointer-events:none;transition:opacity .12s ease}",
    "#p3r-effort-float.open{opacity:1;visibility:visible;transform:translate3d(0,0,0) scale(1);pointer-events:auto}",
    "#p3r-effort-float[data-tier='0']{border-top-color:#8df5ff}",
    "#p3r-effort-float[data-tier='1']{border-top-color:#3cf2ff}",
    "#p3r-effort-float[data-tier='2']{border-top-color:#f4e818}",
    "#p3r-effort-float[data-tier='3']{border-top-color:#ffffff}",
    "#p3r-effort-float[data-tier='3']::before{opacity:1}",
    "html.p3r-skin-on.p3r-btn-fx [role='menu'][data-p3r-effort-pane='1']{min-width:268px!important;padding:5px!important}",
    "html.p3r-skin-on.p3r-btn-fx [role='menu'][data-p3r-effort-pane='1'] [class*='_groups']{position:relative!important;height:0!important;min-height:0!important;max-height:0!important;padding:0!important;margin:0!important;overflow:hidden!important}",
    "html.p3r-skin-on.p3r-btn-fx [role='menu'][data-p3r-effort-pane='1'] [role='menuitemradio']{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important;pointer-events:none!important}",
    ".p3r-effort-rail{position:relative;display:flex;flex-direction:column;gap:7px;user-select:none;-webkit-user-select:none;contain:layout style;font-family:var(--p3r-font-display)}",
    ".p3r-effort-rail.p3r-er-inline{padding:9px 11px 10px;margin:0;background:linear-gradient(152deg,rgba(4,14,56,0.94) 0%,rgba(6,24,96,0.90) 100%);border:1.5px solid rgba(60,242,255,0.44);border-left:3.5px solid #3cf2ff}",
    ".p3r-effort-rail.p3r-er-inline::before{content:'';position:absolute;left:0;right:0;top:0;height:2px;background:#ff175a;opacity:0;pointer-events:none;transition:opacity .12s var(--p3r-ease-out)}",
    ".p3r-effort-rail.p3r-er-inline[data-tier='0']{border-left-color:#8df5ff}",
    ".p3r-effort-rail.p3r-er-inline[data-tier='2']{border-left-color:#f4e818}",
    ".p3r-effort-rail.p3r-er-inline[data-tier='3']{border-left-color:#ffffff}",
    ".p3r-effort-rail.p3r-er-inline[data-tier='3']::before{opacity:1}",
    ".p3r-er-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:var(--p3r-text-meta);font-weight:900;letter-spacing:.07em;text-transform:uppercase;color:#8df5ff;font-style:italic}",
    ".p3r-er-badge{display:inline-flex;align-items:center;padding:1px 8px;background:#070c1c;border:1px solid #3cf2ff;color:#3cf2ff;font-size:var(--p3r-text-meta);font-weight:900;letter-spacing:.05em;transform:skewX(-12deg);transition:background .12s var(--p3r-ease-out),color .12s var(--p3r-ease-out),border-color .12s var(--p3r-ease-out)}",
    ".p3r-er-badge>span{display:inline-block;transform:skewX(12deg)}",
    ".p3r-effort-rail[data-tier='0'] .p3r-er-badge{border-color:#8df5ff;color:#8df5ff}",
    ".p3r-effort-rail[data-tier='2'] .p3r-er-badge{border-color:#f4e818;color:#f4e818}",
    ".p3r-effort-rail[data-tier='3'] .p3r-er-badge{background:#ffffff;border-color:#070c1c;color:#061cc4;box-shadow:inset 0 2px 0 #ff175a,2px 2px 0 #070c1c}",
    ".p3r-er-track-hit{position:relative;height:30px;display:flex;align-items:center;cursor:ew-resize;touch-action:none;padding:0 8px;outline:none}",
    ".p3r-er-track-hit:focus-visible{outline:2px solid #3cf2ff;outline-offset:2px}",
    ".p3r-er-track{position:relative;width:100%;height:8px;background:#070c1c;border:1px solid rgba(102,198,255,0.46);transform:skewX(-14deg);overflow:visible}",
    ".p3r-er-fill{position:absolute;inset:0;transform-origin:left center;transform:scaleX(0);will-change:transform;background:linear-gradient(90deg,#0628d8 0%,#3cf2ff 100%);transition:transform .16s var(--p3r-ease-snap)}",
    ".p3r-effort-rail[data-tier='0'] .p3r-er-fill{background:linear-gradient(90deg,#0c4a9c 0%,#8df5ff 100%)}",
    ".p3r-effort-rail[data-tier='2'] .p3r-er-fill{background:linear-gradient(90deg,#0628d8 0%,#3cf2ff 48%,#f4e818 100%)}",
    ".p3r-effort-rail[data-tier='3'] .p3r-er-fill{background:linear-gradient(90deg,#3cf2ff 0%,#f4e818 62%,#ffffff 88%,#ff175a 100%)}",
    ".p3r-er-ticks{position:absolute;inset:0;pointer-events:none}",
    ".p3r-er-tick{position:absolute;top:50%;width:5px;height:12px;margin:-6px 0 0 -2.5px;background:rgba(141,245,255,0.34);border:1px solid #070c1c}",
    ".p3r-er-tick.passed{background:#3cf2ff}",
    ".p3r-er-tick.active{background:#ffffff}",
    ".p3r-er-thumb{position:absolute;top:50%;left:0;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;background:#3cf2ff;border:2px solid #070c1c;will-change:transform;transform:translate3d(0,0,0) skewX(14deg) rotate(45deg);pointer-events:none;transition:transform .16s var(--p3r-ease-snap)}",
    ".p3r-effort-rail.p3r-er-dragging .p3r-er-fill,.p3r-effort-rail.p3r-er-dragging .p3r-er-thumb{transition:none!important}",
    ".p3r-effort-rail[data-tier='0'] .p3r-er-thumb{background:#8df5ff}",
    ".p3r-effort-rail[data-tier='2'] .p3r-er-thumb{background:#f4e818}",
    ".p3r-effort-rail[data-tier='3'] .p3r-er-thumb{background:#ffffff;border-color:#ff175a}",
    ".p3r-er-labels{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 2px}",
    ".p3r-er-lbl{flex:1 1 0;text-align:center;font-size:var(--p3r-text-meta);font-weight:800;font-style:italic;color:rgba(216,236,255,0.78);cursor:pointer;padding:2px 2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .12s var(--p3r-ease-out)}",
    ".p3r-er-lbl:first-child{text-align:left}",
    ".p3r-er-lbl:last-child{text-align:right}",
    ".p3r-er-lbl.active{color:#ffffff}",
    ".p3r-effort-rail[data-tier='2'] .p3r-er-lbl.active{color:#f4e818}",
    "@media (prefers-reduced-motion:reduce){.p3r-burst,#p3r-effort-canvas{display:none!important}.p3r-effort-pulse,html.p3r-streaming [data-p3r-bubble='assistant']::after,html.p3r-streaming #p3r-dsh-pill .p3r-mk-hp,html.p3r-streaming #p3r-dsh-pill .p3r-mk-sp,html.p3r-streaming .p3r-moon-disc,#p3r-dsh-card,#p3r-bg-preview-modal,#p3r-bg-preview-dialog,[role='menu'],[role='listbox']{animation:none!important}#p3r-dsh-stage,#p3r-dsh-watermark,#p3r-dsh-dock,#p3r-dsh-dock *,#p3r-dsh-dock *::before,#p3r-dsh-dock *::after,#p3r-bg-preview-modal,#p3r-bg-preview-modal *,#p3r-dsh-moon,#p3r-dsh-moon *,#p3r-dsh-wallet,#p3r-dsh-wallet *,#p3r-effort-float,.p3r-effort-rail *,html.p3r-btn-fx *,html.p3r-btn-fx *::before,html.p3r-btn-fx *::after{transition-duration:0.01ms!important}}"
  ].join("");

  function ensureStyles() {
    if (document.getElementById("p3r-dsh-skin-css")) return;
    var style = document.createElement("style");
    style.id = "p3r-dsh-skin-css";
    style.textContent = CSS_TEXT;
    (document.head || document.documentElement).appendChild(style);
  }

  /* ========================================================================
     BACKDROP ENGINE: BUILT-IN P3R VIDEO + CUSTOM LOCAL IMAGE / VIDEO (IDB)
     videoPhase: "idle" | "booting" | "intro" | "loop" | "custom"
     ======================================================================== */
  var BACKDROP_DB_NAME = "p3r_dsh_backdrop_v1";
  var BACKDROP_DB_STORE = "media";
  var introVid = null;
  var loopVid = null;
  var bgImg = null;
  var videoPhase = "idle";
  var hostHasIntro = null;
  var introGen = 0;
  var introWatchdog = 0;
  var introMetaHandler = null;
  var blobPromises = {};
  var blobUrls = {};
  var videoListenersBound = false;
  var backdropDbPromise = null;
  var backdropSyncGen = 0;
  var mediaPickGen = 0;
  var bgStatusKey = "";
  var bgStatusTone = "info";
  var customMedia = {
    image: { url: null, name: "", hydrated: false },
    video: { url: null, name: "", hydrated: false },
  };

  function normalizeBgTransform(raw) {
    var x = raw && typeof raw.x === "number" && isFinite(raw.x) ? raw.x : 0;
    var y = raw && typeof raw.y === "number" && isFinite(raw.y) ? raw.y : 0;
    var scale = raw && typeof raw.scale === "number" && isFinite(raw.scale) ? raw.scale : 1;
    return {
      x: Math.round(Math.max(-150, Math.min(150, x)) * 10) / 10,
      y: Math.round(Math.max(-150, Math.min(150, y)) * 10) / 10,
      scale: Math.round(Math.max(0.3, Math.min(3.0, scale)) * 100) / 100,
    };
  }

  function getBgTransform(kind) {
    var k = kind === "image" ? "image" : "video";
    if (!cfg.bgTransform || typeof cfg.bgTransform !== "object") {
      cfg.bgTransform = { image: { x: 0, y: 0, scale: 1 }, video: { x: 0, y: 0, scale: 1 } };
    }
    return normalizeBgTransform(cfg.bgTransform[k]);
  }

  function setBgTransform(kind, next) {
    var k = kind === "image" ? "image" : "video";
    if (!cfg.bgTransform || typeof cfg.bgTransform !== "object") {
      cfg.bgTransform = { image: { x: 0, y: 0, scale: 1 }, video: { x: 0, y: 0, scale: 1 } };
    }
    cfg.bgTransform[k] = normalizeBgTransform(next);
  }

  function computeMediaLayoutStyle(mediaW, mediaH, boxW, boxH, transform, isBuiltIn) {
    var t = normalizeBgTransform(transform);
    var coverW = 100;
    var coverH = 100;
    if (mediaW > 0 && mediaH > 0 && boxW > 0 && boxH > 0) {
      var mediaAR = mediaW / mediaH;
      var boxAR = boxW / boxH;
      if (mediaAR > boxAR) {
        coverW = (mediaAR / boxAR) * 100;
        coverH = 100;
      } else {
        coverW = 100;
        coverH = (boxAR / mediaAR) * 100;
      }
    }
    var anchorX = isBuiltIn ? 0 : 50;
    var anchorY = 50;
    return {
      coverW: coverW,
      coverH: coverH,
      width: coverW.toFixed(3) + "%",
      height: coverH.toFixed(3) + "%",
      left: (anchorX + t.x).toFixed(3) + "%",
      top: (anchorY + t.y).toFixed(3) + "%",
      transformOrigin: anchorX + "% " + anchorY + "%",
      transform: "translate3d(" + (-anchorX) + "%, " + (-anchorY) + "%, 0) scale(" + t.scale.toFixed(3) + ")",
    };
  }

  function applyMediaLayout(el, mediaW, mediaH, boxW, boxH, transform, isBuiltIn) {
    if (!el || !el.style) return null;
    var lay = computeMediaLayoutStyle(mediaW, mediaH, boxW, boxH, transform, isBuiltIn);
    el.style.width = lay.width;
    el.style.height = lay.height;
    el.style.left = lay.left;
    el.style.top = lay.top;
    el.style.transformOrigin = lay.transformOrigin;
    el.style.transform = lay.transform;
    return lay;
  }

  function applyStageBackdropTransform() {
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    if (bgImg) {
      var isCustomImg = Boolean(customMedia.image.url);
      applyMediaLayout(bgImg, bgImg.naturalWidth || 0, bgImg.naturalHeight || 0, vw, vh, getBgTransform("image"), !isCustomImg);
    }
    if (loopVid) {
      var isCustomVid = Boolean(customMedia.video.url);
      applyMediaLayout(loopVid, loopVid.videoWidth || 0, loopVid.videoHeight || 0, vw, vh, getBgTransform("video"), !isCustomVid);
    }
    if (introVid) {
      applyMediaLayout(introVid, introVid.videoWidth || 0, introVid.videoHeight || 0, vw, vh, getBgTransform("video"), true);
    }
  }

  function validateBackdropFile(kind, file) {
    var errKey = kind === "image" ? "bgErrUnsupportedImage" : "bgErrUnsupportedVideo";
    if (!file || typeof file !== "object") return { ok: false, errorKey: errKey };
    var type = String(file.type || "").trim().toLowerCase();
    var name = String(file.name || "").trim();
    if (kind === "image") {
      if (/svg/i.test(type) || /\.svgz?$/i.test(name)) return { ok: false, errorKey: errKey };
      if ((type && /^image\//i.test(type)) || (!type && /\.(png|jpe?g|jfif|webp|gif|avif|bmp)$/i.test(name))) {
        return { ok: true, errorKey: "" };
      }
      return { ok: false, errorKey: errKey };
    }
    if ((type && /^video\//i.test(type)) || (!type && /\.(mp4|webm|ogg|ogv|mov|m4v)$/i.test(name))) {
      return { ok: true, errorKey: "" };
    }
    return { ok: false, errorKey: errKey };
  }

  function openBackdropDb() {
    if (typeof indexedDB === "undefined" || !indexedDB) return Promise.resolve(null);
    if (!backdropDbPromise) {
      backdropDbPromise = new Promise(function (resolve) {
        try {
          var req = indexedDB.open(BACKDROP_DB_NAME, 1);
          req.onupgradeneeded = function () {
            var db = req.result;
            if (db && !db.objectStoreNames.contains(BACKDROP_DB_STORE)) {
              db.createObjectStore(BACKDROP_DB_STORE);
            }
          };
          req.onsuccess = function () {
            var db = req.result;
            if (db) {
              db.onclose = function () { backdropDbPromise = null; };
              db.onversionchange = function () {
                try { db.close(); } catch (e) {}
                backdropDbPromise = null;
              };
            }
            resolve(db || null);
          };
          req.onerror = function () {
            backdropDbPromise = null;
            resolve(null);
          };
        } catch (e) {
          backdropDbPromise = null;
          resolve(null);
        }
      });
    }
    return backdropDbPromise;
  }

  function idbGetBackdrop(kind) {
    return openBackdropDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(BACKDROP_DB_STORE, "readonly");
          var req = tx.objectStore(BACKDROP_DB_STORE).get(kind);
          req.onsuccess = function () { resolve(req.result || null); };
          req.onerror = function () { resolve(null); };
        } catch (e) {
          resolve(null);
        }
      });
    });
  }

  function idbPutBackdrop(kind, record) {
    return openBackdropDb().then(function (db) {
      if (!db) return { ok: false, error: "unavailable" };
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(BACKDROP_DB_STORE, "readwrite");
          tx.objectStore(BACKDROP_DB_STORE).put(record, kind);
          tx.oncomplete = function () { resolve({ ok: true, error: "" }); };
          tx.onerror = function () { resolve({ ok: false, error: (tx.error && tx.error.name) || "write_error" }); };
          tx.onabort = function () { resolve({ ok: false, error: (tx.error && tx.error.name) || "aborted" }); };
        } catch (e) {
          resolve({ ok: false, error: (e && e.name) || "exception" });
        }
      });
    });
  }

  function idbDeleteBackdrop(kind) {
    return openBackdropDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(BACKDROP_DB_STORE, "readwrite");
          tx.objectStore(BACKDROP_DB_STORE).delete(kind);
          tx.oncomplete = function () { resolve(true); };
          tx.onerror = function () { resolve(false); };
          tx.onabort = function () { resolve(false); };
        } catch (e) {
          resolve(false);
        }
      });
    });
  }

  function revokeCustomMedia(kind) {
    var slot = customMedia[kind];
    if (!slot) return;
    if (slot.url) {
      try { URL.revokeObjectURL(slot.url); } catch (e) {}
      slot.url = null;
    }
    slot.name = "";
  }

  function setCustomMedia(kind, url, name) {
    var slot = customMedia[kind];
    if (!slot) return;
    if (slot.url && slot.url !== url) {
      try { URL.revokeObjectURL(slot.url); } catch (e) {}
    }
    slot.url = url;
    slot.name = name || "";
    slot.hydrated = true;
  }

  function getCustomMediaName(kind) {
    var slot = customMedia[kind];
    if (slot && slot.name) return slot.name;
    return kind === "image" ? cfg.bgCustomImageName : cfg.bgCustomVideoName;
  }

  function hasCustomBackdrop(kind) {
    return Boolean((customMedia[kind] && customMedia[kind].url) || getCustomMediaName(kind));
  }

  function notifyBackdropControls() {
    if (typeof syncBackdropControlsUi === "function") syncBackdropControlsUi();
  }

  function setBgStatus(key, tone) {
    bgStatusKey = key || "";
    bgStatusTone = tone || "info";
    notifyBackdropControls();
  }

  function probeCustomBackdrop(kind, objUrl) {
    return new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () { finish(false); }, 8000);
      var probe = null;
      function finish(ok) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (probe && kind === "video") {
          probe.onloadeddata = null;
          probe.onloadedmetadata = null;
          probe.onerror = null;
          try {
            probe.removeAttribute("src");
            probe.load();
          } catch (e) {}
        }
        resolve(Boolean(ok));
      }
      if (kind === "image") {
        probe = new Image();
        probe.onload = function () { finish((probe.naturalWidth || 0) > 0); };
        probe.onerror = function () { finish(false); };
        probe.src = objUrl;
        return;
      }
      probe = document.createElement("video");
      probe.muted = true;
      probe.playsInline = true;
      probe.preload = "auto";
      probe.onloadeddata = function () { finish((probe.videoWidth || 0) > 0); };
      probe.onloadedmetadata = function () {
        if ((probe.videoWidth || 0) > 0 && probe.readyState >= 2) finish(true);
      };
      probe.onerror = function () { finish(false); };
      probe.src = objUrl;
      try { probe.load(); } catch (e) {}
    });
  }

  function hydrateCustomMedia(kind) {
    var slot = customMedia[kind];
    if (!slot) return Promise.resolve(false);
    if (slot.url) return Promise.resolve(true);
    if (slot.hydrated) return Promise.resolve(false);
    return idbGetBackdrop(kind).then(function (rec) {
      if (slot.url) return true;
      slot.hydrated = true;
      if (rec && rec.blob) {
        var objUrl = URL.createObjectURL(rec.blob);
        var recName = String(rec.name || getCustomMediaName(kind) || (kind === "image" ? "wallpaper" : "video")).slice(0, 260);
        setCustomMedia(kind, objUrl, recName);
        if (kind === "image" && !cfg.bgCustomImageName) {
          cfg.bgCustomImageName = recName;
          saveCfg();
        } else if (kind === "video" && !cfg.bgCustomVideoName) {
          cfg.bgCustomVideoName = recName;
          saveCfg();
        }
        return true;
      }
      if (kind === "image" && cfg.bgCustomImageName) {
        cfg.bgCustomImageName = "";
        saveCfg();
      } else if (kind === "video" && cfg.bgCustomVideoName) {
        cfg.bgCustomVideoName = "";
        saveCfg();
      }
      return false;
    });
  }

  function resolveVideoSrc(url) {
    if (blobUrls[url]) return Promise.resolve(blobUrls[url]);
    if (!blobPromises[url]) {
      blobPromises[url] = fetch(url, { cache: "force-cache" })
        .then(function (res) {
          if (!res.ok) throw new Error("video status " + res.status);
          return res.blob();
        })
        .then(function (blob) {
          var objUrl = URL.createObjectURL(blob);
          blobUrls[url] = objUrl;
          return objUrl;
        })
        .catch(function () {
          delete blobPromises[url];
          return url;
        });
    }
    return blobPromises[url];
  }

  function assignDirectVideoSrc(vid, resolved) {
    if (!vid || !resolved) return;
    if (vid.getAttribute("data-p3r-resolved-src") !== resolved) {
      vid.setAttribute("data-p3r-resolved-src", resolved);
      vid.src = resolved;
      try { vid.load(); } catch (e) {}
    }
  }

  function assignVideoSrc(vid, url, onReady) {
    if (!vid) return;
    resolveVideoSrc(url).then(function (resolved) {
      if (!vid) return;
      assignDirectVideoSrc(vid, resolved);
      if (typeof onReady === "function") onReady(vid);
    });
  }

  function safePlay(vid) {
    if (!vid) return;
    try {
      var p = vid.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) {}
  }

  function clearIntroHooks() {
    if (introWatchdog) {
      clearTimeout(introWatchdog);
      introWatchdog = 0;
    }
    if (introVid && introMetaHandler) {
      introVid.removeEventListener("loadedmetadata", introMetaHandler);
      introMetaHandler = null;
    }
  }

  function applyImageToStage(url, isCustom) {
    if (!bgImg || !url) return;
    bgImg.classList.toggle("p3r-custom-media", Boolean(isCustom));
    if (bgImg.getAttribute("data-p3r-img-src") !== url) {
      bgImg.setAttribute("data-p3r-img-src", url);
      bgImg.src = url;
    }
    bgImg.style.display = "block";
    applyStageBackdropTransform();
  }

  function ensureVideoListeners() {
    if (videoListenersBound || !introVid || !loopVid) return;
    videoListenersBound = true;
    introVid.addEventListener("loadedmetadata", function () {
      applyStageBackdropTransform();
    });
    introVid.addEventListener("ended", function () {
      if (videoPhase === "intro") switchToLoop(false);
    });
    introVid.addEventListener("timeupdate", function () {
      if (videoPhase !== "intro" || !isFinite(introVid.duration) || introVid.duration <= 0) return;
      if (introVid.duration - introVid.currentTime <= 0.045) {
        switchToLoop(false);
      }
    });
    introVid.addEventListener("error", function () {
      hostHasIntro = false;
      if (videoPhase === "intro") switchToLoop(true, true);
    });
    loopVid.addEventListener("loadedmetadata", function () {
      applyStageBackdropTransform();
    });
    loopVid.addEventListener("error", function () {
      if (videoPhase !== "custom") return;
      revokeCustomMedia("video");
      customMedia.video.hydrated = true;
      cfg.bgCustomVideoName = "";
      setBgTransform("video", { x: 0, y: 0, scale: 1 });
      saveCfg();
      idbDeleteBackdrop("video");
      setBgStatus("bgErrDecode", "error");
      syncBackdropState();
    });
    if (bgImg) {
      bgImg.addEventListener("load", function () {
        applyStageBackdropTransform();
      });
      bgImg.addEventListener("error", function () {
        var curSrc = bgImg.getAttribute("data-p3r-img-src") || bgImg.src || "";
        if (customMedia.image.url && curSrc === customMedia.image.url) {
          revokeCustomMedia("image");
          customMedia.image.hydrated = true;
          cfg.bgCustomImageName = "";
          setBgTransform("image", { x: 0, y: 0, scale: 1 });
          saveCfg();
          idbDeleteBackdrop("image");
          setBgStatus("bgErrDecode", "error");
          if (cfg.enabled && cfg.bgType === "image") {
            applyImageToStage(DEFAULT_IMG_URL, false);
          }
          return;
        }
        if (curSrc === DEFAULT_IMG_URL) {
          bgImg.style.display = "none";
        }
      });
    }
    window.addEventListener("pagehide", function () {
      for (var k in blobUrls) {
        if (Object.prototype.hasOwnProperty.call(blobUrls, k)) {
          try { URL.revokeObjectURL(blobUrls[k]); } catch (e) {}
        }
      }
      blobUrls = {};
      blobPromises = {};
      revokeCustomMedia("image");
      revokeCustomMedia("video");
    });
  }

  function switchToLoop(immediate, restartLoop) {
    if (cfg.bgType !== "video" || customMedia.video.url) return;
    if (videoPhase === "loop" && !restartLoop) return;
    videoPhase = "loop";
    introGen++;
    clearIntroHooks();
    if (!loopVid) return;
    loopVid.classList.remove("p3r-custom-media");
    loopVid.style.display = "block";

    assignVideoSrc(loopVid, LOOP_URL, function () {
      if (!loopVid || videoPhase !== "loop" || cfg.bgType !== "video") return;
      try {
        if (restartLoop || (Math.abs((loopVid.currentTime || 0) - 0) > 0.12 && loopVid.paused)) {
          loopVid.currentTime = 0;
        }
      } catch (e) {}
      if (cfg.enabled) safePlay(loopVid);
    });

    function hideIntro() {
      if (!introVid || videoPhase !== "loop") return;
      if (immediate) {
        introVid.style.display = "none";
        try { introVid.pause(); } catch (e) {}
        return;
      }
      introVid.style.opacity = "0";
      var gen = introGen;
      setTimeout(function () {
        if (!introVid || videoPhase !== "loop" || gen !== introGen) return;
        introVid.style.display = "none";
        try { introVid.pause(); } catch (e) {}
      }, 280);
    }

    if (immediate) {
      hideIntro();
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(hideIntro);
      });
    }
  }

  function playIntroSequence() {
    if (!introVid || !loopVid || cfg.bgType !== "video") return;
    if (customMedia.video.url) {
      try { loopVid.currentTime = 0; } catch (e) {}
      if (cfg.enabled) safePlay(loopVid);
      return;
    }
    if (cfg.bgCustomVideoName && !customMedia.video.hydrated) {
      syncBackdropState();
      return;
    }
    ensureVideoListeners();
    // Host reported no intro clip (or previous load failed): restart loop cleanly without 404 or flash.
    if (hostHasIntro === false) {
      switchToLoop(true, true);
      return;
    }

    var gen = ++introGen;
    videoPhase = "intro";
    clearIntroHooks();

    try { loopVid.pause(); } catch (e) {}
    try { loopVid.currentTime = 0; } catch (e) {}

    introVid.style.display = "block";
    introVid.style.opacity = "1";

    function startAtDive() {
      introMetaHandler = null;
      if (gen !== introGen || videoPhase !== "intro") return;
      try {
        if (isFinite(introVid.duration) && introVid.duration > INTRO_START_SEC + 0.5) {
          introVid.currentTime = INTRO_START_SEC;
        } else {
          introVid.currentTime = 0;
        }
      } catch (e) {}
      if (cfg.enabled) safePlay(introVid);
    }

    assignVideoSrc(introVid, INTRO_URL, function () {
      if (gen !== introGen || videoPhase !== "intro") return;
      if (introVid.error) {
        hostHasIntro = false;
        switchToLoop(true, true);
      } else if (introVid.readyState >= 1) {
        startAtDive();
      } else {
        introMetaHandler = startAtDive;
        introVid.addEventListener("loadedmetadata", startAtDive, { once: true });
      }
    });

    // Safety fallback if video stalls or fails on slow disks
    introWatchdog = setTimeout(function () {
      if (gen === introGen && videoPhase === "intro") switchToLoop(false);
    }, 8500);
  }

  // Started lazily the first time built-in video backdrop is active, so disabled
  // or static-image/custom-video modes never download the default videos into memory.
  function initVideoLifecycle() {
    if (videoPhase !== "idle" || !loopVid || !introVid || cfg.bgType !== "video") return;
    ensureVideoListeners();
    videoPhase = "booting";

    assignVideoSrc(loopVid, LOOP_URL, function () {
      if (videoPhase === "loop" && cfg.enabled && cfg.bgType === "video" && loopVid && loopVid.paused) {
        safePlay(loopVid);
      }
    });

    var bootGen = introGen;
    fetch(BOOT_URL, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("boot-state failed");
        return res.json();
      })
      .then(function (data) {
        if (data && typeof data.hasIntro === "boolean") {
          hostHasIntro = data.hasIntro;
        }
        if (bootGen !== introGen || videoPhase !== "booting" || cfg.bgType !== "video") return;
        var played = Boolean(data && data.introPlayed);
        if (hostHasIntro === false) {
          // Host reports no intro clip installed: skip the doomed request.
          switchToLoop(true);
        } else if (!played) {
          fetch(BOOT_URL, { method: "POST", cache: "no-store" }).catch(function () {});
          try {
            if (data && data.bootId) sessionStorage.setItem("p3r_dsh_boot_id", data.bootId);
          } catch (e) {}
          playIntroSequence();
        } else {
          switchToLoop(true);
        }
      })
      .catch(function () {
        if (bootGen !== introGen || videoPhase !== "booting" || cfg.bgType !== "video") return;
        // Fallback when opened without host route
        var seen = false;
        try { seen = sessionStorage.getItem("p3r_dsh_intro_seen") === "1"; } catch (e) {}
        if (!seen) {
          try { sessionStorage.setItem("p3r_dsh_intro_seen", "1"); } catch (e) {}
          playIntroSequence();
        } else {
          switchToLoop(true);
        }
      });
  }

  function applyCustomVideoToStage() {
    if (!loopVid || !customMedia.video.url) return;
    ensureVideoListeners();
    introGen++;
    clearIntroHooks();
    if (introVid) {
      introVid.style.display = "none";
      try { introVid.pause(); } catch (e) {}
    }
    if (bgImg) bgImg.style.display = "none";
    videoPhase = "custom";
    loopVid.classList.add("p3r-custom-media");
    loopVid.style.display = "block";
    assignDirectVideoSrc(loopVid, customMedia.video.url);
    applyStageBackdropTransform();
    if (cfg.enabled) safePlay(loopVid);
  }

  function activateBuiltInVideo() {
    if (!loopVid || !introVid) return;
    ensureVideoListeners();
    if (bgImg) bgImg.style.display = "none";
    loopVid.classList.remove("p3r-custom-media");
    loopVid.style.display = "block";
    applyStageBackdropTransform();
    if (videoPhase === "idle") {
      initVideoLifecycle();
    } else if (videoPhase === "custom") {
      switchToLoop(true, true);
    } else if (videoPhase === "loop") {
      assignVideoSrc(loopVid, LOOP_URL, function () {
        if (videoPhase === "loop" && cfg.enabled && cfg.bgType === "video" && loopVid && loopVid.paused) {
          safePlay(loopVid);
        }
      });
    } else if (videoPhase === "intro") {
      introVid.style.display = "block";
      if (introVid.paused) safePlay(introVid);
    }
  }

  function syncBackdropState() {
    var gen = ++backdropSyncGen;
    notifyBackdropControls();
    if (!cfg.enabled) {
      if (introVid && !introVid.paused) try { introVid.pause(); } catch (e) {}
      if (loopVid && !loopVid.paused) try { loopVid.pause(); } catch (e) {}
      return;
    }

    if (cfg.bgType === "image") {
      if (videoPhase === "booting" || videoPhase === "intro") {
        introGen++;
        clearIntroHooks();
        videoPhase = "idle";
      }
      if (introVid) {
        introVid.style.display = "none";
        try { introVid.pause(); } catch (e) {}
      }
      if (loopVid) {
        loopVid.style.display = "none";
        try { loopVid.pause(); } catch (e) {}
      }
      if (customMedia.image.url) {
        applyImageToStage(customMedia.image.url, true);
        return;
      }
      if (cfg.bgCustomImageName && !customMedia.image.hydrated) {
        if (bgImg) bgImg.style.display = "none";
        hydrateCustomMedia("image").then(function (ok) {
          if (gen !== backdropSyncGen || !cfg.enabled || cfg.bgType !== "image") return;
          if (ok && customMedia.image.url) {
            applyImageToStage(customMedia.image.url, true);
          } else {
            applyImageToStage(DEFAULT_IMG_URL, false);
          }
          notifyBackdropControls();
        });
        return;
      }
      applyImageToStage(DEFAULT_IMG_URL, false);
      return;
    }

    // cfg.bgType === "video"
    if (bgImg) bgImg.style.display = "none";
    if (customMedia.video.url) {
      applyCustomVideoToStage();
      return;
    }
    if (cfg.bgCustomVideoName && !customMedia.video.hydrated) {
      if (introVid) {
        introVid.style.display = "none";
        try { introVid.pause(); } catch (e) {}
      }
      hydrateCustomMedia("video").then(function (ok) {
        if (gen !== backdropSyncGen || !cfg.enabled || cfg.bgType !== "video") return;
        if (ok && customMedia.video.url) {
          applyCustomVideoToStage();
        } else {
          activateBuiltInVideo();
        }
        notifyBackdropControls();
      });
      return;
    }
    activateBuiltInVideo();
  }

  function prepareBackdropFilePick(file, targetKind) {
    var kind = targetKind === "image" ? "image" : "video";
    var check = validateBackdropFile(kind, file);
    if (!check.ok) {
      setBgStatus(check.errorKey, "error");
      return Promise.resolve({ ok: false, errorKey: check.errorKey });
    }
    var pickGen = ++mediaPickGen;
    setBgStatus("bgLoading", "info");
    var objUrl = URL.createObjectURL(file);
    return probeCustomBackdrop(kind, objUrl).then(function (ok) {
      if (pickGen !== mediaPickGen) {
        try { URL.revokeObjectURL(objUrl); } catch (e) {}
        return { ok: false, cancelled: true };
      }
      if (!ok) {
        try { URL.revokeObjectURL(objUrl); } catch (e) {}
        setBgStatus("bgErrDecode", "error");
        return { ok: false, errorKey: "bgErrDecode" };
      }
      setBgStatus("", "info");
      var fileName = String(file.name || (kind === "image" ? "wallpaper" : "video")).slice(0, 260);
      return { ok: true, kind: kind, file: file, url: objUrl, name: fileName, pickGen: pickGen };
    });
  }

  function commitBackdropFile(kind, file, objUrl, transform, pickGen) {
    var k = kind === "image" ? "image" : "video";
    var fileName = String((file && file.name) || (k === "image" ? "wallpaper" : "video")).slice(0, 260);
    setCustomMedia(k, objUrl, fileName);
    if (k === "image") cfg.bgCustomImageName = fileName;
    else cfg.bgCustomVideoName = fileName;
    cfg.bgType = k;
    setBgTransform(k, transform || { x: 0, y: 0, scale: 1 });
    saveCfg();
    setBgStatus("", "info");
    syncBackdropState();
    var blob = file && typeof file.slice === "function" ? file.slice(0, file.size, file.type || "") : file;
    return idbPutBackdrop(k, {
      blob: blob,
      name: fileName,
      mime: (file && file.type) || "",
      updatedAt: Date.now(),
    }).then(function (saved) {
      if ((pickGen === undefined || pickGen === mediaPickGen) && (!saved || !saved.ok)) {
        setBgStatus("bgWarnSessionOnly", "warn");
      }
      return true;
    });
  }

  function handleBackdropFilePick(file, targetKind) {
    return prepareBackdropFilePick(file, targetKind).then(function (res) {
      if (!res || !res.ok) return false;
      return commitBackdropFile(res.kind, res.file, res.url, { x: 0, y: 0, scale: 1 }, res.pickGen);
    });
  }

  function clearCustomBackdrop(kind) {
    var k = kind === "image" ? "image" : "video";
    mediaPickGen++;
    revokeCustomMedia(k);
    customMedia[k].hydrated = true;
    setBgTransform(k, { x: 0, y: 0, scale: 1 });
    if (k === "image") {
      cfg.bgCustomImageName = "";
    } else {
      cfg.bgCustomVideoName = "";
    }
    saveCfg();
    setBgStatus("", "info");
    idbDeleteBackdrop(k);
    syncBackdropState();
  }

  /* ========================================================================
     ADAPTIVE REGION GLASSIFIER (LEFT MENU + SESSION AREA, 0% TRANSPARENT)
     ======================================================================== */
  var glassScheduled = false;
  var glassTimer = 0;
  var lastGlassPassTs = 0;
  var detectedDark = false;

  function isFrameAnimating() {
    return Boolean(document.querySelector("[class*='_frame'][data-animating]"));
  }

  function parseAlphaToken(tok) {
    if (tok === undefined || tok === "") return 1;
    if (tok.endsWith("%")) return parseFloat(tok) / 100;
    return Number(tok);
  }

  function parseRgb(str) {
    if (!str) return null;
    var m = /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.%]+))?\s*\)/.exec(str);
    if (m) {
      return {
        r: Number(m[1]),
        g: Number(m[2]),
        b: Number(m[3]),
        a: parseAlphaToken(m[4]),
      };
    }
    var m4 = /^rgba?\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.%]+))?\s*\)/.exec(str);
    if (m4) {
      return {
        r: Number(m4[1]),
        g: Number(m4[2]),
        b: Number(m4[3]),
        a: parseAlphaToken(m4[4]),
      };
    }
    var msrgb = /^color\(\s*srgb\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*\/\s*([0-9.%]+))?\s*\)/.exec(str);
    if (msrgb) {
      return {
        r: Math.round(Number(msrgb[1]) * 255),
        g: Math.round(Number(msrgb[2]) * 255),
        b: Math.round(Number(msrgb[3]) * 255),
        a: parseAlphaToken(msrgb[4]),
      };
    }
    return null;
  }

  function colorLuma(c) {
    return (c.r * 0.299 + c.g * 0.587 + c.b * 0.114) / 255;
  }

  function detectThemeDark() {
    var html = document.documentElement;
    var body = document.body;
    if (body && body.hasAttribute("data-ds-dark-theme")) return true;
    var themeSrc = html.getAttribute("data-ds-theme-source") || html.getAttribute("data-theme");
    if (themeSrc === "dark") return true;
    if (themeSrc === "system" && typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches) {
      return true;
    }
    var cls = (html.className || "") + " " + ((body && body.className) || "");
    if (/\bdark\b/i.test(cls)) return true;
    var probe = document.querySelector("main, aside, #root > div, body");
    if (probe) {
      var bg = probe.dataset && probe.dataset.p3rOrigBg ? probe.dataset.p3rOrigBg : getComputedStyle(probe).backgroundColor;
      var parsed = parseRgb(bg);
      if (parsed && parsed.a > 0.2) return colorLuma(parsed) < 0.48;
    }
    return false;
  }

  function computeSurfaceVars(regionEnabled, isDark) {
    if (!regionEnabled || cfg.panelAlpha <= 0.004) {
      return {
        bg: "transparent",
        cardBg: "transparent",
        blur: "none",
        border: "transparent",
      };
    }
    var alpha = cfg.panelAlpha;
    var blurStr = cfg.blurPx > 0 ? "blur(" + cfg.blurPx + "px) saturate(118%)" : "none";
    if (isDark) {
      var darkA = Math.max(0, Math.min(0.95, alpha * 0.88));
      var darkCardA = Math.max(0, Math.min(0.95, alpha * 0.65));
      return {
        bg: "rgba(5, 24, 68, " + darkA.toFixed(3) + ")",
        cardBg: "rgba(8, 34, 88, " + darkCardA.toFixed(3) + ")",
        blur: blurStr,
        border: "rgba(134, 237, 252, " + Math.min(0.32, alpha * 0.36).toFixed(3) + ")",
      };
    }
    var lightCardA = Math.max(0, Math.min(0.95, alpha * 0.72));
    return {
      bg: "rgba(248, 252, 255, " + alpha.toFixed(3) + ")",
      cardBg: "rgba(255, 255, 255, " + lightCardA.toFixed(3) + ")",
      blur: blurStr,
      border: "rgba(192, 213, 232, " + Math.min(0.75, alpha * 0.85).toFixed(3) + ")",
    };
  }

  function syncGlassCssVars() {
    var html = document.documentElement;
    var htmlStyle = html.style;
    var sVars = computeSurfaceVars(cfg.sidebarGlass, detectedDark);
    var cVars = computeSurfaceVars(cfg.chatGlass, detectedDark);

    html.classList.toggle("p3r-chat-scrim", Boolean(cfg.enabled && cfg.chatScrim));

    var lightSolidSidebar = !detectedDark && cfg.enabled && !cfg.sidebarScrim && cfg.sidebarGlass && cfg.panelAlpha >= 0.38;
    var needsEdgeGuard = !cfg.sidebarScrim && !lightSolidSidebar && (!cfg.sidebarGlass || cfg.panelAlpha < 0.36);

    htmlStyle.setProperty("--p3r-sidebar-bg", cfg.sidebarScrim ? "transparent" : sVars.bg);
    htmlStyle.setProperty("--p3r-sidebar-blur", sVars.blur);
    htmlStyle.setProperty("--p3r-sidebar-border", cfg.sidebarScrim ? "rgba(123, 238, 255, 0.28)" : sVars.border);
    htmlStyle.setProperty(
      "--p3r-sidebar-scrim",
      cfg.sidebarScrim
        ? "linear-gradient(108deg, rgba(2, 20, 114, 0.80) 0%, rgba(5, 29, 134, 0.68) 66%, rgba(8, 44, 162, 0.36) 100%)"
        : needsEdgeGuard
        ? "linear-gradient(90deg, rgba(3, 14, 66, 0.56) 0%, rgba(4, 18, 86, 0.34) 72%, rgba(4, 18, 86, 0.08) 100%)"
        : "none"
    );

    htmlStyle.setProperty("--p3r-session-bg", cfg.chatScrim ? "transparent" : cVars.bg);
    htmlStyle.setProperty("--p3r-session-blur", cVars.blur);
    htmlStyle.setProperty("--p3r-session-border", cfg.chatScrim ? "rgba(123, 238, 255, 0.22)" : cVars.border);
    htmlStyle.setProperty(
      "--p3r-session-scrim",
      cfg.chatScrim
        ? "linear-gradient(108deg, rgba(2, 18, 96, 0.56) 0%, rgba(4, 24, 118, 0.34) 44%, rgba(6, 36, 138, 0.14) 100%)"
        : "none"
    );
    htmlStyle.setProperty("--p3r-card-bg", cfg.chatScrim ? "rgba(5, 24, 96, 0.74)" : cVars.cardBg);

    htmlStyle.setProperty("--p3r-sb-idle-color", lightSolidSidebar ? "#0b2478" : "#ffffff");
    htmlStyle.setProperty("--p3r-sb-idle-sub", lightSolidSidebar ? "rgba(6, 28, 196, 0.78)" : "#8df5ff");
    htmlStyle.setProperty(
      "--p3r-sb-idle-shadow",
      lightSolidSidebar
        ? "none"
        : needsEdgeGuard
        ? "0 1px 2px rgba(2, 10, 52, 0.94), 0 0 8px rgba(4, 18, 96, 0.78)"
        : "0 1px 3px rgba(0, 12, 72, 0.72), 0 0 6px rgba(4, 18, 96, 0.44)"
    );
  }

  function ensureP3rBrandLockup() {
    var slots = document.querySelectorAll("[class*='_sidebarCol'] [class*='_brandName']");
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (!slot || slot.querySelector(".p3r-brand-wordmark")) continue;
      var wrap = document.createElement("span");
      wrap.className = "p3r-brand-wordmark";
      wrap.setAttribute("data-p3r-brand", "1");
      wrap.setAttribute("aria-hidden", "true");
      wrap.innerHTML =
        '<span class="p3r-brand-ds">DEEPSEEK</span>' +
        '<span class="p3r-brand-har"><span class="p3r-brand-orb"></span><span class="p3r-brand-har-txt">HARNESS</span></span>';
      slot.appendChild(wrap);
    }
  }

  function markP3rEnglishUi(root) {
    if (!root) return;
    if (!cfg.enabled || !cfg.btnFx) {
      var stale = root.querySelectorAll("[data-p3r-en]");
      for (var c = 0; c < stale.length; c++) stale[c].removeAttribute("data-p3r-en");
      return;
    }
    var items = root.querySelectorAll("button, [role='tab'], [role='menuitem'], [role='option'], span, h1, h2, h3, label");
    var limit = Math.min(items.length, 1400);
    var excludedSel = "pre, code, kbd, textarea, input, select, option, [contenteditable='true'], .cm-editor, .xterm, .katex, [class*='_brand'], [class*='_triggerEffort'], .p3r-effort-rail, p, li, td, th, blockquote, [class*='_markdown'], [class*='_prose'], [class*='_sessionRow'] [class*='_title'], [class*='_projectRow'] [class*='_title'], [class*='_rightbarCol'], [class*='_pageBody'], [class*='_pageScroll'], [data-dockkit-host], [data-p3r-dock-tile], [class*='_tabHost_'], [class*='_float_'], [class*='_fileTree'], [class*='_changedFiles'], [class*='_deliverables'], [class*='_toolRow'], [class*='_fileName'], [class*='_fileMeta'], [data-p3r-bubble], [role='dialog'], [role='alertdialog']";
    var geoCheck = [];
    var writes = [];
    for (var i = 0; i < limit; i++) {
      var el = items[i];
      var wasMarked = el.getAttribute("data-p3r-en") === "1";
      if (el.children.length > 0) {
        if (wasMarked) writes.push({ el: el, add: false });
        continue;
      }
      var txt = (el.textContent || "").trim();
      if (
        txt.length < 2 ||
        txt.length > 26 ||
        txt.indexOf("/") >= 0 ||
        txt.indexOf("http") === 0 ||
        !/^(?=.*[A-Za-z]{2})[A-Za-z0-9][A-Za-z0-9 ._+:-]*$/.test(txt)
      ) {
        if (wasMarked) writes.push({ el: el, add: false });
        continue;
      }
      if (isExcludedOverlay(el) || el.closest(excludedSel)) {
        if (wasMarked) writes.push({ el: el, add: false });
        continue;
      }
      geoCheck.push({ el: el, wasMarked: wasMarked });
    }
    for (var g = 0; g < geoCheck.length; g++) {
      var item = geoCheck[g];
      var rect = item.el.getBoundingClientRect();
      var valid = rect.width > 0 && rect.height > 0 && rect.height <= 46;
      if (valid && !item.wasMarked) {
        writes.push({ el: item.el, add: true });
      } else if (!valid && item.wasMarked) {
        writes.push({ el: item.el, add: false });
      }
    }
    for (var w = 0; w < writes.length; w++) {
      if (writes[w].add) writes[w].el.setAttribute("data-p3r-en", "1");
      else writes[w].el.removeAttribute("data-p3r-en");
    }
  }

  function markChatBubbles(root) {
    if (!root) return;
    var scrollBodies = root.querySelectorAll(
      "[class$='_centerCol'] [class*='_scrollBody'], [class*='_centerCol '] [class*='_scrollBody'], [class*='_centerCol_'] [class*='_scrollBody']"
    );
    var writes = [];
    for (var s = 0; s < scrollBodies.length; s++) {
      var sb = scrollBodies[s];
      if (!sb || isExcludedOverlay(sb)) continue;

      var userBubbles = sb.querySelectorAll(
        "[class*='_userStack'] [class*='_bubble'], [class*='_userRow'] [class*='_bubble']"
      );
      for (var u = 0; u < userBubbles.length; u++) {
        var ub = userBubbles[u];
        if (!ub || isExcludedOverlay(ub) || ub.matches("[data-portal],[role='tooltip']")) continue;
        if (getComputedStyle(ub).position === "fixed") continue;
        if (ub.getAttribute("data-p3r-bubble") !== "user") {
          writes.push({ el: ub, val: "user" });
        }
      }

      var assistantBodies = sb.querySelectorAll(
        "[data-slot='conversation.chat.flow'] [class*='_body']:not([class*='_thinkBody']), [class*='_column'] [class*='_body']:not([class*='_thinkBody'])"
      );
      var validAssistants = [];
      for (var a = 0; a < assistantBodies.length; a++) {
        var ab = assistantBodies[a];
        if (!ab || isExcludedOverlay(ab)) continue;
        if (ab.closest("[class*='_userRow'], [class*='_userStack']")) continue;
        if (ab.parentElement && ab.parentElement.closest("[data-p3r-bubble='assistant']")) continue;
        var hasContent =
          (ab.textContent && ab.textContent.trim().length > 0) ||
          Boolean(ab.querySelector("pre, table, blockquote, img, ul, ol"));
        if (!hasContent) {
          if (ab.hasAttribute("data-p3r-bubble")) writes.push({ el: ab, attr: "data-p3r-bubble", val: null });
          if (ab.hasAttribute("data-p3r-latest")) writes.push({ el: ab, attr: "data-p3r-latest", val: null });
          continue;
        }
        if (getComputedStyle(ab).position === "fixed") continue;
        if (ab.getAttribute("data-p3r-bubble") !== "assistant") {
          writes.push({ el: ab, attr: "data-p3r-bubble", val: "assistant" });
        }
        validAssistants.push(ab);
      }
      var lastAssistant = validAssistants.length > 0 ? validAssistants[validAssistants.length - 1] : null;
      for (var v = 0; v < validAssistants.length; v++) {
        var va = validAssistants[v];
        var wantLatest = va === lastAssistant;
        if (wantLatest && va.getAttribute("data-p3r-latest") !== "1") {
          writes.push({ el: va, attr: "data-p3r-latest", val: "1" });
        } else if (!wantLatest && va.hasAttribute("data-p3r-latest")) {
          writes.push({ el: va, attr: "data-p3r-latest", val: null });
        }
      }
    }
    for (var k = 0; k < writes.length; k++) {
      var attrName = writes[k].attr || "data-p3r-bubble";
      if (writes[k].val) writes[k].el.setAttribute(attrName, writes[k].val);
      else writes[k].el.removeAttribute(attrName);
    }
  }

  var modalRecheckTimer = 0;

  function scheduleModalRecheck() {
    if (modalRecheckTimer) clearTimeout(modalRecheckTimer);
    modalRecheckTimer = setTimeout(function () {
      modalRecheckTimer = 0;
      syncModalOpenState();
    }, 260);
  }

  function syncModalOpenState() {
    var html = document.documentElement;
    if (!cfg.enabled) {
      html.classList.remove("p3r-modal-open");
      return;
    }
    var dialogs = document.querySelectorAll("[role='dialog']:not(#p3r-dsh-card):not(#p3r-bg-preview-dialog), [role='alertdialog']");
    var hasModal = false;
    for (var i = 0; i < dialogs.length; i++) {
      var d = dialogs[i];
      if (
        !d ||
        d.hasAttribute("hidden") ||
        d.getAttribute("aria-hidden") === "true" ||
        d.getAttribute("data-state") === "closed" ||
        d.inert
      ) {
        continue;
      }
      if (d.closest && d.closest("[hidden], [aria-hidden='true'], [inert], [data-state='closed']")) {
        continue;
      }
      var cs = getComputedStyle(d);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) continue;
      if (typeof d.getBoundingClientRect === "function") {
        var rect = d.getBoundingClientRect();
        if (rect && rect.width === 0 && rect.height === 0) continue;
      }
      hasModal = true;
      break;
    }
    html.classList.toggle("p3r-modal-open", hasModal);
  }

  function clearGlassMarkers() {
    if (modalRecheckTimer) {
      clearTimeout(modalRecheckTimer);
      modalRecheckTimer = 0;
    }
    document.documentElement.classList.remove("p3r-modal-open", "p3r-streaming");
    var marked = document.querySelectorAll("[data-p3r-region]");
    for (var i = 0; i < marked.length; i++) {
      marked[i].removeAttribute("data-p3r-region");
    }
    var enMarked = document.querySelectorAll("[data-p3r-en]");
    for (var j = 0; j < enMarked.length; j++) {
      enMarked[j].removeAttribute("data-p3r-en");
    }
    var bubbleMarked = document.querySelectorAll("[data-p3r-bubble]");
    for (var k = 0; k < bubbleMarked.length; k++) {
      bubbleMarked[k].removeAttribute("data-p3r-bubble");
      bubbleMarked[k].removeAttribute("data-p3r-latest");
    }
    var composerFrames = document.querySelectorAll(".p3r-composer-frame");
    for (var cf = 0; cf < composerFrames.length; cf++) {
      composerFrames[cf].remove();
    }
    var brandMarks = document.querySelectorAll(".p3r-brand-wordmark");
    for (var bm = 0; bm < brandMarks.length; bm++) {
      brandMarks[bm].remove();
    }
    var dockMarked = document.querySelectorAll("[data-p3r-dock-tile], [data-p3r-dock-surface], [data-p3r-dock-grid], [data-p3r-dock-header]");
    for (var dm = 0; dm < dockMarked.length; dm++) {
      dockMarked[dm].removeAttribute("data-p3r-dock-tile");
      dockMarked[dm].removeAttribute("data-p3r-dock-surface");
      dockMarked[dm].removeAttribute("data-p3r-dock-grid");
      dockMarked[dm].removeAttribute("data-p3r-dock-header");
    }
    teardownEffortUi();
  }

  var composerFrameSeq = 0;
  function tagComposerActionButtons(card) {
    var btns = card.querySelectorAll("button");
    var rightmostBtn = null;
    var rightmostX = -Infinity;
    var leftmostIconBtn = null;
    var leftmostX = Infinity;
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      if (!b || b.closest("[class*='_overlayAnchor'], [role='menu'], [role='listbox']")) continue;
      var cls = typeof b.className === "string" ? b.className : "";
      var label = ((b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "") + " " + (b.textContent || "")).trim();
      var hasSvg = Boolean(b.querySelector("svg"));
      var r = b.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      var isStop = /停止|stop|abort|取消生成/i.test(label) || /_stop(?:\b|_)/i.test(cls);
      var isSend =
        b.type === "submit" ||
        /_send(?:\b|_)|_submit(?:\b|_)|_primary(?:\b|_)/i.test(cls) ||
        /发送|send|submit/i.test(label);
      if (isStop) {
        b.removeAttribute("data-p3r-send");
        b.setAttribute("data-p3r-stop", "1");
        continue;
      }
      if (isSend) {
        b.removeAttribute("data-p3r-stop");
        b.removeAttribute("data-p3r-send");
        continue;
      }
      if (/附件|attach|upload|添加|add|plus/i.test(label) || /_add(?:\b|_)/i.test(cls)) {
        b.setAttribute("data-p3r-attach", "1");
        continue;
      }
      if (hasSvg && (b.textContent || "").trim().length <= 2) {
        if (r.right > rightmostX) {
          rightmostX = r.right;
          rightmostBtn = b;
        }
        if (r.left < leftmostX && r.width <= 46 && r.height <= 46) {
          leftmostX = r.left;
          leftmostIconBtn = b;
        }
      }
    }
    if (leftmostIconBtn && leftmostIconBtn !== rightmostBtn && !leftmostIconBtn.hasAttribute("data-p3r-stop")) {
      leftmostIconBtn.setAttribute("data-p3r-attach", "1");
    }
  }

  function ensureP3rComposerFrame() {
    if (!cfg.enabled) return;
    var cards = document.querySelectorAll(
      "[class*='_composerStack']>div[class*='_card'], [class*='_composerHero'] div[class*='_card'], [class*='_composerSeat'] div[class*='_card']:not([class*='_overlayAnchor'] *)"
    );
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (!card || card.closest("[class*='_overlayAnchor']")) continue;
      tagComposerActionButtons(card);
      if (card.querySelector(":scope > .p3r-composer-frame")) continue;
      var uid = ++composerFrameSeq;
      var idBlue = "p3rDlgBlue_" + uid;
      var idNavy = "p3rDlgNavy_" + uid;
      var idTri = "p3rDlgTri_" + uid;
      var wrap = document.createElement("div");
      wrap.className = "p3r-composer-frame";
      wrap.setAttribute("data-p3r-composer-frame", "1");
      wrap.setAttribute("aria-hidden", "true");
      wrap.innerHTML =
        "<svg class='p3r-composer-dlg' viewBox='0 0 1000 200' preserveAspectRatio='none'>" +
        "<defs>" +
        "<linearGradient id='" + idBlue + "' x1='0%' y1='25%' x2='100%' y2='0%'>" +
        "<stop offset='0%' stop-color='#0a4eff' stop-opacity='0.88'/>" +
        "<stop offset='54%' stop-color='#1482ff' stop-opacity='0.74'/>" +
        "<stop offset='100%' stop-color='#40b8ff' stop-opacity='0.58'/>" +
        "</linearGradient>" +
        "<linearGradient id='" + idNavy + "' x1='0%' y1='0%' x2='0%' y2='100%'>" +
        "<stop offset='0%' stop-color='#0d1546' stop-opacity='0.91'/>" +
        "<stop offset='100%' stop-color='#080c2a' stop-opacity='0.95'/>" +
        "</linearGradient>" +
        "</defs>" +
        "<polygon class='p3r-dlg-back' points='0,12 1000,0 1006,184 8,196' fill='url(#" + idBlue + ")'/>" +
        "<polygon class='p3r-dlg-body' points='14,22 418,8 986,20 978,186 24,190' fill='url(#" + idNavy + ")' stroke='rgba(116,174,255,0.44)' stroke-width='1.4'/>" +
        "</svg>" +
        "<svg class='p3r-composer-tag' viewBox='0 0 180 50' preserveAspectRatio='xMinYMin meet'>" +
        "<defs>" +
        "<linearGradient id='" + idTri + "' x1='0%' y1='50%' x2='100%' y2='18%'>" +
        "<stop offset='0%' stop-color='#001cff'/>" +
        "<stop offset='76%' stop-color='#1842ff'/>" +
        "<stop offset='100%' stop-color='#0c22d8'/>" +
        "</linearGradient>" +
        "</defs>" +
        "<polygon points='4,27 156,11 124,46' fill='rgba(3,7,26,0.78)'/>" +
        "<polygon points='0,23 162,2 122,40' fill='url(#" + idTri + ")'/>" +
        "<text x='64' y='28' fill='#3cf2ff' font-family=\"Futura,Impact,'Arial Black',sans-serif\" font-size='10.5' font-weight='900' letter-spacing='3.2'>TALK</text>" +
        "</svg>";
      card.insertBefore(wrap, card.firstChild);
    }
  }

  function isExcludedOverlay(el) {
    if (!el) return true;
    if (el.closest("#p3r-dsh-stage") || el.closest("#p3r-dsh-watermark") || el.closest("#p3r-dsh-dock") || el.closest("#p3r-bg-preview-modal") || el.closest("#p3r-dsh-wallet") || el.closest("#p3r-dsh-moon") || el.closest("#p3r-dsh-board") || el.closest("#p3r-effort-float") || el.closest("#p3r-effort-canvas") || el.closest(".p3r-effort-rail") || el.closest(".p3r-composer-frame")) return true;
    if (
      el.matches("[role='dialog'],[role='alertdialog'],[role='menu'],[role='listbox'],[role='tooltip'],[data-radix-popper-content-wrapper],[class*='_overlayAnchor'],[class*='_float_'],[class*='_bannerWrap'],.dshwv-root,.dshwv-menu") ||
      el.closest("[role='dialog'],[role='alertdialog'],[role='menu'],[role='listbox'],[role='tooltip'],[data-radix-popper-content-wrapper],[class*='_overlayAnchor'],[class*='_float_'],[class*='_bannerWrap'],.dshwv-root,.dshwv-menu")
    ) {
      return true;
    }
    return false;
  }

  function hasAncestorRegion(el, targetRegion, stopSelector, pendingMap) {
    var cur = el ? el.parentElement : null;
    while (cur) {
      var r = pendingMap ? pendingMap.get(cur) : undefined;
      if (r === targetRegion) return true;
      if (r === undefined && cur.getAttribute("data-p3r-region") === targetRegion) return true;
      if (stopSelector && cur.matches(stopSelector)) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  var DOCK_TILE_RE = /^(?:文件|Files?|Git|任务管理|Tasks?|侧边对话(?:\s*\(beta\))?|Side\s*Chat(?:\s*\(beta\))?|终端|Terminal|预览|Preview|浏览器|Browser|变更|Changes?)$/i;
  function tagDockkitLauncherPanels() {
    if (!cfg.enabled) return;
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var candidates = document.querySelectorAll("button, [role='button'], [tabindex='0']");
    var groupMap = new Map();
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (
        !el ||
        el.closest("#p3r-dsh-dock, #p3r-dsh-board, #p3r-bg-preview-modal, [class*='_sidebarCol'], [class*='_scrollBody'], [class*='_composerSeat'], [class*='_composerHero'], .xterm, .cm-editor, [role='menu'], [role='listbox']")
      ) {
        continue;
      }
      var txt = (el.textContent || "").trim();
      if (!txt || txt.length > 24 || !DOCK_TILE_RE.test(txt)) continue;
      if (!el.querySelector("svg")) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 90 || r.width > 520 || r.height < 34 || r.height > 110) continue;
      var parent = el.parentElement;
      if (!parent) continue;
      var list = groupMap.get(parent);
      if (!list) {
        list = [];
        groupMap.set(parent, list);
      }
      list.push(el);
    }
    groupMap.forEach(function (matchedTiles, gridEl) {
      if (matchedTiles.length < 2) return;
      if (gridEl.getAttribute("data-p3r-dock-grid") !== "1") {
        gridEl.setAttribute("data-p3r-dock-grid", "1");
      }
      var kids = gridEl.children;
      for (var k = 0; k < kids.length; k++) {
        var kid = kids[k];
        if (!kid || kid.nodeType !== 1) continue;
        var kr = kid.getBoundingClientRect();
        if (kr.width >= 90 && kr.height >= 34 && kr.height <= 110 && kid.querySelector("svg")) {
          if (kid.getAttribute("data-p3r-dock-tile") !== "1") {
            kid.setAttribute("data-p3r-dock-tile", "1");
          }
        }
      }
      var surface = gridEl;
      var cur = gridEl.parentElement;
      for (var up = 0; up < 4 && cur && cur !== document.body && cur.id !== "root" && cur.id !== "app"; up++) {
        var cls = typeof cur.className === "string" ? cur.className : "";
        if (/_frame(?:\b|_)|_mainPanel(?:\b|_)|_centerCol(?:\b|_)/.test(cls)) break;
        var cr = cur.getBoundingClientRect();
        if (cr.width >= 260 && cr.height >= 80 && cr.height <= vh * 0.72) {
          surface = cur;
        }
        cur = cur.parentElement;
      }
      if (surface && surface.getAttribute("data-p3r-dock-surface") !== "1") {
        surface.setAttribute("data-p3r-dock-surface", "1");
      }
      if (surface && surface !== gridEl) {
        var walk = gridEl.parentElement;
        while (walk && walk !== surface) {
          if (walk.getAttribute("data-p3r-dock-grid") !== "1") {
            walk.setAttribute("data-p3r-dock-grid", "1");
          }
          walk = walk.parentElement;
        }
        var firstChild = surface.firstElementChild;
        if (firstChild && firstChild !== gridEl && !firstChild.contains(gridEl)) {
          var hr = firstChild.getBoundingClientRect();
          if (hr.height >= 20 && hr.height <= 54 && hr.width >= vw * 0.25) {
            if (firstChild.getAttribute("data-p3r-dock-header") !== "1") {
              firstChild.setAttribute("data-p3r-dock-header", "1");
            }
          }
        }
      }
    });
  }

  function applyGlassPass(forceImmediate) {
    glassScheduled = false;
    if (glassTimer) {
      clearTimeout(glassTimer);
      glassTimer = 0;
    }
    if (!cfg.enabled) {
      clearGlassMarkers();
      return;
    }

    if (!forceImmediate && isFrameAnimating()) {
      scheduleGlassPass(true);
      return;
    }

    var root = document.getElementById("root") || document.getElementById("app") || document.body;
    if (!root) return;

    detectedDark = detectThemeDark();
    syncModalOpenState();
    syncGlassCssVars();
    ensureP3rBrandLockup();
    ensureP3rComposerFrame();
    tagDockkitLauncherPanels();
    markChatBubbles(root);
    syncEffortUi();

    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var nodes = root.querySelectorAll("div, aside, main, section, nav, header, footer");
    var limit = Math.min(nodes.length, 2400);

    var sidebarColSel = "[class$='_sidebarCol'],[class*='_sidebarCol '],[class*='_sidebarCol_']";
    var sessionColSel = "[class$='_centerCol'],[class*='_centerCol '],[class*='_centerCol_'],[class$='_rightbarCol'],[class*='_rightbarCol '],[class*='_rightbarCol_']";
    var pendingRegions = new WeakMap();
    var regionWrites = [];
    var datasetWrites = [];

    for (var i = 0; i < limit; i++) {
      var el = nodes[i];
      var hadRegion = el.getAttribute("data-p3r-region");
      if (isExcludedOverlay(el) || el.closest("pre, code, .cm-editor, .xterm, .katex, [data-p3r-bubble]")) {
        if (hadRegion) {
          pendingRegions.set(el, null);
          regionWrites.push({ el: el, region: null });
        }
        continue;
      }

      var clsStr = typeof el.className === "string" ? el.className : "";
      if (/_sidebarCol(?:\b|_)|_centerCol(?:\b|_)|_rightbarCol(?:\b|_)|_bottomRow(?:\b|_)|_frame(?:\b|_)|_mainPanel(?:\b|_)|_tabHost_|_emptyTabHost_/.test(clsStr)) {
        continue;
      }

      var rect = el.getBoundingClientRect();
      if (rect.width < 44 || rect.height < 36) {
        if (hadRegion) {
          pendingRegions.set(el, null);
          regionWrites.push({ el: el, region: null });
        }
        continue;
      }

      var origBg = el.dataset.p3rOrigBg;
      var origGrad = el.dataset.p3rOrigGrad;
      if (!origBg) {
        var cs = getComputedStyle(el);
        var c = parseRgb(cs.backgroundColor);
        var hasGrad = cs.backgroundImage && cs.backgroundImage !== "none";
        if ((!c || c.a < 0.25) && !hasGrad) continue;
        origBg = cs.backgroundColor;
        origGrad = hasGrad ? "1" : "0";
        datasetWrites.push({ el: el, bg: origBg, grad: origGrad });
      }

      var base = parseRgb(origBg);
      if (base && base.a >= 0.25) {
        var sat = Math.max(base.r, base.g, base.b) - Math.min(base.r, base.g, base.b);
        if (sat > 44 && rect.width < vw * 0.42 && rect.height < vh * 0.42) continue;
      }

      var nextRegion = null;

      if (
        (el.tagName !== "MAIN" && rect.width >= vw * 0.94 && rect.height >= vh * 0.92) ||
        (rect.top <= 4 && rect.width >= vw * 0.82 && rect.height <= 72)
      ) {
        nextRegion = "outer";
      } else {
        var inSidebarZone =
          Boolean(el.closest(sidebarColSel)) ||
          (rect.left <= 24 &&
            rect.right <= Math.max(460, vw * 0.44) &&
            (Boolean(el.closest("aside, nav")) || rect.height >= vh * 0.3 || rect.width >= 48));

        if (inSidebarZone) {
          if (hasAncestorRegion(el, "sidebar-surface", sidebarColSel, pendingRegions)) {
            if (rect.height >= 40 && (rect.width >= 100 || el.tagName === "HEADER" || el.tagName === "FOOTER" || el.scrollHeight > el.clientHeight + 16)) {
              nextRegion = "sidebar-inner";
            }
          } else if (
            el.tagName === "ASIDE" ||
            el.tagName === "NAV" ||
            rect.height >= vh * 0.35 ||
            rect.width >= 48
          ) {
            nextRegion = "sidebar-surface";
          }
        } else if (rect.width >= 150 && rect.height >= 42) {
          var isComposerContainer = /_composer(?:Seat|Stack|Hero)(?:\b|_)|_page(?:Bar|Head)|_compactionButton/.test(clsStr) || Boolean(el.closest("[class*='_composerSeat'], [class*='_composerHero'], [class*='_composerStack']"));
          if (!isComposerContainer) {
            var isSessionCard =
              !el.closest("[class*='_rightbarCol']") &&
              (/_card(?:\b|_)/.test(clsStr) ||
                (rect.height <= vh * 0.48 &&
                  Boolean(el.querySelector("textarea, [contenteditable='true']")) &&
                  !el.querySelector("[class*='_scrollBody']")));
            if (isSessionCard) {
              nextRegion = "session-card";
            } else if (hasAncestorRegion(el, "session-surface", sessionColSel, pendingRegions)) {
              var isStructuralChild =
                rect.height >= vh * 0.28 ||
                rect.width >= vw * 0.4 ||
                el.tagName === "MAIN" ||
                el.tagName === "SECTION" ||
                el.tagName === "HEADER" ||
                el.tagName === "FOOTER" ||
                el.scrollHeight > el.clientHeight + 20;
              if (isStructuralChild) {
                nextRegion = "session-inner";
              }
            } else if (
              rect.height >= vh * 0.38 ||
              el.tagName === "MAIN" ||
              el.tagName === "HEADER"
            ) {
              nextRegion = "session-surface";
            }
          }
        }
      }

      pendingRegions.set(el, nextRegion);
      if (nextRegion && hadRegion !== nextRegion) {
        regionWrites.push({ el: el, region: nextRegion });
      } else if (!nextRegion && hadRegion) {
        regionWrites.push({ el: el, region: null });
      }
    }

    for (var d = 0; d < datasetWrites.length; d++) {
      datasetWrites[d].el.dataset.p3rOrigBg = datasetWrites[d].bg;
      datasetWrites[d].el.dataset.p3rOrigGrad = datasetWrites[d].grad;
    }
    for (var w = 0; w < regionWrites.length; w++) {
      if (regionWrites[w].region) {
        regionWrites[w].el.setAttribute("data-p3r-region", regionWrites[w].region);
      } else {
        regionWrites[w].el.removeAttribute("data-p3r-region");
      }
    }

    markP3rEnglishUi(root);
    positionOverlayWidgets();
    lastGlassPassTs = performance.now();
  }

  function scheduleGlassPass(deferAfterAnim) {
    syncModalOpenState();
    if (!cfg.enabled) return;
    if (isFrameAnimating() || deferAfterAnim) {
      if (glassTimer) clearTimeout(glassTimer);
      glassTimer = setTimeout(function () {
        glassTimer = 0;
        scheduleGlassPass(false);
      }, 340);
      return;
    }
    if (glassScheduled) return;
    var elapsed = performance.now() - lastGlassPassTs;
    if (elapsed < 120 && !glassTimer) {
      glassTimer = setTimeout(function () {
        glassTimer = 0;
        scheduleGlassPass(false);
      }, Math.max(24, 120 - elapsed));
      return;
    }
    glassScheduled = true;
    requestAnimationFrame(function () {
      applyGlassPass(false);
    });
  }

  /* ========================================================================
     P3R INTERACTIVE BUTTON FX ENGINE (WATER PRISM SHARDS + CRYSTALLINE SYNTH)
     ======================================================================== */
  var fxLayer = null;
  var activeHoverTarget = null;
  var audioCtx = null;

  function fireSynthVoice(ctx, type, fStart, fEnd, t0, dur, peakGain) {
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, t0);
    if (fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur * 0.72);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.008, dur * 0.18));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.008);
  }

  function playP3rTone(kind) {
    if (!cfg.enabled || !cfg.btnSfx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
        audioCtx.resume().catch(function () {});
      }
      var now = audioCtx.currentTime;
      if (kind === "hover") {
        // Crisp P3R crystalline menu slide tick
        fireSynthVoice(audioCtx, "sine", 1318.5, 1760, now, 0.038, 0.022);
        fireSynthVoice(audioCtx, "triangle", 2637, 2960, now, 0.028, 0.008);
      } else if (kind === "open") {
        // Ascending aqua glass arpeggio for Dock expand
        fireSynthVoice(audioCtx, "triangle", 659.25, 659.25, now, 0.07, 0.036);
        fireSynthVoice(audioCtx, "sine", 987.77, 1318.51, now + 0.028, 0.09, 0.034);
      } else if (kind === "close") {
        // Soft descending water-drop on Dock collapse
        fireSynthVoice(audioCtx, "sine", 987.77, 659.25, now, 0.075, 0.030);
      } else if (kind === "toggle") {
        // Tactical double-blip switch confirmation
        fireSynthVoice(audioCtx, "triangle", 987.77, 1479.98, now, 0.068, 0.044);
        fireSynthVoice(audioCtx, "sine", 1975.53, 2217.46, now + 0.018, 0.055, 0.016);
      } else {
        // Signature P3R confirm chime (A5 -> E6 harmonic)
        fireSynthVoice(audioCtx, "triangle", 880, 1318.51, now, 0.088, 0.048);
        fireSynthVoice(audioCtx, "sine", 1760, 2637.02, now + 0.012, 0.075, 0.018);
      }
    } catch (e) {}
  }

  function isEditableInput(node) {
    if (!node || typeof node.closest !== "function") return false;
    return Boolean(
      node.closest(
        "input:not([type='checkbox']):not([type='radio']):not([type='button']):not([type='submit']), textarea, select, [contenteditable='true']"
      )
    );
  }

  function resolveFxTarget(node) {
    if (!node || typeof node.closest !== "function") return null;
    if (isEditableInput(node)) return null;
    if (node.closest("#p3r-dsh-stage, #p3r-dsh-watermark, #p3r-fx-layer, #p3r-effort-float, #p3r-effort-canvas, .p3r-effort-rail, .cm-editor, .xterm, .dshwv-root, .dshwv-menu")) return null;
    var el = node.closest("button, [role='button'], [role='tab'], [role='menuitem'], [role='menuitemradio'], [role='menuitemcheckbox'], [role='option'], [role='treeitem'], [class*='_sessionRow'], summary, .p3r-row, #p3r-dsh-pill, #p3r-dsh-wallet, #p3r-dsh-moon");
    if (!el) return null;
    if (el.disabled || el.getAttribute("aria-disabled") === "true") return null;
    var rect = el.getBoundingClientRect();
    if (rect.width < 12 || rect.height < 12 || rect.width > 680 || rect.height > 200) return null;
    return el;
  }

  function spawnClickBurst(x, y) {
    if (!fxLayer || !cfg.btnFx) return;
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    while (fxLayer.querySelectorAll(".p3r-burst").length >= 6) {
      var oldest = fxLayer.querySelector(".p3r-burst");
      if (!oldest) break;
      oldest.remove();
    }
    var burst = document.createElement("div");
    burst.className = "p3r-burst";
    burst.style.left = Math.round(x) + "px";
    burst.style.top = Math.round(y) + "px";

    var ring = document.createElement("span");
    ring.className = "p3r-burst-ring";
    var slash = document.createElement("span");
    slash.className = "p3r-burst-slash";
    burst.appendChild(ring);
    burst.appendChild(slash);

    var vectors = [
      { tx: -26, ty: -18, rot: "-75deg", cls: "" },
      { tx: 28, ty: -16, rot: "85deg", cls: " alt" },
      { tx: 22, ty: 20, rot: "130deg", cls: "" },
      { tx: -22, ty: 19, rot: "-125deg", cls: " alt" },
      { tx: 2, ty: -29, rot: "45deg", cls: " sp" },
    ];
    for (var i = 0; i < vectors.length; i++) {
      var shard = document.createElement("span");
      shard.className = "p3r-burst-shard" + vectors[i].cls;
      shard.style.setProperty("--tx", vectors[i].tx + "px");
      shard.style.setProperty("--ty", vectors[i].ty + "px");
      shard.style.setProperty("--rot", vectors[i].rot);
      burst.appendChild(shard);
    }

    fxLayer.appendChild(burst);
    setTimeout(function () {
      if (burst.parentNode) burst.parentNode.removeChild(burst);
    }, 340);
  }

  function installButtonFxEngine() {
    if (fxLayer) return;
    fxLayer = document.createElement("div");
    fxLayer.id = "p3r-fx-layer";
    fxLayer.setAttribute("aria-hidden", "true");
    document.body.appendChild(fxLayer);

    document.addEventListener(
      "pointerover",
      function (e) {
        if (!cfg.enabled || !cfg.btnFx) return;
        var t = resolveFxTarget(e.target);
        if (!t) {
          activeHoverTarget = null;
          return;
        }
        if (t !== activeHoverTarget) {
          activeHoverTarget = t;
          playP3rTone("hover");
        }
      },
      true
    );

    document.addEventListener(
      "pointerdown",
      function (e) {
        if (!cfg.enabled) return;
        if (document.documentElement.classList.contains("p3r-modal-open")) {
          scheduleModalRecheck();
        }
        var t = resolveFxTarget(e.target);
        if (!t) return;
        if (cfg.btnFx) {
          activeHoverTarget = t;
          spawnClickBurst(e.clientX, e.clientY);
        }
        playP3rTone(t.classList && t.classList.contains("p3r-row") ? "toggle" : "click");
      },
      true
    );

    document.addEventListener(
      "focusin",
      function (e) {
        if (!cfg.enabled || !cfg.btnFx) return;
        var t = resolveFxTarget(e.target);
        if (t) activeHoverTarget = t;
      },
      true
    );

    document.addEventListener(
      "keydown",
      function (e) {
        if (e.key === "Escape") {
          if (previewState) {
            e.preventDefault();
            e.stopPropagation();
            closeBackdropPreview(false);
            return;
          }
          var hasHostOverlay =
            document.documentElement.classList.contains("p3r-modal-open") ||
            Boolean(document.querySelector("[role='menu'], [role='listbox']"));
          if (cfg.dockExpanded && !hasHostOverlay) {
            setDockExpanded(false);
            return;
          }
          if (cfg.enabled && cfg.peek && !hasHostOverlay) {
            cfg.peek = false;
            var btnPeek = document.getElementById("p3r-btn-peek");
            if (btnPeek) {
              var lbl = btnPeek.querySelector("span") || btnPeek;
              lbl.textContent = tr("peek");
            }
            syncStateToDom();
            return;
          }
          if (document.documentElement.classList.contains("p3r-modal-open")) {
            scheduleModalRecheck();
          }
        }
        if (!cfg.enabled) return;
        if (e.key === "Enter" || e.key === " ") {
          var activeEl = document.activeElement;
          var t = resolveFxTarget(activeEl);
          if (
            t &&
            t === activeEl &&
            t.matches &&
            t.matches("button, [role='button'], [role='tab'], [role='menuitem'], [role='menuitemradio'], [role='menuitemcheckbox'], [role='option'], summary")
          ) {
            var r = t.getBoundingClientRect();
            if (cfg.btnFx) spawnClickBurst(r.left + r.width / 2, r.top + r.height / 2);
            playP3rTone("click");
          }
        }
      },
      true
    );

    window.addEventListener("blur", function () {
      activeHoverTarget = null;
    });
    document.addEventListener("mouseleave", function () {
      activeHoverTarget = null;
    });
  }

  /* ========================================================================
     P3R x CODEX THINKING EFFORT PULL RAIL & V2 ZERO-REFLOW PARTICLE ENGINE
     Localized bounded canvas + pre-allocated typed pool + compositor transforms
     ======================================================================== */
  var effortCanvas = null;
  var effortCtx = null;
  var effortCanvasOx = 0;
  var effortCanvasOy = 0;
  var effortCanvasW = 0;
  var effortCanvasH = 0;
  var effortDpr = 1;
  var effortRaf = 0;
  var effortStepping = false;
  var effortFloatEl = null;
  var effortFloatCloseTimer = 0;
  var effortEngineBound = false;
  var suppressEffortClickUntil = 0;
  var activeEffortDrag = null;
  var effortIdleFrameTick = 0;

  var EFFORT_POOL_CAP = 128;
  var EP_MOTE = 0;
  var EP_DIAMOND = 1;
  var EP_SPARK = 2;
  var EP_RING = 3;
  var EP_SLASH = 4;
  var effortPoolCount = 0;
  var epKind = new Uint8Array(EFFORT_POOL_CAP);
  var epX = new Float32Array(EFFORT_POOL_CAP);
  var epY = new Float32Array(EFFORT_POOL_CAP);
  var epVx = new Float32Array(EFFORT_POOL_CAP);
  var epVy = new Float32Array(EFFORT_POOL_CAP);
  var epSize = new Float32Array(EFFORT_POOL_CAP);
  var epEndSize = new Float32Array(EFFORT_POOL_CAP);
  var epRot = new Float32Array(EFFORT_POOL_CAP);
  var epVrot = new Float32Array(EFFORT_POOL_CAP);
  var epLife = new Uint16Array(EFFORT_POOL_CAP);
  var epMaxLife = new Uint16Array(EFFORT_POOL_CAP);
  var epCol = new Uint8Array(EFFORT_POOL_CAP);
  var EP_PALETTE = ["#8df5ff", "#d4fbff", "#ffffff", "#3cf2ff", "#f4e818", "#ff175a"];
  var EP_TIER_COLS = [[0, 1, 2], [3, 0, 2], [4, 3, 2], [2, 4, 3, 5]];

  var EFFORT_TIERS = [
    { tag: "CALM", trailCount: 1, burstCount: 10, speed: 1.7, pitch: 587.33, slash: false },
    { tag: "TACTICAL", trailCount: 2, burstCount: 16, speed: 2.5, pitch: 783.99, slash: false },
    { tag: "CHARGED", trailCount: 3, burstCount: 22, speed: 3.3, pitch: 1046.5, slash: false },
    { tag: "THEURGIA", trailCount: 4, burstCount: 30, speed: 4.3, pitch: 1396.91, slash: true },
  ];

  function isReducedMotion() {
    return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function classifyEffortTier(label, effortId, index, total) {
    var probe = (String(effortId || "") + " " + String(label || "")).trim();
    if (/\b(?:max|xhigh|extra[\s_-]*high|ultra|overdrive)\b|极高|最高|超高/i.test(probe)) return 3;
    if (/\bhigh\b|高/i.test(probe)) return 2;
    if (/\b(?:medium|med|mid|normal|balanced|default|auto)\b|中|默认|自动|均衡/i.test(probe)) return 1;
    if (/\b(?:none|off)\b|关闭|无/i.test(probe)) return 0;
    if (/\b(?:minimal|min|low|fast|quick)\b|低|极速/i.test(probe)) {
      return typeof index === "number" && index > 0 ? 1 : 0;
    }
    if (typeof index === "number" && typeof total === "number" && total > 1) {
      var ratio = Math.max(0, Math.min(1, index / (total - 1)));
      if (ratio <= 0.18) return 0;
      if (ratio <= 0.55) return 1;
      if (ratio <= 0.85) return 2;
      return 3;
    }
    return 1;
  }

  function playEffortStepTone(tier, isCommit) {
    if (!cfg.enabled || !cfg.btnSfx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
        audioCtx.resume().catch(function () {});
      }
      var prof = EFFORT_TIERS[Math.max(0, Math.min(3, tier || 0))];
      var now = audioCtx.currentTime;
      if (isCommit) {
        fireSynthVoice(audioCtx, "triangle", prof.pitch, prof.pitch * 1.5, now, 0.11, 0.046);
        fireSynthVoice(audioCtx, "sine", prof.pitch * 1.5, prof.pitch * 2.0, now + 0.022, 0.12, 0.026);
        if (tier >= 3) {
          fireSynthVoice(audioCtx, "sine", prof.pitch * 2.0, prof.pitch * 2.5, now + 0.045, 0.14, 0.022);
        }
      } else {
        fireSynthVoice(audioCtx, "triangle", prof.pitch * 0.96, prof.pitch * 1.18, now, 0.052, 0.032);
        fireSynthVoice(audioCtx, "sine", prof.pitch * 2.0, prof.pitch * 2.25, now + 0.008, 0.04, 0.012);
      }
    } catch (e) {}
  }

  function anchorEffortCanvas(rect) {
    if (!effortCanvas && document.body) {
      effortCanvas = document.createElement("canvas");
      effortCanvas.id = "p3r-effort-canvas";
      effortCanvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(effortCanvas);
      effortCtx = effortCanvas.getContext("2d");
    }
    if (!effortCanvas || !effortCtx) return false;
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var padX = 100;
    var padTop = 108;
    var padBot = 78;
    var ox = rect ? Math.max(0, Math.floor(rect.left - padX)) : 0;
    var oy = rect ? Math.max(0, Math.floor(rect.top - padTop)) : 0;
    var cw = rect ? Math.min(vw - ox, Math.ceil(rect.width + padX * 2)) : vw;
    var ch = rect ? Math.min(vh - oy, Math.ceil(rect.height + padTop + padBot)) : vh;
    if (cw < 160) cw = Math.min(vw - ox, 260);
    if (ch < 140) ch = Math.min(vh - oy, 220);

    effortCanvasOx = ox;
    effortCanvasOy = oy;
    effortCanvas.style.left = ox + "px";
    effortCanvas.style.top = oy + "px";
    if (cw !== effortCanvasW || ch !== effortCanvasH || dpr !== effortDpr) {
      effortCanvasW = cw;
      effortCanvasH = ch;
      effortDpr = dpr;
      effortCanvas.width = Math.round(cw * dpr);
      effortCanvas.height = Math.round(ch * dpr);
      effortCanvas.style.width = cw + "px";
      effortCanvas.style.height = ch + "px";
      effortCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (effortCanvas.style.visibility !== "visible") {
      effortCanvas.style.visibility = "visible";
    }
    return true;
  }

  function scheduleEffortFrame() {
    if (!effortRaf && !effortStepping) {
      effortRaf = requestAnimationFrame(stepEffortParticles);
    }
  }

  function pushEffortParticle(kind, x, y, vx, vy, size, endSize, rot, vrot, maxLife, colIdx) {
    var idx = effortPoolCount < EFFORT_POOL_CAP ? effortPoolCount++ : ((Math.random() * EFFORT_POOL_CAP) | 0);
    epKind[idx] = kind;
    epX[idx] = x;
    epY[idx] = y;
    epVx[idx] = vx;
    epVy[idx] = vy;
    epSize[idx] = size;
    epEndSize[idx] = endSize;
    epRot[idx] = rot;
    epVrot[idx] = vrot;
    epLife[idx] = 0;
    epMaxLife[idx] = maxLife;
    epCol[idx] = colIdx;
    scheduleEffortFrame();
  }

  function emitEffortTrail(x, y, vxHint, tier, anchorRect) {
    if (!cfg.enabled || !cfg.btnFx || isReducedMotion()) return;
    if (anchorRect && !effortCanvasW) anchorEffortCanvas(anchorRect);
    if (!effortCanvas || !effortCtx) {
      if (!anchorEffortCanvas(anchorRect || { left: x - 120, top: y - 20, width: 240, height: 40 })) return;
    } else if (effortCanvas.style.visibility !== "visible") {
      effortCanvas.style.visibility = "visible";
    }
    var tIdx = Math.max(0, Math.min(3, tier || 0));
    var prof = EFFORT_TIERS[tIdx];
    var cols = EP_TIER_COLS[tIdx];
    var clampedVx = Math.max(-12, Math.min(12, vxHint || 0));
    for (var i = 0; i < prof.trailCount; i++) {
      var isSpark = (i & 1) === 0;
      var cIdx = cols[(Math.random() * cols.length) | 0];
      pushEffortParticle(
        isSpark ? EP_SPARK : (Math.random() < 0.6 ? EP_DIAMOND : EP_MOTE),
        x + (Math.random() - 0.5) * 6,
        y + (Math.random() - 0.5) * 6,
        -clampedVx * (0.16 + Math.random() * 0.2) + (Math.random() - 0.5) * prof.speed * 1.3,
        -0.6 - Math.random() * prof.speed * 0.85,
        isSpark ? 2.0 : 2.6 + Math.random() * 2.4,
        0,
        Math.random() * Math.PI,
        (Math.random() - 0.5) * 0.24,
        16 + ((Math.random() * (12 + tIdx * 4)) | 0),
        cIdx
      );
    }
  }

  function emitEffortGlideArc(fromX, toX, y, tier) {
    if (!cfg.enabled || !cfg.btnFx || isReducedMotion()) return;
    var dist = toX - fromX;
    if (Math.abs(dist) < 10) return;
    var steps = Math.min(7, Math.max(3, Math.round(Math.abs(dist) / 28)));
    var dir = dist > 0 ? 1 : -1;
    for (var i = 1; i < steps; i++) {
      var f = i / steps;
      emitEffortTrail(fromX + dist * f, y, dir * 5.5, tier);
    }
  }

  function emitEffortBurst(x, y, tier, isCommit, anchorRect) {
    if (!cfg.enabled || !cfg.btnFx || isReducedMotion()) return;
    if (anchorRect) {
      anchorEffortCanvas(anchorRect);
    } else {
      var vw = window.innerWidth || 1280;
      var vh = window.innerHeight || 800;
      var needsReanchor =
        !effortCanvas ||
        !effortCtx ||
        (effortCanvasOx > 0 && x < effortCanvasOx + 24) ||
        (effortCanvasOx + effortCanvasW < vw && x > effortCanvasOx + effortCanvasW - 24) ||
        (effortCanvasOy > 0 && y < effortCanvasOy + 24) ||
        (effortCanvasOy + effortCanvasH < vh && y > effortCanvasOy + effortCanvasH - 24);
      if (needsReanchor) {
        anchorEffortCanvas({ left: x - 120, top: y - 20, width: 240, height: 40 });
      } else if (effortCanvas.style.visibility !== "visible") {
        effortCanvas.style.visibility = "visible";
      }
    }
    if (!effortCanvas || !effortCtx) return;
    var tIdx = Math.max(0, Math.min(3, tier || 0));
    var prof = EFFORT_TIERS[tIdx];
    var cols = EP_TIER_COLS[tIdx];
    var count = isCommit ? prof.burstCount : Math.max(8, Math.round(prof.burstCount * 0.55));
    for (var i = 0; i < count; i++) {
      var ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.32;
      var spd = prof.speed * (0.55 + Math.random() * (isCommit ? 1.2 : 0.85));
      var kind = i % 3 === 0 ? EP_SPARK : (i % 3 === 1 ? EP_DIAMOND : EP_MOTE);
      pushEffortParticle(
        kind,
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd - 0.4,
        kind === EP_SPARK ? 2.3 : 3.0 + Math.random() * (isCommit ? 2.8 : 2.0),
        0,
        ang,
        (Math.random() - 0.5) * 0.26,
        18 + ((Math.random() * (isCommit ? 18 : 10)) | 0),
        cols[i % cols.length]
      );
    }
    pushEffortParticle(
      EP_RING,
      x,
      y,
      0,
      0,
      isCommit ? 12 : 9,
      isCommit ? (36 + tIdx * 10) : (26 + tIdx * 6),
      0,
      0,
      isCommit ? 20 : 15,
      tIdx >= 2 ? 4 : 3
    );
    if (isCommit && prof.slash) {
      pushEffortParticle(EP_SLASH, x, y, 0, 0, 16, 78, -0.28, 0, 15, 2);
    }
  }

  function stepEffortParticles() {
    effortRaf = 0;
    // Block re-entrant rAF scheduling while stepping so flushPending/shimmer never spawn duplicate loops
    effortStepping = true;
    var keepRunning = false;
    try {
      if (activeEffortDrag && typeof activeEffortDrag.flushPending === "function") {
        activeEffortDrag.flushPending();
      }
      if (!effortCtx || !effortCanvas) {
        effortPoolCount = 0;
        return;
      }
      effortCtx.clearRect(0, 0, effortCanvasW, effortCanvasH);
      if (!cfg.enabled || !cfg.btnFx || isReducedMotion()) {
        effortPoolCount = 0;
        effortCanvas.style.visibility = "hidden";
        return;
      }

      var ox = effortCanvasOx;
      var oy = effortCanvasOy;
      var write = 0;
      for (var i = 0; i < effortPoolCount; i++) {
        var life = epLife[i] + 1;
        var maxLife = epMaxLife[i];
        if (life >= maxLife) continue;
        var prog = life / maxLife;
        var alpha = 1 - prog * prog;
        var vx = epVx[i];
        var vy = epVy[i];
        var px = epX[i] + vx;
        var py = epY[i] + vy;
        vx *= 0.935;
        vy = vy * 0.935 - 0.035;
        var rot = epRot[i] + epVrot[i];
        var kind = epKind[i];
        var size = epSize[i];
        var endSize = epEndSize[i];
        var cIdx = epCol[i];

        if (write !== i) {
          epKind[write] = kind;
          epX[write] = px;
          epY[write] = py;
          epVx[write] = vx;
          epVy[write] = vy;
          epSize[write] = size;
          epEndSize[write] = endSize;
          epRot[write] = rot;
          epVrot[write] = epVrot[i];
          epLife[write] = life;
          epMaxLife[write] = maxLife;
          epCol[write] = cIdx;
        } else {
          epX[write] = px;
          epY[write] = py;
          epVx[write] = vx;
          epVy[write] = vy;
          epRot[write] = rot;
          epLife[write] = life;
        }
        write++;

        var lx = px - ox;
        var ly = py - oy;
        effortCtx.globalAlpha = alpha;
        var col = EP_PALETTE[cIdx];
        if (kind === EP_SPARK) {
          effortCtx.strokeStyle = col;
          effortCtx.lineWidth = Math.max(1, size * (1 - prog * 0.45));
          effortCtx.beginPath();
          effortCtx.moveTo(lx, ly);
          effortCtx.lineTo(lx - vx * 3.1, ly - vy * 3.1);
          effortCtx.stroke();
        } else if (kind === EP_DIAMOND) {
          var s = size * (1 - prog * 0.52);
          var cs = Math.cos(rot);
          var sn = Math.sin(rot);
          var sw = s * 0.72;
          effortCtx.fillStyle = col;
          effortCtx.beginPath();
          effortCtx.moveTo(lx + sn * s, ly - cs * s);
          effortCtx.lineTo(lx + cs * sw, ly + sn * sw);
          effortCtx.lineTo(lx - sn * s, ly + cs * s);
          effortCtx.lineTo(lx - cs * sw, ly - sn * sw);
          effortCtx.closePath();
          effortCtx.fill();
        } else if (kind === EP_MOTE) {
          var mr = size * 0.58 * (1 - prog * 0.4);
          effortCtx.fillStyle = col;
          effortCtx.beginPath();
          effortCtx.arc(lx, ly, mr, 0, 6.2832);
          effortCtx.fill();
        } else if (kind === EP_RING) {
          var inv = 1 - prog;
          var rSize = size + (endSize - size) * (1 - inv * inv * inv);
          var half = rSize * 0.5;
          effortCtx.strokeStyle = col;
          effortCtx.lineWidth = Math.max(1, 2.4 * inv);
          effortCtx.beginPath();
          effortCtx.moveTo(lx + half * 0.22, ly - half);
          effortCtx.lineTo(lx + half, ly);
          effortCtx.lineTo(lx - half * 0.22, ly + half);
          effortCtx.lineTo(lx - half, ly);
          effortCtx.closePath();
          effortCtx.stroke();
        } else if (kind === EP_SLASH) {
          var inv2 = 1 - prog;
          var len = size + (endSize - size) * (1 - inv2 * inv2);
          var th = 3.2 * (1 - prog * 0.5);
          var sc = Math.cos(rot);
          var ss = Math.sin(rot);
          effortCtx.lineWidth = th;
          effortCtx.strokeStyle = "#3cf2ff";
          effortCtx.beginPath();
          effortCtx.moveTo(lx - sc * len, ly - ss * len);
          effortCtx.lineTo(lx - sc * len * 0.32, ly - ss * len * 0.32);
          effortCtx.stroke();
          effortCtx.strokeStyle = "#ffffff";
          effortCtx.beginPath();
          effortCtx.moveTo(lx - sc * len * 0.32, ly - ss * len * 0.32);
          effortCtx.lineTo(lx + sc * len * 0.35, ly + ss * len * 0.35);
          effortCtx.stroke();
          effortCtx.strokeStyle = "#ff175a";
          effortCtx.beginPath();
          effortCtx.moveTo(lx + sc * len * 0.35, ly + ss * len * 0.35);
          effortCtx.lineTo(lx + sc * len, ly + ss * len);
          effortCtx.stroke();
        }
      }
      effortPoolCount = write;
      effortCtx.globalAlpha = 1;

      // Gentle paced shimmer while holding High / Theurgia during active drag
      if (activeEffortDrag && activeEffortDrag.tier >= 2) {
        effortIdleFrameTick++;
        var cadence = activeEffortDrag.tier >= 3 ? 3 : 5;
        if (effortIdleFrameTick % cadence === 0) {
          emitEffortTrail(activeEffortDrag.thumbX, activeEffortDrag.thumbY, 0, activeEffortDrag.tier);
        }
      }

      keepRunning = effortPoolCount > 0 || Boolean(activeEffortDrag && activeEffortDrag.tier >= 2);
      if (!keepRunning) {
        effortCanvas.style.visibility = "hidden";
      }
    } finally {
      effortStepping = false;
    }

    if (keepRunning) {
      scheduleEffortFrame();
    }
  }

  function getBridgeEffortSnapshot() {
    try {
      var bridge = window.__P3R_DSH_EFFORT__;
      if (bridge && typeof bridge.getSnapshot === "function") {
        return bridge.getSnapshot();
      }
    } catch (e) {}
    return null;
  }

  function resolveBridgeChoiceForItem(idx, label) {
    var snap = getBridgeEffortSnapshot();
    if (!snap || !snap.available || !Array.isArray(snap.choices) || !snap.choices.length) return null;
    if (idx >= 0 && idx < snap.choices.length) {
      var byIdx = snap.choices[idx];
      if (!label || !byIdx.label || String(byIdx.label).trim() === String(label).trim()) return byIdx;
    }
    for (var i = 0; i < snap.choices.length; i++) {
      if (String(snap.choices[i].label || "").trim() === String(label || "").trim()) return snap.choices[i];
    }
    return snap.choices[Math.max(0, Math.min(snap.choices.length - 1, idx))] || null;
  }

  function buildEffortRailController(choices, initialIndex, opts) {
    var total = choices.length;
    var safeIdx = Math.max(0, Math.min(total - 1, initialIndex >= 0 ? initialIndex : 0));
    var rail = document.createElement("div");
    rail.className = "p3r-effort-rail" + (opts && opts.inline ? " p3r-er-inline" : "");

    var head = document.createElement("div");
    head.className = "p3r-er-head";
    var titleEl = document.createElement("span");
    var badgeEl = document.createElement("span");
    badgeEl.className = "p3r-er-badge";
    var badgeSpan = document.createElement("span");
    badgeEl.appendChild(badgeSpan);
    head.appendChild(titleEl);
    head.appendChild(badgeEl);

    var trackHit = document.createElement("div");
    trackHit.className = "p3r-er-track-hit";
    trackHit.setAttribute("role", "slider");
    trackHit.setAttribute("tabindex", "0");
    trackHit.setAttribute("aria-valuemin", "0");
    trackHit.setAttribute("aria-valuemax", String(total - 1));
    trackHit.setAttribute("aria-valuenow", String(safeIdx));
    var track = document.createElement("div");
    track.className = "p3r-er-track";
    var fill = document.createElement("div");
    fill.className = "p3r-er-fill";
    var ticksWrap = document.createElement("div");
    ticksWrap.className = "p3r-er-ticks";
    var thumb = document.createElement("div");
    thumb.className = "p3r-er-thumb";
    track.appendChild(fill);
    track.appendChild(ticksWrap);
    track.appendChild(thumb);
    trackHit.appendChild(track);

    var labelsRow = document.createElement("div");
    labelsRow.className = "p3r-er-labels";
    var tickEls = [];
    var labelEls = [];
    for (var i = 0; i < total; i++) {
      var pct = total <= 1 ? 0 : (i / (total - 1)) * 100;
      var tick = document.createElement("span");
      tick.className = "p3r-er-tick";
      tick.style.left = pct + "%";
      ticksWrap.appendChild(tick);
      tickEls.push(tick);

      var lbl = document.createElement("span");
      lbl.className = "p3r-er-lbl";
      lbl.textContent = choices[i].label;
      lbl.setAttribute("data-idx", String(i));
      labelsRow.appendChild(lbl);
      labelEls.push(lbl);
    }

    rail.appendChild(head);
    rail.appendChild(trackHit);
    rail.appendChild(labelsRow);

    var currentIdx = -1;
    var currentTier = 1;
    var cachedRect = null;
    var lastThumbPx = 0;

    function refreshMetrics() {
      var r = track.getBoundingClientRect();
      if (r && r.width > 0) cachedRect = r;
      return cachedRect;
    }

    function render(rawT, snappedIdx, snapPop) {
      var idx = Math.max(0, Math.min(total - 1, snappedIdx));
      var idxChanged = idx !== currentIdx;
      var ch = choices[idx];
      if (idxChanged) {
        currentIdx = idx;
        currentTier = classifyEffortTier(ch.label, ch.effort, idx, total);
        var prof = EFFORT_TIERS[currentTier];
        rail.setAttribute("data-tier", String(currentTier));
        if (opts && opts.hostEl) opts.hostEl.setAttribute("data-tier", String(currentTier));
        titleEl.textContent = "THINKING // " + prof.tag;
        badgeSpan.textContent = ch.label;
        trackHit.setAttribute("aria-valuenow", String(idx));
        trackHit.setAttribute("aria-valuetext", ch.label);
        for (var k = 0; k < total; k++) {
          tickEls[k].classList.toggle("passed", k <= idx);
          tickEls[k].classList.toggle("active", k === idx);
          labelEls[k].classList.toggle("active", k === idx);
        }
      }

      var clamped = Math.max(0, Math.min(1, rawT));
      var over = rawT < 0 ? rawT : (rawT > 1 ? rawT - 1 : 0);
      var rubberPx = over !== 0 ? Math.tanh(over * 3.0) * 14 : 0;
      var tw = cachedRect && cachedRect.width > 0 ? cachedRect.width : 200;
      var pxX = clamped * tw + rubberPx;
      lastThumbPx = pxX;
      var scaleX = Math.max(0, Math.min(1.08, pxX / tw));
      fill.style.transform = "scaleX(" + scaleX.toFixed(4) + ")";
      thumb.style.transform =
        "translate3d(" +
        pxX.toFixed(1) +
        "px,0,0) skewX(14deg) rotate(45deg)" +
        (snapPop && !isReducedMotion() ? " scale(1.24)" : "");
    }

    function getThumbPoint() {
      var r = cachedRect || refreshMetrics();
      if (!r) return { x: 0, y: 0 };
      return { x: r.left + lastThumbPx, y: r.top + r.height * 0.5 };
    }

    // Initial layout render deferred cleanly once element is mounted
    render(total <= 1 ? 0 : safeIdx / (total - 1), safeIdx, false);

    return {
      el: rail,
      trackHit: trackHit,
      labelsRow: labelsRow,
      hasMetrics: function () { return Boolean(cachedRect && cachedRect.width > 0); },
      refreshMetrics: refreshMetrics,
      render: render,
      getThumbPoint: getThumbPoint,
      getIndex: function () { return currentIdx < 0 ? safeIdx : currentIdx; },
      getTier: function () { return currentTier; },
    };
  }

  function pulseComposerEffortBadge(triggerEl) {
    var badge = triggerEl ? triggerEl.querySelector("[class*=_triggerEffort]") : document.querySelector("[class*=_composerSeat] [class*=_triggerEffort], [class*=_composerHero] [class*=_triggerEffort]");
    if (!badge || isReducedMotion()) return;
    badge.classList.remove("p3r-effort-pulse");
    requestAnimationFrame(function () {
      if (badge.isConnected) badge.classList.add("p3r-effort-pulse");
    });
  }

  function ensureEffortFloat() {
    if (effortFloatEl && effortFloatEl.parentNode) return effortFloatEl;
    effortFloatEl = document.createElement("div");
    effortFloatEl.id = "p3r-effort-float";
    effortFloatEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(effortFloatEl);
    return effortFloatEl;
  }

  function closeEffortFloat(immediate) {
    if (effortFloatCloseTimer) {
      clearTimeout(effortFloatCloseTimer);
      effortFloatCloseTimer = 0;
    }
    if (!effortFloatEl) return;
    if (immediate) {
      effortFloatEl.classList.remove("open");
      effortFloatEl.setAttribute("aria-hidden", "true");
      return;
    }
    // Hold ~650ms after release so the full tier commit burst finishes cleanly
    effortFloatCloseTimer = setTimeout(function () {
      effortFloatCloseTimer = 0;
      if (effortFloatEl) {
        effortFloatEl.classList.remove("open");
        effortFloatEl.setAttribute("aria-hidden", "true");
      }
    }, 650);
  }

  function syncComposerEffortBadges() {
    var badges = document.querySelectorAll("[class*=_composerSeat] [class*=_triggerEffort], [class*=_composerHero] [class*=_triggerEffort]");
    var snap = getBridgeEffortSnapshot();
    var hint = tr("effortDragHint");
    for (var i = 0; i < badges.length; i++) {
      var b = badges[i];
      if (!cfg.enabled || !cfg.btnFx) {
        b.removeAttribute("data-p3r-effort-tier");
        continue;
      }
      if (b.hasAttribute("data-p3r-en")) b.removeAttribute("data-p3r-en");
      var idx = snap && snap.available ? snap.activeIndex : -1;
      var total = snap && snap.choices ? snap.choices.length : 0;
      var effId = snap && snap.effectiveEffort !== undefined ? snap.effectiveEffort : "";
      var tier = classifyEffortTier(effId ? "" : (b.textContent || ""), effId, idx, total);
      if (b.getAttribute("data-p3r-effort-tier") !== String(tier)) {
        b.setAttribute("data-p3r-effort-tier", String(tier));
      }
      if (b.getAttribute("title") !== hint) {
        b.setAttribute("title", hint);
      }
    }
  }

  function looksLikeEffortMenu(menu) {
    if (!menu || !menu.matches || !menu.matches("[role=menu]")) return null;
    if (menu.querySelector("[class*=_modelOption], [data-danger=true]")) return null;
    var radios = menu.querySelectorAll("button[role=menuitemradio]");
    if (radios.length < 2 || radios.length > 8) return null;
    var isModelSelectMenu = (menu.id && menu.id.slice(-5) === "-menu") || menu.hasAttribute("data-model-menu") || menu.getAttribute("data-p3r-effort-menu") === "1";
    var keywordHits = 0;
    for (var i = 0; i < radios.length; i++) {
      var txt = (radios[i].textContent || "").trim();
      if (/\b(?:none|off|minimal|low|medium|med|high|max|xhigh|extra[\s_-]*high|default|auto)\b|低|中|高|极高|最高|默认|关闭/i.test(txt)) {
        keywordHits++;
      }
    }
    if (!isModelSelectMenu && keywordHits < 2) return null;
    return radios;
  }

  var inlineEffortCleanups = [];

  function pruneDetachedInlineEffort() {
    for (var i = inlineEffortCleanups.length - 1; i >= 0; i--) {
      var entry = inlineEffortCleanups[i];
      if (!entry.rail || !entry.rail.isConnected) {
        entry.cleanup();
        inlineEffortCleanups.splice(i, 1);
      }
    }
  }

  function removeInlineEffortForMenu(menu) {
    for (var i = inlineEffortCleanups.length - 1; i >= 0; i--) {
      if (inlineEffortCleanups[i].menu === menu) {
        inlineEffortCleanups[i].cleanup();
        inlineEffortCleanups.splice(i, 1);
      }
    }
    var existing = menu.querySelector(".p3r-effort-rail.p3r-er-inline");
    if (existing) existing.remove();
    menu.removeAttribute("data-p3r-effort-sig");
  }

  function enhanceEffortMenus() {
    if (!cfg.enabled || !cfg.btnFx) return;
    pruneDetachedInlineEffort();
    var menus = document.querySelectorAll("[role=menu]");
    for (var m = 0; m < menus.length; m++) {
      var menu = menus[m];
      var radios = looksLikeEffortMenu(menu);
      var existing = menu.querySelector(".p3r-effort-rail.p3r-er-inline");
      if (!radios) {
        if (existing) removeInlineEffortForMenu(menu);
        if (menu.hasAttribute("data-p3r-effort-pane")) menu.removeAttribute("data-p3r-effort-pane");
        continue;
      }
      menu.setAttribute("data-p3r-effort-pane", "1");

      var choices = [];
      var activeIdx = 0;
      var sigParts = [];
      for (var i = 0; i < radios.length; i++) {
        var rBtn = radios[i];
        var label = (rBtn.textContent || "").trim() || ("L" + (i + 1));
        var effAttr = rBtn.getAttribute("data-effort") || label;
        choices.push({ key: "dom:" + i, effort: effAttr, label: label, btn: rBtn });
        sigParts.push(effAttr + ":" + label);
        if (rBtn.getAttribute("aria-checked") === "true") activeIdx = i;
      }
      var nextSig = sigParts.join("|");
      if (existing) {
        if (menu.getAttribute("data-p3r-effort-sig") === nextSig) continue;
        removeInlineEffortForMenu(menu);
      }
      menu.setAttribute("data-p3r-effort-sig", nextSig);

      (function (targetMenu, itemList, startIdx) {
        var ctrl = buildEffortRailController(itemList, startIdx, { inline: true });
        targetMenu.insertBefore(ctrl.el, targetMenu.firstChild);
        var initRect = ctrl.refreshMetrics();
        if (initRect) {
          ctrl.render(itemList.length <= 1 ? 0 : startIdx / (itemList.length - 1), startIdx, false);
        }
        requestAnimationFrame(function () {
          if (!ctrl.el.isConnected) return;
          var r = ctrl.refreshMetrics();
          ctrl.render(itemList.length <= 1 ? 0 : startIdx / (itemList.length - 1), startIdx, false);
          if (r) anchorEffortCanvas(r);
          // Hand focus smoothly from visually-hidden radio row onto the slider so keyboard works natively
          if (document.activeElement && targetMenu.contains(document.activeElement) && document.activeElement !== ctrl.trackHit) {
            try { ctrl.trackHit.focus({ preventScroll: true }); } catch (err) {}
          }
        });

        function commitInlineIndex(idx, emitPt, fromPt, skipFx) {
          var safe = Math.max(0, Math.min(itemList.length - 1, idx));
          var tier = classifyEffortTier(itemList[safe].label, itemList[safe].effort, safe, itemList.length);
          if (!skipFx) {
            var pt = emitPt || ctrl.getThumbPoint();
            emitEffortBurst(pt.x, pt.y, tier, true);
            if (fromPt) emitEffortGlideArc(fromPt.x, pt.x, pt.y, tier);
            playEffortStepTone(tier, true);
          }

          // Direct ModelDirectory commit keeps Effort popover OPEN (bypasses ModelSelect closeAfterSelection)
          var committedViaBridge = false;
          try {
            var bridge = window.__P3R_DSH_EFFORT__;
            if (bridge && typeof bridge.selectEffort === "function") {
              var matched = resolveBridgeChoiceForItem(safe, itemList[safe].label);
              if (matched) {
                bridge.selectEffort(matched.effort);
                committedViaBridge = true;
              }
            }
          } catch (err) {}

          if (!committedViaBridge) {
            var targetBtn = itemList[safe].btn;
            if (targetBtn && targetBtn.isConnected && !targetBtn.disabled) {
              targetBtn.click();
            }
          }
          pulseComposerEffortBadge(null);
        }

        // Sync rail when ModelDirectory updates externally while popover stays open
        function onExternalEffortSync(ev) {
          if (!ctrl.el.isConnected) {
            window.removeEventListener("p3r-dsh-effort-change", onExternalEffortSync);
            return;
          }
          if (activeEffortDrag) return;
          var detail = ev && ev.detail;
          if (!detail || !detail.available || detail.activeIndex < 0 || detail.activeIndex >= itemList.length) return;
          if (detail.activeIndex === ctrl.getIndex()) return;
          ctrl.el.classList.remove("p3r-er-dragging");
          ctrl.render(itemList.length <= 1 ? 0 : detail.activeIndex / (itemList.length - 1), detail.activeIndex, false);
        }
        window.addEventListener("p3r-dsh-effort-change", onExternalEffortSync);
        inlineEffortCleanups.push({
          menu: targetMenu,
          rail: ctrl.el,
          cleanup: function () {
            window.removeEventListener("p3r-dsh-effort-change", onExternalEffortSync);
          },
        });

        // WAI-ARIA role="slider" keyboard control (Esc / Shift+Tab bubble naturally to ModelSelect)
        ctrl.trackHit.addEventListener("keydown", function (kv) {
          var cur = ctrl.getIndex();
          var next = cur;
          if (kv.key === "ArrowLeft" || kv.key === "ArrowDown") next = Math.max(0, cur - 1);
          else if (kv.key === "ArrowRight" || kv.key === "ArrowUp") next = Math.min(itemList.length - 1, cur + 1);
          else if (kv.key === "Home") next = 0;
          else if (kv.key === "End") next = itemList.length - 1;
          else return;
          kv.preventDefault();
          kv.stopPropagation();
          if (next === cur) return;
          if (!ctrl.hasMetrics()) {
            var kr = ctrl.refreshMetrics();
            if (kr) anchorEffortCanvas(kr);
          }
          var fromPt = ctrl.getThumbPoint();
          ctrl.el.classList.remove("p3r-er-dragging");
          ctrl.render(itemList.length <= 1 ? 0 : next / (itemList.length - 1), next, false);
          commitInlineIndex(next, ctrl.getThumbPoint(), fromPt, false);
        });

        // Clicking labels directly glides smoothly + commits with arc & burst while keeping popover open
        ctrl.labelsRow.addEventListener("pointerdown", function (ev) {
          ev.stopPropagation();
          var lbl = ev.target && ev.target.closest ? ev.target.closest(".p3r-er-lbl") : null;
          if (!lbl) return;
          var idx = parseInt(lbl.getAttribute("data-idx"), 10);
          if (!isFinite(idx)) return;
          if (idx === ctrl.getIndex()) return;
          if (!ctrl.hasMetrics()) {
            var lr = ctrl.refreshMetrics();
            if (lr) anchorEffortCanvas(lr);
          }
          var fromPt = ctrl.getThumbPoint();
          ctrl.el.classList.remove("p3r-er-dragging");
          ctrl.render(itemList.length <= 1 ? 0 : idx / (itemList.length - 1), idx, false);
          commitInlineIndex(idx, ctrl.getThumbPoint(), fromPt, false);
        });

        // rAF-coalesced, zero-reflow drag & instant-response single-click glide on inline Codex energy track
        ctrl.trackHit.addEventListener("pointerdown", function (ev) {
          if (ev.button !== 0) return;
          ev.preventDefault();
          ev.stopPropagation();
          try { ctrl.trackHit.focus({ preventScroll: true }); } catch (err) {}
          var total = itemList.length;
          var trRect = ctrl.refreshMetrics();
          if (!trRect || !trRect.width) return;
          anchorEffortCanvas(trRect);

          var downX = ev.clientX;
          var fromPt = ctrl.getThumbPoint();
          var startIdx = ctrl.getIndex();
          var lastSnap = startIdx;
          var lastAppliedX = downX;
          var pendingClientX = null;
          var didDrag = false;

          // Instant 0ms glide + arc + burst on pointerdown when tapping a different notch
          var initRawT = (downX - trRect.left) / trRect.width;
          var initSnap = Math.round(Math.max(0, Math.min(1, initRawT)) * (total - 1));
          ctrl.el.classList.remove("p3r-er-dragging");
          ctrl.render(total <= 1 ? 0 : initSnap / (total - 1), initSnap, false);
          lastSnap = initSnap;
          var downBurstFired = initSnap !== startIdx;
          if (downBurstFired) {
            var toPt = ctrl.getThumbPoint();
            var initTier = ctrl.getTier();
            emitEffortBurst(toPt.x, toPt.y, initTier, true, trRect);
            emitEffortGlideArc(fromPt.x, toPt.x, toPt.y, initTier);
            playEffortStepTone(initTier, true);
          }

          function applyClientX(clientX) {
            var rawT = (clientX - trRect.left) / trRect.width;
            var clamped = Math.max(0, Math.min(1, rawT));
            var snapIdx = Math.round(clamped * (total - 1));
            var changed = snapIdx !== lastSnap;
            ctrl.render(rawT, snapIdx, changed);
            var pt = ctrl.getThumbPoint();
            var tier = ctrl.getTier();
            if (activeEffortDrag) {
              activeEffortDrag.thumbX = pt.x;
              activeEffortDrag.thumbY = pt.y;
              activeEffortDrag.tier = tier;
            }
            if (changed) {
              lastSnap = snapIdx;
              emitEffortBurst(pt.x, pt.y, tier, false);
              playEffortStepTone(tier, false);
            } else {
              emitEffortTrail(pt.x, pt.y, clientX - lastAppliedX, tier);
            }
            lastAppliedX = clientX;
          }

          activeEffortDrag = {
            thumbX: ctrl.getThumbPoint().x,
            thumbY: trRect.top + trRect.height * 0.5,
            tier: ctrl.getTier(),
            flushPending: function () {
              if (pendingClientX === null) return;
              var cx = pendingClientX;
              pendingClientX = null;
              applyClientX(cx);
            },
          };

          function onMove(mv) {
            mv.preventDefault();
            if (!didDrag) {
              if (Math.abs(mv.clientX - downX) < 4) return;
              didDrag = true;
              ctrl.el.classList.add("p3r-er-dragging");
            }
            pendingClientX = mv.clientX;
            scheduleEffortFrame();
          }

          function onEnd() {
            window.removeEventListener("pointermove", onMove, true);
            window.removeEventListener("pointerup", onEnd, true);
            window.removeEventListener("pointercancel", onCancel, true);
            if (didDrag && pendingClientX !== null) {
              applyClientX(pendingClientX);
              pendingClientX = null;
            }
            activeEffortDrag = null;
            ctrl.el.classList.remove("p3r-er-dragging");
            var finalIdx = ctrl.getIndex();
            ctrl.render(total <= 1 ? 0 : finalIdx / (total - 1), finalIdx, false);
            if (finalIdx !== startIdx) {
              commitInlineIndex(finalIdx, ctrl.getThumbPoint(), null, !didDrag && downBurstFired);
            }
          }

          function onCancel() {
            window.removeEventListener("pointermove", onMove, true);
            window.removeEventListener("pointerup", onEnd, true);
            window.removeEventListener("pointercancel", onCancel, true);
            pendingClientX = null;
            activeEffortDrag = null;
            ctrl.el.classList.remove("p3r-er-dragging");
          }

          window.addEventListener("pointermove", onMove, true);
          window.addEventListener("pointerup", onEnd, true);
          window.addEventListener("pointercancel", onCancel, true);
        });
      })(menu, choices, activeIdx);
    }
  }

  function syncEffortUi() {
    if (!cfg.enabled || !cfg.btnFx) {
      teardownEffortUi();
      return;
    }
    syncComposerEffortBadges();
    enhanceEffortMenus();
  }

  function teardownEffortUi() {
    activeEffortDrag = null;
    closeEffortFloat(true);
    if (effortRaf) {
      cancelAnimationFrame(effortRaf);
      effortRaf = 0;
    }
    effortIdleFrameTick = 0;
    effortPoolCount = 0;
    if (effortCtx && effortCanvas) {
      effortCtx.clearRect(0, 0, effortCanvasW, effortCanvasH);
      effortCanvas.style.visibility = "hidden";
    }
    for (var cl = 0; cl < inlineEffortCleanups.length; cl++) {
      inlineEffortCleanups[cl].cleanup();
    }
    inlineEffortCleanups.length = 0;
    var panes = document.querySelectorAll("[data-p3r-effort-pane]");
    for (var pIdx = 0; pIdx < panes.length; pIdx++) {
      panes[pIdx].removeAttribute("data-p3r-effort-pane");
      panes[pIdx].removeAttribute("data-p3r-effort-sig");
    }
    var rails = document.querySelectorAll(".p3r-effort-rail.p3r-er-inline");
    for (var i = 0; i < rails.length; i++) {
      rails[i].remove();
    }
    var badges = document.querySelectorAll("[data-p3r-effort-tier]");
    for (var j = 0; j < badges.length; j++) {
      badges[j].removeAttribute("data-p3r-effort-tier");
    }
  }

  function installEffortDragEngine() {
    if (effortEngineBound) return;
    effortEngineBound = true;

    // Warm catalog lazily on hover so direct horizontal pull has 0ms latency
    document.addEventListener(
      "pointerenter",
      function (e) {
        if (!cfg.enabled || !cfg.btnFx) return;
        var el = e.target && e.target.closest ? e.target.closest("[class*=_composerSeat] button[class*=_trigger], [class*=_composerHero] button[class*=_trigger]") : null;
        if (!el || !el.querySelector("[class*=_triggerEffort]")) return;
        try {
          var bridge = window.__P3R_DSH_EFFORT__;
          if (bridge && typeof bridge.ensureLoaded === "function") bridge.ensureLoaded();
        } catch (err) {}
      },
      true
    );

    // Suppress trailing click only when a horizontal Codex pull actually occurred
    document.addEventListener(
      "click",
      function (e) {
        if (performance.now() <= suppressEffortClickUntil) {
          var trg = e.target && e.target.closest ? e.target.closest("button[class*=_trigger]") : null;
          if (trg) {
            e.preventDefault();
            e.stopPropagation();
            suppressEffortClickUntil = 0;
          }
        }
      },
      true
    );

    // Direct Codex-style horizontal pull on composer Model/Effort trigger (rAF-coalesced, zero reflow)
    document.addEventListener(
      "pointerdown",
      function (e) {
        if (!cfg.enabled || !cfg.btnFx || e.button !== 0) return;
        var target = e.target;
        if (!target || typeof target.closest !== "function") return;
        var trigger = target.closest("[class*=_composerSeat] button[class*=_trigger], [class*=_composerHero] button[class*=_trigger]");
        if (!trigger || trigger.disabled) return;
        if (!trigger.querySelector("[class*=_triggerEffort]")) return;

        var snap = getBridgeEffortSnapshot();
        if (!snap || !snap.available || !snap.choices || snap.choices.length < 2) {
          try {
            var bridge = window.__P3R_DSH_EFFORT__;
            if (bridge && typeof bridge.ensureLoaded === "function") bridge.ensureLoaded();
          } catch (err) {}
          return;
        }

        var downX = e.clientX;
        var downY = e.clientY;
        var dragging = false;
        var ctrl = null;
        var cachedTrRect = null;
        var choices = snap.choices;
        var total = choices.length;
        var startIdx = snap.activeIndex >= 0 ? snap.activeIndex : 0;
        var lastSnap = startIdx;
        var lastAppliedX = downX;
        var pendingMoveX = null;
        var pointerOffsetX = 0;

        function applyFloatMove(clientX) {
          if (!cachedTrRect || !cachedTrRect.width) return;
          var mappedX = clientX + pointerOffsetX;
          var rawT = (mappedX - cachedTrRect.left) / cachedTrRect.width;
          var clamped = Math.max(0, Math.min(1, rawT));
          var snapIdx = Math.round(clamped * (total - 1));
          var changed = snapIdx !== lastSnap;
          ctrl.render(rawT, snapIdx, changed);
          var pt = ctrl.getThumbPoint();
          var tier = ctrl.getTier();
          if (activeEffortDrag) {
            activeEffortDrag.thumbX = pt.x;
            activeEffortDrag.thumbY = pt.y;
            activeEffortDrag.tier = tier;
          }
          if (changed) {
            lastSnap = snapIdx;
            emitEffortBurst(pt.x, pt.y, tier, false);
            playEffortStepTone(tier, false);
          } else {
            emitEffortTrail(pt.x, pt.y, clientX - lastAppliedX, tier);
          }
          lastAppliedX = clientX;
        }

        function startFloatingPull(curX) {
          dragging = true;
          if (effortFloatCloseTimer) {
            clearTimeout(effortFloatCloseTimer);
            effortFloatCloseTimer = 0;
          }
          var host = ensureEffortFloat();
          host.innerHTML = "";
          ctrl = buildEffortRailController(choices, startIdx, { inline: false, hostEl: host });
          ctrl.el.classList.add("p3r-er-dragging");
          host.appendChild(ctrl.el);

          var vw = window.innerWidth || 1280;
          var trgRect = trigger.getBoundingClientRect();
          host.style.left = "0px";
          host.style.top = "0px";
          var fW = Math.max(258, host.offsetWidth || 276);
          var fH = host.offsetHeight || 86;

          var startRatio = total <= 1 ? 0 : startIdx / (total - 1);
          var estTrackPad = 22;
          var estTrackW = Math.max(120, fW - estTrackPad * 2);
          var desiredLeft = Math.round(downX - (estTrackPad + startRatio * estTrackW));
          var clampedLeft = Math.max(12, Math.min(vw - fW - 12, desiredLeft));
          var top = Math.max(12, Math.round(trgRect.top - fH - 12));
          host.style.left = clampedLeft + "px";
          host.style.top = top + "px";
          host.setAttribute("aria-hidden", "false");
          host.classList.add("open");

          cachedTrRect = ctrl.refreshMetrics();
          ctrl.render(startRatio, startIdx, false);
          if (cachedTrRect) {
            anchorEffortCanvas(cachedTrRect);
            var startNotchX = cachedTrRect.left + startRatio * cachedTrRect.width;
            pointerOffsetX = startNotchX - downX;
          }

          var initPt = ctrl.getThumbPoint();
          var initTier = ctrl.getTier();
          activeEffortDrag = {
            thumbX: initPt.x,
            thumbY: initPt.y,
            tier: initTier,
            flushPending: function () {
              if (pendingMoveX === null) return;
              var cx = pendingMoveX;
              pendingMoveX = null;
              applyFloatMove(cx);
            },
          };
          emitEffortTrail(initPt.x, initPt.y, curX - downX, initTier);
          if (!isReducedMotion()) {
            scheduleEffortFrame();
          }
          try {
            var sel = window.getSelection && window.getSelection();
            if (sel && sel.removeAllRanges) sel.removeAllRanges();
          } catch (err) {}
        }

        function onMove(mv) {
          var dx = mv.clientX - downX;
          var dy = mv.clientY - downY;
          if (!dragging) {
            if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx) * 1.4) {
              cleanup(false);
              return;
            }
            if (Math.abs(dx) < 6) return;
            startFloatingPull(mv.clientX);
          }
          mv.preventDefault();
          pendingMoveX = mv.clientX;
          scheduleEffortFrame();
        }

        function cleanup(commit) {
          window.removeEventListener("pointermove", onMove, true);
          window.removeEventListener("pointerup", onUp, true);
          window.removeEventListener("pointercancel", onCancel, true);
          window.removeEventListener("keydown", onKey, true);
          if (dragging && pendingMoveX !== null) {
            applyFloatMove(pendingMoveX);
            pendingMoveX = null;
          }
          activeEffortDrag = null;
          if (!dragging || !ctrl) return;
          suppressEffortClickUntil = performance.now() + 300;
          if (commit) {
            ctrl.el.classList.remove("p3r-er-dragging");
            var finalIdx = ctrl.getIndex();
            var chosen = choices[finalIdx];
            var tier = ctrl.getTier();
            ctrl.render(total <= 1 ? 0 : finalIdx / (total - 1), finalIdx, false);
            var pt = ctrl.getThumbPoint();
            emitEffortBurst(pt.x, pt.y, tier, true, cachedTrRect);
            playEffortStepTone(tier, true);
            if (chosen && finalIdx !== startIdx) {
              try {
                var bridge = window.__P3R_DSH_EFFORT__;
                if (bridge && typeof bridge.selectEffort === "function") {
                  bridge.selectEffort(chosen.effort);
                }
              } catch (err) {}
            }
            pulseComposerEffortBadge(trigger);
            closeEffortFloat(false);
          } else {
            closeEffortFloat(true);
          }
        }

        function onUp() { cleanup(true); }
        function onCancel() { cleanup(false); }
        function onKey(kv) {
          if (kv.key === "Escape") {
            kv.preventDefault();
            cleanup(false);
          }
        }

        window.addEventListener("pointermove", onMove, true);
        window.addEventListener("pointerup", onUp, true);
        window.addEventListener("pointercancel", onCancel, true);
        window.addEventListener("keydown", onKey, true);
      },
      true
    );

    window.addEventListener("p3r-dsh-effort-change", function () {
      syncComposerEffortBadges();
    });
  }

  /* ========================================================================
     P3R MOON PHASE / DARK HOUR MICRO-HUD + STREAMING STATE COUPLING
     ======================================================================== */
  var moonEl = null;
  var moonDateEl = null;
  var moonSubEl = null;
  var moonShadowEl = null;
  var moonTimer = 0;
  var streamingTimer = 0;

  function computeLunarPhase(date) {
    var d = date || new Date();
    // Known new moon epoch: 2000-01-06T18:14:00Z, synodic month = 29.53058867 days
    var synodic = 29.53058867;
    var daysSince = (d.getTime() - Date.UTC(2000, 0, 6, 18, 14, 0)) / 86400000;
    var phase = ((daysSince % synodic) + synodic) % synodic / synodic; // 0..1
    var label = "HALF MOON";
    if (phase < 0.04 || phase >= 0.96) label = "NEW MOON";
    else if (phase < 0.21) label = "WAXING";
    else if (phase < 0.29) label = "HALF MOON";
    else if (phase < 0.46) label = "GIBBOUS";
    else if (phase < 0.54) label = "FULL MOON";
    else if (phase < 0.71) label = "WANING";
    else if (phase < 0.79) label = "HALF MOON";
    else label = "CRESCENT";
    // Horizontal shadow disc offset in % (-100%..100% hides shadow near Full Moon)
    var shiftPct = phase <= 0.5 ? -Math.round((phase * 2) * 100) : Math.round(((1 - phase) * 2) * 100);
    return { phase: phase, label: label, shiftPct: shiftPct };
  }

  function updateMoonHudContent() {
    if (!moonEl) return;
    var now = new Date();
    var weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
    var mm = String(now.getMonth() + 1);
    var dd = String(now.getDate());
    var lunar = computeLunarPhase(now);
    if (moonDateEl) moonDateEl.textContent = mm + "/" + dd + " · " + weekdays[now.getDay()];
    var isStreaming = document.documentElement.classList.contains("p3r-streaming");
    if (moonSubEl) {
      moonSubEl.textContent = isStreaming ? "DARK HOUR · SYNC" : lunar.label + " · READY";
    }
    if (moonShadowEl) {
      if (lunar.label === "FULL MOON") {
        moonShadowEl.style.transform = "translateX(120%)";
      } else if (lunar.label === "NEW MOON") {
        moonShadowEl.style.transform = "translateX(0%)";
      } else {
        moonShadowEl.style.transform = "translateX(" + lunar.shiftPct + "%)";
      }
    }
  }

  function pulseStreamingState() {
    if (!cfg.enabled) return;
    var html = document.documentElement;
    if (!html.classList.contains("p3r-streaming")) {
      html.classList.add("p3r-streaming");
      updateMoonHudContent();
    }
    if (streamingTimer) clearTimeout(streamingTimer);
    streamingTimer = setTimeout(function () {
      streamingTimer = 0;
      html.classList.remove("p3r-streaming");
      updateMoonHudContent();
    }, 1250);
  }

  /* ========================================================================
     P3R CURRENT WALLET WIDGET
     ======================================================================== */
  var walletEl = null;
  var walletCurEl = null;
  var walletAmtEl = null;
  var walletRefreshing = false;
  var walletTimer = 0;

  function formatWalletCurrency(cur) {
    var code = String(cur || "CNY").toUpperCase();
    if (code === "USD") return "$";
    if (code === "EUR") return "€";
    if (code === "GBP") return "£";
    if (code === "CNY" || code === "JPY") return "¥";
    return /^[A-Z]{3}$/.test(code) ? code + " " : "¥";
  }

  function formatWalletAmount(num) {
    if (typeof num !== "number" || !isFinite(num)) return "--.--";
    var roundedInt = Math.round(num);
    if (Math.abs(num - roundedInt) < 0.005) {
      return roundedInt.toLocaleString("en-US");
    }
    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function rectIntersects(a, b, pad) {
    var p = pad || 0;
    return !(
      a.right + p <= b.left ||
      a.left - p >= b.right ||
      a.bottom + p <= b.top ||
      a.top - p >= b.bottom
    );
  }

  function collectLayoutObstacles(centerCol, includePill) {
    var out = [];
    var selectors = [
      "[data-p3r-bubble]",
      "[class*='_centerCol'] div[class*='_card']",
      "[class*='_centerCol'] textarea",
      "[class*='_centerCol'] .cm-editor",
      "[class*='_centerCol'] [class*='_scrollBody'] [class*='_bubble']",
      "[class*='_centerCol'] [class*='_heroWorkspaceRow']",
      "[class*='_centerCol'] [class*='_headline']",
      "[class*='_centerCol'] header button",
    ];
    if (includePill) selectors.unshift("#p3r-dsh-pill");
    for (var i = 0; i < selectors.length; i++) {
      var nodes = document.querySelectorAll(selectors[i]);
      for (var j = 0; j < nodes.length; j++) {
        if (nodes[j].classList && nodes[j].classList.contains("p3r-hidden")) continue;
        var r = nodes[j].getBoundingClientRect();
        if (r.width >= 8 && r.height >= 8) out.push(r);
      }
    }
    if (centerCol) {
      var h = centerCol.querySelector("header");
      if (h) {
        var hr = h.getBoundingClientRect();
        if (hr.width > 0 && hr.height > 0) out.push(hr);
      }
    }
    return out;
  }

  function clampWidgetCoords(left, top, width, height) {
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var maxL = Math.max(6, vw - width - 6);
    var maxT = Math.max(6, vh - height - 6);
    return {
      left: Math.max(6, Math.min(maxL, Math.round(left))),
      top: Math.max(6, Math.min(maxT, Math.round(top))),
    };
  }

  function applyDockPopupDirection(dockEl, left, top, pW, pH) {
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var openUp = top + pH / 2 > vh * 0.52;
    dockEl.classList.toggle("p3r-dock-bottom", openUp);
    dockEl.classList.toggle("p3r-dock-left", left + pW / 2 < vw * 0.5);
    var cardEl = document.getElementById("p3r-dsh-card");
    if (cardEl) {
      var avail = openUp ? Math.floor(top - 18) : Math.floor(vh - (top + 84) - 16);
      cardEl.style.maxHeight = Math.max(220, avail) + "px";
    }
  }

  function makeWidgetDraggable(handleEl, targetEl, posKey) {
    if (!handleEl || !targetEl) return;
    var suppressClick = false;
    var activePointerId = null;

    handleEl.addEventListener(
      "click",
      function (e) {
        if (suppressClick) {
          suppressClick = false;
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true
    );

    handleEl.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || activePointerId !== null) return;
      var pointerId = e.pointerId;
      activePointerId = pointerId;
      var rect = targetEl.getBoundingClientRect();
      var startX = e.clientX;
      var startY = e.clientY;
      var origLeft = rect.left;
      var origTop = rect.top;
      var moved = false;
      var captured = false;

      if (typeof handleEl.setPointerCapture === "function") {
        try {
          handleEl.setPointerCapture(pointerId);
          captured = true;
        } catch (err) {}
      }

      function onMove(ev) {
        if (ev.pointerId !== pointerId) return;
        var dx = ev.clientX - startX;
        var dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) <= 4) return;
        if (!moved) {
          moved = true;
          suppressClick = true;
          targetEl.classList.add("p3r-dragging");
        }
        var curW = Math.max(48, Math.round(rect.width || targetEl.offsetWidth || 74));
        var curH = Math.max(40, Math.round(rect.height || targetEl.offsetHeight || 52));
        var pos = clampWidgetCoords(origLeft + dx, origTop + dy, curW, curH);
        targetEl.style.left = pos.left + "px";
        targetEl.style.top = pos.top + "px";
        targetEl.style.right = "auto";
        targetEl.style.bottom = "auto";
        if (posKey === "dock") {
          applyDockPopupDirection(targetEl, pos.left, pos.top, curW, curH);
        }
      }

      function onEnd(ev) {
        if (ev && ev.pointerId !== undefined && ev.pointerId !== pointerId) return;
        activePointerId = null;
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onEnd, true);
        window.removeEventListener("pointercancel", onEnd, true);
        window.removeEventListener("blur", onEnd);
        if (captured && typeof handleEl.releasePointerCapture === "function") {
          try { handleEl.releasePointerCapture(pointerId); } catch (err) {}
        }
        targetEl.classList.remove("p3r-dragging");
        if (moved) {
          var finalRect = targetEl.getBoundingClientRect();
          var curW = Math.max(48, Math.round(finalRect.width || targetEl.offsetWidth || 74));
          var curH = Math.max(40, Math.round(finalRect.height || targetEl.offsetHeight || 52));
          var pos = clampWidgetCoords(finalRect.left, finalRect.top, curW, curH);
          customPos[posKey] = pos;
          saveCustomPos();
          setTimeout(function () {
            suppressClick = false;
          }, 60);
        }
      }

      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onEnd, true);
      window.addEventListener("pointercancel", onEnd, true);
      window.addEventListener("blur", onEnd);
    });
  }

  function positionDockWidget() {
    var dockEl = document.getElementById("p3r-dsh-dock");
    if (!dockEl) return;
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var pW = 74;
    var pH = 78;

    if (customPos.dock) {
      var pinned = clampWidgetCoords(customPos.dock.left, customPos.dock.top, pW, pH);
      dockEl.style.left = pinned.left + "px";
      dockEl.style.top = pinned.top + "px";
      dockEl.style.right = "auto";
      dockEl.style.bottom = "auto";
      applyDockPopupDirection(dockEl, pinned.left, pinned.top, pW, pH);
      return;
    }

    var centerCol = document.querySelector("[class*='_centerCol']");
    var cr = centerCol ? centerCol.getBoundingClientRect() : { left: 0, right: vw, top: 0, bottom: vh };
    var hdr = centerCol ? centerCol.querySelector("header") : document.querySelector("header");
    var headerBottom = hdr ? Math.round(hdr.getBoundingClientRect().bottom) : 48;
    var topY = Math.max(14, headerBottom + 14);
    var obstacles = collectLayoutObstacles(centerCol, false);

    var candidates = [
      { left: Math.round(cr.right - pW - 20), top: topY, v: "top", h: "right" },
      { left: Math.round(cr.left + 18), top: topY, v: "top", h: "left" },
      { left: Math.round(cr.right - pW - 20), top: Math.round(vh - pH - 16), v: "bottom", h: "right" },
      { left: Math.round(cr.left + 18), top: Math.round(vh - pH - 16), v: "bottom", h: "left" },
    ];

    var chosen = null;
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (c.left < cr.left + 6 || c.left + pW > cr.right - 6) continue;
      if (c.top < 8 || c.top + pH > vh - 8) continue;
      var box = { left: c.left, top: c.top, right: c.left + pW, bottom: c.top + pH };
      var blocked = false;
      for (var k = 0; k < obstacles.length; k++) {
        if (rectIntersects(box, obstacles[k], 6)) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        chosen = c;
        break;
      }
    }

    if (!chosen) {
      chosen = { left: Math.round(vw - pW - 18), top: topY, v: "top", h: "right" };
    }

    dockEl.style.left = chosen.left + "px";
    dockEl.style.top = chosen.top + "px";
    dockEl.style.right = "auto";
    dockEl.style.bottom = "auto";
    applyDockPopupDirection(dockEl, chosen.left, chosen.top, pW, pH);
  }

  var syncBoardFlipExternal = null;
  function positionHangingBoard() {
    var board = document.getElementById("p3r-dsh-board");
    if (!board) return;
    var showBoard = Boolean(cfg.enabled && !cfg.peek && (cfg.moonHud || cfg.walletHud));
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    if (!showBoard || vw < 520 || vh < 340) {
      board.classList.add("p3r-hidden");
      return;
    }
    board.classList.remove("p3r-hidden");
    if (customPos.board && typeof customPos.board.left === "number") {
      var clampedX = Math.max(12, Math.min(Math.max(12, vw - 192 - 12), Math.round(customPos.board.left)));
      board.style.left = clampedX + "px";
      board.style.right = "auto";
    } else {
      var avoidLeft = vw - 24;
      var dockEl = document.getElementById("p3r-dsh-dock");
      var dockRect = dockEl && typeof dockEl.getBoundingClientRect === "function" ? dockEl.getBoundingClientRect() : null;
      if (dockRect && dockRect.width > 0 && dockRect.top < 150 && dockRect.right >= vw - 240) {
        avoidLeft = Math.min(avoidLeft, dockRect.left - 14);
      }
      var hdrUtil = document.querySelector("header [class*='_headerUtilities']");
      var utilRect = hdrUtil && typeof hdrUtil.getBoundingClientRect === "function" ? hdrUtil.getBoundingClientRect() : null;
      if (utilRect && utilRect.width > 0 && utilRect.top < 110 && utilRect.left > vw * 0.45) {
        avoidLeft = Math.min(avoidLeft, utilRect.left - 14);
      }
      if (avoidLeft < vw - 24) {
        board.style.left = Math.max(12, Math.round(avoidLeft - 192)) + "px";
        board.style.right = "auto";
      } else {
        board.style.left = "";
        board.style.right = "24px";
      }
    }
    var bothActive = Boolean(cfg.moonHud && cfg.walletHud);
    board.classList.toggle("p3r-board-single", !bothActive);
    board.classList.toggle("p3r-moon-only", Boolean(cfg.moonHud && !cfg.walletHud));
    board.classList.toggle("p3r-wallet-only", Boolean(!cfg.moonHud && cfg.walletHud));
    if (!cfg.moonHud && cfg.walletHud && !cfg.boardFlipped) {
      cfg.boardFlipped = true;
    } else if (cfg.moonHud && !cfg.walletHud && cfg.boardFlipped) {
      cfg.boardFlipped = false;
    }
    board.classList.toggle("p3r-flipped", Boolean(cfg.boardFlipped));
    board.classList.toggle("p3r-collapsed", Boolean(cfg.boardCollapsed));
    var sceneEl = board.querySelector(".p3r-board-scene");
    if (sceneEl) {
      sceneEl.title = tr(bothActive ? "boardSceneTitle" : "boardLockedTitle");
    }
    if (typeof syncBoardFlipExternal === "function") syncBoardFlipExternal(Boolean(cfg.boardFlipped));
  }

  function positionOverlayWidgets() {
    positionDockWidget();
    positionHangingBoard();
  }

  var P3R_I18N = {
    zh: {
      secBackdrop: "背景与表面",
      secHudFx: "挂件与交互",
      secMaterial: "材质参数",
      enabled: "启用自定义背景",
      enabledSub: "关闭后恢复应用默认外观",
      bgType: "背景类型",
      bgTypeImage: "静态图片",
      bgTypeVideo: "动态视频",
      bgPickImage: "选择本地图片",
      bgChangeImage: "更换图片",
      bgPickVideo: "选择本地视频",
      bgChangeVideo: "更换视频",
      bgClearImage: "恢复默认",
      bgResetVideo: "恢复默认",
      bgDefaultImage: "默认：P3R 静态壁纸",
      bgDefaultVideo: "默认：P3R 水下动态视频",
      bgAdjust: "预览与调整位置/大小",
      bgSubmenuToggle: "展开或收起自定义背景设置",
      pvTitle: "背景预览与调整",
      pvPresetReset: "还原默认",
      pvPresetRight: "避让侧栏",
      pvPresetZoom: "特写 125%",
      pvGuides: "界面参考线",
      pvScale: "缩放大小",
      pvOffsetX: "水平位置",
      pvOffsetY: "垂直位置",
      pvHint: "拖动预览画面调整位置 · 滚轮或滑块缩放大小 · 双击重置",
      pvReset: "重置",
      pvCancel: "取消",
      pvApply: "应用",
      bgCurrentPrefix: "已选：",
      bgLoading: "正在加载本地文件…",
      bgErrUnsupportedImage: "请选择常见的本地图片（PNG / JPG / WebP / GIF 等）",
      bgErrUnsupportedVideo: "请选择浏览器支持的本地视频（MP4 / WebM / MOV 等）",
      bgErrDecode: "该文件无法解码，请更换其他图片或视频",
      bgWarnSessionOnly: "已应用（浏览器存储空间受限，刷新后需重新选择）",
      chatGlass: "会话区毛玻璃",
      chatScrim: "主区深蓝护眼衬底",
      sidebarGlass: "左侧菜单毛玻璃",
      sidebarScrim: "侧栏深蓝护眼衬底",
      btnFx: "P3R 按键/菜单动效",
      triStyle: "侧栏选中三角样式",
      triA: "A · 交叉",
      triB: "B · 左刺",
      triC: "C · 双刃",
      btnSfx: "P3R 按键音效",
      watermark: "P3R 出界建筑水印",
      boardHud: "P3R 月相 & 余额挂牌",
      moonHud: "P3R 月相与状态 HUD",
      walletHud: "P3R 余额悬浮卡",
      glassOpacity: "毛玻璃透明度",
      transparentZero: "0% (完全透明)",
      blurStrength: "模糊强度",
      peek: "全景预览",
      restore: "恢复界面",
      replay: "重播落水",
      replayVideo: "重播视频",
      resetPos: "重置位置",
      close: "收起",
      pillTitle: "Persona 3 Reload 设置（按住拖拽可移动位置）",
      moonTitle: "P3R 实时月相与会话同步 HUD（点击翻转 / 按住左右拖动）",
      boardSceneTitle: "点击翻转 日历 / 余额（按住可左右拖动）",
      boardLockedTitle: "按住可左右拖动挂牌位置",
      boardTabTitle: "点击收起 / 恢复挂板（按住可左右拖动）",
      walletRefreshBtnTitle: "刷新余额",
      effortDragHint: "左右按住拖拽切换思考等级 / 点击打开菜单",
      walletDefaultTitle: "当前余额（点击右上 ↻ 刷新 / 按住左右拖动）",
      walletBalancePrefix: "当前余额: ",
      walletBonus: "含赠金 ",
      walletTodayUsage: "今日消耗: ",
      walletDragHint: "（点击 ↻ 刷新 / 按住左右拖动）",
      walletRefreshFailed: "余额暂不可用（点击 ↻ 重试 / 按住左右拖动）"
    },
    en: {
      secBackdrop: "Backdrop & Surface",
      secHudFx: "HUD & Feedback",
      secMaterial: "Glass Material",
      enabled: "Enable Custom Backdrop",
      enabledSub: "Turn off to restore default appearance",
      bgType: "Backdrop Type",
      bgTypeImage: "Static Image",
      bgTypeVideo: "Dynamic Video",
      bgPickImage: "Choose Local Image",
      bgChangeImage: "Change Image",
      bgPickVideo: "Choose Local Video",
      bgChangeVideo: "Change Video",
      bgClearImage: "Use Default",
      bgResetVideo: "Use Default",
      bgDefaultImage: "Default: P3R static wallpaper",
      bgDefaultVideo: "Default: P3R underwater loop",
      bgAdjust: "Preview & Adjust Framing",
      bgSubmenuToggle: "Expand or collapse backdrop options",
      pvTitle: "Backdrop Preview & Framing",
      pvPresetReset: "Reset",
      pvPresetRight: "Clear Sidebar",
      pvPresetZoom: "Focus 125%",
      pvGuides: "UI Guides",
      pvScale: "Scale",
      pvOffsetX: "Horizontal",
      pvOffsetY: "Vertical",
      pvHint: "Drag preview to pan · Wheel or slider to resize · Double-click to reset",
      pvReset: "Reset",
      pvCancel: "Cancel",
      pvApply: "Apply",
      bgCurrentPrefix: "File: ",
      bgLoading: "Loading local file…",
      bgErrUnsupportedImage: "Please choose a standard image (PNG / JPG / WebP / GIF)",
      bgErrUnsupportedVideo: "Please choose a supported video (MP4 / WebM / MOV)",
      bgErrDecode: "Could not decode this file. Try another image or video.",
      bgWarnSessionOnly: "Applied for this session only (local storage unavailable or full)",
      chatGlass: "Chat Frosted Glass",
      chatScrim: "Chat Deep-Blue Scrim",
      sidebarGlass: "Sidebar Frosted Glass",
      sidebarScrim: "Sidebar Deep-Blue Scrim",
      btnFx: "P3R Button & Menu FX",
      triStyle: "Sidebar Triangle Style",
      triA: "A · Cross",
      triB: "B · Acute",
      triC: "C · X-Blade",
      btnSfx: "P3R Button SFX",
      watermark: "P3R Backdrop Watermark",
      boardHud: "P3R Moon & Wallet Board",
      moonHud: "P3R Moon & Sync HUD",
      walletHud: "P3R Wallet HUD",
      glassOpacity: "Glass Opacity",
      transparentZero: "0% (Transparent)",
      blurStrength: "Blur Strength",
      peek: "Peek Backdrop",
      restore: "Restore UI",
      replay: "Replay Intro",
      replayVideo: "Replay Video",
      resetPos: "Reset Pos",
      close: "Close",
      pillTitle: "Persona 3 Reload Settings (Drag to move)",
      moonTitle: "P3R Live Moon Phase & Sync HUD (Click to flip / Drag to move)",
      boardSceneTitle: "Click to flip Calendar / Wallet (Hold & drag horizontally)",
      boardLockedTitle: "Hold & drag horizontally to reposition board",
      boardTabTitle: "Click to collapse / expand board (Hold & drag horizontally)",
      walletRefreshBtnTitle: "Refresh balance",
      effortDragHint: "Drag left/right to shift thinking effort / Click for menu",
      walletDefaultTitle: "Current Balance (Click ↻ to refresh / Drag to move)",
      walletBalancePrefix: "Balance: ",
      walletBonus: "Bonus ",
      walletTodayUsage: "Today: ",
      walletDragHint: " (Click ↻ to refresh / Drag to move)",
      walletRefreshFailed: "Balance unavailable (Click ↻ to retry / Drag to move)"
    },
    ja: {
      secBackdrop: "背景とサーフェス",
      secHudFx: "HUD と演出",
      secMaterial: "ガラス質感",
      enabled: "カスタム背景を有効化",
      enabledSub: "オフでアプリの既定外観に戻ります",
      bgType: "背景タイプ",
      bgTypeImage: "静止画像",
      bgTypeVideo: "動画背景",
      bgPickImage: "ローカル画像を選択",
      bgChangeImage: "画像を変更",
      bgPickVideo: "ローカル動画を選択",
      bgChangeVideo: "動画を変更",
      bgClearImage: "既定に戻す",
      bgResetVideo: "既定に戻す",
      bgDefaultImage: "既定：P3R 静止壁紙",
      bgDefaultVideo: "既定：P3R 水中ループ動画",
      bgAdjust: "プレビュー・位置とサイズ調整",
      bgSubmenuToggle: "背景設定サブメニューを開閉",
      pvTitle: "背景プレビューと調整",
      pvPresetReset: "初期位置",
      pvPresetRight: "サイドバー回避",
      pvPresetZoom: "クローズアップ 125%",
      pvGuides: "UI ガイド",
      pvScale: "拡大・縮小",
      pvOffsetX: "横位置",
      pvOffsetY: "縦位置",
      pvHint: "ドラッグで位置調整 · ホイール/スライダーでサイズ調整 · ダブルクリックで初期化",
      pvReset: "リセット",
      pvCancel: "キャンセル",
      pvApply: "適用",
      bgCurrentPrefix: "選択中：",
      bgLoading: "ローカルファイルを読み込み中…",
      bgErrUnsupportedImage: "一般的な画像ファイルを選択してください（PNG / JPG / WebP 等）",
      bgErrUnsupportedVideo: "再生可能な動画ファイルを選択してください（MP4 / WebM / MOV 等）",
      bgErrDecode: "このファイルを読み込めませんでした。別のファイルをお試しください",
      bgWarnSessionOnly: "今回のセッションのみ適用（ローカル保存容量の上限または利用不可）",
      chatGlass: "チャットすりガラス",
      chatScrim: "チャット濃紺スクリーム",
      sidebarGlass: "サイドバーすりガラス",
      sidebarScrim: "サイドバー濃紺スクリーム",
      btnFx: "P3R ボタン・メニュー演出",
      triStyle: "サイドバー選択三角スタイル",
      triA: "A · 交差",
      triB: "B · 鋭角",
      triC: "C · 双刃",
      btnSfx: "P3R ボタン効果音",
      watermark: "P3R 背景ウォーターマーク",
      boardHud: "P3R 月齢 & 残高ボード",
      moonHud: "P3R 月齢・同期 HUD",
      walletHud: "P3R 残高カード HUD",
      glassOpacity: "ガラス不透明度",
      transparentZero: "0% (完全透明)",
      blurStrength: "ぼかし強度",
      peek: "背景プレビュー",
      restore: "UI を復元",
      replay: "導入を再再生",
      replayVideo: "動画を再再生",
      resetPos: "位置リセット",
      close: "閉じる",
      pillTitle: "Persona 3 Reload 設定（ドラッグで移動）",
      moonTitle: "P3R リアルタイム月齢・同期 HUD（クリックで反転 / 左右ドラッグで移動）",
      boardSceneTitle: "クリックでカレンダー / 残高を反転（左右ドラッグで移動）",
      boardLockedTitle: "左右ドラッグでボード位置を移動",
      boardTabTitle: "クリックでボードを開閉（左右ドラッグで移動）",
      walletRefreshBtnTitle: "残高を更新",
      effortDragHint: "左右ドラッグで思考レベル切替 / クリックでメニュー",
      walletDefaultTitle: "現在の残高（↻ で更新 / 左右ドラッグで移動）",
      walletBalancePrefix: "現在の残高: ",
      walletBonus: "ボーナス ",
      walletTodayUsage: "本日利用: ",
      walletDragHint: "（↻ で更新 / 左右ドラッグで移動）",
      walletRefreshFailed: "残高を取得できません（↻ で再試行 / 左右ドラッグで移動）"
    }
  };

  var activeLang = "zh";
  var lastWalletData = null;

  function normalizeLocaleCode(raw) {
    var s = String(raw || "").trim().toLowerCase();
    if (!s) return "";
    if (s === "zh" || s.indexOf("zh-") === 0 || s.indexOf("zh_") === 0) return "zh";
    if (s === "ja" || s.indexOf("ja-") === 0 || s.indexOf("ja_") === 0) return "ja";
    if (s === "en" || s.indexOf("en-") === 0 || s.indexOf("en_") === 0) return "en";
    return "";
  }

  function detectDshLang() {
    try {
      var bridge = window.__P3R_DSH_LOCALE__;
      if (bridge) {
        var bridgeVal = typeof bridge.get === "function" ? bridge.get() : bridge.active;
        var mappedBridge = normalizeLocaleCode(bridgeVal);
        if (mappedBridge) return mappedBridge;
      }
    } catch (e) {}

    try {
      var chromeNodes = document.querySelectorAll(
        "[class*='_sidebarCol'] button[class*='_newSession'], [class*='_sidebarCol'] [class*='_sectionLabel']"
      );
      var combinedChrome = "";
      for (var i = 0; i < chromeNodes.length; i++) {
        var txt = (chromeNodes[i].textContent || "").trim();
        if (txt) combinedChrome += " " + txt;
      }
      if (combinedChrome) {
        if (/[\u3040-\u30ff]/.test(combinedChrome)) return "ja";
        if (/[\u4e00-\u9fff]/.test(combinedChrome)) return "zh";
        if (/\b(?:New\s+(?:Chat|Session)|Pinned|Today|Yesterday|Recent)\b/i.test(combinedChrome)) return "en";
      }
    } catch (e) {}

    try {
      var htmlLang = normalizeLocaleCode(document.documentElement && document.documentElement.lang);
      if (htmlLang) return htmlLang;
    } catch (e) {}

    try {
      var navLang = normalizeLocaleCode(typeof navigator !== "undefined" && navigator.language);
      if (navLang) return navLang;
    } catch (e) {}

    return "en";
  }

  function tr(key) {
    var dict = P3R_I18N[activeLang] || P3R_I18N.en;
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    return P3R_I18N.en[key] || P3R_I18N.zh[key] || key;
  }

  function formatWalletTitle(data) {
    if (!data || !data.ok) return tr("walletDefaultTitle");
    var val = typeof data.totalBalance === "number" ? data.totalBalance : data.balance;
    if (typeof val !== "number" || !isFinite(val)) return tr("walletDefaultTitle");
    var tip = tr("walletBalancePrefix") + formatWalletCurrency(data.currency) + formatWalletAmount(val);
    if (typeof data.bonusBalance === "number" && data.bonusBalance > 0) {
      tip += " (" + tr("walletBonus") + formatWalletAmount(data.bonusBalance) + ")";
    }
    if (typeof data.todayUsage === "number" && isFinite(data.todayUsage)) {
      tip += " | " + tr("walletTodayUsage") + data.todayUsage.toFixed(2);
    }
    return tip + tr("walletDragHint");
  }

  function applyI18n(force) {
    var nextLang = detectDshLang();
    if (!force && nextLang === activeLang) return;
    activeLang = nextLang;

    var card = document.getElementById("p3r-dsh-card");
    if (card) {
      var nodes = card.querySelectorAll("[data-p3r-i18n]");
      for (var i = 0; i < nodes.length; i++) {
        var key = nodes[i].getAttribute("data-p3r-i18n");
        if (key) nodes[i].textContent = tr(key);
      }
      var btnPeek = document.getElementById("p3r-btn-peek");
      if (btnPeek) {
        var btnPeekLabel = btnPeek.querySelector("span") || btnPeek;
        btnPeekLabel.textContent = tr(cfg.peek ? "restore" : "peek");
      }
      var btnClose = document.getElementById("p3r-btn-close");
      if (btnClose) {
        btnClose.title = tr("close");
        btnClose.setAttribute("aria-label", tr("close"));
      }
      var bgTypeGroup = document.getElementById("p3r-bg-type-group");
      if (bgTypeGroup) bgTypeGroup.setAttribute("aria-label", tr("bgType"));
      var alphaVal = document.getElementById("p3r-alpha-val");
      if (alphaVal) alphaVal.textContent = formatAlphaText(cfg.panelAlpha);
      syncBackdropControlsUi();
    }

    if (previewModalEl) {
      var pvNodes = previewModalEl.querySelectorAll("[data-p3r-i18n]");
      for (var p = 0; p < pvNodes.length; p++) {
        var pk = pvNodes[p].getAttribute("data-p3r-i18n");
        if (pk) pvNodes[p].textContent = tr(pk);
      }
      var pvClose = document.getElementById("p3r-pv-close");
      if (pvClose) {
        pvClose.title = tr("close");
        pvClose.setAttribute("aria-label", tr("close"));
      }
      if (previewState && previewState.isBuiltIn) {
        var pvFileEl = document.getElementById("p3r-pv-file-name");
        if (pvFileEl) {
          pvFileEl.textContent = tr(previewState.kind === "image" ? "bgDefaultImage" : "bgDefaultVideo");
        }
      }
    }

    var pill = document.getElementById("p3r-dsh-pill");
    if (pill) pill.title = tr("pillTitle");
    if (moonEl) moonEl.title = tr(cfg.moonHud && cfg.walletHud ? "moonTitle" : "boardLockedTitle");
    if (walletEl) walletEl.title = formatWalletTitle(lastWalletData);
    var board = document.getElementById("p3r-dsh-board");
    if (board) {
      var scene = board.querySelector(".p3r-board-scene");
      if (scene) scene.title = tr(cfg.moonHud && cfg.walletHud ? "boardSceneTitle" : "boardLockedTitle");
      var refreshBtn = board.querySelector(".p3r-wallet-refresh");
      if (refreshBtn) {
        refreshBtn.title = tr("walletRefreshBtnTitle");
        refreshBtn.setAttribute("aria-label", tr("walletRefreshBtnTitle"));
      }
      var tabBtn = board.querySelector(".p3r-board-tab");
      if (tabBtn) {
        tabBtn.title = tr("boardTabTitle");
        tabBtn.setAttribute("aria-label", tr("boardTabTitle"));
      }
    }
    syncComposerEffortBadges();
  }

  function setDockExpanded(open) {
    var next = Boolean(open);
    var changed = next !== cfg.dockExpanded;
    cfg.dockExpanded = next;
    var card = document.getElementById("p3r-dsh-card");
    var pill = document.getElementById("p3r-dsh-pill");
    if (card) card.classList.toggle("open", cfg.dockExpanded);
    if (pill) {
      pill.classList.toggle("p3r-open", cfg.dockExpanded);
      pill.setAttribute("aria-expanded", cfg.dockExpanded ? "true" : "false");
    }
    if (changed) playP3rTone(cfg.dockExpanded ? "open" : "close");
  }

  function fetchWalletBalance(force) {
    if (!walletEl || walletRefreshing) return;
    walletRefreshing = true;
    walletEl.classList.add("p3r-wallet-loading");
    var url = "/p3r-skin/wallet.json" + (force ? "?force=1" : "");
    fetch(url, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("http_" + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.ok) {
          throw new Error("wallet_unavailable");
        }
        var val = typeof data.totalBalance === "number" ? data.totalBalance : data.balance;
        if (typeof val !== "number" || !isFinite(val)) {
          throw new Error("wallet_invalid");
        }
        lastWalletData = data;
        walletEl.classList.remove("p3r-wallet-error");
        if (walletCurEl) walletCurEl.textContent = formatWalletCurrency(data.currency);
        if (walletAmtEl) walletAmtEl.textContent = formatWalletAmount(val);
        walletEl.title = formatWalletTitle(data);
        positionOverlayWidgets();
      })
      .catch(function () {
        if (walletEl && force) {
          walletEl.classList.add("p3r-wallet-error");
          if (!lastWalletData) walletEl.title = tr("walletRefreshFailed");
        }
      })
      .then(function () {
        walletRefreshing = false;
        if (walletEl) walletEl.classList.remove("p3r-wallet-loading");
      });
  }

  /* ========================================================================
     INTERACTIVE BACKDROP PREVIEW & FRAMING MODAL
     ======================================================================== */
  var previewModalEl = null;
  var previewState = null;
  var previewShowGuides = true;

  function syncRangeFill(el, bipolar) {
    if (!el || !el.style) return;
    var min = parseFloat(el.min);
    var max = parseFloat(el.max);
    var val = parseFloat(el.value);
    if (!isFinite(min) || !isFinite(max) || max <= min || !isFinite(val)) return;
    var pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
    if (bipolar) {
      var zeroPct = Math.max(0, Math.min(100, ((0 - min) / (max - min)) * 100));
      el.style.setProperty("--p3r-lo", Math.min(zeroPct, pct).toFixed(2) + "%");
      el.style.setProperty("--p3r-hi", Math.max(zeroPct, pct).toFixed(2) + "%");
    } else {
      el.style.setProperty("--p3r-pct", pct.toFixed(2) + "%");
    }
  }

  function formatSignedPct(num) {
    var r = Math.round(num || 0);
    return (r > 0 ? "+" : "") + r + "%";
  }

  function layoutPreviewViewport() {
    if (!previewModalEl || !previewState) return;
    var wrap = document.getElementById("p3r-pv-stage-wrap");
    var vp = document.getElementById("p3r-pv-viewport");
    var sbGuide = document.getElementById("p3r-pv-sidebar-guide");
    var chatGuide = document.getElementById("p3r-pv-chat-guide");
    var compGuide = document.getElementById("p3r-pv-composer-guide");
    if (!vp) return;
    var vw = window.innerWidth || 1280;
    var vh = window.innerHeight || 800;
    var ar = Math.max(0.4, Math.min(3.5, vw / vh));
    var wrapRect = wrap ? wrap.getBoundingClientRect() : null;
    var maxW = Math.max(220, Math.floor((wrapRect && wrapRect.width > 40 ? wrapRect.width : Math.min(680, vw - 88)) - 22));
    var maxH = Math.max(150, Math.min(Math.round(vh * 0.46), 360));
    var vpW = maxW;
    var vpH = Math.round(vpW / ar);
    if (vpH > maxH) {
      vpH = maxH;
      vpW = Math.round(vpH * ar);
    }
    vpW = Math.max(180, vpW);
    vpH = Math.max(120, vpH);
    previewState.vpW = vpW;
    previewState.vpH = vpH;
    vp.style.width = vpW + "px";
    vp.style.height = vpH + "px";
    var sb = document.querySelector("[class*='_sidebarCol']");
    var sbRatio = sb ? Math.max(0, Math.min(0.45, sb.getBoundingClientRect().width / vw)) : 0.2;
    previewState.sbRatio = sbRatio;
    if (sbGuide) {
      sbGuide.style.width = (sbRatio * 100).toFixed(1) + "%";
      sbGuide.style.display = sbRatio > 0.02 ? "block" : "none";
    }
    var mainPct = (1 - sbRatio) * 100;
    var colLeft = sbRatio * 100 + mainPct * 0.14;
    var colWidth = mainPct * 0.72;
    if (chatGuide) {
      chatGuide.style.left = colLeft.toFixed(1) + "%";
      chatGuide.style.width = colWidth.toFixed(1) + "%";
    }
    if (compGuide) {
      compGuide.style.left = colLeft.toFixed(1) + "%";
      compGuide.style.width = colWidth.toFixed(1) + "%";
    }
  }

  function syncPreviewMediaLayout() {
    if (!previewModalEl || !previewState) return;
    var pvImg = document.getElementById("p3r-pv-img");
    var pvVid = document.getElementById("p3r-pv-vid");
    var activeEl = previewState.kind === "image" ? pvImg : pvVid;
    if (activeEl) {
      applyMediaLayout(
        activeEl,
        previewState.mediaW,
        previewState.mediaH,
        previewState.vpW,
        previewState.vpH,
        previewState.draft,
        previewState.isBuiltIn
      );
    }
    var d = previewState.draft;
    var scalePct = Math.round(d.scale * 100);
    var readout = document.getElementById("p3r-pv-readout");
    if (readout) {
      readout.textContent = scalePct + "% · X " + formatSignedPct(d.x) + " · Y " + formatSignedPct(d.y);
    }
    var rngScale = document.getElementById("p3r-pv-scale");
    var valScale = document.getElementById("p3r-pv-scale-val");
    var rngX = document.getElementById("p3r-pv-x");
    var valX = document.getElementById("p3r-pv-x-val");
    var rngY = document.getElementById("p3r-pv-y");
    var valY = document.getElementById("p3r-pv-y-val");
    if (rngScale) {
      rngScale.value = String(scalePct);
      syncRangeFill(rngScale, false);
    }
    if (valScale) valScale.textContent = scalePct + "%";
    if (rngX) {
      rngX.value = String(Math.round(d.x));
      syncRangeFill(rngX, true);
    }
    if (valX) valX.textContent = formatSignedPct(d.x);
    if (rngY) {
      rngY.value = String(Math.round(d.y));
      syncRangeFill(rngY, true);
    }
    if (valY) valY.textContent = formatSignedPct(d.y);
  }

  function closeBackdropPreview(commit) {
    var st = previewState;
    previewState = null;
    if (previewModalEl) {
      previewModalEl.classList.remove("open");
      var pvImg = document.getElementById("p3r-pv-img");
      var pvVid = document.getElementById("p3r-pv-vid");
      if (pvImg) {
        pvImg.removeAttribute("src");
        pvImg.style.display = "none";
      }
      if (pvVid) {
        try { pvVid.pause(); } catch (e) {}
        pvVid.removeAttribute("src");
        try { pvVid.load(); } catch (e) {}
        pvVid.style.display = "none";
      }
    }
    if (!st) return;
    if (commit) {
      if (st.mode === "pick") {
        commitBackdropFile(st.kind, st.file, st.url, st.draft, st.pickGen);
      } else {
        setBgTransform(st.kind, st.draft);
        saveCfg();
        applyStageBackdropTransform();
        syncBackdropControlsUi();
      }
    } else if (st.mode === "pick" && st.url) {
      try { URL.revokeObjectURL(st.url); } catch (e) {}
    }
    if (st.prevFocus && typeof st.prevFocus.focus === "function") {
      try { st.prevFocus.focus(); } catch (e) {}
    }
  }

  function ensurePreviewModal() {
    if (previewModalEl) return previewModalEl;
    previewModalEl = document.createElement("div");
    previewModalEl.id = "p3r-bg-preview-modal";
    previewModalEl.innerHTML =
      '<div id="p3r-bg-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="p3r-pv-title" tabindex="-1">' +
      '  <div class="p3r-pv-head">' +
      '    <span id="p3r-pv-title" data-p3r-i18n="pvTitle">' + tr("pvTitle") + '</span>' +
      '    <button type="button" class="p3r-pv-close" id="p3r-pv-close" aria-label="' + tr("close") + '" title="' + tr("close") + '"><span>×</span></button>' +
      "  </div>" +
      '  <div class="p3r-pv-file" id="p3r-pv-file-name"></div>' +
      '  <div class="p3r-pv-stage-wrap" id="p3r-pv-stage-wrap">' +
      '    <div id="p3r-pv-viewport">' +
      '      <img id="p3r-pv-img" class="p3r-pv-media" alt="" aria-hidden="true">' +
      '      <video id="p3r-pv-vid" class="p3r-pv-media" muted playsinline loop preload="auto"></video>' +
      '      <div class="p3r-pv-guides" aria-hidden="true">' +
      '        <div class="p3r-pv-sidebar-guide" id="p3r-pv-sidebar-guide"></div>' +
      '        <div class="p3r-pv-chat-guide" id="p3r-pv-chat-guide"></div>' +
      '        <div class="p3r-pv-composer-guide" id="p3r-pv-composer-guide"></div>' +
      '        <div class="p3r-pv-cross-h"></div>' +
      '        <div class="p3r-pv-cross-v"></div>' +
      "      </div>" +
      '      <div id="p3r-pv-readout">100% · X 0% · Y 0%</div>' +
      "    </div>" +
      "  </div>" +
      '  <div class="p3r-pv-toolbar">' +
      '    <div class="p3r-pv-presets">' +
      '      <button type="button" class="p3r-pv-preset-btn" id="p3r-pv-preset-reset"><span data-p3r-i18n="pvPresetReset">' + tr("pvPresetReset") + '</span></button>' +
      '      <button type="button" class="p3r-pv-preset-btn" id="p3r-pv-preset-right"><span data-p3r-i18n="pvPresetRight">' + tr("pvPresetRight") + '</span></button>' +
      '      <button type="button" class="p3r-pv-preset-btn" id="p3r-pv-preset-zoom"><span data-p3r-i18n="pvPresetZoom">' + tr("pvPresetZoom") + '</span></button>' +
      "    </div>" +
      '    <button type="button" class="p3r-pv-guide-btn" id="p3r-pv-toggle-guides" aria-pressed="true"><span data-p3r-i18n="pvGuides">' + tr("pvGuides") + '</span></button>' +
      "  </div>" +
      '  <div class="p3r-pv-controls">' +
      '    <div class="p3r-slider-wrap">' +
      '      <div class="p3r-slider-head"><span data-p3r-i18n="pvScale">' + tr("pvScale") + '</span><b id="p3r-pv-scale-val">100%</b></div>' +
      '      <input type="range" id="p3r-pv-scale" min="30" max="300" step="1" value="100">' +
      "    </div>" +
      '    <div class="p3r-pv-xy">' +
      '      <div class="p3r-slider-wrap">' +
      '        <div class="p3r-slider-head"><span data-p3r-i18n="pvOffsetX">' + tr("pvOffsetX") + '</span><b id="p3r-pv-x-val">0%</b></div>' +
      '        <input type="range" class="p3r-range-bipolar" id="p3r-pv-x" min="-150" max="150" step="1" value="0">' +
      "      </div>" +
      '      <div class="p3r-slider-wrap">' +
      '        <div class="p3r-slider-head"><span data-p3r-i18n="pvOffsetY">' + tr("pvOffsetY") + '</span><b id="p3r-pv-y-val">0%</b></div>' +
      '        <input type="range" class="p3r-range-bipolar" id="p3r-pv-y" min="-150" max="150" step="1" value="0">' +
      "      </div>" +
      "    </div>" +
      '    <div class="p3r-pv-hint" data-p3r-i18n="pvHint">' + tr("pvHint") + "</div>" +
      "  </div>" +
      '  <div class="p3r-pv-footer">' +
      '    <button type="button" class="p3r-pv-btn" id="p3r-pv-reset"><span data-p3r-i18n="pvReset">' + tr("pvReset") + '</span></button>' +
      '    <div class="p3r-pv-footer-right">' +
      '      <button type="button" class="p3r-pv-btn" id="p3r-pv-cancel"><span data-p3r-i18n="pvCancel">' + tr("pvCancel") + '</span></button>' +
      '      <button type="button" class="p3r-pv-btn primary" id="p3r-pv-apply"><span data-p3r-i18n="pvApply">' + tr("pvApply") + '</span></button>' +
      "    </div>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(previewModalEl);

    var vp = document.getElementById("p3r-pv-viewport");
    var pvImg = document.getElementById("p3r-pv-img");
    var pvVid = document.getElementById("p3r-pv-vid");
    var rngScale = document.getElementById("p3r-pv-scale");
    var rngX = document.getElementById("p3r-pv-x");
    var rngY = document.getElementById("p3r-pv-y");

    pvImg.addEventListener("load", function () {
      if (!previewState || previewState.kind !== "image") return;
      previewState.mediaW = pvImg.naturalWidth || 0;
      previewState.mediaH = pvImg.naturalHeight || 0;
      syncPreviewMediaLayout();
    });

    pvVid.addEventListener("loadedmetadata", function () {
      if (!previewState || previewState.kind !== "video") return;
      previewState.mediaW = pvVid.videoWidth || 0;
      previewState.mediaH = pvVid.videoHeight || 0;
      syncPreviewMediaLayout();
    });

    var activePointer = null;
    vp.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || !previewState || activePointer !== null) return;
      activePointer = e.pointerId;
      var startX = e.clientX;
      var startY = e.clientY;
      var origX = previewState.draft.x;
      var origY = previewState.draft.y;
      vp.classList.add("p3r-dragging");
      if (typeof vp.setPointerCapture === "function") {
        try { vp.setPointerCapture(activePointer); } catch (err) {}
      }

      function onMove(ev) {
        if (!previewState || ev.pointerId !== activePointer) return;
        var dx = ev.clientX - startX;
        var dy = ev.clientY - startY;
        var vpW = Math.max(1, previewState.vpW);
        var vpH = Math.max(1, previewState.vpH);
        previewState.draft = normalizeBgTransform({
          x: origX + (dx / vpW) * 100,
          y: origY + (dy / vpH) * 100,
          scale: previewState.draft.scale,
        });
        syncPreviewMediaLayout();
      }

      function onEnd(ev) {
        if (ev && ev.pointerId !== undefined && ev.pointerId !== activePointer) return;
        var pid = activePointer;
        activePointer = null;
        vp.classList.remove("p3r-dragging");
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onEnd, true);
        window.removeEventListener("pointercancel", onEnd, true);
        window.removeEventListener("blur", onEnd);
        if (typeof vp.releasePointerCapture === "function") {
          try { vp.releasePointerCapture(pid); } catch (err) {}
        }
      }

      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onEnd, true);
      window.addEventListener("pointercancel", onEnd, true);
      window.addEventListener("blur", onEnd);
    });

    vp.addEventListener(
      "wheel",
      function (e) {
        if (!previewState) return;
        e.preventDefault();
        var step = e.deltaY < 0 ? 0.06 : -0.06;
        previewState.draft = normalizeBgTransform({
          x: previewState.draft.x,
          y: previewState.draft.y,
          scale: previewState.draft.scale + step,
        });
        syncPreviewMediaLayout();
      },
      { passive: false }
    );

    vp.addEventListener("dblclick", function () {
      if (!previewState) return;
      previewState.draft = { x: 0, y: 0, scale: 1 };
      syncPreviewMediaLayout();
    });

    rngScale.addEventListener("input", function () {
      if (!previewState) return;
      previewState.draft = normalizeBgTransform({
        x: previewState.draft.x,
        y: previewState.draft.y,
        scale: (parseFloat(rngScale.value) || 100) / 100,
      });
      syncPreviewMediaLayout();
    });

    rngX.addEventListener("input", function () {
      if (!previewState) return;
      previewState.draft = normalizeBgTransform({
        x: parseFloat(rngX.value) || 0,
        y: previewState.draft.y,
        scale: previewState.draft.scale,
      });
      syncPreviewMediaLayout();
    });

    rngY.addEventListener("input", function () {
      if (!previewState) return;
      previewState.draft = normalizeBgTransform({
        x: previewState.draft.x,
        y: parseFloat(rngY.value) || 0,
        scale: previewState.draft.scale,
      });
      syncPreviewMediaLayout();
    });

    document.getElementById("p3r-pv-preset-reset").addEventListener("click", function () {
      if (!previewState) return;
      previewState.draft = { x: 0, y: 0, scale: 1 };
      syncPreviewMediaLayout();
    });

    document.getElementById("p3r-pv-preset-right").addEventListener("click", function () {
      if (!previewState) return;
      var sbRatio = typeof previewState.sbRatio === "number" ? previewState.sbRatio : 0.2;
      var shiftX = previewState.isBuiltIn ? Math.round(sbRatio * 100) : Math.round((sbRatio / 2) * 100);
      var nextScale = previewState.isBuiltIn
        ? previewState.draft.scale
        : Math.max(previewState.draft.scale, Math.round((1 + sbRatio) * 100) / 100);
      previewState.draft = normalizeBgTransform({
        x: shiftX,
        y: previewState.draft.y,
        scale: nextScale,
      });
      syncPreviewMediaLayout();
    });

    document.getElementById("p3r-pv-preset-zoom").addEventListener("click", function () {
      if (!previewState) return;
      previewState.draft = normalizeBgTransform({
        x: previewState.draft.x,
        y: previewState.draft.y,
        scale: 1.25,
      });
      syncPreviewMediaLayout();
    });

    document.getElementById("p3r-pv-toggle-guides").addEventListener("click", function () {
      previewShowGuides = !previewShowGuides;
      vp.classList.toggle("p3r-guides-off", !previewShowGuides);
      this.setAttribute("aria-pressed", previewShowGuides ? "true" : "false");
    });

    document.getElementById("p3r-pv-reset").addEventListener("click", function () {
      if (!previewState) return;
      previewState.draft = { x: 0, y: 0, scale: 1 };
      syncPreviewMediaLayout();
    });

    document.getElementById("p3r-pv-cancel").addEventListener("click", function () {
      closeBackdropPreview(false);
    });

    document.getElementById("p3r-pv-close").addEventListener("click", function () {
      closeBackdropPreview(false);
    });

    document.getElementById("p3r-pv-apply").addEventListener("click", function () {
      closeBackdropPreview(true);
    });

    previewModalEl.addEventListener("click", function (e) {
      if (e.target === previewModalEl) closeBackdropPreview(false);
    });

    window.addEventListener("pagehide", function () {
      if (previewState && previewState.mode === "pick" && previewState.url) {
        try { URL.revokeObjectURL(previewState.url); } catch (e) {}
      }
      previewState = null;
    });

    return previewModalEl;
  }

  function openBackdropPreview(opts) {
    if (!opts || !opts.url) return;
    if (previewState) closeBackdropPreview(false);
    ensurePreviewModal();
    var kind = opts.kind === "image" ? "image" : "video";
    previewState = {
      mode: opts.mode === "pick" ? "pick" : "adjust",
      kind: kind,
      url: opts.url,
      name: opts.name || "",
      isBuiltIn: Boolean(opts.isBuiltIn),
      file: opts.file || null,
      pickGen: opts.pickGen,
      draft: normalizeBgTransform(opts.transform),
      mediaW: 0,
      mediaH: 0,
      vpW: 320,
      vpH: 200,
      sbRatio: 0.2,
      prevFocus: document.activeElement,
    };

    var fileEl = document.getElementById("p3r-pv-file-name");
    if (fileEl) {
      fileEl.textContent = previewState.name;
      fileEl.title = previewState.name;
    }

    var vpEl = document.getElementById("p3r-pv-viewport");
    if (vpEl) vpEl.classList.toggle("p3r-guides-off", !previewShowGuides);
    var guideBtn = document.getElementById("p3r-pv-toggle-guides");
    if (guideBtn) guideBtn.setAttribute("aria-pressed", previewShowGuides ? "true" : "false");

    var pvImg = document.getElementById("p3r-pv-img");
    var pvVid = document.getElementById("p3r-pv-vid");
    if (kind === "image") {
      try { pvVid.pause(); } catch (e) {}
      pvVid.removeAttribute("src");
      pvVid.style.display = "none";
      pvImg.style.display = "block";
      pvImg.src = opts.url;
      if (pvImg.complete && pvImg.naturalWidth > 0) {
        previewState.mediaW = pvImg.naturalWidth;
        previewState.mediaH = pvImg.naturalHeight;
      }
    } else {
      pvImg.removeAttribute("src");
      pvImg.style.display = "none";
      pvVid.style.display = "block";
      pvVid.src = opts.url;
      try { pvVid.load(); } catch (e) {}
      safePlay(pvVid);
    }

    previewModalEl.classList.add("open");
    layoutPreviewViewport();
    syncPreviewMediaLayout();
    requestAnimationFrame(function () {
      layoutPreviewViewport();
      syncPreviewMediaLayout();
      var dlg = document.getElementById("p3r-bg-preview-dialog");
      if (dlg && typeof dlg.focus === "function") {
        try { dlg.focus({ preventScroll: true }); } catch (e) {}
      }
    });
  }

  /* ========================================================================
     UI STAGE + FLOATING CONTROL DOCK
     ======================================================================== */
  function syncBackdropControlsUi() {
    var submenuOpen = Boolean(cfg.enabled && cfg.bgSubmenuOpen);
    var btnExpand = document.getElementById("p3r-btn-bg-expand");
    if (btnExpand) {
      btnExpand.disabled = !cfg.enabled;
      btnExpand.setAttribute("aria-expanded", submenuOpen ? "true" : "false");
      btnExpand.title = tr("bgSubmenuToggle");
    }
    var submenu = document.getElementById("p3r-bg-submenu");
    if (submenu) {
      submenu.classList.toggle("p3r-bg-collapsed", !submenuOpen);
      submenu.setAttribute("aria-hidden", submenuOpen ? "false" : "true");
      try { submenu.inert = !submenuOpen; } catch (e) {}
    }
    var chkEnabled = document.getElementById("p3r-chk-enabled");
    if (chkEnabled) chkEnabled.setAttribute("aria-label", tr("enabled"));

    var isImg = cfg.bgType === "image";
    var btnImg = document.getElementById("p3r-bg-type-image");
    var btnVid = document.getElementById("p3r-bg-type-video");
    if (btnImg) {
      btnImg.setAttribute("aria-checked", isImg ? "true" : "false");
      btnImg.tabIndex = isImg ? 0 : -1;
    }
    if (btnVid) {
      btnVid.setAttribute("aria-checked", isImg ? "false" : "true");
      btnVid.tabIndex = isImg ? -1 : 0;
    }

    var activeKind = isImg ? "image" : "video";
    var hasCustom = hasCustomBackdrop(activeKind);
    var fileName = getCustomMediaName(activeKind);

    var fileLabel = document.getElementById("p3r-bg-file-name");
    if (fileLabel) {
      if (hasCustom && fileName) {
        fileLabel.textContent = tr("bgCurrentPrefix") + fileName;
        fileLabel.title = fileName;
      } else {
        fileLabel.textContent = tr(isImg ? "bgDefaultImage" : "bgDefaultVideo");
        fileLabel.title = fileLabel.textContent;
      }
    }

    var thumbImg = document.getElementById("p3r-bg-thumb-img");
    var thumbVidMark = document.getElementById("p3r-bg-thumb-vid-mark");
    if (thumbImg && thumbVidMark) {
      if (isImg) {
        var nextThumbSrc = hasCustom && customMedia.image.url ? customMedia.image.url : DEFAULT_IMG_URL;
        if (thumbImg.getAttribute("src") !== nextThumbSrc) thumbImg.src = nextThumbSrc;
        thumbImg.classList.remove("p3r-bg-hidden");
        thumbVidMark.classList.add("p3r-bg-hidden");
      } else {
        if (!hasCustom) {
          if (thumbImg.getAttribute("src") !== DEFAULT_IMG_URL) thumbImg.src = DEFAULT_IMG_URL;
          thumbImg.classList.remove("p3r-bg-hidden");
        } else {
          thumbImg.classList.add("p3r-bg-hidden");
        }
        thumbVidMark.classList.remove("p3r-bg-hidden");
      }
    }

    var thumbScale = document.getElementById("p3r-bg-thumb-scale");
    if (thumbScale) {
      var curTr = getBgTransform(activeKind);
      var isModified = Math.round(curTr.scale * 100) !== 100 || Math.round(curTr.x) !== 0 || Math.round(curTr.y) !== 0;
      thumbScale.textContent = Math.round(curTr.scale * 100) + "%";
      thumbScale.classList.toggle("p3r-bg-hidden", !isModified);
    }

    var btnPick = document.getElementById("p3r-btn-pick-bg");
    if (btnPick) {
      var pickLbl = btnPick.querySelector("span") || btnPick;
      pickLbl.textContent = tr(
        isImg ? (hasCustom ? "bgChangeImage" : "bgPickImage") : (hasCustom ? "bgChangeVideo" : "bgPickVideo")
      );
    }

    var btnClear = document.getElementById("p3r-btn-clear-bg");
    if (btnClear) {
      btnClear.classList.toggle("p3r-bg-hidden", !hasCustom);
      var clearLbl = btnClear.querySelector("span") || btnClear;
      clearLbl.textContent = tr(isImg ? "bgClearImage" : "bgResetVideo");
    }

    var statusEl = document.getElementById("p3r-bg-status");
    if (statusEl) {
      if (bgStatusKey) {
        statusEl.textContent = tr(bgStatusKey);
        statusEl.setAttribute("data-tone", bgStatusTone || "info");
        statusEl.classList.remove("p3r-bg-hidden");
      } else {
        statusEl.textContent = "";
        statusEl.classList.add("p3r-bg-hidden");
      }
    }

    var btnReplay = document.getElementById("p3r-btn-replay");
    if (btnReplay) {
      var replayLbl = btnReplay.querySelector("span") || btnReplay;
      var useCustomVideo = !isImg && hasCustomBackdrop("video");
      btnReplay.disabled = isImg;
      replayLbl.textContent = tr(useCustomVideo ? "replayVideo" : "replay");
    }
  }

  function syncStateToDom() {
    var html = document.documentElement;
    var stage = document.getElementById("p3r-dsh-stage");
    var fxActive = Boolean(cfg.enabled && cfg.btnFx);

    html.classList.toggle("p3r-skin-on", cfg.enabled);
    html.classList.toggle("p3r-chat-scrim", Boolean(cfg.enabled && cfg.chatScrim));
    html.classList.toggle("p3r-peek", Boolean(cfg.enabled && cfg.peek));
    html.classList.toggle("p3r-btn-fx", fxActive);
    html.setAttribute("data-p3r-tri", cfg.triStyle || "b");
    html.classList.toggle("p3r-wm-on", Boolean(cfg.enabled && cfg.watermark));

    if (stage) stage.classList.toggle("p3r-off", !cfg.enabled);
    if (!fxActive) {
      activeHoverTarget = null;
      teardownEffortUi();
    }
    if (!cfg.enabled) {
      if (previewState) closeBackdropPreview(false);
      if (streamingTimer) {
        clearTimeout(streamingTimer);
        streamingTimer = 0;
      }
      html.classList.remove("p3r-streaming");
    }
    updateMoonHudContent();
    positionOverlayWidgets();
    syncBackdropState();

    if (cfg.enabled) {
      syncGlassCssVars();
      applyGlassPass();
    } else {
      clearGlassMarkers();
    }
  }

  function formatAlphaText(val) {
    var pct = Math.round(val * 100);
    return pct === 0 ? tr("transparentZero") : pct + "%";
  }

  function buildSwitchRow(i18nKey, inputId) {
    return (
      '<label class="p3r-row"><span data-p3r-i18n="' +
      i18nKey +
      '">' +
      tr(i18nKey) +
      '</span><span class="p3r-switch"><input type="checkbox" id="' +
      inputId +
      '"><span class="p3r-switch-track"></span></span></label>'
    );
  }

  function mountDom() {
    if (!document.body || document.getElementById("p3r-dsh-stage")) return;
    ensureStyles();
    activeLang = detectDshLang();

    var stage = document.createElement("div");
    stage.id = "p3r-dsh-stage";
    stage.setAttribute("aria-hidden", "true");

    bgImg = document.createElement("img");
    bgImg.id = "p3r-bg-image";
    bgImg.className = "p3r-dsh-bg-img";
    bgImg.alt = "";
    bgImg.setAttribute("aria-hidden", "true");

    loopVid = document.createElement("video");
    loopVid.id = "p3r-vid-loop";
    loopVid.className = "p3r-dsh-vid";
    loopVid.muted = true;
    loopVid.playsInline = true;
    loopVid.loop = true;
    loopVid.preload = "auto";

    introVid = document.createElement("video");
    introVid.id = "p3r-vid-intro";
    introVid.className = "p3r-dsh-vid";
    introVid.muted = true;
    introVid.playsInline = true;
    introVid.preload = "auto";

    stage.appendChild(bgImg);
    stage.appendChild(loopVid);
    stage.appendChild(introVid);
    document.body.insertBefore(stage, document.body.firstChild);
    ensureVideoListeners();

    // Outlined Bleeding P3R Architectural Watermark Layer (toggleable)
    var wm = document.createElement("div");
    wm.id = "p3r-dsh-watermark";
    wm.setAttribute("aria-hidden", "true");
    wm.innerHTML = '<div class="p3r-wm-slash"></div><div class="p3r-wm-word">RELOAD</div>';
    stage.insertAdjacentElement("afterend", wm);

    // Floating Control Dock (P3R Reload Skewed Command Strip)
    var dock = document.createElement("div");
    dock.id = "p3r-dsh-dock";
    dock.innerHTML =
      '<div id="p3r-dsh-card">' +
      '  <div class="p3r-card-head">' +
      '    <span>P3R // RELOAD</span>' +
      '    <button type="button" class="p3r-head-close" id="p3r-btn-close" aria-label="' + tr("close") + '" title="' + tr("close") + '"><span>×</span></button>' +
      "  </div>" +
      '  <div class="p3r-sec-title p3r-sec-first" data-p3r-i18n="secBackdrop">' + tr("secBackdrop") + "</div>" +
      '  <div class="p3r-master-group">' +
      '    <div class="p3r-row p3r-row-master">' +
      '      <button type="button" class="p3r-master-expand" id="p3r-btn-bg-expand" aria-expanded="false" aria-controls="p3r-bg-submenu" title="' + tr("bgSubmenuToggle") + '">' +
      '        <span class="p3r-chevron" aria-hidden="true"><svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><polygon points="2,1 9,5 2,9" fill="currentColor"/></svg></span>' +
      '        <span class="p3r-row-text">' +
      '          <span class="p3r-row-title" data-p3r-i18n="enabled">' + tr("enabled") + '</span>' +
      '          <span class="p3r-row-sub" data-p3r-i18n="enabledSub">' + tr("enabledSub") + '</span>' +
      '        </span>' +
      '      </button>' +
      '      <label class="p3r-switch"><input type="checkbox" id="p3r-chk-enabled" aria-label="' + tr("enabled") + '"><span class="p3r-switch-track"></span></label>' +
      '    </div>' +
      '    <div class="p3r-bg-submenu p3r-bg-collapsed" id="p3r-bg-submenu" aria-hidden="true">' +
      '      <div class="p3r-bg-submenu-inner">' +
      '        <div id="p3r-bg-source">' +
      '          <div class="p3r-bg-seg" id="p3r-bg-type-group" role="radiogroup" aria-label="' + tr("bgType") + '">' +
      '            <button type="button" class="p3r-bg-seg-btn" id="p3r-bg-type-image" role="radio" aria-checked="false"><span data-p3r-i18n="bgTypeImage">' + tr("bgTypeImage") + '</span></button>' +
      '            <button type="button" class="p3r-bg-seg-btn" id="p3r-bg-type-video" role="radio" aria-checked="true"><span data-p3r-i18n="bgTypeVideo">' + tr("bgTypeVideo") + '</span></button>' +
      '          </div>' +
      '          <button type="button" class="p3r-bg-thumb-card" id="p3r-btn-preview-bg">' +
      '            <span class="p3r-bg-thumb-media" aria-hidden="true">' +
      '              <img class="p3r-bg-thumb-img" id="p3r-bg-thumb-img" src="' + DEFAULT_IMG_URL + '" alt="">' +
      '              <span class="p3r-bg-thumb-vid-mark p3r-bg-hidden" id="p3r-bg-thumb-vid-mark">▶</span>' +
      '            </span>' +
      '            <span class="p3r-bg-thumb-meta">' +
      '              <span class="p3r-bg-file" id="p3r-bg-file-name"></span>' +
      '              <span class="p3r-bg-thumb-sub">' +
      '                <span data-p3r-i18n="bgAdjust">' + tr("bgAdjust") + '</span>' +
      '                <span class="p3r-bg-thumb-scale p3r-bg-hidden" id="p3r-bg-thumb-scale">100%</span>' +
      '              </span>' +
      '            </span>' +
      '          </button>' +
      '          <div class="p3r-bg-actions">' +
      '            <button type="button" class="p3r-bg-btn" id="p3r-btn-pick-bg"><span></span></button>' +
      '            <button type="button" class="p3r-bg-btn p3r-bg-btn-clear p3r-bg-hidden" id="p3r-btn-clear-bg"><span></span></button>' +
      '          </div>' +
      '          <div class="p3r-bg-status p3r-bg-hidden" id="p3r-bg-status" role="status" aria-live="polite"></div>' +
      '          <input type="file" id="p3r-file-bg" style="display:none">' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      buildSwitchRow("chatGlass", "p3r-chk-chat-glass") +
      buildSwitchRow("chatScrim", "p3r-chk-chat-scrim") +
      buildSwitchRow("sidebarGlass", "p3r-chk-sidebar-glass") +
      buildSwitchRow("sidebarScrim", "p3r-chk-sidebar-scrim") +
      '  <div class="p3r-sec-title" data-p3r-i18n="secHudFx">' + tr("secHudFx") + "</div>" +
      buildSwitchRow("moonHud", "p3r-chk-moon-hud") +
      buildSwitchRow("walletHud", "p3r-chk-wallet-hud") +
      buildSwitchRow("watermark", "p3r-chk-watermark") +
      buildSwitchRow("btnFx", "p3r-chk-btn-fx") +
      '  <div class="p3r-tri-row">' +
      '    <div class="p3r-tri-lbl" data-p3r-i18n="triStyle">' + tr("triStyle") + "</div>" +
      '    <div class="p3r-tri-seg" id="p3r-tri-group" role="radiogroup" aria-label="' + tr("triStyle") + '">' +
      '      <button type="button" class="p3r-tri-btn" data-p3r-tri-opt="a" role="radio" aria-checked="false"><span data-p3r-i18n="triA">' + tr("triA") + "</span></button>" +
      '      <button type="button" class="p3r-tri-btn" data-p3r-tri-opt="b" role="radio" aria-checked="true"><span data-p3r-i18n="triB">' + tr("triB") + "</span></button>" +
      '      <button type="button" class="p3r-tri-btn" data-p3r-tri-opt="c" role="radio" aria-checked="false"><span data-p3r-i18n="triC">' + tr("triC") + "</span></button>" +
      "    </div>" +
      "  </div>" +
      buildSwitchRow("btnSfx", "p3r-chk-btn-sfx") +
      '  <div class="p3r-sec-title" data-p3r-i18n="secMaterial">' + tr("secMaterial") + "</div>" +
      '  <div class="p3r-slider-wrap">' +
      '    <div class="p3r-slider-head"><span data-p3r-i18n="glassOpacity">' + tr("glassOpacity") + '</span><b id="p3r-alpha-val">48%</b></div>' +
      '    <input type="range" id="p3r-rng-alpha" min="0" max="' + MAX_PANEL_ALPHA + '" step="0.01">' +
      "  </div>" +
      '  <div class="p3r-slider-wrap">' +
      '    <div class="p3r-slider-head"><span data-p3r-i18n="blurStrength">' + tr("blurStrength") + '</span><b id="p3r-blur-val">14px</b></div>' +
      '    <input type="range" id="p3r-rng-blur" min="0" max="' + MAX_BLUR_PX + '" step="1">' +
      "  </div>" +
      '  <div class="p3r-btn-row">' +
      '    <button type="button" class="p3r-mini-btn primary" id="p3r-btn-peek"><span>' + tr("peek") + '</span></button>' +
      '    <button type="button" class="p3r-mini-btn" id="p3r-btn-replay"><span>' + tr("replay") + '</span></button>' +
      '    <button type="button" class="p3r-mini-btn" id="p3r-btn-reset-pos"><span data-p3r-i18n="resetPos">' + tr("resetPos") + '</span></button>' +
      "  </div>" +
      "</div>" +
      '<button type="button" id="p3r-dsh-pill" draggable="false" aria-expanded="false" aria-controls="p3r-dsh-card" title="' + tr("pillTitle") + '">' +
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 148 156" width="100%" height="100%" aria-hidden="true"><defs><filter id="p3r-mk-rim" x="-15%" y="-15%" width="130%" height="130%"><feComponentTransfer in="SourceAlpha" result="thresh"><feFuncA type="discrete" tableValues="0 0 0.35 1 1 1 1 1 1 1"/></feComponentTransfer><feMorphology in="thresh" operator="dilate" radius="2.4" result="dilated"/><feGaussianBlur in="dilated" stdDeviation="0.55" result="soft"/><feFlood flood-color="#7beeff" result="cyan"/><feComposite in="cyan" in2="soft" operator="in" result="outline"/><feMerge><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge></filter><clipPath id="p3r-mk-headcrop"><polygon points="0,0 148,0 148,96 28,136 0,136"/></clipPath></defs><g filter="url(#p3r-mk-rim)"><g clip-path="url(#p3r-mk-headcrop)"><image href="/p3r-skin/makoto-avatar.png?v=1" x="14" y="4" width="108" height="119" preserveAspectRatio="xMidYMid meet"/></g><g transform="translate(80 121) rotate(-19.8)"><rect x="-56" y="-14.5" width="112" height="29" rx="2.5" fill="#0d5ad0" stroke="#7beeff" stroke-width="2"/><polygon class="p3r-mk-hp" points="-47,-8 39,-8 35,-1.5 -51,-1.5" fill="#3cf2ff"/><polygon class="p3r-mk-sp" points="-37,1.5 49,1.5 45,8 -41,8" fill="#f4d81c"/></g></g></svg>' +
      "</button>";

    document.body.appendChild(dock);

    // Unified P3R Double-Sided Swinging Signboard (V-Cord + Matching Front/Back + Real Spring-Pendulum Physics)
    var boardEl = document.createElement("div");
    boardEl.id = "p3r-dsh-board";
    boardEl.innerHTML =
      '<div class="p3r-board-mount" aria-hidden="true"></div>' +
      '<div class="p3r-board-slide">' +
      '  <div class="p3r-board-pendulum">' +
      '    <div class="p3r-board-scene" role="button" tabindex="0" title="' + tr("boardSceneTitle") + '">' +
      '      <div class="p3r-board-flipper">' +
      '        <svg class="p3r-board-cords" viewBox="0 0 192 22" aria-hidden="true">' +
      '          <line x1="96" y1="6" x2="24" y2="21" stroke="#070c1c" stroke-width="3.2" stroke-linecap="round"/>' +
      '          <line x1="96" y1="6" x2="24" y2="21" stroke="#8df5ff" stroke-width="1.3" stroke-linecap="round"/>' +
      '          <line x1="96" y1="6" x2="168" y2="21" stroke="#070c1c" stroke-width="3.2" stroke-linecap="round"/>' +
      '          <line x1="96" y1="6" x2="168" y2="21" stroke="#8df5ff" stroke-width="1.3" stroke-linecap="round"/>' +
      '          <circle cx="96" cy="6" r="3.4" fill="#070c1c" stroke="#3cf2ff" stroke-width="1.5"/>' +
      '        </svg>' +
      '        <div class="p3r-board-face p3r-board-front" id="p3r-dsh-moon">' +
      '          <span class="p3r-board-grommet p3r-board-grommet-l" aria-hidden="true"></span>' +
      '          <span class="p3r-board-grommet p3r-board-grommet-r" aria-hidden="true"></span>' +
      '          <div class="p3r-board-front-bar">CALENDAR // MOON</div>' +
      '          <div class="p3r-board-front-body">' +
      '            <span class="p3r-moon-disc" aria-hidden="true"><span class="p3r-moon-lit"></span><span class="p3r-moon-shadow"></span></span>' +
      '            <span class="p3r-moon-meta"><span class="p3r-moon-date"></span><span class="p3r-moon-sub"></span></span>' +
      '          </div>' +
      '          <span class="p3r-board-flip-cue" aria-hidden="true">⇄ ¥</span>' +
      '          <span class="p3r-board-sheen" aria-hidden="true"></span>' +
      '        </div>' +
      '        <div class="p3r-board-face p3r-board-back" id="p3r-dsh-wallet">' +
      '          <span class="p3r-board-grommet p3r-board-grommet-l" aria-hidden="true"></span>' +
      '          <span class="p3r-board-grommet p3r-board-grommet-r" aria-hidden="true"></span>' +
      '          <div class="p3r-board-back-bar">CURRENT WALLET</div>' +
      '          <div class="p3r-board-back-body">' +
      '            <div class="p3r-wallet-card">' +
      '              <div class="p3r-wallet-top"><span class="p3r-wallet-cur">¥</span><span class="p3r-wallet-amt">--.--</span></div>' +
      '              <div class="p3r-wallet-sub">DEEPSEEK BALANCE</div>' +
      '            </div>' +
      '            <button type="button" class="p3r-wallet-refresh" title="' + tr("walletRefreshBtnTitle") + '" aria-label="' + tr("walletRefreshBtnTitle") + '">↻</button>' +
      '          </div>' +
      '          <span class="p3r-board-flip-cue p3r-board-flip-cue-dark" aria-hidden="true">⇄ ☾</span>' +
      '          <span class="p3r-board-sheen" aria-hidden="true"></span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <button type="button" class="p3r-board-tab" title="' + tr("boardTabTitle") + '" aria-label="' + tr("boardTabTitle") + '">' +
      '      <span class="p3r-board-tab-ind"><span class="p3r-tab-moon">☾</span><span class="p3r-tab-sep">/</span><span class="p3r-tab-yen">¥</span></span>' +
      '      <span class="p3r-board-tab-ico">▲</span>' +
      '    </button>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(boardEl);

    moonEl = boardEl.querySelector("#p3r-dsh-moon");
    moonDateEl = boardEl.querySelector(".p3r-moon-date");
    moonSubEl = boardEl.querySelector(".p3r-moon-sub");
    moonShadowEl = boardEl.querySelector(".p3r-moon-shadow");
    walletEl = boardEl.querySelector("#p3r-dsh-wallet");
    walletCurEl = boardEl.querySelector(".p3r-wallet-cur");
    walletAmtEl = boardEl.querySelector(".p3r-wallet-amt");

    var boardPendulumEl = boardEl.querySelector(".p3r-board-pendulum");
    var boardSceneEl = boardEl.querySelector(".p3r-board-scene");
    var boardFlipperEl = boardEl.querySelector(".p3r-board-flipper");
    var boardSheens = boardEl.querySelectorAll(".p3r-board-sheen");
    var boardTabEl = boardEl.querySelector(".p3r-board-tab");
    var walletRefreshBtn = boardEl.querySelector(".p3r-wallet-refresh");
    var suppressBoardClick = false;
    var boardDragPid = null;
    var isBoardDragging = false;
    var lastHoverImpulseTs = 0;

    // Real damped spring-pendulum & 3D flip physics (auto-sleeps at rest, zero idle CPU)
    var pendAngle = 0;
    var pendVel = 0;
    var flipAngle = cfg.boardFlipped ? 180 : 0;
    var flipVel = 0;
    var flipTarget = flipAngle;
    var boardPhysRaf = 0;
    var boardPhysLastTs = 0;

    function isReducedMotion() {
      return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function renderBoardTransforms() {
      if (boardPendulumEl) {
        boardPendulumEl.style.transform = Math.abs(pendAngle) > 0.005 ? "rotate(" + pendAngle.toFixed(2) + "deg)" : "";
      }
      if (boardFlipperEl) {
        var rad = (flipAngle * Math.PI) / 180;
        var showFront = Math.cos(rad) >= 0;
        if (moonEl) {
          moonEl.style.visibility = showFront ? "visible" : "hidden";
          moonEl.style.pointerEvents = showFront ? "auto" : "none";
        }
        if (walletEl) {
          walletEl.style.visibility = showFront ? "hidden" : "visible";
          walletEl.style.pointerEvents = showFront ? "none" : "auto";
        }
        var sinAbs = Math.abs(Math.sin(rad));
        var liftZ = sinAbs * 18;
        var sc = 1 + sinAbs * 0.04;
        boardFlipperEl.style.transform =
          "translateZ(" + liftZ.toFixed(1) + "px) rotateY(" + flipAngle.toFixed(2) + "deg) scale(" + sc.toFixed(4) + ")";
        var sheenOp = sinAbs * 0.44;
        var sheenShift = (((flipAngle % 180) + 180) % 180) / 180 * 140 - 70;
        for (var si = 0; si < boardSheens.length; si++) {
          boardSheens[si].style.opacity = sheenOp > 0.01 ? sheenOp.toFixed(3) : "0";
          if (sheenOp > 0.01) {
            boardSheens[si].style.transform = "translateX(" + sheenShift.toFixed(1) + "%)";
          }
        }
      }
    }

    function stepBoardPhysics(now) {
      boardPhysRaf = 0;
      if (!boardPhysLastTs) boardPhysLastTs = now;
      var dt = Math.max(0.004, Math.min(0.033, (now - boardPhysLastTs) / 1000));
      boardPhysLastTs = now;

      // Pendulum damped harmonic oscillator
      var pendTarget = 0;
      var kPend = cfg.boardCollapsed ? 180 : 95;
      var cPend = cfg.boardCollapsed ? 18 : 4.4;
      var pendAcc = -kPend * (pendAngle - pendTarget) - cPend * pendVel;
      pendVel += pendAcc * dt;
      pendAngle += pendVel * dt;
      if (pendAngle > 24) { pendAngle = 24; pendVel *= -0.35; }
      else if (pendAngle < -24) { pendAngle = -24; pendVel *= -0.35; }

      // 3D flip damped spring with subtle organic overshoot
      var kFlip = 155;
      var cFlip = 15.8;
      var flipAcc = -kFlip * (flipAngle - flipTarget) - cFlip * flipVel;
      flipVel += flipAcc * dt;
      flipAngle += flipVel * dt;

      renderBoardTransforms();

      var pendSettled = Math.abs(pendAngle) < 0.03 && Math.abs(pendVel) < 0.06;
      var flipSettled = Math.abs(flipAngle - flipTarget) < 0.04 && Math.abs(flipVel) < 0.08;
      if (!isBoardDragging && pendSettled && flipSettled) {
        pendAngle = 0;
        pendVel = 0;
        flipAngle = flipTarget;
        flipVel = 0;
        boardPhysLastTs = 0;
        renderBoardTransforms();
        return;
      }
      boardPhysRaf = requestAnimationFrame(stepBoardPhysics);
    }

    function wakeBoardPhysics() {
      if (isReducedMotion()) {
        pendAngle = 0;
        pendVel = 0;
        flipAngle = flipTarget;
        flipVel = 0;
        renderBoardTransforms();
        return;
      }
      if (!boardPhysRaf) {
        boardPhysLastTs = 0;
        boardPhysRaf = requestAnimationFrame(stepBoardPhysics);
      }
    }

    function kickBoardPendulum(impulseDegPerSec) {
      if (cfg.boardCollapsed || isReducedMotion()) return;
      pendVel = Math.max(-180, Math.min(180, pendVel + impulseDegPerSec));
      wakeBoardPhysics();
    }

    syncBoardFlipExternal = function (isFlipped) {
      var nextTarget = isFlipped ? 180 : 0;
      if (flipTarget !== nextTarget) {
        flipTarget = nextTarget;
        wakeBoardPhysics();
      }
    };

    boardEl.addEventListener(
      "click",
      function (e) {
        if (suppressBoardClick) {
          suppressBoardClick = false;
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true
    );

    function startBoardDrag(e) {
      if (e.button !== 0 || boardDragPid !== null) return;
      if (e.target && e.target.closest && e.target.closest(".p3r-wallet-refresh")) return;
      var pid = e.pointerId;
      boardDragPid = pid;
      var rect = boardEl.getBoundingClientRect();
      var startX = e.clientX;
      var startY = e.clientY;
      var origLeft = rect.left;
      var lastX = e.clientX;
      var moved = false;
      var boardW = Math.max(168, Math.round(rect.width || 192));
      var handle = e.currentTarget;
      var captured = false;
      if (handle && typeof handle.setPointerCapture === "function") {
        try {
          handle.setPointerCapture(pid);
          captured = true;
        } catch (err) {}
      }

      function onMove(ev) {
        if (ev.pointerId !== pid) return;
        var dx = ev.clientX - startX;
        var dy = ev.clientY - startY;
        if (!moved && Math.hypot(dx, dy) <= 5) return;
        if (!moved) {
          moved = true;
          isBoardDragging = true;
          suppressBoardClick = true;
          boardEl.classList.add("p3r-dragging");
          wakeBoardPhysics();
        }
        var vw = window.innerWidth || 1280;
        var nextLeft = Math.max(12, Math.min(Math.max(12, vw - boardW - 12), Math.round(origLeft + dx)));
        boardEl.style.left = nextLeft + "px";
        boardEl.style.right = "auto";
        var vx = ev.clientX - lastX;
        lastX = ev.clientX;
        if (!cfg.boardCollapsed && vx !== 0) {
          // Real inertial impulse: moving right accelerates top anchor right -> board lags left
          pendVel = Math.max(-160, Math.min(160, pendVel - vx * 3.8));
          wakeBoardPhysics();
        }
      }

      function onEnd(ev) {
        if (ev && ev.pointerId !== undefined && ev.pointerId !== pid) return;
        boardDragPid = null;
        isBoardDragging = false;
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onEnd, true);
        window.removeEventListener("pointercancel", onEnd, true);
        window.removeEventListener("blur", onEnd);
        if (captured && handle && typeof handle.releasePointerCapture === "function") {
          try { handle.releasePointerCapture(pid); } catch (err) {}
        }
        boardEl.classList.remove("p3r-dragging");
        if (moved) {
          var finalRect = boardEl.getBoundingClientRect();
          var vw = window.innerWidth || 1280;
          var finalLeft = Math.max(12, Math.min(Math.max(12, vw - boardW - 12), Math.round(finalRect.left)));
          customPos.board = { left: finalLeft };
          saveCustomPos();
          wakeBoardPhysics();
          setTimeout(function () {
            suppressBoardClick = false;
          }, 60);
        }
      }

      window.addEventListener("pointermove", onMove, true);
      window.addEventListener("pointerup", onEnd, true);
      window.addEventListener("pointercancel", onEnd, true);
      window.addEventListener("blur", onEnd);
    }

    boardSceneEl.addEventListener("pointerdown", startBoardDrag);
    boardTabEl.addEventListener("pointerdown", startBoardDrag);

    function toggleBoardFlip() {
      if (!cfg.moonHud || !cfg.walletHud) return;
      cfg.boardFlipped = !cfg.boardFlipped;
      saveCfg();
      boardEl.classList.toggle("p3r-flipped", cfg.boardFlipped);
      flipTarget = cfg.boardFlipped ? 180 : 0;
      flipVel += cfg.boardFlipped ? 55 : -55;
      kickBoardPendulum(cfg.boardFlipped ? 34 : -34);
      wakeBoardPhysics();
      if (cfg.btnSfx) playP3rTone("toggle");
      if (cfg.boardFlipped && !lastWalletData) fetchWalletBalance(false);
    }

    boardSceneEl.addEventListener("click", function () {
      toggleBoardFlip();
    });
    boardSceneEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleBoardFlip();
      }
    });
    boardSceneEl.addEventListener("mouseenter", function (e) {
      var now = performance.now();
      if (now - lastHoverImpulseTs < 380) return;
      lastHoverImpulseTs = now;
      var r = boardSceneEl.getBoundingClientRect();
      var midX = r.left + r.width / 2;
      kickBoardPendulum(e.clientX < midX ? 24 : -24);
    });
    walletRefreshBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      fetchWalletBalance(true);
      kickBoardPendulum(-26);
    });
    boardTabEl.addEventListener("click", function (e) {
      e.stopPropagation();
      cfg.boardCollapsed = !cfg.boardCollapsed;
      saveCfg();
      boardEl.classList.toggle("p3r-collapsed", cfg.boardCollapsed);
      if (cfg.btnSfx) playP3rTone("toggle");
      if (cfg.boardCollapsed) {
        wakeBoardPhysics();
      } else {
        setTimeout(function () {
          kickBoardPendulum(52);
        }, 120);
      }
    });

    renderBoardTransforms();
    updateMoonHudContent();
    positionHangingBoard();
    setTimeout(function () {
      kickBoardPendulum(42);
    }, 260);
    if (!moonTimer) {
      moonTimer = setInterval(function () {
        if (cfg.enabled && cfg.moonHud && !document.hidden) updateMoonHudContent();
      }, 60000);
    }

    installButtonFxEngine();
    installEffortDragEngine();
    ensureP3rBrandLockup();
    if (cfg.walletHud) fetchWalletBalance(false);
    if (!walletTimer) {
      walletTimer = setInterval(function () {
        if (cfg.enabled && cfg.walletHud && !document.hidden) fetchWalletBalance(false);
      }, 45000);
    }

    var card = document.getElementById("p3r-dsh-card");
    var pill = document.getElementById("p3r-dsh-pill");
    var chkEnabled = document.getElementById("p3r-chk-enabled");
    var btnBgExpand = document.getElementById("p3r-btn-bg-expand");
    var bgTypeGroup = document.getElementById("p3r-bg-type-group");
    var btnBgTypeImage = document.getElementById("p3r-bg-type-image");
    var btnBgTypeVideo = document.getElementById("p3r-bg-type-video");
    var btnPickBg = document.getElementById("p3r-btn-pick-bg");
    var btnPreviewBg = document.getElementById("p3r-btn-preview-bg");
    var btnClearBg = document.getElementById("p3r-btn-clear-bg");
    var fileBgInput = document.getElementById("p3r-file-bg");
    var chkChatGlass = document.getElementById("p3r-chk-chat-glass");
    var chkChatScrim = document.getElementById("p3r-chk-chat-scrim");
    var chkSidebarGlass = document.getElementById("p3r-chk-sidebar-glass");
    var chkSidebarScrim = document.getElementById("p3r-chk-sidebar-scrim");
    var chkBtnFx = document.getElementById("p3r-chk-btn-fx");
    var chkBtnSfx = document.getElementById("p3r-chk-btn-sfx");
    var chkMoonHud = document.getElementById("p3r-chk-moon-hud");
    var chkWalletHud = document.getElementById("p3r-chk-wallet-hud");
    var chkWatermark = document.getElementById("p3r-chk-watermark");
    var rngAlpha = document.getElementById("p3r-rng-alpha");
    var alphaVal = document.getElementById("p3r-alpha-val");
    var rngBlur = document.getElementById("p3r-rng-blur");
    var blurVal = document.getElementById("p3r-blur-val");
    var btnPeek = document.getElementById("p3r-btn-peek");
    var btnPeekLabel = btnPeek.querySelector("span") || btnPeek;
    var btnReplay = document.getElementById("p3r-btn-replay");
    var btnResetPos = document.getElementById("p3r-btn-reset-pos");
    var btnClose = document.getElementById("p3r-btn-close");

    chkEnabled.checked = cfg.enabled;
    chkChatGlass.checked = cfg.chatGlass;
    chkChatScrim.checked = cfg.chatScrim;
    chkSidebarGlass.checked = cfg.sidebarGlass;
    chkSidebarScrim.checked = cfg.sidebarScrim;
    chkBtnFx.checked = cfg.btnFx;
    var triGroup = document.getElementById("p3r-tri-group");
    var triBtns = triGroup ? triGroup.querySelectorAll(".p3r-tri-btn") : [];
    function syncTriButtons() {
      for (var ti = 0; ti < triBtns.length; ti++) {
        var opt = triBtns[ti].getAttribute("data-p3r-tri-opt");
        var active = opt === (cfg.triStyle || "b");
        triBtns[ti].setAttribute("aria-checked", active ? "true" : "false");
        triBtns[ti].tabIndex = active ? 0 : -1;
      }
    }
    function setTriStyle(next) {
      var val = next === "a" || next === "c" ? next : "b";
      if (cfg.triStyle === val) return;
      cfg.triStyle = val;
      saveCfg();
      syncTriButtons();
      document.documentElement.setAttribute("data-p3r-tri", val);
      if (cfg.btnSfx) playP3rTone("toggle");
    }
    syncTriButtons();
    for (var tb = 0; tb < triBtns.length; tb++) {
      triBtns[tb].addEventListener("click", function () {
        setTriStyle(this.getAttribute("data-p3r-tri-opt"));
      });
    }
    if (triGroup) {
      triGroup.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        var order = ["a", "b", "c"];
        var idx = order.indexOf(cfg.triStyle || "b");
        var nextIdx = (idx + (e.key === "ArrowRight" ? 1 : 2)) % 3;
        setTriStyle(order[nextIdx]);
        var targetBtn = triGroup.querySelector("[data-p3r-tri-opt='" + order[nextIdx] + "']");
        if (targetBtn && typeof targetBtn.focus === "function") targetBtn.focus();
      });
    }
    chkBtnSfx.checked = cfg.btnSfx;
    chkMoonHud.checked = cfg.moonHud;
    chkWalletHud.checked = cfg.walletHud;
    chkWatermark.checked = cfg.watermark;
    rngAlpha.value = String(cfg.panelAlpha);
    alphaVal.textContent = formatAlphaText(cfg.panelAlpha);
    syncRangeFill(rngAlpha, false);
    rngBlur.value = String(cfg.blurPx);
    blurVal.textContent = cfg.blurPx + "px";
    syncRangeFill(rngBlur, false);

    makeWidgetDraggable(pill, dock, "dock");

    pill.addEventListener("click", function () {
      setDockExpanded(!cfg.dockExpanded);
    });

    btnResetPos.addEventListener("click", function () {
      customPos.dock = null;
      customPos.board = null;
      saveCustomPos();
      positionOverlayWidgets();
    });

    btnClose.addEventListener("click", function () {
      setDockExpanded(false);
    });

    chkEnabled.addEventListener("change", function () {
      cfg.enabled = chkEnabled.checked;
      saveCfg();
      syncStateToDom();
    });

    btnBgExpand.addEventListener("click", function () {
      if (!cfg.enabled) return;
      cfg.bgSubmenuOpen = !cfg.bgSubmenuOpen;
      saveCfg();
      syncBackdropControlsUi();
    });

    function setBgType(nextType) {
      var normalized = nextType === "image" ? "image" : "video";
      if (cfg.bgType === normalized) return;
      mediaPickGen++;
      cfg.bgType = normalized;
      bgStatusKey = "";
      saveCfg();
      syncBackdropState();
    }

    btnBgTypeImage.addEventListener("click", function () {
      setBgType("image");
    });

    btnBgTypeVideo.addEventListener("click", function () {
      setBgType("video");
    });

    bgTypeGroup.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      var next = cfg.bgType === "image" ? "video" : "image";
      setBgType(next);
      var targetBtn = next === "image" ? btnBgTypeImage : btnBgTypeVideo;
      if (targetBtn && typeof targetBtn.focus === "function") targetBtn.focus();
    });

    btnPickBg.addEventListener("click", function () {
      var kind = cfg.bgType === "image" ? "image" : "video";
      fileBgInput.dataset.pickKind = kind;
      fileBgInput.accept =
        kind === "image"
          ? "image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp"
          : "video/mp4,video/webm,video/ogg,video/quicktime,.mp4,.webm,.ogv,.mov,.m4v";
      fileBgInput.value = "";
      fileBgInput.click();
    });

    fileBgInput.addEventListener("change", function () {
      var f = fileBgInput.files && fileBgInput.files[0];
      var kind = fileBgInput.dataset.pickKind === "image" ? "image" : "video";
      fileBgInput.value = "";
      if (!f) return;
      prepareBackdropFilePick(f, kind).then(function (res) {
        if (!res || !res.ok) return;
        openBackdropPreview({
          mode: "pick",
          kind: res.kind,
          url: res.url,
          name: res.name,
          isBuiltIn: false,
          file: res.file,
          pickGen: res.pickGen,
          transform: { x: 0, y: 0, scale: 1 },
        });
      });
    });

    btnPreviewBg.addEventListener("click", function () {
      if (!cfg.enabled) return;
      var kind = cfg.bgType === "image" ? "image" : "video";
      if (kind === "image") {
        var isCustomImg = Boolean(customMedia.image.url);
        openBackdropPreview({
          mode: "adjust",
          kind: "image",
          url: isCustomImg ? customMedia.image.url : DEFAULT_IMG_URL,
          name: isCustomImg ? getCustomMediaName("image") : tr("bgDefaultImage"),
          isBuiltIn: !isCustomImg,
          transform: getBgTransform("image"),
        });
      } else {
        var isCustomVid = Boolean(customMedia.video.url);
        openBackdropPreview({
          mode: "adjust",
          kind: "video",
          url: isCustomVid ? customMedia.video.url : (blobUrls[LOOP_URL] || LOOP_URL),
          name: isCustomVid ? getCustomMediaName("video") : tr("bgDefaultVideo"),
          isBuiltIn: !isCustomVid,
          transform: getBgTransform("video"),
        });
      }
    });

    btnClearBg.addEventListener("click", function () {
      clearCustomBackdrop(cfg.bgType === "image" ? "image" : "video");
    });

    chkChatGlass.addEventListener("change", function () {
      cfg.chatGlass = chkChatGlass.checked;
      saveCfg();
      syncGlassCssVars();
      scheduleGlassPass();
    });

    chkChatScrim.addEventListener("change", function () {
      cfg.chatScrim = chkChatScrim.checked;
      saveCfg();
      syncGlassCssVars();
    });

    chkSidebarGlass.addEventListener("change", function () {
      cfg.sidebarGlass = chkSidebarGlass.checked;
      saveCfg();
      syncGlassCssVars();
      scheduleGlassPass();
    });

    chkSidebarScrim.addEventListener("change", function () {
      cfg.sidebarScrim = chkSidebarScrim.checked;
      saveCfg();
      syncGlassCssVars();
    });

    chkBtnFx.addEventListener("change", function () {
      cfg.btnFx = chkBtnFx.checked;
      saveCfg();
      syncStateToDom();
    });

    chkBtnSfx.addEventListener("change", function () {
      cfg.btnSfx = chkBtnSfx.checked;
      saveCfg();
      if (cfg.btnSfx) playP3rTone("toggle");
    });

    chkMoonHud.addEventListener("change", function () {
      cfg.moonHud = chkMoonHud.checked;
      saveCfg();
      syncStateToDom();
    });

    chkWalletHud.addEventListener("change", function () {
      cfg.walletHud = chkWalletHud.checked;
      saveCfg();
      if (cfg.walletHud && !lastWalletData) fetchWalletBalance(false);
      syncStateToDom();
    });

    chkWatermark.addEventListener("change", function () {
      cfg.watermark = chkWatermark.checked;
      saveCfg();
      syncStateToDom();
    });

    rngAlpha.addEventListener("input", function () {
      cfg.panelAlpha = parseFloat(rngAlpha.value);
      alphaVal.textContent = formatAlphaText(cfg.panelAlpha);
      syncRangeFill(rngAlpha, false);
      saveCfg();
      syncGlassCssVars();
    });

    rngBlur.addEventListener("input", function () {
      cfg.blurPx = parseInt(rngBlur.value, 10) || 0;
      blurVal.textContent = cfg.blurPx + "px";
      syncRangeFill(rngBlur, false);
      saveCfg();
      syncGlassCssVars();
    });

    btnPeek.addEventListener("click", function () {
      cfg.peek = !cfg.peek;
      btnPeekLabel.textContent = tr(cfg.peek ? "restore" : "peek");
      syncStateToDom();
    });

    btnReplay.addEventListener("click", function () {
      if (cfg.bgType === "image") return;
      if (!cfg.enabled) {
        cfg.enabled = true;
        chkEnabled.checked = true;
        saveCfg();
        syncStateToDom();
      }
      playIntroSequence();
    });

    window.addEventListener("p3r-dsh-locale-change", function () {
      applyI18n(false);
    });

    syncStateToDom();
    applyI18n(true);

    var resizeRaf = 0;
    window.addEventListener("resize", function () {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        applyStageBackdropTransform();
        if (previewState) {
          layoutPreviewViewport();
          syncPreviewMediaLayout();
        }
        if (!isFrameAnimating()) positionOverlayWidgets();
        scheduleGlassPass(false);
      });
    });

    var localeTimer = 0;
    function isPluginOwnNode(node) {
      var el = node && node.nodeType === 3 ? node.parentElement : node;
      return Boolean(
        el &&
          el.closest &&
          (el.closest("#p3r-dsh-dock") ||
            el.closest("#p3r-bg-preview-modal") ||
            el.closest("#p3r-fx-layer") ||
            el.closest("#p3r-dsh-wallet") ||
            el.closest("#p3r-dsh-moon") ||
            el.closest("#p3r-dsh-board") ||
            el.closest("#p3r-dsh-watermark") ||
            el.closest("#p3r-dsh-stage") ||
            el.closest("#p3r-effort-float") ||
            el.closest("#p3r-effort-canvas") ||
            el.closest(".p3r-effort-rail") ||
            el.closest(".p3r-composer-frame") ||
            el.closest("[data-p3r-brand]"))
      );
    }
    var observer = new MutationObserver(function (mutations) {
      var needsPass = false;
      var animEnded = false;
      var modalDirty = false;
      var localeDirty = false;
      var domLocaleDirty = false;
      var wasModalOpen = document.documentElement.classList.contains("p3r-modal-open");
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        if (m.type === "attributes") {
          if (m.target === document.documentElement || m.target === document.body) {
            detectedDark = detectThemeDark();
            syncGlassCssVars();
            if (m.attributeName === "lang") localeDirty = true;
          } else if (m.attributeName === "data-animating") {
            if (!m.target.hasAttribute("data-animating")) animEnded = true;
          } else if (!isPluginOwnNode(m.target)) {
            if (
              wasModalOpen ||
              (m.target &&
                m.target.matches &&
                m.target.matches("[role='dialog'], [role='alertdialog']"))
            ) {
              modalDirty = true;
            }
          }
          continue;
        }
        if (m.type === "childList" && m.removedNodes && m.removedNodes.length > 0 && !isPluginOwnNode(m.target)) {
          if (wasModalOpen) {
            modalDirty = true;
          } else {
            for (var r = 0; r < m.removedNodes.length; r++) {
              var rn = m.removedNodes[r];
              if (
                rn &&
                rn.nodeType === 1 &&
                ((rn.matches && rn.matches("[role='dialog'], [role='alertdialog']")) ||
                  (rn.querySelector && rn.querySelector("[role='dialog'], [role='alertdialog']")))
              ) {
                modalDirty = true;
                break;
              }
            }
          }
        }
        if ((m.addedNodes && m.addedNodes.length > 0) || m.type === "characterData") {
          var mt = m.target && m.target.nodeType === 3 ? m.target.parentElement : m.target;
          if (isPluginOwnNode(mt)) continue;
          // Fast-path composer model/effort trigger & active effort pane spinner/check updates
          // so switching thinking levels NEVER triggers a 2400-node full-page applyGlassPass scan.
          if (mt && mt.closest) {
            var hitEffortPane = mt.closest("[role='menu'][data-p3r-effort-pane='1']");
            if (hitEffortPane) {
              if (!looksLikeEffortMenu(hitEffortPane)) enhanceEffortMenus();
              continue;
            }
            var hitTrigger = mt.closest("button[class*='_trigger']");
            if (hitTrigger && hitTrigger.querySelector("[class*='_triggerEffort']")) {
              syncComposerEffortBadges();
              continue;
            }
          }
          // Streamed tokens inside already-marked chat bubbles do not alter page
          // glass regions or UI chrome language; pulse live HUD state without rescanning.
          var hitBubble = mt && mt.closest ? mt.closest("[data-p3r-bubble]") : null;
          if (hitBubble) {
            if (hitBubble.getAttribute("data-p3r-bubble") === "assistant") {
              pulseStreamingState();
            }
            if (m.type === "characterData") continue;
            var hasStructuralAdd = false;
            for (var n = 0; n < m.addedNodes.length; n++) {
              var an = m.addedNodes[n];
              if (an && an.nodeType === 1 && /^(DIV|SECTION|ARTICLE|MAIN|ASIDE|NAV|HEADER|FOOTER)$/.test(an.tagName)) {
                hasStructuralAdd = true;
                break;
              }
            }
            if (!hasStructuralAdd) continue;
          }
          needsPass = true;
          domLocaleDirty = true;
        }
      }
      if (localeDirty) applyI18n(false);
      // Content mutations (e.g. streamed chat text) only matter for language
      // detection when the host locale bridge is absent, and then at most
      // twice a second.
      if (domLocaleDirty && !window.__P3R_DSH_LOCALE__ && !localeTimer) {
        localeTimer = setTimeout(function () {
          localeTimer = 0;
          applyI18n(false);
        }, 500);
      }
      if (modalDirty) {
        syncModalOpenState();
        if (document.documentElement.classList.contains("p3r-modal-open")) {
          scheduleModalRecheck();
        }
      }
      if (animEnded) {
        if (glassTimer) {
          clearTimeout(glassTimer);
          glassTimer = 0;
        }
        scheduleGlassPass(false);
      } else if (needsPass) {
        if (cfg.enabled && cfg.btnFx) enhanceEffortMenus();
        if (cfg.enabled && isFrameAnimating()) ensureP3rBrandLockup();
        scheduleGlassPass(false);
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme", "data-ds-theme-source", "lang"],
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "data-ds-dark-theme", "data-animating", "hidden", "aria-hidden", "data-state", "open", "inert"],
      childList: true,
      characterData: true,
      subtree: true,
    });
    setTimeout(scheduleGlassPass, 350);
    setTimeout(scheduleGlassPass, 1300);
  }

  function bootstrap() {
    if (document.body) {
      mountDom();
    } else {
      requestAnimationFrame(bootstrap);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
