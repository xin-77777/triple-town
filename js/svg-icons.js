// Handcrafted inline SVG tile artwork and UI icons (zero external assets, 100% offline).

const TILE_SVGS = {
  grass: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="52" rx="22" ry="7" fill="#3a7d44" opacity="0.25"/>
      <path d="M18 50 C14 38, 12 28, 17 18 C21 26, 23 36, 25 50 Z" fill="#52b788"/>
      <path d="M46 50 C50 38, 52 28, 47 19 C43 27, 41 36, 39 50 Z" fill="#40916c"/>
      <path d="M27 51 C24 35, 25 20, 32 10 C39 20, 40 35, 37 51 Z" fill="#74c69d"/>
      <path d="M22 50 C20 40, 18 33, 22 25 C25 32, 27 40, 29 50 Z" fill="#95d5b2"/>
      <path d="M35 50 C37 40, 40 32, 43 26 C44 34, 42 42, 40 50 Z" fill="#52b788"/>
      <circle cx="24" cy="24" r="2.2" fill="#ffd166"/>
      <circle cx="42" cy="28" r="2" fill="#ff9ebb"/>
    </svg>`,

  bush: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="53" rx="23" ry="6.5" fill="#2d6a4f" opacity="0.28"/>
      <circle cx="21" cy="39" r="13" fill="#40916c"/>
      <circle cx="43" cy="39" r="13" fill="#2d6a4f"/>
      <circle cx="32" cy="31" r="15" fill="#52b788"/>
      <circle cx="26" cy="27" r="7" fill="#74c69d" opacity="0.75"/>
      <circle cx="22" cy="37" r="3" fill="#ff6b8b"/>
      <circle cx="35" cy="25" r="2.8" fill="#ffd166"/>
      <circle cx="42" cy="36" r="3" fill="#ff6b8b"/>
      <circle cx="30" cy="41" r="2.5" fill="#ffd166"/>
      <circle cx="21" cy="36" r="1" fill="#fff" opacity="0.8"/>
      <circle cx="41" cy="35" r="1" fill="#fff" opacity="0.8"/>
    </svg>`,

  tree: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="55" rx="18" ry="5.5" fill="#1b4332" opacity="0.26"/>
      <rect x="27" y="36" width="10" height="19" rx="3" fill="#8d5b4c"/>
      <rect x="32" y="36" width="5" height="19" rx="2" fill="#6f4336"/>
      <circle cx="20" cy="31" r="11" fill="#2d6a4f"/>
      <circle cx="44" cy="31" r="11" fill="#1b4332"/>
      <circle cx="32" cy="22" r="14" fill="#40916c"/>
      <circle cx="27" cy="18" r="7" fill="#74c69d" opacity="0.85"/>
      <circle cx="39" cy="26" r="4" fill="#52b788" opacity="0.7"/>
      <circle cx="23" cy="30" r="2.4" fill="#ff758f"/>
      <circle cx="38" cy="21" r="2.2" fill="#ff758f"/>
    </svg>`,

  hut: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="55" rx="22" ry="6" fill="#5c4033" opacity="0.24"/>
      <rect x="16" y="31" width="32" height="23" rx="4" fill="#ddb892"/>
      <rect x="38" y="31" width="10" height="23" rx="3" fill="#b08968"/>
      <path d="M10 34 L32 13 L54 34 Z" fill="#c96b4b" stroke="#9e472a" stroke-width="2" stroke-linejoin="round"/>
      <path d="M32 13 L54 34 L45 34 L32 21 Z" fill="#a84e32" opacity="0.5"/>
      <rect x="27" y="40" width="10" height="14" rx="5" fill="#7f5539"/>
      <circle cx="34.5" cy="48" r="1.3" fill="#ffd166"/>
      <rect x="19" y="37" width="6" height="6" rx="1.5" fill="#a8dadc" stroke="#7f5539" stroke-width="1.4"/>
      <rect x="41" y="16" width="5" height="10" rx="1.5" fill="#9e472a"/>
    </svg>`,

  house: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="56" rx="24" ry="5.5" fill="#2b2d42" opacity="0.22"/>
      <rect x="14" y="29" width="36" height="26" rx="4" fill="#fff3e0"/>
      <rect x="38" y="29" width="12" height="26" rx="3" fill="#f1dec6"/>
      <path d="M9 32 L32 11 L55 32 Z" fill="#457b9d" stroke="#2c536d" stroke-width="2" stroke-linejoin="round"/>
      <rect x="27" y="40" width="10" height="15" rx="2" fill="#b56576"/>
      <circle cx="34.5" cy="48" r="1.2" fill="#ffd166"/>
      <rect x="18" y="35" width="7" height="7" rx="1.5" fill="#a8dadc" stroke="#457b9d" stroke-width="1.4"/>
      <rect x="39" y="35" width="7" height="7" rx="1.5" fill="#a8dadc" stroke="#457b9d" stroke-width="1.4"/>
      <circle cx="32" cy="23" r="3.5" fill="#ffd166" stroke="#2c536d" stroke-width="1.4"/>
    </svg>`,

  mansion: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="56" rx="25" ry="5.5" fill="#1d3557" opacity="0.25"/>
      <rect x="10" y="30" width="44" height="25" rx="3" fill="#f8edeb"/>
      <rect x="20" y="20" width="24" height="35" rx="3" fill="#ffffff"/>
      <path d="M7 31 L20 22 L20 31 Z" fill="#6d597a"/>
      <path d="M57 31 L44 22 L44 31 Z" fill="#53425e"/>
      <path d="M17 22 L32 9 L47 22 Z" fill="#7b2cbf" stroke="#5a189a" stroke-width="1.8" stroke-linejoin="round"/>
      <rect x="28" y="41" width="8" height="14" rx="4" fill="#e09f3e"/>
      <rect x="24" y="26" width="5" height="6" rx="1" fill="#90e0ef"/>
      <rect x="35" y="26" width="5" height="6" rx="1" fill="#90e0ef"/>
      <rect x="13" y="36" width="5" height="6" rx="1" fill="#90e0ef"/>
      <rect x="46" y="36" width="5" height="6" rx="1" fill="#90e0ef"/>
      <circle cx="32" cy="17" r="2.3" fill="#ffd166"/>
    </svg>`,

  castle: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="57" rx="25" ry="5" fill="#1d3557" opacity="0.28"/>
      <rect x="12" y="25" width="11" height="30" rx="2" fill="#dbe2ef"/>
      <rect x="41" y="25" width="11" height="30" rx="2" fill="#c5d0e6"/>
      <rect x="21" y="29" width="22" height="26" fill="#edf2fb"/>
      <rect x="26" y="18" width="12" height="14" fill="#f8fafc"/>
      <path d="M10 26 L17.5 14 L25 26 Z" fill="#3a86ff"/>
      <path d="M39 26 L46.5 14 L54 26 Z" fill="#2563eb"/>
      <path d="M24 19 L32 7 L40 19 Z" fill="#ef476f"/>
      <path d="M26 55 V43 A6 6 0 0 1 38 43 V55 Z" fill="#5c4033"/>
      <rect x="16" y="33" width="3.5" height="6" rx="1.5" fill="#3a86ff"/>
      <rect x="44.5" y="33" width="3.5" height="6" rx="1.5" fill="#2563eb"/>
      <path d="M32 7 V3 L38 5 L32 7 Z" fill="#ffd166"/>
    </svg>`,

  floating_castle: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="58" rx="16" ry="3.5" fill="#4361ee" opacity="0.22"/>
      <path d="M14 41 Q32 54 50 41 Q45 48 32 53 Q19 48 14 41 Z" fill="#8ecae6"/>
      <path d="M16 40 H48 L41 48 L32 52 L23 48 Z" fill="#72efdd" opacity="0.7"/>
      <ellipse cx="32" cy="40" rx="19" ry="5" fill="#52b788"/>
      <rect x="19" y="24" width="26" height="16" rx="2" fill="#fff8e7"/>
      <rect x="27" y="15" width="10" height="12" fill="#ffffff"/>
      <path d="M16 25 L22 15 L28 25 Z" fill="#4cc9f0"/>
      <path d="M36 25 L42 15 L48 25 Z" fill="#4361ee"/>
      <path d="M25 16 L32 5 L39 16 Z" fill="#f72585"/>
      <path d="M28 40 V32 A4 4 0 0 1 36 32 V40 Z" fill="#ffd166"/>
      <circle cx="12" cy="20" r="2.2" fill="#ffd166"/>
      <circle cx="52" cy="18" r="2" fill="#ffd166"/>
      <circle cx="49" cy="34" r="1.6" fill="#72efdd"/>
    </svg>`,

  bear: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="55" rx="19" ry="5.5" fill="#5c3a21" opacity="0.26"/>
      <circle cx="19" cy="20" r="7.5" fill="#b06d3b"/>
      <circle cx="19" cy="20" r="4" fill="#6f3e1d"/>
      <circle cx="45" cy="20" r="7.5" fill="#b06d3b"/>
      <circle cx="45" cy="20" r="4" fill="#6f3e1d"/>
      <rect x="13" y="17" width="38" height="35" rx="14" fill="#c68148"/>
      <rect x="16" y="19" width="32" height="14" rx="10" fill="#d9975e" opacity="0.5"/>
      <ellipse cx="32" cy="39" rx="10.5" ry="8" fill="#f6e3c5"/>
      <circle cx="23.5" cy="31" r="3.4" fill="#2b1b12"/>
      <circle cx="22.4" cy="29.8" r="1.2" fill="#ffffff"/>
      <circle cx="40.5" cy="31" r="3.4" fill="#2b1b12"/>
      <circle cx="39.4" cy="29.8" r="1.2" fill="#ffffff"/>
      <path d="M29 36.5 H35 L32 40 Z" fill="#2b1b12"/>
      <path d="M28 42 Q32 45.5 36 42" stroke="#5c3a21" stroke-width="2" stroke-linecap="round" fill="none"/>
      <circle cx="18.5" cy="37" r="2.6" fill="#ff9ebb" opacity="0.55"/>
      <circle cx="45.5" cy="37" r="2.6" fill="#ff9ebb" opacity="0.55"/>
    </svg>`,

  tombstone: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="54" rx="20" ry="5.5" fill="#1e293b" opacity="0.25"/>
      <rect x="14" y="47" width="36" height="7" rx="3" fill="#64748b"/>
      <path d="M18 48 V26 A14 14 0 0 1 46 26 V48 Z" fill="#94a3b8"/>
      <path d="M22 48 V27 A10 10 0 0 1 42 27 V48 Z" fill="#cbd5e1" opacity="0.5"/>
      <path d="M32 22 V36 M26 28 H38" stroke="#475569" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 47 Q23 41 26 47" fill="#52b788"/>
    </svg>`,

  church: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="56" rx="22" ry="5.5" fill="#334155" opacity="0.24"/>
      <rect x="16" y="32" width="32" height="23" rx="3" fill="#f1f5f9"/>
      <rect x="26" y="18" width="12" height="16" fill="#ffffff"/>
      <path d="M12 34 L32 20 L52 34 Z" fill="#7c6a9e"/>
      <path d="M24 20 L32 9 L40 20 Z" fill="#5b4b8a"/>
      <path d="M32 3 V11 M28.5 6.5 H35.5" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M28 55 V44 A4 4 0 0 1 36 44 V55 Z" fill="#9e6b4b"/>
      <circle cx="32" cy="30" r="3.2" fill="#ffd166" stroke="#5b4b8a" stroke-width="1.4"/>
    </svg>`,

  cathedral: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="57" rx="24" ry="5" fill="#1e1b4b" opacity="0.26"/>
      <rect x="12" y="24" width="10" height="31" rx="2" fill="#e2e8f0"/>
      <rect x="42" y="24" width="10" height="31" rx="2" fill="#cbd5e1"/>
      <rect x="20" y="28" width="24" height="27" fill="#ffffff"/>
      <path d="M10 25 L17 11 L24 25 Z" fill="#6366f1"/>
      <path d="M40 25 L47 11 L54 25 Z" fill="#4f46e5"/>
      <path d="M23 29 L32 14 L41 29 Z" fill="#818cf8"/>
      <path d="M32 6 V15 M28.5 10 H35.5" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="32" cy="35" r="4.8" fill="#f472b6" stroke="#4f46e5" stroke-width="1.6"/>
      <path d="M27 55 V45 A5 5 0 0 1 37 45 V55 Z" fill="#4338ca"/>
    </svg>`,

  chest: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="54" rx="22" ry="6" fill="#78350f" opacity="0.28"/>
      <rect x="12" y="28" width="40" height="24" rx="5" fill="#b45309" stroke="#78350f" stroke-width="2"/>
      <path d="M12 31 C12 20, 52 20, 52 31 Z" fill="#d97706" stroke="#78350f" stroke-width="2"/>
      <rect x="12" y="30" width="40" height="5" fill="#fbbf24"/>
      <rect x="18" y="22" width="4" height="30" fill="#fbbf24" opacity="0.9"/>
      <rect x="42" y="22" width="4" height="30" fill="#fbbf24" opacity="0.9"/>
      <rect x="27" y="28" width="10" height="11" rx="3" fill="#fde047" stroke="#92400e" stroke-width="1.8"/>
      <circle cx="32" cy="33.5" r="2" fill="#78350f"/>
      <path d="M49 14 L51 18 L55 20 L51 22 L49 26 L47 22 L43 20 L47 18 Z" fill="#fde047"/>
    </svg>`,

  rock: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="53" rx="21" ry="6" fill="#334155" opacity="0.26"/>
      <path d="M13 47 L16 28 L29 19 L46 24 L52 44 L43 52 H20 Z" fill="#94a3b8" stroke="#64748b" stroke-width="2" stroke-linejoin="round"/>
      <path d="M29 19 L46 24 L40 37 L24 33 Z" fill="#cbd5e1" opacity="0.65"/>
      <path d="M40 37 L52 44 L43 52 L33 49 Z" fill="#64748b" opacity="0.5"/>
    </svg>`,

  crystal: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="55" rx="16" ry="5" fill="#7209b7" opacity="0.26"/>
      <polygon points="32,8 48,26 42,51 22,51 16,26" fill="#a855f7" stroke="#6b21a8" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="32,8 40,27 32,51 24,27" fill="#e879f9" opacity="0.85"/>
      <polygon points="32,8 24,27 16,26" fill="#f0abfc" opacity="0.9"/>
      <path d="M13 15 L15 19 L19 21 L15 23 L13 27 L11 23 L7 21 L11 19 Z" fill="#fde047"/>
      <circle cx="51" cy="17" r="2.6" fill="#38bdf8"/>
    </svg>`,

  bot: `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="32" cy="56" rx="18" ry="5" fill="#0f172a" opacity="0.25"/>
      <line x1="32" y1="10" x2="32" y2="18" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="9" r="3.5" fill="#ef4444"/>
      <rect x="16" y="17" width="32" height="24" rx="7" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
      <rect x="21" y="23" width="22" height="11" rx="4" fill="#1e293b"/>
      <circle cx="27" cy="28.5" r="2.8" fill="#38bdf8"/>
      <circle cx="37" cy="28.5" r="2.8" fill="#38bdf8"/>
      <rect x="21" y="42" width="22" height="11" rx="4" fill="#94a3b8" stroke="#475569" stroke-width="2"/>
      <rect x="10" y="26" width="5" height="9" rx="2.5" fill="#ef4444"/>
      <rect x="49" y="26" width="5" height="9" rx="2.5" fill="#ef4444"/>
    </svg>`,
};

export const UI_ICONS = {
  gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-6h3v6H18a1 1 0 0 0 1-1V9.5"/></svg>`,
  undo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>`,
  shop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1.5 12.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5L6 7Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>`,
  hold: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10h10l-3-3"/><path d="M17 14H7l3 3"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>`,
  coin: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="#fbbf24" stroke="#b45309" stroke-width="1.8"/><circle cx="12" cy="12" r="6.5" fill="#fde047"/><text x="12" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="#92400e">$</text></svg>`,
};

export function getTileSvg(type, isGolden = false) {
  const base = TILE_SVGS[type] || '';
  if (!isGolden) return base;
  return `
    <div class="golden-tile-wrap">
      ${base}
      <span class="golden-star" aria-hidden="true">★</span>
    </div>`;
}
