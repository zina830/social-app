/* FIRST ORBIT — Figma screen generator.
   Creates 21 editable 390×844 screens, design tokens and prototype links.
   Runs locally in Figma desktop. No network access. */

(async () => {
  // ---------------------------------------------------------------
  // Palette / fonts
  // ---------------------------------------------------------------

  const C = {
    page: "#C9C4F2",
    bg: "#F5F5F8",
    card: "#FFFFFF",
    surface: "#F0F0F3",
    ink: "#141416",
    soft: "#5F5F66",
    muted: "#8E8E96",
    line: "#E6E6EA",
    lime: "#C9F25C",
    limeStrong: "#B8E83F",
    limeSoft: "#EFF9C8",
    lavender: "#E8E6FA",
    lavenderSoft: "#F4F2FE",
    violet: "#6C5CE7",
    violetStrong: "#5B3DF5",
    dark: "#111113",
    dark2: "#1C1C20",
    danger: "#D94A5E",
    white: "#FFFFFF",
  };

  const SHADOW = {
    type: "DROP_SHADOW",
    color: { r: 0.066, g: 0.066, b: 0.075, a: 0.08 },
    offset: { x: 0, y: 8 },
    radius: 20,
    spread: 0,
    visible: true,
    blendMode: "NORMAL",
  };

  const SCREEN_ORDER = [
    "login", "home", "intent", "profile", "match", "draft", "invite",
    "group", "confirm", "checkin", "feedback", "memory", "me", "safety",
    "notifications", "activities", "activity", "messages", "settings",
    "credit", "invitation",
  ];

  const SCREEN_NAMES = {
    login: "S01 登录",
    home: "S02 首页",
    intent: "S03 一句话组局",
    profile: "S04 画像确认",
    match: "S05 匹配结果",
    draft: "S06 活动草案",
    invite: "S07 邀请与成团",
    group: "S08 活动群",
    confirm: "S09 行前确认",
    checkin: "S10 签到",
    feedback: "S11 活动反馈",
    memory: "S12 记忆卡",
    me: "S13 我的",
    safety: "S14 安全中心",
    notifications: "S15 通知",
    activities: "S16 活动列表",
    activity: "S17 活动详情",
    messages: "S18 消息",
    settings: "S19 设置",
    credit: "S20 信用分",
    invitation: "S21 活动邀请",
  };

  let FONT = {
    regular: null,
    medium: null,
    semibold: null,
    bold: null,
  };

  // ---------------------------------------------------------------
  // Small utilities
  // ---------------------------------------------------------------

  function rgb(hex) {
    const value = hex.replace("#", "");
    return {
      r: parseInt(value.slice(0, 2), 16) / 255,
      g: parseInt(value.slice(2, 4), 16) / 255,
      b: parseInt(value.slice(4, 6), 16) / 255,
    };
  }

  function solid(hex, opacity) {
    return {
      type: "SOLID",
      color: rgb(hex),
      opacity: opacity == null ? 1 : opacity,
    };
  }

  function fillOf(hex, opacity) {
    return [solid(hex, opacity)];
  }

  function fontFor(weight) {
    if (weight === "bold") return FONT.bold;
    if (weight === "semibold") return FONT.semibold;
    if (weight === "medium") return FONT.medium;
    return FONT.regular;
  }

  function makeFrame(name, o) {
    o = o || {};
    const f = figma.createFrame();
    f.name = name;
    f.resize(o.w || 100, o.h || 100);
    f.fills = o.fill === null ? [] : fillOf(o.fill || C.card, o.fillOpacity);
    f.cornerRadius = o.radius || 0;
    f.clipsContent = o.clip !== false;
    if (o.stroke) {
      f.strokes = fillOf(o.stroke);
      f.strokeWeight = o.strokeWeight || 1;
      f.strokeAlign = "INSIDE";
    }
    if (o.shadow) f.effects = [SHADOW];
    if (o.layout) {
      f.layoutMode =
        o.layout === "H" ? "HORIZONTAL" : o.layout === "V" ? "VERTICAL" : o.layout;
      f.primaryAxisSizingMode = o.primary || "FIXED";
      f.counterAxisSizingMode = o.counter || "FIXED";
      f.paddingTop = o.pt || 0;
      f.paddingBottom = o.pb || 0;
      f.paddingLeft = o.pl || 0;
      f.paddingRight = o.pr || 0;
      f.itemSpacing = o.gap || 0;
      f.primaryAxisAlignItems = o.justify || "MIN";
      f.counterAxisAlignItems = o.align || "MIN";
    }
    if (o.parent) o.parent.appendChild(f);
    return f;
  }

  function addText(parent, value, o) {
    o = o || {};
    const t = figma.createText();
    t.fontName = fontFor(o.weight);
    t.characters = value;
    t.fontSize = o.size || 12;
    t.lineHeight = {
      unit: "PIXELS",
      value: o.lh || Math.round((o.size || 12) * 1.4),
    };
    t.fills = fillOf(o.color || C.ink);
    t.textAlignHorizontal = o.align || "LEFT";
    t.textAlignVertical = "TOP";
    if (o.width) {
      t.textAutoResize = "HEIGHT";
      t.resize(o.width, t.height);
    } else {
      t.textAutoResize = "WIDTH_AND_HEIGHT";
    }
    if (o.name) t.name = o.name;
    if (o.letterSpacing) {
      t.letterSpacing = { unit: "PIXELS", value: o.letterSpacing };
    }
    parent.appendChild(t);
    return t;
  }

  function iconNode(parent, name, size, color) {
    const target = size || 20;
    const source = ICONS[name] ? ICONS[name](color || C.ink) : ICONS.help(color || C.ink);
    const svg = source
      .replace('width="24"', `width="${target}"`)
      .replace('height="24"', `height="${target}"`);
    const node = figma.createNodeFromSvg(svg);
    node.name = "图标 / " + name;
    parent.appendChild(node);
    node.resize(target, target);
    return node;
  }

  function iconButton(parent, iconName, o) {
    o = o || {};
    const f = makeFrame("图标按钮 / " + iconName, {
      w: 40,
      h: 40,
      fill: o.fill || C.card,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      shadow: o.shadow !== false,
      parent,
    });
    iconNode(f, iconName, o.size || 19, o.color || C.ink);
    if (o.target) addLink(f, o.target, o.label || "图标按钮");
    return f;
  }

  function artNode(parent, key, size) {
    const svg = (ART[key] || ART.jiuxi).replace(
      "<svg ",
      `<svg width="${size}" height="${size}" `
    );
    const node = figma.createNodeFromSvg(svg);
    node.name = "插图 / " + key;
    parent.appendChild(node);
    node.resize(size, size);
    node.cornerRadius = size >= 120 ? 24 : 16;
    node.clipsContent = true;
    return node;
  }

  function avatar(parent, initial, bg, size, border, borderColor) {
    size = size || 32;
    const f = makeFrame("头像 / " + initial, {
      w: size,
      h: size,
      fill: bg || C.lavender,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      stroke: border ? (borderColor || C.card) : null,
      strokeWeight: border ? 2 : 1,
      parent,
    });
    addText(f, initial, {
      size: size <= 24 ? 10 : 12,
      lh: size <= 24 ? 16 : 16,
      weight: "bold",
      align: "CENTER",
      width: size,
    });
    return f;
  }

  function avatarStack(parent, items, size, dark) {
    size = size || 24;
    const width = items.length * size + Math.max(0, items.length - 1) * 4;
    const f = makeFrame("头像组", {
      w: width,
      h: size,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 4,
      parent,
    });
    items.forEach((item) => {
      avatar(f, item[0], item[1], size, true, dark ? C.dark : C.card);
    });
    return f;
  }

  function progressBar(parent, width, height, pct, bg, fg, bgOpacity) {
    const f = makeFrame("进度", {
      w: width,
      h: height,
      fill: bg || C.line,
      fillOpacity: bgOpacity,
      radius: 999,
      parent,
    });
    const bar = makeFrame("进度值", {
      w: Math.max(2, Math.round(width * pct)),
      h: height,
      fill: fg || C.lime,
      radius: 999,
      parent: f,
    });
    bar.x = 0;
    bar.y = 0;
    return f;
  }

  function tag(parent, label, o) {
    o = o || {};
    const w = o.w || Math.max(40, label.length * 10 + 16);
    const f = makeFrame("标签 / " + label, {
      w,
      h: 24,
      fill: o.bg || C.lavenderSoft,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      pl: 8,
      pr: 8,
      parent,
    });
    addText(f, label, {
      size: 10,
      lh: 16,
      weight: "bold",
      color: o.color || C.ink,
      width: w - 16,
      align: "CENTER",
    });
    return f;
  }

  function chip(parent, label, active, o) {
    o = o || {};
    const w = o.w || Math.max(56, label.length * 12 + 32);
    const f = makeFrame("筛选 / " + label, {
      w,
      h: 32,
      fill: active ? C.lime : C.card,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      stroke: active ? null : C.line,
      parent,
    });
    addText(f, label, {
      size: 12,
      lh: 16,
      weight: "semibold",
      color: active ? C.ink : C.soft,
      width: w - 16,
      align: "CENTER",
    });
    return f;
  }

  function button(parent, label, o) {
    o = o || {};
    const w = o.w || 160;
    const h = o.h || 48;
    const variant = o.variant || "primary";
    const bg = variant === "secondary" ? C.card : variant === "cta" ? C.lime : C.dark;
    const color = variant === "secondary" ? C.ink : variant === "cta" ? C.ink : C.white;
    const f = makeFrame("按钮 / " + label, {
      w,
      h,
      fill: bg,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      gap: 8,
      stroke: variant === "secondary" ? C.line : null,
      parent,
    });
    addText(f, label, {
      size: o.size || 14,
      lh: 24,
      weight: "bold",
      color,
      width: w - 24,
      align: "CENTER",
    });
    if (o.target) addLink(f, o.target, o.linkLabel || label);
    return f;
  }

  function sectionHead(parent, title, count, linkText, target) {
    const f = makeFrame("区块标题 / " + title, {
      w: 358,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      parent,
    });
    const leftW = linkText ? 250 : 358;
    const countW = count ? Math.max(40, count.length * 10 + 16) : 0;
    const left = makeFrame("标题组", {
      w: leftW,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 8,
      parent: f,
    });
    addText(left, title, {
      size: 16,
      lh: 24,
      weight: "bold",
      width: count ? leftW - countW - 8 : leftW,
    });
    if (count) {
      const badge = makeFrame("数量", {
        w: countW,
        h: 24,
        fill: C.lime,
        radius: 999,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        justify: "CENTER",
        parent: left,
      });
      addText(badge, count, {
        size: 10,
        lh: 16,
        weight: "bold",
        width: badge.width - 16,
        align: "CENTER",
      });
    }
    if (linkText) {
      const link = makeFrame("文字链接 / " + linkText, {
        w: 88,
        h: 24,
        fill: null,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        justify: "MAX",
        parent: f,
      });
      addText(link, linkText, {
        size: 12,
        lh: 16,
        weight: "semibold",
        color: C.muted,
        width: 88,
        align: "RIGHT",
      });
      if (target) addLink(link, target, linkText);
    }
    return f;
  }

  function panel(parent, name, o) {
    o = o || {};
    return makeFrame(name || "面板", {
      w: o.w || 358,
      h: o.h || 1,
      fill: o.fill || C.card,
      radius: o.radius == null ? 24 : o.radius,
      stroke: o.stroke === undefined ? C.line : o.stroke,
      layout: "V",
      primary: o.primary || "AUTO",
      counter: "FIXED",
      pt: o.pt == null ? 16 : o.pt,
      pb: o.pb == null ? 16 : o.pb,
      pl: o.pl == null ? 16 : o.pl,
      pr: o.pr == null ? 16 : o.pr,
      gap: o.gap == null ? 8 : o.gap,
      shadow: o.shadow,
      parent,
    });
  }

  function featureCard(parent, o) {
    const card = panel(parent, "活动摘要卡", {
      pt: 16,
      pb: 16,
      pl: 16,
      pr: 16,
      gap: 4,
      shadow: true,
    });
    card.primaryAxisAlignItems = "MIN";
    card.counterAxisAlignItems = "CENTER";
    const art = artNode(card, o.art || "jiuxi", o.size || 120);
    art.layoutAlign = "INHERIT";
    addText(card, o.title, {
      size: 20,
      lh: 24,
      weight: "bold",
      width: 326,
      align: "CENTER",
      name: "活动标题",
    });
    addText(card, o.meta, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
      align: "CENTER",
    });
    if (o.tags) {
      const tags = makeFrame("标签组", {
        w: 326,
        h: 24,
        fill: null,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        justify: "CENTER",
        gap: 8,
        parent: card,
      });
      o.tags.forEach((item) => tag(tags, item, { w: undefined }));
    }
    return card;
  }

  function emptyGap(parent, h) {
    return makeFrame("间距", {
      w: 326,
      h: h || 8,
      fill: null,
      parent,
    });
  }

  // ---------------------------------------------------------------
  // Illustrations & icons
  // ---------------------------------------------------------------

  const ART = {
    jiuxi: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#F7F7F9"/>
      <circle cx="76" cy="24" r="12" fill="#C9F25C"/>
      <path d="M0 60 Q22 38 44 56 T100 46 V100 H0Z" fill="#D8D4F5"/>
      <path d="M0 76 Q28 58 52 72 T100 62 V100 H0Z" fill="#8B7CF6"/>
      <path d="M6 100 C24 82 30 78 40 74 C52 69 58 60 70 58 C82 56 90 62 100 58" stroke="#E6E6EA" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M6 100 C24 82 30 78 40 74 C52 69 58 60 70 58 C82 56 90 62 100 58" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g fill="#6C5CE7"><path d="M18 66 l6-14 6 14z"/><rect x="23" y="66" width="2" height="6" rx="1"/><path d="M82 50 l5-12 5 12z"/><rect x="86" y="50" width="2" height="5" rx="1"/></g>
    </svg>`,
    sunset: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#F7F7F9"/>
      <circle cx="68" cy="32" r="18" fill="#C9F25C"/>
      <path d="M0 60 Q20 46 40 58 T100 50 V100 H0Z" fill="#8B7CF6"/>
      <path d="M0 72 Q26 60 50 70 T100 64 V100 H0Z" fill="#6C5CE7"/>
      <g fill="#111113"><rect x="8" y="72" width="10" height="28"/><rect x="22" y="64" width="8" height="36"/><rect x="34" y="76" width="12" height="24"/><rect x="50" y="68" width="8" height="32"/><rect x="62" y="74" width="10" height="26"/><rect x="76" y="66" width="9" height="34"/><rect x="88" y="78" width="7" height="22"/></g>
      <g stroke="#6C5CE7" stroke-width="2" fill="none" stroke-linecap="round"><path d="M24 30 q4-4 8 0"/><path d="M38 22 q4-4 8 0"/></g>
    </svg>`,
    tea: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#F7F7F9"/>
      <circle cx="22" cy="22" r="10" fill="#C9F25C"/>
      <path d="M0 42 Q30 30 60 40 T100 34 V100 H0Z" fill="#C9F25C"/>
      <path d="M0 56 Q28 44 58 54 T100 48 V100 H0Z" fill="#E8E6FA"/>
      <path d="M0 70 Q32 58 62 68 T100 62 V100 H0Z" fill="#8B7CF6"/>
      <path d="M0 84 Q30 74 60 82 T100 78 V100 H0Z" fill="#6C5CE7"/>
      <g stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"><path d="M4 48 Q30 38 56 46"/><path d="M4 62 Q30 52 58 60"/><path d="M4 76 Q30 66 60 74"/></g>
      <g fill="#6C5CE7"><rect x="70" y="44" width="12" height="9" rx="2"/><path d="M68 44 l8-7 8 7z"/></g>
    </svg>`,
    pagoda: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#F7F7F9"/>
      <circle cx="76" cy="24" r="11" fill="#C9F25C"/>
      <path d="M0 62 Q24 44 48 58 T100 48 V100 H0Z" fill="#E8E6FA"/>
      <path d="M0 78 Q26 64 52 74 T100 68 V100 H0Z" fill="#8B7CF6"/>
      <g fill="#111113"><rect x="35" y="44" width="18" height="26" rx="2"/><path d="M31 44 h26 l-4-6 H35z"/><path d="M33 38 h22 l-4-6 H37z"/><path d="M36 32 h16 l-3-5 H39z"/><rect x="42" y="70" width="4" height="9"/></g>
      <g fill="#6C5CE7"><rect x="10" y="78" width="8" height="22"/><rect x="22" y="72" width="7" height="28"/><rect x="72" y="76" width="9" height="24"/><rect x="84" y="70" width="7" height="30"/></g>
    </svg>`,
    map: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#F7F7F9"/>
      <path d="M0 28 Q20 16 40 28 T80 26 T100 32" stroke="#E6E6EA" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M0 64 Q30 54 50 66 T100 60" stroke="#FFFFFF" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M8 100 C20 72 38 60 58 64 C78 68 86 44 100 40" stroke="#D8D4F5" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="58" cy="52" r="18" fill="#C9F25C"/>
      <circle cx="58" cy="52" r="6" fill="#6C5CE7"/>
      <path d="M58 70 v16" stroke="#6C5CE7" stroke-width="4" stroke-linecap="round"/>
      <rect x="12" y="12" width="24" height="8" rx="4" fill="#E6E6EA"/>
      <rect x="66" y="80" width="22" height="8" rx="4" fill="#E6E6EA"/>
    </svg>`,
  };

  const ICONS = {
    help: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M12 11v6" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M12 7h.01" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    back: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M19 12H5" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="m12 19-7-7 7-7" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bell: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 21h4" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    bellDot: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 21h4" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><circle cx="18" cy="6" r="3" fill="#D94A5E" stroke="#FFFFFF" stroke-width="1.5"/></svg>`,
    settings: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 7h10M18 7h2M4 17h2M10 17h10" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="7" r="2" stroke="${c}" stroke-width="1.8"/><circle cx="8" cy="17" r="2" stroke="${c}" stroke-width="1.8"/></svg>`,
    shield: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 3 20 6v6c0 5-8 9-8 9S4 17 4 12V6l8-3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    share: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="18" cy="5" r="3" stroke="${c}" stroke-width="1.8"/><circle cx="6" cy="12" r="3" stroke="${c}" stroke-width="1.8"/><circle cx="18" cy="19" r="3" stroke="${c}" stroke-width="1.8"/><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" stroke="${c}" stroke-width="1.8"/></svg>`,
    filter: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 6h16M7 12h10M10 18h4" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    more: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="${c}"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>`,
    calendar: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="16" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M8 3v4M16 3v4M3 10h18" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    userPlus: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="8" r="4" stroke="${c}" stroke-width="1.8"/><path d="M2 21a7 7 0 0 1 14 0" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M19 8v6M16 11h6" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    chat: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    check: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="m5 12 4 4L19 6" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chevron: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="m9 18 6-6-6-6" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    arrow: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    arrowUpRight: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 17 17 7M8 7h9v9" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    home: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M3 10.5 12 3l9 7.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 9.5V21h14V9.5" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    compass: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    user: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="${c}" stroke-width="1.8"/><path d="M4 21a8 8 0 0 1 16 0" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    plus: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="${c}" stroke-width="2" stroke-linecap="round"/></svg>`,
    star: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    heart: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    map: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="10" r="3" stroke="${c}" stroke-width="1.8"/></svg>`,
    send: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    edit: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 20h9" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    phone: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6.4 6.4l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    clock: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8"/><path d="M12 7v5l3 2" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    alert: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 9v4M12 17h.01" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M10.3 3.9 2.6 17a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
    lock: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="4" y="10" width="16" height="11" rx="3" stroke="${c}" stroke-width="1.8"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    trash: (c) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };

  // ---------------------------------------------------------------
  // Pages and screens state
  // ---------------------------------------------------------------

  const screens = {};
  const links = [];
  let currentScreenKey = "cover";
  let screensPage = null;
  let pages = {};

  function addLink(node, target, label) {
    links.push({
      node,
      target,
      label: label || "跳转",
      source: currentScreenKey,
    });
  }

  function statusbar(parent) {
    const bar = makeFrame("状态栏", {
      w: 390,
      h: 48,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      parent,
    });
    addText(bar, "9:41", {
      size: 13,
      lh: 16,
      weight: "semibold",
      width: 44,
    });
    const icons = makeFrame("状态图标", {
      w: 72,
      h: 12,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "MAX",
      gap: 4,
      parent: bar,
    });
    const signal = figma.createNodeFromSvg(
      `<svg width="18" height="11" viewBox="0 0 18 11" fill="none"><rect x="0" y="7" width="3" height="4" rx="1" fill="${C.ink}"/><rect x="5" y="5" width="3" height="6" rx="1" fill="${C.ink}"/><rect x="10" y="2.5" width="3" height="8.5" rx="1" fill="${C.ink}"/><rect x="15" y="0" width="3" height="11" rx="1" fill="${C.ink}"/></svg>`
    );
    icons.appendChild(signal);
    signal.resize(18, 11);
    const wifi = figma.createNodeFromSvg(
      `<svg width="16" height="11" viewBox="0 0 16 11" fill="none"><path d="M8 10.5 1 3.9A10 10 0 0 1 15 3.9L8 10.5Z" fill="${C.ink}"/></svg>`
    );
    icons.appendChild(wifi);
    wifi.resize(16, 11);
    const battery = figma.createNodeFromSvg(
      `<svg width="25" height="12" viewBox="0 0 25 12" fill="none"><rect x="1" y="1" width="20" height="10" rx="3" stroke="${C.ink}" stroke-width="1.2"/><rect x="3" y="3" width="16" height="6" rx="1.6" fill="${C.ink}"/><path d="M23 4.5v3a2 2 0 0 0 0-3Z" fill="${C.ink}"/></svg>`
    );
    icons.appendChild(battery);
    battery.resize(25, 12);
  }

  function appbar(parent, o) {
    o = o || {};
    const bar = makeFrame("AppBar", {
      w: 390,
      h: 56,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pb: 8,
      gap: 16,
      align: "CENTER",
      parent,
    });
    const hasBack = !!o.back;
    const hasAction = !!o.action;
    let leftW = hasBack ? 40 : 0;
    let rightW = hasAction ? 40 : 0;
    const titleW = 358 - leftW - rightW - (hasBack && hasAction ? 32 : hasBack || hasAction ? 16 : 0);
    if (hasBack) {
      iconButton(bar, "back", {
        target: o.back,
        label: "顶部返回",
      });
    }
    const stack = makeFrame("标题", {
      w: titleW,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: bar,
    });
    addText(stack, o.title || "", {
      size: 16,
      lh: 24,
      weight: "bold",
      width: titleW,
    });
    if (o.subtitle) {
      addText(stack, o.subtitle, {
        size: 12,
        lh: 16,
        color: C.muted,
        width: titleW,
      });
    }
    if (hasAction) {
      iconButton(bar, o.action.icon || "more", {
        target: o.action.target,
        label: o.action.label || "更多",
      });
    }
    return 56;
  }

  function homeAppbar(parent) {
    const bar = makeFrame("AppBar", {
      w: 390,
      h: 56,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent,
    });
    avatar(bar, "棠", C.lavender, 40);
    const stack = makeFrame("问候", {
      w: 254,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: bar,
    });
    addText(stack, "早上好，许棠", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 254,
    });
    addText(stack, "杭州 · 多云 15°", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 254,
    });
    iconButton(bar, "bellDot", {
      target: "notifications",
      label: "通知",
    });
    return 56;
  }

  function meAppbar(parent) {
    const bar = makeFrame("AppBar", {
      w: 390,
      h: 56,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pb: 8,
      gap: 16,
      align: "CENTER",
      parent,
    });
    const stack = makeFrame("标题", {
      w: 302,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: bar,
    });
    addText(stack, "我的", {
      size: 16,
      lh: 24,
      weight: "bold",
      width: 302,
    });
    addText(stack, "杭州 · 西湖区", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 302,
    });
    iconButton(bar, "settings", {
      target: "settings",
      label: "设置",
    });
    return 56;
  }

  function bottomNav(parent, active) {
    const outer = makeFrame("底部导航", {
      w: 390,
      h: 88,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pt: 8,
      pb: 16,
      pl: 16,
      pr: 16,
      align: "CENTER",
      justify: "CENTER",
      parent,
    });
    const pill = makeFrame("导航胶囊", {
      w: 358,
      h: 64,
      fill: C.dark,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      parent: outer,
    });
    const items = [
      { key: "home", icon: "home", target: "home", label: "本周末" },
      { key: "activities", icon: "calendar", target: "activities", label: "活动" },
      { key: "intent", icon: "plus", target: "intent", label: "组局", fab: true },
      { key: "messages", icon: "chat", target: "messages", label: "消息" },
      { key: "me", icon: "user", target: "me", label: "我的" },
    ];
    items.forEach((item) => {
      if (item.fab) {
        const fab = makeFrame("FAB / 组局", {
          w: 56,
          h: 56,
          fill: C.white,
          radius: 999,
          layout: "H",
          primary: "FIXED",
          counter: "FIXED",
          align: "CENTER",
          justify: "CENTER",
          parent: pill,
        });
        iconNode(fab, "plus", 21, C.dark);
        addLink(fab, "intent", "底部 FAB · 组局");
        return;
      }
      const isActive = active === item.key;
      const itemFrame = makeFrame("Tab / " + item.label, {
        w: 40,
        h: 40,
        fill: null,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        justify: "CENTER",
        parent: pill,
      });
      iconNode(itemFrame, item.icon, 20, isActive ? C.lime : C.muted);
      if (!isActive) {
        addLink(itemFrame, item.target, "底部 Tab · " + item.label);
      }
    });
    return outer;
  }

  function bottomActions(parent, o) {
    o = o || {};
    const bar = makeFrame("底部操作", {
      w: 390,
      h: 72,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pt: 8,
      pb: 16,
      pl: 16,
      pr: 16,
      gap: 8,
      align: "CENTER",
      parent,
    });
    if (o.secondary) {
      button(bar, o.secondary.label, {
        w: 175,
        h: 48,
        variant: "secondary",
        size: o.secondary.size || 13,
        target: o.secondary.target,
        linkLabel: o.secondary.label,
      });
    }
    if (o.primary) {
      button(bar, o.primary.label, {
        w: 175,
        h: 48,
        variant: "primary",
        size: o.primary.size || 14,
        target: o.primary.target,
        linkLabel: o.primary.label,
      });
    }
    return bar;
  }

  function composer(parent, placeholder) {
    const bar = makeFrame("输入栏", {
      w: 390,
      h: 80,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pt: 8,
      pb: 16,
      pl: 16,
      pr: 16,
      gap: 8,
      align: "CENTER",
      parent,
    });
    const plus = iconButton(bar, "plus", {
      fill: C.card,
      label: "添加",
      shadow: true,
    });
    plus.name = "添加按钮";
    const input = makeFrame("输入框", {
      w: 262,
      h: 40,
      fill: C.card,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      align: "CENTER",
      stroke: C.line,
      parent: bar,
    });
    addText(input, placeholder || "在群里说点什么…", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 230,
    });
    const send = makeFrame("发送按钮", {
      w: 40,
      h: 40,
      fill: C.lime,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: bar,
    });
    iconNode(send, "send", 18, C.ink);
    return bar;
  }

  function makeScreen(key, o) {
    currentScreenKey = key;
    const f = figma.createFrame();
    f.name = SCREEN_NAMES[key];
    f.resize(390, 844);
    f.fills = fillOf(C.bg);
    f.clipsContent = true;
    f.layoutMode = "VERTICAL";
    f.primaryAxisSizingMode = "FIXED";
    f.counterAxisSizingMode = "FIXED";
    f.paddingTop = 0;
    f.paddingBottom = 0;
    f.paddingLeft = 0;
    f.paddingRight = 0;
    f.itemSpacing = 0;
    screensPage.appendChild(f);
    screens[key] = f;

    statusbar(f);
    let appbarH = 0;
    if (o.appbar === "home") appbarH = homeAppbar(f);
    else if (o.appbar === "me") appbarH = meAppbar(f);
    else if (o.appbar) appbarH = appbar(f, o.appbar);

    const bottomH = o.bottom === "nav" ? 88 : o.bottom === "actions" ? 72 : o.bottom === "composer" ? 80 : 0;
    const contentH = 844 - 48 - appbarH - bottomH;
    const content = makeFrame("内容", {
      w: 390,
      h: contentH,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      pt: 0,
      pb: 8,
      pl: 16,
      pr: 16,
      gap: 8,
      parent: f,
    });
    try {
      content.overflowDirection = "VERTICAL";
    } catch (error) {
      // Older Figma builds do not expose overflowDirection.
    }
    content.clipsContent = true;

    if (o.bottom === "nav") bottomNav(f, o.activeTab || key);
    if (o.bottom === "actions") bottomActions(f, o.actions || {});
    if (o.bottom === "composer") composer(f, o.composerText);
    return content;
  }

  // ---------------------------------------------------------------
  // Screen builders
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // Shared screen components
  // ---------------------------------------------------------------

  function inputField(parent, label, value, withButton) {
    const field = makeFrame("字段 / " + label, {
      w: 326,
      h: 1,
      fill: null,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      gap: 8,
      parent,
    });
    addText(field, label, {
      size: 12,
      lh: 16,
      weight: "semibold",
      width: 326,
    });
    const row = makeFrame("输入行", {
      w: 326,
      h: 48,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      align: "CENTER",
      parent: field,
    });
    const box = makeFrame("输入框", {
      w: withButton ? 210 : 326,
      h: 48,
      fill: C.bg,
      radius: 16,
      stroke: C.line,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      align: "CENTER",
      parent: row,
    });
    addText(box, value, {
      size: 14,
      lh: 24,
      color: C.ink,
      width: withButton ? 178 : 294,
    });
    if (withButton) {
      button(row, "获取验证码", {
        w: 108,
        h: 48,
        variant: "secondary",
        size: 12,
      });
    }
    return field;
  }

  function divider(parent, w) {
    return makeFrame("分隔线", {
      w: w || 326,
      h: 1,
      fill: C.line,
      parent,
    });
  }

  function formRow(parent, label, value) {
    const row = makeFrame("画像字段 / " + label, {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      align: "CENTER",
      parent,
    });
    addText(row, label, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 72,
    });
    addText(row, value, {
      size: 12,
      lh: 16,
      color: C.ink,
      width: 226,
    });
    iconNode(row, "edit", 16, C.muted);
    return row;
  }

  function statGrid(parent, items, cols) {
    const gap = 8;
    const width = 358;
    const itemW = Math.floor((width - gap * (cols - 1)) / cols);
    const grid = makeFrame("统计", {
      w: width,
      h: 56,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap,
      parent,
    });
    items.forEach((item) => {
      const stat = makeFrame("统计 / " + item.label, {
        w: itemW,
        h: 56,
        fill: C.card,
        radius: 16,
        stroke: C.line,
        layout: "V",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        justify: "CENTER",
        gap: 4,
        parent: grid,
      });
      addText(stat, item.value, {
        size: 14,
        lh: 16,
        weight: "bold",
        width: itemW - 8,
        align: "CENTER",
      });
      addText(stat, item.label, {
        size: 10,
        lh: 16,
        color: C.muted,
        width: itemW - 8,
        align: "CENTER",
      });
    });
    return grid;
  }

  function checkItem(parent, label, checked, w) {
    const width = w || 326;
    const row = makeFrame("清单项 / " + label, {
      w: width,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      align: "CENTER",
      parent,
    });
    const box = makeFrame("勾选框", {
      w: 24,
      h: 24,
      fill: checked ? C.lime : C.card,
      radius: 8,
      stroke: checked ? null : C.line,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: row,
    });
    if (checked) iconNode(box, "check", 14, C.ink);
    addText(row, label, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: width - 32,
    });
    return row;
  }

  function timeline(parent, items) {
    const list = makeFrame("时间线", {
      w: 326,
      h: 1,
      fill: null,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      gap: 8,
      parent,
    });
    items.forEach((item) => {
      const row = makeFrame("时间线节点", {
        w: 326,
        h: 24,
        fill: null,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        gap: 8,
        align: "CENTER",
        parent: list,
      });
      const dot = makeFrame("节点", {
        w: 12,
        h: 12,
        fill: C.lime,
        radius: 999,
        parent: row,
      });
      addText(row, item.time, {
        size: 12,
        lh: 16,
        weight: "bold",
        width: 56,
      });
      addText(row, item.body, {
        size: 12,
        lh: 16,
        color: C.soft,
        width: 242,
      });
    });
    return list;
  }

  function infoRow(parent, label, value, w) {
    const width = w || 326;
    const row = makeFrame("信息 / " + label, {
      w: width,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      parent,
    });
    addText(row, label, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 100,
    });
    addText(row, value, {
      size: 12,
      lh: 16,
      weight: "semibold",
      width: width - 112,
      align: "RIGHT",
    });
    return row;
  }

  function activityCard(parent, o) {
    const dark = !!o.dark;
    const card = makeFrame("活动卡 / " + o.title, {
      w: 358,
      h: 96,
      fill: o.bg || C.card,
      radius: 24,
      stroke: !dark && o.bg === C.card ? C.line : null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 8,
      pr: 8,
      pt: 8,
      pb: 8,
      gap: 16,
      align: "CENTER",
      shadow: !dark,
      parent,
    });
    artNode(card, o.art || "jiuxi", 80);
    const body = makeFrame("活动信息", {
      w: 246,
      h: 80,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 4,
      parent: card,
    });
    const top = makeFrame("标题行", {
      w: 246,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 8,
      parent: body,
    });
    addText(top, o.title, {
      size: 14,
      lh: 20,
      weight: "bold",
      color: dark ? C.white : C.ink,
      width: 208,
    });
    const arrow = makeFrame("箭头", {
      w: 24,
      h: 24,
      fill: dark ? C.dark2 : C.lavenderSoft,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: top,
    });
    iconNode(arrow, "arrowUpRight", 14, dark ? C.white : C.ink);

    const meta = makeFrame("活动信息行", {
      w: 246,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 8,
      parent: body,
    });
    addText(meta, o.time + " · " + o.distance, {
      size: 12,
      lh: 16,
      color: dark ? C.muted : C.soft,
      width: 142,
    });
    tag(meta, o.tag, {
      bg: dark ? C.dark2 : C.lavenderSoft,
      color: dark ? C.lime : C.ink,
    });

    const foot = makeFrame("活动底部", {
      w: 246,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 8,
      parent: body,
    });
    avatarStack(foot, o.avatars, 24, dark);
    const spots = addText(foot, o.spots, {
      size: 12,
      lh: 16,
      weight: "bold",
      color: dark ? C.white : C.ink,
      width: 52,
    });
    spots.textAlignHorizontal = "RIGHT";
    progressBar(
      foot,
      48,
      8,
      o.progress == null ? 0.66 : o.progress,
      dark ? C.white : C.ink,
      dark ? C.lime : C.dark,
      dark ? 0.16 : 0.08
    );
    addLink(card, "activity", "活动卡 · " + o.title);
    return card;
  }

  function altCard(parent, o) {
    const card = makeFrame("备选活动 / " + o.title, {
      w: 358,
      h: 88,
      fill: o.bg,
      radius: 24,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 8,
      pr: 12,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      stroke: o.bg === C.card ? C.line : null,
      shadow: o.bg === C.card,
      parent,
    });
    artNode(card, o.art, 64);
    const body = makeFrame("备选信息", {
      w: 218,
      h: 64,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 4,
      parent: card,
    });
    const top = makeFrame("备选标题", {
      w: 218,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: body,
    });
    addText(top, o.title, {
      size: 14,
      lh: 20,
      weight: "bold",
      width: 160,
    });
    addText(top, o.score, {
      size: 14,
      lh: 20,
      weight: "bold",
      color: C.violet,
      width: 48,
      align: "RIGHT",
    });
    addText(body, o.meta, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 218,
    });
    addText(body, o.reason, {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 218,
    });
    iconNode(card, "arrowUpRight", 20, C.muted);
    addLink(card, "activity", "备选活动 · " + o.title);
    return card;
  }

  function aiMessage(parent, value) {
    const row = makeFrame("AI 消息", {
      w: 358,
      h: 1,
      fill: null,
      layout: "H",
      primary: "AUTO",
      counter: "AUTO",
      gap: 8,
      align: "MIN",
      parent,
    });
    const avatarFrame = makeFrame("AI 头像", {
      w: 32,
      h: 32,
      fill: C.lime,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: row,
    });
    iconNode(avatarFrame, "star", 16, C.ink);
    const bubble = makeFrame("气泡", {
      w: 286,
      h: 1,
      fill: C.card,
      radius: 16,
      layout: "H",
      primary: "AUTO",
      counter: "AUTO",
      pl: 12,
      pr: 12,
      pt: 8,
      pb: 8,
      parent: row,
    });
    addText(bubble, value, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 262,
    });
    return row;
  }

  function userMessage(parent, value) {
    const row = makeFrame("用户消息", {
      w: 358,
      h: 1,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "AUTO",
      justify: "MAX",
      parent,
    });
    const bubble = makeFrame("气泡", {
      w: 250,
      h: 1,
      fill: C.dark,
      radius: 16,
      layout: "H",
      primary: "AUTO",
      counter: "AUTO",
      pl: 12,
      pr: 12,
      pt: 8,
      pb: 8,
      parent: row,
    });
    addText(bubble, value, {
      size: 12,
      lh: 16,
      color: C.white,
      width: 226,
    });
    return row;
  }

  // ---------------------------------------------------------------
  // S01 · Login
  // ---------------------------------------------------------------

  function buildLogin() {
    const content = makeScreen("login", { bottom: null });
    content.primaryAxisAlignItems = "CENTER";
    const brand = makeFrame("品牌", {
      w: 358,
      h: 240,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      gap: 4,
      parent: content,
    });
    artNode(brand, "jiuxi", 120);
    addText(brand, "FIRST ORBIT", {
      size: 10,
      lh: 16,
      weight: "bold",
      color: C.muted,
      width: 326,
      align: "CENTER",
      letterSpacing: 2,
    });
    addText(brand, "让第一次见面，自然一点。", {
      size: 24,
      lh: 32,
      weight: "bold",
      width: 326,
      align: "CENTER",
    });
    addText(brand, "用一句话，让 AI 帮你组一个周末小局。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
      align: "CENTER",
    });

    const form = panel(content, "登录表单", {
      gap: 12,
      shadow: true,
    });
    inputField(form, "手机号", "138 0000 0000");
    inputField(form, "验证码", "1234", true);
    const agreement = makeFrame("协议", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 8,
      parent: form,
    });
    const check = makeFrame("勾选", {
      w: 24,
      h: 24,
      fill: C.lime,
      radius: 8,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: agreement,
    });
    iconNode(check, "check", 14, C.ink);
    addText(agreement, "我已阅读并同意《用户协议》与《隐私政策》", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 294,
    });
    button(form, "进入 FIRST ORBIT", {
      w: 326,
      h: 48,
      variant: "primary",
      target: "home",
      linkLabel: "进入 FIRST ORBIT",
    });
    addText(form, "演示模式：验证码固定为 1234", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 326,
      align: "CENTER",
    });
    addText(content, "继续即表示你同意 FIRST ORBIT 的服务条款与隐私说明。", {
      size: 10,
      lh: 16,
      color: C.muted,
      width: 326,
      align: "CENTER",
    });
  }

  // ---------------------------------------------------------------
  // S02 · Home
  // ---------------------------------------------------------------

  function buildHome() {
    const content = makeScreen("home", {
      appbar: "home",
      bottom: "nav",
      activeTab: "home",
    });
    const hero = makeFrame("Hero / 一句话组局", {
      w: 358,
      h: 232,
      fill: C.violet,
      radius: 32,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 16,
      pb: 16,
      gap: 8,
      parent: content,
    });
    addText(hero, "✦  AI 一句话组局", {
      size: 10,
      lh: 16,
      weight: "bold",
      color: C.lime,
      width: 326,
      letterSpacing: 1,
    });
    addText(hero, "这个周末，\n想怎么过？", {
      size: 28,
      lh: 32,
      weight: "bold",
      color: C.white,
      width: 326,
    });
    const prompt = makeFrame("输入入口", {
      w: 326,
      h: 48,
      fill: C.white,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 8,
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      parent: hero,
    });
    addText(prompt, "周六下午想去近郊走走，4–6 人，别太累…", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 270,
    });
    const send = makeFrame("发送入口", {
      w: 32,
      h: 32,
      fill: C.lime,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: prompt,
    });
    iconNode(send, "arrowUpRight", 16, C.ink);
    addLink(prompt, "intent", "首页 Hero · 一句话组局");

    sectionHead(content, "本周末的局", "4 个", "查看全部", "activities");
    activityCard(content, {
      title: "九溪十八涧 · 轻松徒步",
      time: "周六 14:00",
      distance: "5 km",
      tag: "轻松",
      art: "jiuxi",
      bg: C.limeSoft,
      avatars: [["悦", C.lavender], ["序", C.lime], ["雨", C.sand]],
      spots: "4/6 人",
      progress: 0.66,
    });
    activityCard(content, {
      title: "宝石山日落线",
      time: "周六 16:00",
      distance: "3.5 km",
      tag: "摄影",
      art: "sunset",
      bg: C.lavender,
      avatars: [["序", C.lime], ["知", C.surface]],
      spots: "5/6 人",
      progress: 0.83,
    });
    activityCard(content, {
      title: "十里琅珰 · 茶山线",
      time: "周日 09:30",
      distance: "8 km",
      tag: "中等",
      art: "tea",
      bg: C.card,
      avatars: [["雨", C.sand], ["棠", C.limeStrong]],
      spots: "3/6 人",
      progress: 0.5,
    });
    activityCard(content, {
      title: "玉皇山人文线",
      time: "周日 14:00",
      distance: "4.5 km",
      tag: "人文",
      art: "pagoda",
      bg: C.dark,
      dark: true,
      avatars: [["知", C.surface], ["悦", C.lavender]],
      spots: "4/6 人",
      progress: 0.66,
    });
  }

  // ---------------------------------------------------------------
  // S03 · Intent
  // ---------------------------------------------------------------

  function buildIntent() {
    const content = makeScreen("intent", {
      appbar: {
        back: "home",
        title: "AI 组局",
        subtitle: "Zina AI · 3 分钟帮你组好",
        action: { icon: "more" },
      },
      bottom: "composer",
      composerText: "继续说点什么…",
    });
    const dateWrap = makeFrame("日期", {
      w: 358,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: content,
    });
    const date = makeFrame("日期胶囊", {
      w: 80,
      h: 24,
      fill: C.lavender,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: dateWrap,
    });
    addText(date, "今天 20:14", {
      size: 10,
      lh: 16,
      color: C.soft,
      width: 72,
      align: "CENTER",
    });
    aiMessage(content, "这个周末想去哪里走走？可以说说时间、区域和想要的感觉。");
    userMessage(content, "这周六下午想去近郊走走，4–6 人，别太累。");
    aiMessage(content, "收到。你在杭州哪个片区？想轻松一点，还是有点挑战？");

    const chipWrap = makeFrame("区域选项", {
      w: 358,
      h: 32,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 32,
      gap: 8,
      parent: content,
    });
    chip(chipWrap, "西湖区", true);
    chip(chipWrap, "滨江区", false);
    chip(chipWrap, "拱墅区", false);
    const chipWrap2 = makeFrame("难度选项", {
      w: 358,
      h: 32,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 32,
      gap: 8,
      parent: content,
    });
    chip(chipWrap2, "轻松", true);
    chip(chipWrap2, "中等", false);

    aiMessage(content, "我理解成下面这样。确认后，我就去找合适的人。");

    const summaryWrap = makeFrame("理解卡片外层", {
      w: 358,
      h: 1,
      fill: null,
      layout: "H",
      primary: "AUTO",
      counter: "AUTO",
      pl: 32,
      parent: content,
    });
    const summary = panel(summaryWrap, "理解卡片", {
      w: 326,
      gap: 8,
      shadow: true,
    });
    const head = makeFrame("理解卡片标题", {
      w: 294,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: summary,
    });
    addText(head, "我理解的周末", {
      size: 14,
      lh: 16,
      weight: "bold",
      width: 180,
    });
    tag(head, "AI 解析", {
      bg: C.lime,
      color: C.ink,
      w: 64,
    });
    [
      ["时间", "周六 14:00–17:00"],
      ["区域", "西湖区"],
      ["人数", "4–6 人 · 小规模"],
      ["难度", "轻松 · 不想太累"],
      ["兴趣", "自然 · 摄影"],
    ].forEach((item) => {
      infoRow(summary, item[0], item[1], 294);
    });
    button(summary, "开始匹配", {
      w: 294,
      h: 48,
      variant: "cta",
      target: "profile",
      linkLabel: "开始匹配",
    });
  }

  function statusChip(parent, label, kind) {
    const done = kind !== "pending";
    const w = Math.max(56, label.length * 10 + 16);
    const f = makeFrame("状态 / " + label, {
      w,
      h: 24,
      fill: done ? C.lime : C.lavender,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent,
    });
    addText(f, label, {
      size: 10,
      lh: 16,
      weight: "bold",
      color: kind === "pending" ? C.soft : C.ink,
      width: w - 16,
      align: "CENTER",
    });
    return f;
  }

  function panelTitle(parent, value) {
    return addText(parent, value, {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 326,
    });
  }

  function personRow(parent, initial, name, sub) {
    const row = makeFrame("人员", {
      w: 240,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 12,
      align: "CENTER",
      parent,
    });
    avatar(row, initial, C.lavender, 40);
    const stack = makeFrame("人员信息", {
      w: 188,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: row,
    });
    addText(stack, name, {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 188,
    });
    if (sub) {
      addText(stack, sub, {
        size: 12,
        lh: 16,
        color: C.muted,
        width: 188,
      });
    }
    return row;
  }

  // ---------------------------------------------------------------
  // S04 · Profile
  // ---------------------------------------------------------------

  function buildProfile() {
    const content = makeScreen("profile", {
      appbar: {
        back: "intent",
        title: "确认画像",
        subtitle: "AI 对你的理解 · 可随时修改",
        action: { icon: "more" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "跳过，先用默认", target: "match", size: 12 },
        primary: { label: "保存并匹配", target: "match" },
      },
    });
    const head = makeFrame("画像头部", {
      w: 358,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 16,
      align: "CENTER",
      parent: content,
    });
    avatar(head, "棠", C.lavender, 48);
    const headText = makeFrame("姓名", {
      w: 294,
      h: 56,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: head,
    });
    addText(headText, "许棠", {
      size: 24,
      lh: 32,
      weight: "bold",
      width: 294,
    });
    addText(headText, "杭州 · 西湖区 · 平衡型", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 294,
    });

    const fields = panel(content, "画像字段", { gap: 0 });
    formRow(fields, "兴趣", "摄影 / 自然 / 咖啡");
    divider(fields);
    formRow(fields, "体力", "中等 · 能走 2–3 小时");
    divider(fields);
    formRow(fields, "社交能量", "平衡型 · 不排斥聊天");
    divider(fields);
    formRow(fields, "可用时间", "周六下午 · 13:00–18:00");
    divider(fields);
    formRow(fields, "通勤", "地铁 · 60 分钟内");
    divider(fields);
    formRow(fields, "边界", "不吸烟 · 不劝酒");

    const info = panel(content, "隐私说明");
    panelTitle(info, "这些信息怎么用？");
    addText(info, "只用于匹配和活动推荐，不会公开展示。你可以随时查看、修改或删除。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
    });
  }

  // ---------------------------------------------------------------
  // S05 · Match
  // ---------------------------------------------------------------

  function buildMatch() {
    const content = makeScreen("match", {
      appbar: {
        back: "intent",
        title: "匹配结果",
        subtitle: "为你找到 4 个周末方案",
        action: { icon: "filter" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "换一批", size: 14 },
        primary: { label: "调整条件", target: "intent" },
      },
    });
    const primary = makeFrame("主推荐", {
      w: 358,
      h: 1,
      fill: C.violet,
      radius: 32,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 16,
      pb: 16,
      gap: 8,
      shadow: true,
      parent: content,
    });
    const top = makeFrame("主推荐头部", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: primary,
    });
    tag(top, "主推荐", { bg: C.lime, color: C.ink, w: 64 });
    addText(top, "92% 匹配", {
      size: 12,
      lh: 16,
      weight: "bold",
      color: C.lime,
      width: 90,
      align: "RIGHT",
    });
    const titleRow = makeFrame("主推荐标题", {
      w: 326,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 12,
      parent: primary,
    });
    artNode(titleRow, "jiuxi", 64);
    const titleText = makeFrame("标题信息", {
      w: 250,
      h: 56,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 4,
      parent: titleRow,
    });
    addText(titleText, "九溪十八涧 · 轻松徒步", {
      size: 18,
      lh: 24,
      weight: "bold",
      color: C.white,
      width: 250,
    });
    addText(titleText, "周六 14:00 · 5/6 人 · 5 km · 爬升 120 m", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 250,
    });
    const reasons = makeFrame("匹配理由", {
      w: 326,
      h: 56,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: primary,
    });
    const reasonRow1 = makeFrame("理由第一行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: reasons,
    });
    const reasonRow2 = makeFrame("理由第二行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: reasons,
    });
    tag(reasonRow1, "时间吻合", { bg: C.violetStrong, color: C.white, w: 72 });
    tag(reasonRow1, "通勤 25 分钟", { bg: C.violetStrong, color: C.white, w: 104 });
    tag(reasonRow2, "体力匹配", { bg: C.violetStrong, color: C.white, w: 72 });
    tag(reasonRow2, "都喜欢摄影", { bg: C.violetStrong, color: C.white, w: 88 });
    const foot = makeFrame("主推荐底部", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      gap: 8,
      parent: primary,
    });
    avatarStack(foot, [
      ["悦", C.lavender],
      ["序", C.lime],
      ["雨", C.sand],
      ["知", C.surface],
    ], 24);
    button(foot, "查看草案", {
      w: 124,
      h: 40,
      variant: "cta",
      size: 12,
      target: "draft",
      linkLabel: "查看草案",
    });

    sectionHead(content, "其他备选", "3 个");
    altCard(content, {
      title: "宝石山日落线",
      score: "86%",
      meta: "周六 16:00 · 5/6 人 · 3.5 km",
      reason: "时间稍晚，路线更短，城市日落",
      art: "sunset",
      bg: C.lavender,
    });
    altCard(content, {
      title: "玉皇山人文线",
      score: "81%",
      meta: "周日 14:00 · 4/6 人 · 4.5 km",
      reason: "换一天，人文路线，体力匹配",
      art: "pagoda",
      bg: C.card,
    });
    altCard(content, {
      title: "十里琅珰 · 茶山线",
      score: "78%",
      meta: "周日 09:30 · 3/6 人 · 8 km",
      reason: "中等难度，茶园景观，时间不同",
      art: "tea",
      bg: C.limeSoft,
    });
  }

  // ---------------------------------------------------------------
  // S06 · Draft
  // ---------------------------------------------------------------

  function buildDraft() {
    const content = makeScreen("draft", {
      appbar: {
        back: "match",
        title: "活动草案",
        subtitle: "周六 14:00 · 九溪十八涧",
        action: { icon: "more" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "调整", size: 14 },
        primary: { label: "确认并邀请", target: "invite" },
      },
    });
    featureCard(content, {
      art: "jiuxi",
      title: "九溪十八涧 · 轻松徒步",
      meta: "周六 14:00 · 九溪公交站集合",
      tags: ["轻松", "5 km", "2.5 h"],
    });
    statGrid(content, [
      { value: "5 km", label: "里程" },
      { value: "120 m", label: "爬升" },
      { value: "2.5 h", label: "耗时" },
      { value: "4–6", label: "人数" },
    ], 4);
    const host = panel(content, "局主");
    const hostRow = makeFrame("局主信息", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: host,
    });
    personRow(hostRow, "棠", "许棠 · 局主", "已确认 · 准时参加");
    statusChip(hostRow, "已确认", "done");

    const trip = panel(content, "行程");
    panelTitle(trip, "行程");
    timeline(trip, [
      { time: "14:00", body: "九溪公交站集合" },
      { time: "14:15", body: "出发，沿溪谷步道" },
      { time: "15:30", body: "中途休息 / 拍照" },
      { time: "16:30", body: "到达终点，自由解散" },
    ]);

    const gear = panel(content, "装备清单");
    panelTitle(gear, "装备清单");
    checkItem(gear, "运动鞋", true);
    checkItem(gear, "水（至少 500 ml）", true);
    checkItem(gear, "轻便外套", true);
    checkItem(gear, "充电宝（可选）", false);

    const people = panel(content, "同行者");
    const peopleHead = makeFrame("同行者标题", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: people,
    });
    addText(peopleHead, "同行者", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 240,
    });
    statusChip(peopleHead, "4/6 人", "pending");
    const peopleRow = makeFrame("同行者信息", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: people,
    });
    avatarStack(peopleRow, [
      ["悦", C.lavender],
      ["序", C.lime],
      ["雨", C.sand],
      ["知", C.surface],
    ], 24);
    addText(peopleRow, "还差 2 人", {
      size: 12,
      lh: 16,
      weight: "bold",
      width: 64,
      align: "RIGHT",
    });
  }

  function candidateItem(parent, initial, name, reason, status, pending, bg) {
    const item = makeFrame("候选人 / " + name, {
      w: 358,
      h: 64,
      fill: C.card,
      radius: 20,
      stroke: C.line,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 12,
      pr: 12,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent,
    });
    avatar(item, initial, bg || C.lavender, 40);
    const main = makeFrame("候选人信息", {
      w: 204,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: item,
    });
    addText(main, name, {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 204,
    });
    addText(main, reason, {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 204,
    });
    statusChip(item, status, pending ? "pending" : "done");
    return item;
  }

  function tipRow(parent, value) {
    const row = makeFrame("安全提示", {
      w: 326,
      h: 1,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "AUTO",
      gap: 8,
      align: "MIN",
      parent,
    });
    addText(row, "·", {
      size: 12,
      lh: 16,
      weight: "bold",
      width: 8,
    });
    addText(row, value, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 310,
    });
    return row;
  }

  function ratingRow(parent, activeIndex) {
    const row = makeFrame("评分", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent,
    });
    for (let i = 0; i < 5; i += 1) {
      const active = i === activeIndex;
      const btn = makeFrame("评分 / " + (i + 1), {
        w: 40,
        h: 40,
        fill: active ? C.lime : C.card,
        radius: 999,
        stroke: active ? null : C.line,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        justify: "CENTER",
        parent: row,
      });
      addText(btn, String(i + 1), {
        size: 14,
        lh: 16,
        weight: "bold",
        color: active ? C.ink : C.soft,
        width: 24,
        align: "CENTER",
      });
    }
    return row;
  }

  function memoryStat(parent, value, label) {
    const stat = makeFrame("记忆数据 / " + label, {
      w: 88,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 4,
      parent,
    });
    addText(stat, value, {
      size: 14,
      lh: 16,
      weight: "bold",
      color: C.white,
      width: 84,
      align: "CENTER",
    });
    addText(stat, label, {
      size: 10,
      lh: 16,
      color: C.muted,
      width: 84,
      align: "CENTER",
    });
    return stat;
  }

  // ---------------------------------------------------------------
  // S07 · Invite
  // ---------------------------------------------------------------

  function buildInvite() {
    const content = makeScreen("invite", {
      appbar: {
        back: "draft",
        title: "邀请与成团",
        subtitle: "已接受 3 人 · 还差 1 人",
        action: { icon: "more" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "邀请候补", size: 14 },
        primary: { label: "模拟沈知接受", target: "group", size: 13 },
      },
    });
    const progress = makeFrame("邀请进度", {
      w: 358,
      h: 152,
      fill: C.dark,
      radius: 32,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 16,
      pb: 16,
      gap: 8,
      shadow: true,
      parent: content,
    });
    const numberRow = makeFrame("邀请人数", {
      w: 326,
      h: 48,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      gap: 4,
      parent: progress,
    });
    addText(numberRow, "3", {
      size: 40,
      lh: 48,
      weight: "bold",
      color: C.white,
      width: 24,
    });
    addText(numberRow, "/4", {
      size: 16,
      lh: 24,
      color: C.muted,
      width: 40,
    });
    progressBar(progress, 326, 8, 0.75, C.white, C.lime, 0.16);
    const meta = makeFrame("邀请说明", {
      w: 326,
      h: 16,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      parent: progress,
    });
    addText(meta, "满 4 人自动成团", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 150,
    });
    addText(meta, "邀请截止 23:59", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 150,
      align: "RIGHT",
    });

    sectionHead(content, "候选人", "4 个");
    candidateItem(content, "悦", "林悦", "时间吻合 · 都喜欢摄影", "已接受", false, C.lavender);
    candidateItem(content, "序", "陈序", "体力匹配 · 通勤 20 分钟", "已接受", false, C.lime);
    candidateItem(content, "雨", "周雨", "社交节奏相近 · 喜欢茶", "已接受", false, C.sand);
    candidateItem(content, "知", "沈知", "人文路线 · 体力匹配", "待回复", true, C.surface);

    const basis = panel(content, "匹配依据");
    panelTitle(basis, "匹配依据");
    const tags1 = makeFrame("依据第一行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: basis,
    });
    const tags2 = makeFrame("依据第二行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: basis,
    });
    tag(tags1, "时间吻合", { w: 80 });
    tag(tags1, "体力匹配", { w: 80 });
    tag(tags2, "社交节奏相近", { w: 104 });
    tag(tags2, "都喜欢摄影", { w: 96 });
    addText(basis, "邀请将在 24 小时后失效；满员后自动进入活动群。", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 326,
    });
  }

  // ---------------------------------------------------------------
  // S08 · Group
  // ---------------------------------------------------------------

  function buildGroup() {
    const content = makeScreen("group", {
      appbar: {
        back: "invite",
        title: "九溪十八涧",
        subtitle: "周六 14:00 · 5/6 人",
        action: { icon: "shield", target: "safety", label: "安全中心" },
      },
      bottom: "composer",
    });
    const head = panel(content, "活动群头部", { gap: 8 });
    const headTop = makeFrame("活动群标题", {
      w: 326,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 16,
      align: "CENTER",
      parent: head,
    });
    artNode(headTop, "jiuxi", 64);
    const headText = makeFrame("活动群信息", {
      w: 246,
      h: 56,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: headTop,
    });
    addText(headText, "九溪十八涧 · 轻松徒步", {
      size: 16,
      lh: 24,
      weight: "bold",
      width: 246,
    });
    addText(headText, "周六 14:00 · 九溪公交站", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 246,
    });
    const headFoot = makeFrame("活动群底部", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "SPACE_BETWEEN",
      parent: head,
    });
    avatarStack(headFoot, [
      ["悦", C.lavender],
      ["序", C.lime],
      ["雨", C.sand],
      ["知", C.surface],
      ["棠", C.limeStrong],
    ], 24);
    button(headFoot, "行前确认", {
      w: 104,
      h: 40,
      variant: "cta",
      size: 12,
      target: "confirm",
      linkLabel: "行前确认",
    });

    const dateWrap = makeFrame("日期", {
      w: 358,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: content,
    });
    const date = makeFrame("日期胶囊", {
      w: 88,
      h: 24,
      fill: C.lavender,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: dateWrap,
    });
    addText(date, "今天 20:14", {
      size: 10,
      lh: 16,
      color: C.soft,
      width: 80,
      align: "CENTER",
    });
    aiMessage(content, "欢迎加入这局。周六 14:00 九溪公交站集合，记得提前 10 分钟到。");

    const checklistRow = makeFrame("AI 清单消息", {
      w: 358,
      h: 1,
      fill: null,
      layout: "H",
      primary: "AUTO",
      counter: "AUTO",
      gap: 8,
      align: "MIN",
      parent: content,
    });
    const aiAvatar = makeFrame("AI 头像", {
      w: 32,
      h: 32,
      fill: C.lime,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent: checklistRow,
    });
    iconNode(aiAvatar, "star", 16, C.ink);
    const checkCard = makeFrame("出发前清单", {
      w: 286,
      h: 1,
      fill: C.card,
      radius: 16,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      pl: 12,
      pr: 12,
      pt: 12,
      pb: 12,
      gap: 8,
      shadow: true,
      parent: checklistRow,
    });
    addText(checkCard, "出发前清单", {
      size: 12,
      lh: 16,
      weight: "bold",
      width: 262,
    });
    checkItem(checkCard, "运动鞋", true, 262);
    checkItem(checkCard, "水（至少 500 ml）", true, 262);
    checkItem(checkCard, "轻便外套", false, 262);
    checkItem(checkCard, "充电宝（可选）", false, 262);

    aiMessage(content, "路上可以聊聊：如果只能带一首歌去徒步，你会带哪首？");
    userMessage(content, "收到，周六见！");
    aiMessage(content, "行前 24 小时我会再提醒你确认。有任何不舒服，随时可以在群里说，或点右上角安全中心。");
  }

  // ---------------------------------------------------------------
  // S09 · Confirm
  // ---------------------------------------------------------------

  function buildConfirm() {
    const content = makeScreen("confirm", {
      appbar: {
        back: "group",
        title: "行前确认",
        subtitle: "周六 14:00 · 请提前 10 分钟到",
        action: { icon: "shield", target: "safety", label: "安全中心" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "无法参加", size: 14 },
        primary: { label: "我会准时参加", target: "checkin" },
      },
    });
    featureCard(content, {
      art: "jiuxi",
      title: "九溪十八涧 · 轻松徒步",
      meta: "周六 14:00 · 九溪公交站集合",
      tags: ["多云 15°", "5/6 人"],
    });
    const info = panel(content, "集合信息");
    infoRow(info, "集合点", "九溪公交站");
    infoRow(info, "路线", "九溪十八涧 · 5 km");
    infoRow(info, "紧急联系人", "林悦 138****");

    const gear = panel(content, "装备确认");
    panelTitle(gear, "装备确认");
    checkItem(gear, "运动鞋", true);
    checkItem(gear, "水（至少 500 ml）", true);
    checkItem(gear, "轻便外套", true);
    checkItem(gear, "充电宝（可选）", false);

    const safety = panel(content, "安全提示");
    panelTitle(safety, "安全提示");
    tipRow(safety, "全程走成熟步道，不进入未开发区域。");
    tipRow(safety, "如临时无法参加，请至少提前 24 小时在群里说明。");
    tipRow(safety, "不适或想提前退出，随时告诉局主，不需要理由。");
  }

  // ---------------------------------------------------------------
  // S10 · Checkin
  // ---------------------------------------------------------------

  function buildCheckin() {
    const content = makeScreen("checkin", {
      appbar: {
        back: "confirm",
        title: "签到",
        subtitle: "周六 14:00 · 九溪公交站",
        action: { icon: "shield", target: "safety", label: "安全中心" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "紧急求助", target: "safety", size: 14 },
        primary: { label: "我已到达", target: "feedback" },
      },
    });
    const mapCard = makeFrame("集合点", {
      w: 358,
      h: 224,
      fill: C.card,
      radius: 24,
      stroke: C.line,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      gap: 8,
      shadow: true,
      parent: content,
    });
    artNode(mapCard, "map", 120);
    addText(mapCard, "九溪公交站", {
      size: 20,
      lh: 24,
      weight: "bold",
      width: 326,
      align: "CENTER",
    });
    addText(mapCard, "距集合点约 30 m · 4/5 人已到达", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
      align: "CENTER",
    });

    const people = panel(content, "同行者");
    const peopleHead = makeFrame("同行者标题", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: people,
    });
    addText(peopleHead, "同行者", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 240,
    });
    statusChip(peopleHead, "4/5 已到", "done");
    const peopleRow = makeFrame("同行者信息", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: people,
    });
    avatarStack(peopleRow, [
      ["悦", C.lavender],
      ["序", C.lime],
      ["雨", C.sand],
      ["知", C.surface],
      ["棠", C.limeStrong],
    ], 24);
    addText(peopleRow, "还差 1 人", {
      size: 12,
      lh: 16,
      weight: "bold",
      width: 64,
      align: "RIGHT",
    });
    progressBar(people, 326, 8, 0.8, C.surface, C.lime);

    const arrival = panel(content, "到达后签到");
    panelTitle(arrival, "到达后签到");
    addText(arrival, "点击下方“我已到达”，局主会收到通知；签到成功后信用分 +5。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
    });
    const arrivalTags = makeFrame("到达标签", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: arrival,
    });
    tag(arrivalTags, "14:00 集合", { w: 80 });
    tag(arrivalTags, "公共路线", { w: 80 });
    tag(arrivalTags, "可随时退出", { w: 88 });

    const safety = panel(content, "安全提示");
    panelTitle(safety, "安全提示");
    tipRow(safety, "集合点在公交站旁，注意来往车辆。");
    tipRow(safety, "如找不到集合点，在群里发消息或联系局主。");
    tipRow(safety, "紧急情况请点右上角安全中心或拨打 110/120。");
  }

  // ---------------------------------------------------------------
  // S11 · Feedback
  // ---------------------------------------------------------------

  function buildFeedback() {
    const content = makeScreen("feedback", {
      appbar: {
        back: "checkin",
        title: "活动反馈",
        subtitle: "1 分钟 · 只会用于匹配",
      },
      bottom: "actions",
      actions: {
        secondary: { label: "跳过", target: "memory", size: 14 },
        primary: { label: "提交反馈", target: "memory" },
      },
    });
    featureCard(content, {
      art: "jiuxi",
      size: 80,
      title: "九溪十八涧 · 轻松徒步",
      meta: "12 月 13 日 · 14:00",
    });
    const rating1 = panel(content, "体验评分");
    panelTitle(rating1, "这次体验怎么样？");
    ratingRow(rating1, 4);
    const rating2 = panel(content, "相处评分");
    panelTitle(rating2, "和这群人相处舒服吗？");
    ratingRow(rating2, 3);

    const again = panel(content, "再次出来");
    panelTitle(again, "还愿意和这群人再出来吗？");
    const againRow = makeFrame("再次出来选项", {
      w: 326,
      h: 32,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: again,
    });
    chip(againRow, "愿意", true);
    chip(againRow, "再看看", false);
    chip(againRow, "不愿意", false);

    const tagsPanel = panel(content, "反馈标签");
    panelTitle(tagsPanel, "可选标签");
    const tagsRow1 = makeFrame("标签第一行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: tagsPanel,
    });
    const tagsRow2 = makeFrame("标签第二行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: tagsPanel,
    });
    tag(tagsRow1, "路线轻松", { w: 80 });
    tag(tagsRow1, "节奏舒服", { w: 80 });
    tag(tagsRow2, "话题有趣", { w: 80 });
    tag(tagsRow2, "组织很好", { w: 80 });
    addText(tagsPanel, "反馈不会公开展示；你的选择会帮助我们优化下一次匹配。", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 326,
    });
  }

  // ---------------------------------------------------------------
  // S12 · Memory
  // ---------------------------------------------------------------

  function buildMemory() {
    const content = makeScreen("memory", {
      appbar: {
        back: "feedback",
        title: "记忆卡",
        subtitle: "12 月 13 日 · 九溪十八涧",
        action: { icon: "share", label: "分享" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "查看我的", target: "me", size: 14 },
        primary: { label: "返回首页", target: "home" },
      },
    });
    const card = makeFrame("记忆卡", {
      w: 358,
      h: 1,
      fill: C.dark,
      radius: 32,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      align: "CENTER",
      pl: 16,
      pr: 16,
      pt: 16,
      pb: 16,
      gap: 8,
      shadow: true,
      parent: content,
    });
    artNode(card, "jiuxi", 120);
    addText(card, "SATURDAY · 12.13", {
      size: 10,
      lh: 16,
      weight: "bold",
      letterSpacing: 2,
      color: C.lime,
      width: 326,
      align: "CENTER",
    });
    addText(card, "九溪十八涧", {
      size: 24,
      lh: 32,
      weight: "bold",
      color: C.white,
      width: 326,
      align: "CENTER",
    });
    addText(card, "5 个人一起走过的下午", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 326,
      align: "CENTER",
    });
    const stats = makeFrame("记忆数据", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      gap: 16,
      parent: card,
    });
    memoryStat(stats, "5 km", "里程");
    memoryStat(stats, "120 m", "爬升");
    memoryStat(stats, "2.5 h", "耗时");
    const quote = makeFrame("记忆引用", {
      w: 326,
      h: 1,
      fill: C.dark2,
      radius: 16,
      layout: "H",
      primary: "AUTO",
      counter: "AUTO",
      pl: 12,
      pr: 12,
      pt: 12,
      pb: 12,
      parent: card,
    });
    addText(quote, "你们在溪边聊到了摄影、旅行和最近看的展。有人说，这是最近最放松的一个下午。", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 302,
    });
    avatarStack(card, [
      ["悦", C.lavender],
      ["序", C.lime],
      ["雨", C.sand],
      ["知", C.surface],
      ["棠", C.limeStrong],
    ], 24, true);

    sectionHead(content, "下次推荐", "86%");
    const next = makeFrame("下次推荐卡", {
      w: 358,
      h: 64,
      fill: C.card,
      radius: 24,
      stroke: C.line,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 8,
      pr: 16,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent: content,
    });
    artNode(next, "sunset", 48);
    const nextText = makeFrame("推荐信息", {
      w: 246,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: next,
    });
    addText(nextText, "宝石山日落线", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 246,
    });
    addText(nextText, "周六 16:00 · 5/6 人 · 3.5 km", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 246,
    });
    iconNode(next, "chevron", 16, C.muted);
    addLink(next, "match", "记忆卡 · 下次推荐");

    const update = panel(content, "画像更新");
    panelTitle(update, "AI 更新了你的画像");
    const updateTags = makeFrame("画像标签", {
      w: 326,
      h: 1,
      fill: null,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      gap: 8,
      parent: update,
    });
    const up1 = makeFrame("画像标签第一行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: updateTags,
    });
    const up2 = makeFrame("画像标签第二行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: updateTags,
    });
    tag(up1, "更喜欢轻松路线", { w: 104 });
    tag(up1, "摄影", { w: 56 });
    tag(up2, "4–6 人", { w: 64 });
    tag(up2, "周末下午", { w: 80 });
    addText(update, "下次会优先推荐相似节奏的局，也会避开你不喜欢的活动。", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 326,
    });
  }

  function iconCircle(parent, iconName, bg, size) {
    size = size || 32;
    const f = makeFrame("图标 / " + iconName, {
      w: size,
      h: size,
      fill: bg || C.lavenderSoft,
      radius: 999,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      parent,
    });
    iconNode(f, iconName, size <= 32 ? 16 : 18, C.ink);
    return f;
  }

  function listBox(parent) {
    return makeFrame("列表", {
      w: 358,
      h: 1,
      fill: C.card,
      radius: 24,
      stroke: C.line,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      parent,
    });
  }

  function listDivider(parent) {
    return makeFrame("列表分隔线", {
      w: 358,
      h: 1,
      fill: C.line,
      parent,
    });
  }

  function notificationRow(parent, o) {
    const row = makeFrame("通知 / " + o.title, {
      w: 358,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent,
    });
    iconCircle(row, o.icon, o.bg || C.lavenderSoft, 32);
    const body = makeFrame("通知内容", {
      w: 230,
      h: 48,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: row,
    });
    addText(body, o.title, {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 230,
    });
    addText(body, o.sub, {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 230,
    });
    const meta = makeFrame("通知时间", {
      w: 40,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      align: "MAX",
      justify: "CENTER",
      gap: 4,
      parent: row,
    });
    addText(meta, o.time, {
      size: 10,
      lh: 16,
      color: C.muted,
      width: 40,
      align: "RIGHT",
    });
    if (o.unread) {
      const dot = makeFrame("未读", {
        w: 8,
        h: 8,
        fill: C.violet,
        radius: 999,
        parent: meta,
      });
      dot.x = 32;
    }
    if (o.target) addLink(row, o.target, o.title);
    return row;
  }

  function conversationRow(parent, o) {
    const row = makeFrame("会话 / " + o.title, {
      w: 358,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent,
    });
    if (o.art) {
      artNode(row, o.art, 48);
    } else if (o.avatar) {
      avatar(row, o.avatar, o.bg || C.lavender, 48);
    } else {
      iconCircle(row, o.icon || "chat", o.bg || C.lavenderSoft, 48);
    }
    const body = makeFrame("会话内容", {
      w: 214,
      h: 48,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: row,
    });
    addText(body, o.title, {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 214,
    });
    addText(body, o.sub, {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 214,
    });
    const meta = makeFrame("会话时间", {
      w: 40,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      align: "MAX",
      justify: "CENTER",
      gap: 4,
      parent: row,
    });
    addText(meta, o.time, {
      size: 10,
      lh: 16,
      color: C.muted,
      width: 40,
      align: "RIGHT",
    });
    if (o.unread) {
      const dot = makeFrame("未读", {
        w: 8,
        h: 8,
        fill: C.violet,
        radius: 999,
        parent: meta,
      });
      dot.x = 32;
    }
    addLink(row, o.target, "会话 · " + o.title);
    return row;
  }

  function switchControl(parent, on) {
    const f = makeFrame("开关 / " + (on ? "开" : "关"), {
      w: 44,
      h: 24,
      fill: on ? C.lime : C.line,
      radius: 999,
      parent,
    });
    const knob = makeFrame("开关圆点", {
      w: 18,
      h: 18,
      fill: C.white,
      radius: 999,
      parent: f,
    });
    knob.x = on ? 23 : 3;
    knob.y = 3;
    return f;
  }

  function settingRow(parent, o) {
    const rightW = o.switch ? 44 : 16;
    const bodyW = 270 - rightW;
    const row = makeFrame("设置行 / " + o.title, {
      w: 358,
      h: 56,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent,
    });
    iconCircle(row, o.icon, o.iconBg || C.lavenderSoft, 32);
    const body = makeFrame("设置内容", {
      w: bodyW,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: row,
    });
    addText(body, o.title, {
      size: 14,
      lh: 24,
      weight: "semibold",
      width: bodyW,
    });
    if (o.sub) {
      addText(body, o.sub, {
        size: 12,
        lh: 16,
        color: C.muted,
        width: bodyW,
      });
    }
    if (o.switch) switchControl(row, !!o.on);
    else iconNode(row, "chevron", 16, C.muted);
    if (o.target) addLink(row, o.target, o.title);
    return row;
  }

  function memberRow(parent, initial, name, reason, bg, role) {
    const rightW = role ? 48 : 0;
    const bodyW = 326 - 32 - 8 - (role ? 8 + rightW : 0);
    const row = makeFrame("同行者 / " + name, {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      align: "CENTER",
      parent,
    });
    avatar(row, initial, bg || C.lavender, 32);
    const body = makeFrame("同行者信息", {
      w: bodyW,
      h: 32,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: row,
    });
    addText(body, name, {
      size: 12,
      lh: 16,
      weight: "bold",
      width: bodyW,
    });
    addText(body, reason, {
      size: 10,
      lh: 16,
      color: C.muted,
      width: bodyW,
    });
    if (role) statusChip(row, role, "pending");
    return row;
  }

  // ---------------------------------------------------------------
  // S13 · Me
  // ---------------------------------------------------------------

  function buildMe() {
    const content = makeScreen("me", {
      appbar: "me",
      bottom: "nav",
      activeTab: "me",
    });
    const profile = makeFrame("个人头部", {
      w: 358,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 16,
      align: "CENTER",
      parent: content,
    });
    avatar(profile, "棠", C.lavender, 48);
    const profileText = makeFrame("个人资料", {
      w: 294,
      h: 56,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: profile,
    });
    addText(profileText, "许棠", {
      size: 24,
      lh: 32,
      weight: "bold",
      width: 294,
    });
    addText(profileText, "视觉设计师 · 社交节奏：平衡型", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 294,
    });

    const credit = makeFrame("信用分卡", {
      w: 358,
      h: 152,
      fill: C.violet,
      radius: 24,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 16,
      pb: 16,
      gap: 8,
      parent: content,
    });
    addText(credit, "信用分", {
      size: 10,
      lh: 16,
      weight: "bold",
      letterSpacing: 1,
      color: C.lime,
      width: 326,
    });
    addText(credit, "105", {
      size: 32,
      lh: 40,
      weight: "bold",
      color: C.white,
      width: 326,
    });
    const creditMeta = makeFrame("信用说明", {
      w: 326,
      h: 16,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      parent: credit,
    });
    addText(creditMeta, "信用良好 · 无爽约", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 180,
    });
    addText(creditMeta, "查看明细", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 100,
      align: "RIGHT",
    });
    progressBar(credit, 326, 8, 0.88, C.white, C.lime, 0.16);
    addLink(credit, "credit", "信用分卡");

    statGrid(content, [
      { value: "3", label: "参加活动" },
      { value: "2", label: "记忆卡" },
      { value: "0", label: "小圈子" },
    ], 3);

    sectionHead(content, "活动历史", "2 次");
    const history = listBox(content);
    const h1 = makeFrame("历史 / 九溪", {
      w: 358,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent: history,
    });
    artNode(h1, "jiuxi", 48);
    const h1Text = makeFrame("历史信息", {
      w: 238,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: h1,
    });
    addText(h1Text, "九溪十八涧 · 轻松徒步", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 238,
    });
    addText(h1Text, "12 月 13 日 · 已完成", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 238,
    });
    iconNode(h1, "chevron", 16, C.muted);
    addLink(h1, "memory", "历史 · 九溪");
    listDivider(history);
    const h2 = makeFrame("历史 / 宝石山", {
      w: 358,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent: history,
    });
    artNode(h2, "sunset", 48);
    const h2Text = makeFrame("历史信息", {
      w: 238,
      h: 40,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: h2,
    });
    addText(h2Text, "宝石山日落线", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 238,
    });
    addText(h2Text, "11 月 29 日 · 已完成", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 238,
    });
    iconNode(h2, "chevron", 16, C.muted);
    addLink(h2, "memory", "历史 · 宝石山");

    sectionHead(content, "设置");
    const settings = listBox(content);
    settingRow(settings, { icon: "user", title: "我的画像", sub: "兴趣、节奏与社交偏好", target: "profile" });
    listDivider(settings);
    settingRow(settings, { icon: "phone", title: "紧急联系人", sub: "林悦 138****" });
    listDivider(settings);
    settingRow(settings, { icon: "shield", title: "安全中心", sub: "求助、举报与安全提示", target: "safety" });
    listDivider(settings);
    settingRow(settings, { icon: "settings", title: "设置", sub: "通知、隐私与账号", target: "settings" });
  }

  // ---------------------------------------------------------------
  // S14 · Safety
  // ---------------------------------------------------------------

  function buildSafety() {
    const content = makeScreen("safety", {
      appbar: {
        back: "me",
        title: "安全中心",
        subtitle: "紧急情况优先",
      },
      bottom: null,
    });
    const hero = makeFrame("安全求助", {
      w: 358,
      h: 224,
      fill: C.dark,
      radius: 32,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      align: "CENTER",
      justify: "CENTER",
      pl: 16,
      pr: 16,
      pt: 16,
      pb: 16,
      gap: 8,
      shadow: true,
      parent: content,
    });
    artNode(hero, "map", 64);
    addText(hero, "需要帮助吗？", {
      size: 20,
      lh: 24,
      weight: "bold",
      color: C.white,
      width: 326,
      align: "CENTER",
    });
    addText(hero, "紧急情况请联系 110 / 120，或立刻告诉局主。", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 326,
      align: "CENTER",
    });
    const actions = makeFrame("求助按钮", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: hero,
    });
    button(actions, "拨打 110", {
      w: 159,
      h: 40,
      variant: "cta",
      size: 12,
    });
    button(actions, "拨打 120", {
      w: 159,
      h: 40,
      variant: "secondary",
      size: 12,
    });

    sectionHead(content, "紧急联系人", null, "编辑");
    const contacts = listBox(content);
    settingRow(contacts, { icon: "phone", title: "林悦", sub: "138**** · 紧急联系人" });

    sectionHead(content, "社区安全");
    const community = listBox(content);
    settingRow(community, { icon: "alert", title: "举报用户或活动" });
    listDivider(community);
    settingRow(community, { icon: "lock", title: "拉黑记录" });
    listDivider(community);
    settingRow(community, { icon: "help", title: "活动安全须知" });

    const tips = panel(content, "安全提示");
    panelTitle(tips, "安全提示");
    tipRow(tips, "只参加公共场所、成熟路线的活动。");
    tipRow(tips, "出发前确认集合点和紧急联系人。");
    tipRow(tips, "任何时候感到不适，都可以直接退出。");
    addText(content, "FIRST ORBIT 不提供医疗或救援建议；紧急情况请联系专业机构。", {
      size: 10,
      lh: 16,
      color: C.muted,
      width: 358,
      align: "CENTER",
    });
  }

  // ---------------------------------------------------------------
  // S15 · Notifications
  // ---------------------------------------------------------------

  function buildNotifications() {
    const content = makeScreen("notifications", {
      appbar: {
        back: "home",
        title: "通知",
        subtitle: "2 条未读 · 全部提醒",
        action: { icon: "check", label: "全部已读" },
      },
      bottom: null,
    });
    sectionHead(content, "今天", "2 条未读");
    const today = listBox(content);
    notificationRow(today, {
      icon: "calendar",
      bg: C.limeSoft,
      title: "行前提醒",
      sub: "明天 14:00 九溪集合，记得带水",
      time: "10:30",
      unread: true,
      target: "confirm",
    });
    listDivider(today);
    notificationRow(today, {
      icon: "userPlus",
      bg: C.lavender,
      title: "新的活动邀请",
      sub: "林悦邀请你加入「九溪十八涧」",
      time: "09:12",
      unread: true,
      target: "invitation",
    });

    sectionHead(content, "更早");
    const earlier = listBox(content);
    notificationRow(earlier, {
      icon: "chat",
      title: "活动已成团",
      sub: "九溪十八涧 · 活动群已创建",
      time: "昨天",
      target: "group",
    });
    listDivider(earlier);
    notificationRow(earlier, {
      icon: "shield",
      bg: C.limeSoft,
      title: "信用分更新",
      sub: "到场 +5，当前信用分 105",
      time: "昨天",
      target: "credit",
    });
    listDivider(earlier);
    notificationRow(earlier, {
      icon: "alert",
      title: "周末出行安全提示",
      sub: "降温 4°C，徒步请带好外套",
      time: "12/10",
      target: "safety",
    });

    const settings = panel(content, "提醒设置");
    panelTitle(settings, "提醒设置");
    addText(settings, "行前提醒会在活动前 24 小时与 2 小时各推送一次。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
    });
    const manage = makeFrame("管理通知设置", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: settings,
    });
    addText(manage, "管理通知设置", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 240,
    });
    iconNode(manage, "chevron", 16, C.muted);
    addLink(manage, "settings", "管理通知设置");
  }

  // ---------------------------------------------------------------
  // S16 · Activities
  // ---------------------------------------------------------------

  function buildActivities() {
    const content = makeScreen("activities", {
      appbar: {
        title: "发现活动",
        subtitle: "杭州 · 本周末 6 个局",
        action: { icon: "filter", label: "筛选" },
      },
      bottom: "nav",
      activeTab: "activities",
    });
    const filters = makeFrame("筛选行", {
      w: 358,
      h: 32,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: content,
    });
    chip(filters, "全部", true, { w: 56 });
    chip(filters, "周六", false, { w: 56 });
    chip(filters, "周日", false, { w: 56 });
    chip(filters, "轻松", false, { w: 56 });
    chip(filters, "中等", false, { w: 56 });
    sectionHead(content, "本周末", "6 个");
    activityCard(content, {
      title: "九溪十八涧 · 轻松徒步",
      time: "周六 14:00",
      distance: "5 km",
      tag: "轻松",
      art: "jiuxi",
      bg: C.limeSoft,
      avatars: [["悦", C.lavender], ["序", C.lime], ["雨", C.sand]],
      spots: "4/6 人",
      progress: 0.66,
    });
    activityCard(content, {
      title: "宝石山日落线",
      time: "周六 16:00",
      distance: "3.5 km",
      tag: "摄影",
      art: "sunset",
      bg: C.lavender,
      avatars: [["序", C.lime], ["知", C.surface]],
      spots: "5/6 人",
      progress: 0.83,
    });
    activityCard(content, {
      title: "十里琅珰 · 茶山线",
      time: "周日 09:30",
      distance: "8 km",
      tag: "中等",
      art: "tea",
      bg: C.card,
      avatars: [["雨", C.sand], ["棠", C.limeStrong]],
      spots: "3/6 人",
      progress: 0.5,
    });
    activityCard(content, {
      title: "玉皇山人文线",
      time: "周日 14:00",
      distance: "4.5 km",
      tag: "人文",
      art: "pagoda",
      bg: C.dark,
      dark: true,
      avatars: [["知", C.surface], ["悦", C.lavender]],
      spots: "4/6 人",
      progress: 0.66,
    });
    activityCard(content, {
      title: "北高峰日出线",
      time: "周日 05:30",
      distance: "6 km",
      tag: "日出",
      art: "sunset",
      bg: C.card,
      avatars: [["棠", C.limeStrong], ["雨", C.sand]],
      spots: "2/6 人",
      progress: 0.33,
    });
    activityCard(content, {
      title: "湘湖环湖慢走",
      time: "周六 10:00",
      distance: "4 km",
      tag: "轻松",
      art: "map",
      bg: C.lavender,
      avatars: [["知", C.surface], ["序", C.lime]],
      spots: "5/6 人",
      progress: 0.83,
    });
  }

  function recordRow(parent, o) {
    const row = makeFrame("信用记录 / " + o.title, {
      w: 358,
      h: 64,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 8,
      pb: 8,
      gap: 12,
      align: "CENTER",
      parent,
    });
    iconCircle(row, o.icon, o.bg || C.lavenderSoft, 32);
    const body = makeFrame("记录内容", {
      w: 214,
      h: 48,
      fill: null,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      justify: "CENTER",
      gap: 0,
      parent: row,
    });
    addText(body, o.title, {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 214,
    });
    addText(body, o.sub, {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 214,
    });
    statusChip(row, o.score, o.kind || "done");
    return row;
  }

  function scoreTip(parent, score, value) {
    const row = makeFrame("规则 / " + score, {
      w: 326,
      h: 1,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "AUTO",
      gap: 8,
      align: "MIN",
      parent,
    });
    addText(row, score, {
      size: 12,
      lh: 16,
      weight: "bold",
      width: 40,
    });
    addText(row, value, {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 278,
    });
    return row;
  }

  // ---------------------------------------------------------------
  // S17 · Activity detail
  // ---------------------------------------------------------------

  function buildActivity() {
    const content = makeScreen("activity", {
      appbar: {
        back: "activities",
        title: "活动详情",
        subtitle: "周六 14:00 · 九溪",
        action: { icon: "share", label: "分享" },
      },
      bottom: "actions",
      actions: {
        secondary: { label: "收藏", size: 14 },
        primary: { label: "进入活动群", target: "group" },
      },
    });
    featureCard(content, {
      art: "jiuxi",
      title: "九溪十八涧 · 轻松徒步",
      meta: "周六 14:00 · 九溪公交站集合",
      tags: ["轻松", "4/6 人", "摄影友好"],
    });
    statGrid(content, [
      { value: "5 km", label: "距离" },
      { value: "120 m", label: "累计爬升" },
      { value: "2.5 h", label: "预计用时" },
    ], 3);
    const fit = panel(content, "为什么适合你");
    panelTitle(fit, "为什么适合你");
    addText(fit, "AI 根据你的体力、时间和兴趣做了匹配。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
    });
    const fitTags1 = makeFrame("适配标签第一行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: fit,
    });
    const fitTags2 = makeFrame("适配标签第二行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: fit,
    });
    tag(fitTags1, "时间吻合", { w: 80 });
    tag(fitTags1, "通勤 25 分钟", { w: 104 });
    tag(fitTags2, "体力匹配", { w: 80 });
    tag(fitTags2, "都喜欢摄影", { w: 96 });

    const host = panel(content, "发起人");
    const hostRow = makeFrame("发起人信息", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: host,
    });
    personRow(hostRow, "悦", "林悦", "发起人 · 信用 112");
    statusChip(hostRow, "已实名", "done");

    const members = panel(content, "同行的人");
    const membersHead = makeFrame("同行的人标题", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: members,
    });
    addText(membersHead, "同行的人", {
      size: 14,
      lh: 24,
      weight: "bold",
      width: 240,
    });
    addText(membersHead, "4/6 已加入", {
      size: 12,
      lh: 16,
      color: C.muted,
      width: 80,
      align: "RIGHT",
    });
    memberRow(members, "悦", "林悦", "发起人 · 喜欢城市漫步", C.lavender, "局主");
    memberRow(members, "序", "阿序", "产品经理 · 摄影入门", C.lime);
    memberRow(members, "雨", "小雨", "插画师 · 喜欢轻户外", C.sand);
    memberRow(members, "知", "沈知", "设计师 · 第一次来九溪", C.surface);

    const route = panel(content, "路线节点");
    panelTitle(route, "路线节点");
    timeline(route, [
      { time: "14:00", body: "九溪公交站 · 集合签到，互相认识" },
      { time: "14:20", body: "九溪烟树 · 进入步道，沿溪慢走" },
      { time: "15:40", body: "林海亭 · 休息拍照，补水" },
      { time: "16:30", body: "返回九溪公交站 · 活动结束" },
    ]);

    const notes = panel(content, "行前说明");
    panelTitle(notes, "行前说明");
    tipRow(notes, "全程走成熟步道，路线库已核验，不进入未开发区域。");
    tipRow(notes, "穿运动鞋，带至少 500 ml 水；雨天会提前在群里通知改期。");
    tipRow(notes, "如果临时无法参加，请至少提前 24 小时告诉局主。");
  }

  // ---------------------------------------------------------------
  // S18 · Messages
  // ---------------------------------------------------------------

  function buildMessages() {
    const content = makeScreen("messages", {
      appbar: {
        title: "消息",
        subtitle: "2 条未读 · 4 个会话",
        action: { icon: "plus", label: "发起聊天" },
      },
      bottom: "nav",
      activeTab: "messages",
    });
    sectionHead(content, "最近", "2 条未读");
    const list = listBox(content);
    conversationRow(list, {
      art: "jiuxi",
      title: "九溪十八涧 · 活动群",
      sub: "林悦：集合点改到九溪公交站",
      time: "10:30",
      unread: true,
      target: "group",
    });
    listDivider(list);
    conversationRow(list, {
      icon: "star",
      bg: C.limeSoft,
      title: "Zina AI · 组局助手",
      sub: "画像更新：更喜欢轻松路线",
      time: "09:12",
      unread: true,
      target: "intent",
    });
    listDivider(list);
    conversationRow(list, {
      avatar: "悦",
      bg: C.lavender,
      title: "林悦",
      sub: "邀请你加入「九溪十八涧」周末局",
      time: "昨天",
      target: "invitation",
    });
    listDivider(list);
    conversationRow(list, {
      icon: "shield",
      title: "系统通知",
      sub: "本周信用分 +5，继续保持",
      time: "昨天",
      target: "notifications",
    });

    const ai = panel(content, "AI 主持说明");
    panelTitle(ai, "AI 主持会在群里做什么？");
    tipRow(ai, "发布集合信息、装备清单和天气变化。");
    tipRow(ai, "用轻量话题卡帮大家破冰，不刷屏。");
    tipRow(ai, "活动结束后收集反馈，生成记忆卡。");
  }

  // ---------------------------------------------------------------
  // S19 · Settings
  // ---------------------------------------------------------------

  function buildSettings() {
    const content = makeScreen("settings", {
      appbar: {
        back: "me",
        title: "设置",
        subtitle: "通知、安全与账号",
      },
      bottom: null,
    });
    sectionHead(content, "通知");
    const notify = listBox(content);
    settingRow(notify, { icon: "calendar", iconBg: C.limeSoft, title: "活动提醒", sub: "行前 24 小时与 2 小时各提醒一次", switch: true, on: true });
    listDivider(notify);
    settingRow(notify, { icon: "userPlus", iconBg: C.lavender, title: "新邀请与成团", sub: "有人邀请你或活动成团时通知", switch: true, on: true });
    listDivider(notify);
    settingRow(notify, { icon: "chat", title: "消息通知", sub: "活动群与私信的新消息", switch: true, on: true });
    listDivider(notify);
    settingRow(notify, { icon: "star", title: "每周推荐", sub: "每周四推送本周末的活动", switch: true, on: false });

    sectionHead(content, "隐私与安全");
    const privacy = listBox(content);
    settingRow(privacy, { icon: "shield", title: "安全中心", sub: "求助、举报与安全提示", target: "safety" });
    listDivider(privacy);
    settingRow(privacy, { icon: "phone", title: "紧急联系人", sub: "林悦 138****" });
    listDivider(privacy);
    settingRow(privacy, { icon: "map", title: "位置权限", sub: "仅活动期间使用" });

    sectionHead(content, "账号");
    const account = listBox(content);
    settingRow(account, { icon: "user", title: "我的画像", sub: "编辑兴趣、节奏与社交偏好", target: "profile" });
    listDivider(account);
    settingRow(account, { icon: "shield", iconBg: C.limeSoft, title: "信用分", sub: "105 · 信用良好", target: "credit" });
    listDivider(account);
    settingRow(account, { icon: "trash", title: "清除缓存", sub: "18.6 MB" });
    listDivider(account);
    settingRow(account, { icon: "help", title: "关于 FIRST ORBIT", sub: "v0.3 · 演示原型" });

    button(content, "退出登录", {
      w: 358,
      h: 48,
      variant: "secondary",
      size: 14,
      target: "login",
      linkLabel: "退出登录",
    });
    addText(content, "FIRST ORBIT · 让周末自然发生", {
      size: 10,
      lh: 16,
      color: C.muted,
      width: 358,
      align: "CENTER",
    });
  }

  // ---------------------------------------------------------------
  // S20 · Credit
  // ---------------------------------------------------------------

  function buildCredit() {
    const content = makeScreen("credit", {
      appbar: {
        back: "me",
        title: "信用分",
        subtitle: "信用良好 · 无爽约记录",
      },
      bottom: null,
    });
    const card = makeFrame("信用分详情", {
      w: 358,
      h: 168,
      fill: C.violet,
      radius: 24,
      layout: "V",
      primary: "FIXED",
      counter: "FIXED",
      pl: 16,
      pr: 16,
      pt: 16,
      pb: 16,
      gap: 8,
      parent: content,
    });
    addText(card, "当前信用分", {
      size: 10,
      lh: 16,
      weight: "bold",
      letterSpacing: 1,
      color: C.lime,
      width: 326,
    });
    addText(card, "105", {
      size: 32,
      lh: 40,
      weight: "bold",
      color: C.white,
      width: 326,
    });
    const meta = makeFrame("信用说明", {
      w: 326,
      h: 16,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      parent: card,
    });
    addText(meta, "超过 78% 的用户", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 160,
    });
    addText(meta, "距离优秀还差 15 分", {
      size: 12,
      lh: 16,
      color: C.lavender,
      width: 156,
      align: "RIGHT",
    });
    progressBar(card, 326, 8, 0.88, C.white, C.lime, 0.16);

    statGrid(content, [
      { value: "3", label: "参加活动" },
      { value: "100%", label: "到场率" },
      { value: "0", label: "爽约次数" },
    ], 3);
    sectionHead(content, "信用记录", "近 30 天");
    const records = listBox(content);
    recordRow(records, { icon: "check", bg: C.limeSoft, title: "完成九溪徒步并签到", sub: "12 月 13 日 · 准时到达", score: "+5", kind: "done" });
    listDivider(records);
    recordRow(records, { icon: "star", bg: C.limeSoft, title: "提交活动反馈", sub: "11 月 29 日 · 宝石山", score: "+2", kind: "done" });
    listDivider(records);
    recordRow(records, { icon: "calendar", title: "完成行前确认", sub: "11 月 29 日 · 提前 24 小时", score: "+1", kind: "done" });
    listDivider(records);
    recordRow(records, { icon: "clock", title: "集合迟到 10 分钟", sub: "11 月 27 日 · 已提醒一次", score: "-3", kind: "pending" });

    const rules = panel(content, "信用分怎么算");
    panelTitle(rules, "信用分怎么算");
    scoreTip(rules, "+5", "准时到场并完成签到。");
    scoreTip(rules, "+2", "活动结束后 48 小时内提交反馈。");
    scoreTip(rules, "+1", "按约定完成行前确认。");
    scoreTip(rules, "−10", "活动前 24 小时内取消，且未说明原因。");
    scoreTip(rules, "−20", "无故爽约，或多次影响他人体验。");

    const impact = panel(content, "信用分影响");
    panelTitle(impact, "信用分会影响什么？");
    addText(impact, "信用分用于提升匹配质量，不会直接限制你报名。低于 90 分时，部分需要审核的活动会人工确认；低于 70 分时，需完成一次安全与履约说明。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
    });
    button(content, "对信用记录有疑问", {
      w: 358,
      h: 48,
      variant: "secondary",
      size: 14,
    });
  }

  // ---------------------------------------------------------------
  // S21 · Invitation
  // ---------------------------------------------------------------

  function buildInvitation() {
    const content = makeScreen("invitation", {
      appbar: {
        back: "notifications",
        title: "活动邀请",
        subtitle: "来自林悦 · 1 小时前",
      },
      bottom: "actions",
      actions: {
        secondary: { label: "暂不加入", size: 14 },
        primary: { label: "接受邀请", target: "group" },
      },
    });
    featureCard(content, {
      art: "jiuxi",
      title: "九溪十八涧 · 轻松徒步",
      meta: "周六 14:00 · 九溪公交站集合",
      tags: ["轻松", "5 km", "4/6 人"],
    });
    const inviter = panel(content, "邀请人");
    const inviterRow = makeFrame("邀请人信息", {
      w: 326,
      h: 40,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      justify: "SPACE_BETWEEN",
      align: "CENTER",
      parent: inviter,
    });
    personRow(inviterRow, "悦", "林悦", "组织过 6 次 · 信用 112");
    statusChip(inviterRow, "值得信赖", "done");
    addText(inviter, "“这周六想轻松走走九溪，路线不长。看到你也喜欢摄影，一起呀。”", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 326,
    });
    const why = panel(content, "为什么邀请你");
    panelTitle(why, "为什么邀请你");
    const whyTags1 = makeFrame("邀请原因第一行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: why,
    });
    const whyTags2 = makeFrame("邀请原因第二行", {
      w: 326,
      h: 24,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 8,
      parent: why,
    });
    tag(whyTags1, "都喜欢摄影", { w: 96 });
    tag(whyTags1, "时间吻合", { w: 80 });
    tag(whyTags2, "通勤 25 分钟", { w: 104 });
    tag(whyTags2, "体力匹配", { w: 80 });

    const info = panel(content, "活动信息");
    panelTitle(info, "活动信息");
    infoRow(info, "时间", "周六 14:00 – 16:30");
    infoRow(info, "集合点", "九溪公交站");
    infoRow(info, "路线", "5 km · 爬升 120 m");
    infoRow(info, "同行", "林悦、阿序、小雨");

    const after = panel(content, "接受邀请后");
    panelTitle(after, "接受邀请后");
    tipRow(after, "你会进入活动群，AI 主持会同步集合信息与装备清单。");
    tipRow(after, "活动前 24 小时需要完成一次行前确认。");
    tipRow(after, "如果临时有事，请提前至少 24 小时在群里说明。");
  }

  // ===== SCREEN_BUILDERS =====

  // ---------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------

  figma.notify("FIRST ORBIT v1.1 · 正在生成 21 个页面…");
  await setupFonts();
  if (!FONT.regular) {
    throw new Error("未能加载可用字体，请在 Figma 中安装 PingFang SC 或 Inter");
  }
  await setupPages();
  buildAllScreens();
  await wireLinks();
  await buildCoverPage();
  await buildFoundationsPage();
  await buildLinkMapPage();
  await finish();

  // ===== END =====

  // ---------------------------------------------------------------
  // Fonts / pages / wiring / boards
  // ---------------------------------------------------------------

  async function setupFonts() {
    let fonts = [];
    try {
      fonts = await figma.listAvailableFontsAsync();
    } catch (error) {
      fonts = [];
    }
    const families = ["PingFang SC", "SF Pro Display", "Inter", "Helvetica Neue", "Arial"];
    let family = null;
    for (const name of families) {
      if (fonts.some((item) => item.fontName.family === name)) {
        family = name;
        break;
      }
    }
    if (!family) family = fonts[0] ? fonts[0].fontName.family : "Inter";
    const styles = fonts
      .filter((item) => item.fontName.family === family)
      .map((item) => item.fontName.style);
    const pick = (preferred, fallback) => {
      for (const value of preferred) {
        const found = styles.find(
          (style) => style.toLowerCase() === value.toLowerCase()
        );
        if (found) return found;
      }
      return styles[0] || fallback;
    };
    const candidates = {
      regular: { family, style: pick(["Regular", "Normal", "Book"], "Regular") },
      medium: { family, style: pick(["Medium", "Regular"], "Regular") },
      semibold: {
        family,
        style: pick(["Semibold", "Semi Bold", "Demi Bold", "Bold", "Medium", "Regular"], "Regular"),
      },
      bold: {
        family,
        style: pick(["Bold", "Semibold", "Semi Bold", "Medium", "Regular"], "Regular"),
      },
    };
    for (const key of Object.keys(candidates)) {
      try {
        await figma.loadFontAsync(candidates[key]);
        FONT[key] = candidates[key];
      } catch (error) {
        FONT[key] = null;
      }
    }
    if (!FONT.regular) {
      const fallback = fonts[0]
        ? fonts[0].fontName
        : { family: "Inter", style: "Regular" };
      try {
        await figma.loadFontAsync(fallback);
        FONT.regular = fallback;
      } catch (error) {
        FONT.regular = candidates.regular;
      }
    }
    FONT.medium = FONT.medium || FONT.regular;
    FONT.semibold = FONT.semibold || FONT.medium;
    FONT.bold = FONT.bold || FONT.semibold;
  }

  async function goToPage(page) {
    if (typeof figma.setCurrentPageAsync === "function") {
      await figma.setCurrentPageAsync(page);
    } else {
      figma.currentPage = page;
    }
  }

  async function setupPages() {
    try {
      await figma.loadAllPagesAsync();
    } catch (error) {
      // Not required in every Figma version.
    }
    pages.cover = figma.createPage();
    pages.cover.name = "00 · FIRST ORBIT";
    pages.screens = figma.createPage();
    pages.screens.name = "01 · S01–S21";
    pages.tokens = figma.createPage();
    pages.tokens.name = "02 · Design Tokens";
    pages.links = figma.createPage();
    pages.links.name = "03 · Prototype Links";
    screensPage = pages.screens;
    await goToPage(screensPage);
  }

  function buildAllScreens() {
    buildLogin();
    buildHome();
    buildIntent();
    buildProfile();
    buildMatch();
    buildDraft();
    buildInvite();
    buildGroup();
    buildConfirm();
    buildCheckin();
    buildFeedback();
    buildMemory();
    buildMe();
    buildSafety();
    buildNotifications();
    buildActivities();
    buildActivity();
    buildMessages();
    buildSettings();
    buildCredit();
    buildInvitation();
    arrangeScreens();
  }

  function arrangeScreens() {
    const startX = 0;
    const startY = 160;
    const gapX = 96;
    const gapY = 120;
    const header = addText(screensPage, "FIRST ORBIT · S01–S21", {
      size: 40,
      lh: 48,
      weight: "bold",
      width: 800,
      color: C.ink,
      name: "页面标题",
    });
    header.x = 0;
    header.y = 0;
    const sub = addText(
      screensPage,
      "21 个可编辑画板 · 390 × 844 · 主要跳转已写入 Prototype",
      { size: 16, lh: 24, color: C.soft, width: 900, name: "页面说明" }
    );
    sub.x = 0;
    sub.y = 56;

    SCREEN_ORDER.forEach((key, index) => {
      const frame = screens[key];
      const col = index % 3;
      const row = Math.floor(index / 3);
      frame.x = startX + col * (390 + gapX);
      frame.y = startY + row * (844 + gapY);
      const label = addText(screensPage, SCREEN_NAMES[key], {
        size: 14,
        lh: 24,
        weight: "bold",
        width: 300,
        color: C.soft,
        name: "画板标签 / " + SCREEN_NAMES[key],
      });
      label.x = frame.x;
      label.y = frame.y - 32;
    });
  }

  async function wireLinks() {
    let count = 0;
    for (const item of links) {
      const destination = screens[item.target];
      if (!destination) continue;
      try {
        await item.node.setReactionsAsync([
          {
            trigger: { type: "ON_CLICK" },
            actions: [
              {
                type: "NODE",
                destinationId: destination.id,
                navigation: "NAVIGATE",
                transition: {
                  type: "DISSOLVE",
                  easing: { type: "EASE_OUT" },
                  duration: 0.18,
                },
                preserveScrollPosition: false,
              },
            ],
          },
        ]);
        count += 1;
      } catch (error) {
        // A layer can be locked or unsupported in older builds; keep building.
      }
    }
    figma.notify(`已生成 21 屏，已连接 ${count} 个 Prototype 跳转`);
  }

  async function buildCoverPage() {
    await goToPage(pages.cover);
    const board = makeFrame("00 · FIRST ORBIT — Cover", {
      w: 1440,
      h: 1,
      fill: C.page,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      pl: 80,
      pr: 80,
      pt: 64,
      pb: 64,
      gap: 16,
      parent: pages.cover,
    });
    addText(board, "FIRST ORBIT · PRODUCT CASE · 2026", {
      size: 12,
      lh: 16,
      weight: "bold",
      letterSpacing: 2,
      color: C.soft,
      width: 1280,
    });
    addText(board, "让第一次见面，\n自然一点。", {
      size: 72,
      lh: 72,
      weight: "bold",
      color: C.ink,
      width: 900,
    });
    addText(board, "AI 驱动的兴趣社交平台 · 21 屏可交互原型", {
      size: 20,
      lh: 28,
      color: C.soft,
      width: 900,
    });
    const stats = makeFrame("项目数据", {
      w: 1280,
      h: 96,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 16,
      parent: board,
    });
    [
      ["21", "交互页面"],
      ["390 × 844", "设备画板"],
      ["4", "Figma 页面"],
      ["1", "Prototype"],
    ].forEach((item) => {
      const card = makeFrame("数据 / " + item[1], {
        w: 308,
        h: 96,
        fill: C.card,
        radius: 24,
        layout: "V",
        primary: "FIXED",
        counter: "FIXED",
        pl: 16,
        pr: 16,
        pt: 16,
        pb: 16,
        gap: 4,
        parent: stats,
      });
      addText(card, item[0], {
        size: 24,
        lh: 32,
        weight: "bold",
        width: 276,
      });
      addText(card, item[1], {
        size: 12,
        lh: 16,
        color: C.muted,
        width: 276,
      });
    });

    const guide = makeFrame("使用说明", {
      w: 1280,
      h: 1,
      fill: C.card,
      radius: 24,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      pl: 24,
      pr: 24,
      pt: 24,
      pb: 24,
      gap: 12,
      parent: board,
    });
    addText(guide, "怎么开始", {
      size: 20,
      lh: 28,
      weight: "bold",
      width: 1232,
    });
    const guideRows = [
      ["01", "打开左侧「01 · S01–S21」页面，所有页面都是独立可编辑 Frame。"],
      ["02", "选中「S01 登录」，点击右上角 Present，即可体验已连线的 Prototype。"],
      ["03", "点击右上角「03 · Prototype Links」查看完整跳转清单；未连线的纯视觉状态可继续用 Variant 补全。"],
    ];
    guideRows.forEach((item) => {
      const row = makeFrame("步骤 " + item[0], {
        w: 1232,
        h: 24,
        fill: null,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        gap: 12,
        align: "CENTER",
        parent: guide,
      });
      const num = makeFrame("步骤数字", {
        w: 32,
        h: 24,
        fill: C.lime,
        radius: 999,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        justify: "CENTER",
        parent: row,
      });
      addText(num, item[0], {
        size: 10,
        lh: 16,
        weight: "bold",
        width: 24,
        align: "CENTER",
      });
      addText(row, item[1], {
        size: 12,
        lh: 16,
        color: C.soft,
        width: 1188,
      });
    });
    addText(board, "生成的是原生图层，不是截图。按钮、卡片和插图都可以直接编辑。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 1280,
    });
  }

  async function buildFoundationsPage() {
    await goToPage(pages.tokens);
    const board = makeFrame("02 · Design Tokens", {
      w: 1280,
      h: 1,
      fill: C.bg,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      pl: 40,
      pr: 40,
      pt: 40,
      pb: 40,
      gap: 24,
      parent: pages.tokens,
    });
    addText(board, "DESIGN TOKENS · v0.3", {
      size: 10,
      lh: 16,
      weight: "bold",
      letterSpacing: 2,
      color: C.violet,
      width: 1200,
    });
    addText(board, "一套为低压力社交而生的视觉系统。", {
      size: 40,
      lh: 48,
      weight: "bold",
      width: 1200,
    });
    addText(board, "颜色、字号、间距与插图都来自 design-system/tokens.css。", {
      size: 14,
      lh: 24,
      color: C.soft,
      width: 900,
    });

    const paletteTitle = addText(board, "颜色", {
      size: 20,
      lh: 28,
      weight: "bold",
      width: 1200,
    });
    paletteTitle.y = paletteTitle.y;
    const palette = [
      [C.page, "Page", "#C9C4F2"],
      [C.bg, "App", "#F5F5F8"],
      [C.card, "Card", "#FFFFFF"],
      [C.surface, "Surface", "#F0F0F3"],
      [C.ink, "Ink", "#141416"],
      [C.soft, "Soft", "#5F5F66"],
      [C.muted, "Muted", "#8E8E96"],
      [C.line, "Line", "#E6E6EA"],
      [C.lime, "Lime", "#C9F25C"],
      [C.lavender, "Lavender", "#E8E6FA"],
      [C.violet, "Violet", "#6C5CE7"],
      [C.dark, "Dark", "#111113"],
    ];
    for (let rowIndex = 0; rowIndex < 2; rowIndex += 1) {
      const row = makeFrame("色板 " + (rowIndex + 1), {
        w: 1200,
        h: 120,
        fill: null,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        gap: 16,
        parent: board,
      });
      palette.slice(rowIndex * 6, rowIndex * 6 + 6).forEach((item) => {
        const swatch = makeFrame("颜色 / " + item[1], {
          w: 180,
          h: 120,
          fill: null,
          layout: "V",
          primary: "FIXED",
          counter: "FIXED",
          gap: 8,
          parent: row,
        });
        makeFrame("色块 / " + item[1], {
          w: 72,
          h: 72,
          fill: item[0],
          radius: 16,
          stroke: C.line,
          parent: swatch,
        });
        addText(swatch, item[1], {
          size: 12,
          lh: 16,
          weight: "bold",
          width: 180,
        });
        addText(swatch, item[2], {
          size: 10,
          lh: 16,
          color: C.muted,
          width: 180,
        });
      });
    }

    const typePanel = panel(board, "字号", {
      w: 1200,
      pt: 24,
      pb: 24,
      pl: 24,
      pr: 24,
      gap: 8,
      stroke: C.line,
      shadow: false,
    });
    panelTitle(typePanel, "字号");
    [
      ["Display / 32", 32],
      ["Title / 24", 24],
      ["Section / 20", 20],
      ["Body / 16", 16],
      ["Label / 14", 14],
      ["Caption / 12", 12],
    ].forEach((item) => {
      const row = makeFrame("字号 / " + item[1], {
        w: 1152,
        h: 40,
        fill: null,
        layout: "H",
        primary: "FIXED",
        counter: "FIXED",
        align: "CENTER",
        gap: 16,
        parent: typePanel,
      });
      addText(row, item[0], {
        size: 10,
        lh: 16,
        color: C.muted,
        width: 120,
      });
      addText(row, "让第一次见面，自然一点。", {
        size: item[1],
        lh: Math.max(16, Math.round(item[1] * 1.3)),
        weight: "regular",
        width: 900,
      });
    });

    const illPanel = panel(board, "插图", {
      w: 1200,
      pt: 24,
      pb: 24,
      pl: 24,
      pr: 24,
      gap: 16,
      stroke: C.line,
      shadow: false,
    });
    panelTitle(illPanel, "1:1 插图 · 80 × 80");
    const illRow = makeFrame("插图行", {
      w: 1152,
      h: 112,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 24,
      parent: illPanel,
    });
    ["jiuxi", "sunset", "tea", "pagoda", "map"].forEach((key) => {
      const item = makeFrame("插图 / " + key, {
        w: 112,
        h: 112,
        fill: null,
        layout: "V",
        primary: "FIXED",
        counter: "FIXED",
        gap: 8,
        parent: illRow,
      });
      artNode(item, key, 80);
      addText(item, key, {
        size: 12,
        lh: 16,
        color: C.soft,
        width: 112,
      });
    });

    const componentPanel = panel(board, "组件", {
      w: 1200,
      pt: 24,
      pb: 24,
      pl: 24,
      pr: 24,
      gap: 16,
      stroke: C.line,
      shadow: false,
    });
    panelTitle(componentPanel, "Buttons / Chips / Switch");
    const componentRow = makeFrame("组件行", {
      w: 1152,
      h: 48,
      fill: null,
      layout: "H",
      primary: "FIXED",
      counter: "FIXED",
      gap: 16,
      align: "CENTER",
      parent: componentPanel,
    });
    button(componentRow, "Primary", { w: 112, h: 48, variant: "primary", size: 12 });
    button(componentRow, "Secondary", { w: 112, h: 48, variant: "secondary", size: 12 });
    button(componentRow, "CTA", { w: 88, h: 40, variant: "cta", size: 12 });
    chip(componentRow, "默认", false, { w: 64 });
    chip(componentRow, "选中", true, { w: 64 });
    switchControl(componentRow, false);
    switchControl(componentRow, true);
  }

  async function buildLinkMapPage() {
    await goToPage(pages.links);
    const board = makeFrame("03 · Prototype Links", {
      w: 1000,
      h: 1,
      fill: C.bg,
      layout: "V",
      primary: "AUTO",
      counter: "FIXED",
      pl: 40,
      pr: 40,
      pt: 40,
      pb: 40,
      gap: 16,
      parent: pages.links,
    });
    addText(board, "PROTOTYPE LINKS", {
      size: 10,
      lh: 16,
      weight: "bold",
      letterSpacing: 2,
      color: C.violet,
      width: 920,
    });
    addText(board, "21 屏主要跳转清单", {
      size: 40,
      lh: 48,
      weight: "bold",
      width: 920,
    });
    addText(board, "由插件写入 Figma Prototype。筛选、开关、拨号、分享等纯前端状态未连线。", {
      size: 12,
      lh: 16,
      color: C.soft,
      width: 920,
    });

    const grouped = {};
    links.forEach((item) => {
      if (!grouped[item.source]) grouped[item.source] = [];
      grouped[item.source].push(item);
    });
    SCREEN_ORDER.forEach((key) => {
      const items = grouped[key];
      if (!items || !items.length) return;
      const section = makeFrame("跳转 / " + SCREEN_NAMES[key], {
        w: 920,
        h: 1,
        fill: C.card,
        radius: 16,
        stroke: C.line,
        layout: "V",
        primary: "AUTO",
        counter: "FIXED",
        pl: 16,
        pr: 16,
        pt: 12,
        pb: 12,
        gap: 4,
        parent: board,
      });
      addText(section, SCREEN_NAMES[key], {
        size: 14,
        lh: 24,
        weight: "bold",
        width: 888,
      });
      items.forEach((item) => {
        addText(section, "→ " + (SCREEN_NAMES[item.target] || item.target) + " · " + item.label, {
          size: 12,
          lh: 16,
          color: C.soft,
          width: 888,
        });
      });
    });
  }

  // ===== PAGE_BOARDS =====

  async function finish() {
    await goToPage(pages.screens);
    try {
      pages.screens.flowStartingPoints = [
        { nodeId: screens.login.id, name: "S01 登录" },
      ];
    } catch (error) {
      // Optional API; users can pick S01 manually.
    }
    try {
      figma.viewport.scrollAndZoomIntoView([
        screens.login,
        screens.home,
        screens.intent,
      ]);
    } catch (error) {
      // Ignore viewport errors.
    }
    figma.notify("FIRST ORBIT 已就绪：打开 01 · S01–S21，选择 S01 开始演示");
    figma.closePlugin();
  }
})().catch((error) => {
  figma.notify("生成失败：" + error.message, { error: true });
  figma.closePlugin();
});
