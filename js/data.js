/*
  PUBG Tracker UZ — demo ma'lumotlar generatori
  ---------------------------------------------
  Har bir nickname uchun bir xil (deterministik) natija beradi.
  Bu fayl hozircha namunaviy ma'lumot yaratadi, chunki PUBG Mobile uchun
  rasmiy ochiq statistika API'si mavjud emas. Kelajakda real API ulanganda
  faqat shu qatlamni almashtirish kifoya.
*/
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PubgDemo = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ---------- Seed / PRNG ---------- */

  function hashString(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randInt(rng, min, max) {
    return Math.floor(rng() * (max - min + 1)) + min;
  }

  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  function shuffle(rng, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function weightedIndex(rng, weights) {
    const total = weights.reduce(function (s, w) { return s + w; }, 0);
    let r = rng() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return weights.length - 1;
  }

  /* ---------- Statik ma'lumotlar ---------- */

  const TIERS = [
    { name: "Bronza", min: 1200, max: 1700, color: "#c08552" },
    { name: "Kumush", min: 1700, max: 2200, color: "#c3ced9" },
    { name: "Oltin", min: 2200, max: 2700, color: "#f2b632" },
    { name: "Platina", min: 2700, max: 3200, color: "#5fe0d0" },
    { name: "Olmos", min: 3200, max: 3700, color: "#7fb8ff" },
    { name: "Toj", min: 3700, max: 4200, color: "#e879f9" },
    { name: "Ace", min: 4200, max: 5200, color: "#ff8a5c" },
    { name: "Ace Master", min: 5200, max: 6200, color: "#ff5c5c" },
    { name: "Ace Dominator", min: 6200, max: 7000, color: "#ff3d8f" },
    { name: "Conqueror", min: 7000, max: 8000, color: "#ffd24a" }
  ];

  const TIER_WEIGHTS = [0.01, 0.03, 0.06, 0.08, 0.12, 0.18, 0.24, 0.14, 0.09, 0.05];

  const CLANS = [
    "BATUR", "ALPOMISH", "TEMUR", "CHIG‘ATOY", "OLTIN MERGAN",
    "TOSHKENT", "SAMARQAND", "BUXORO", "NUKUS", "FARG‘ONA"
  ];

  const TITLES = [
    "Rush qo‘mondoni", "Snayper", "Omon qoluvchi", "Bosqinchi",
    "Yakka ovchi", "Jangovar mashina", "Strateg", "Ajdaho"
  ];

  const AVATAR_GRADIENTS = [
    ["#ffc34d", "#f97316"],
    ["#38bdf8", "#6366f1"],
    ["#34d399", "#0ea5e9"],
    ["#f472b6", "#8b5cf6"],
    ["#facc15", "#ef4444"],
    ["#22d3ee", "#3b82f6"]
  ];

  const WEAPONS = [
    { name: "M416", cls: "Hujum miltig‘i", short: "AR" },
    { name: "AKM", cls: "Hujum miltig‘i", short: "AR" },
    { name: "Beryl M762", cls: "Hujum miltig‘i", short: "AR" },
    { name: "SCAR-L", cls: "Hujum miltig‘i", short: "AR" },
    { name: "Groza", cls: "Hujum miltig‘i", short: "AR" },
    { name: "UMP45", cls: "Pistolet-pulemyot", short: "SMG" },
    { name: "Vector", cls: "Pistolet-pulemyot", short: "SMG" },
    { name: "UZI", cls: "Pistolet-pulemyot", short: "SMG" },
    { name: "Kar98k", cls: "Snayper miltig‘i", short: "SR" },
    { name: "M24", cls: "Snayper miltig‘i", short: "SR" },
    { name: "AWM", cls: "Snayper miltig‘i", short: "SR" },
    { name: "Mini14", cls: "DMR", short: "DMR" },
    { name: "DP-28", cls: "Qo‘l pulemyoti", short: "LMG" }
  ];

  const MATCH_POOL = [
    { map: "Erangel", mode: "Squad" },
    { map: "Miramar", mode: "Squad" },
    { map: "Sanhok", mode: "Solo" },
    { map: "Erangel", mode: "Ranked" },
    { map: "Livik", mode: "Duo" },
    { map: "Taego", mode: "Squad" },
    { map: "Karakin", mode: "Squad" },
    { map: "Rondo", mode: "Ranked" },
    { map: "Nusa", mode: "Solo" },
    { map: "Miramar", mode: "Ranked" }
  ];

  const TIME_AGO = [
    "35 daqiqa oldin", "2 soat oldin", "5 soat oldin",
    "Kecha", "Kecha", "2 kun oldin", "3 kun oldin", "4 kun oldin"
  ];

  const CATEGORIES = [
    { key: "all", label: "Hammasi" },
    { key: "outfit", label: "Kiyimlar" },
    { key: "weapon", label: "Qurol skinlari" },
    { key: "character", label: "Personajlar" },
    { key: "gear", label: "Aksessuarlar" }
  ];

  const RARITIES = {
    mythic: "Mifik",
    legendary: "Afsonaviy",
    epic: "Epik",
    rare: "Noyob"
  };

  const RARITY_ORDER = { mythic: 0, legendary: 1, epic: 2, rare: 3 };

  /* Kolleksiya katalogi (demo). "art" — karta ichida chiziladigan ko‘rinish:
     emoji yoki "rifle" (qurol silueti). */
  const CATALOG = [
    // Kiyimlar
    { id: "o1", name: "Fir’avn X-Kostyum", category: "outfit", rarity: "mythic", emoji: "👑" },
    { id: "o2", name: "Silvanus X-Kostyum", category: "outfit", rarity: "mythic", emoji: "🐉" },
    { id: "o3", name: "Poseydon X-Kostyum", category: "outfit", rarity: "mythic", emoji: "🔱" },
    { id: "o4", name: "Qor Malika To‘plami", category: "outfit", rarity: "legendary", emoji: "❄️" },
    { id: "o5", name: "Qonli Qarg‘a Paltosi", category: "outfit", rarity: "legendary", emoji: "🦅" },
    { id: "o6", name: "Ninja Soyasi", category: "outfit", rarity: "epic", emoji: "🥷" },
    { id: "o7", name: "Sahro Jangchisi", category: "outfit", rarity: "epic", emoji: "🌵" },
    { id: "o8", name: "Shahar Ko‘chasi", category: "outfit", rarity: "rare", emoji: "🧥" },
    // Qurol skinlari
    { id: "w1", name: "Muzlik M416", category: "weapon", rarity: "mythic", art: "rifle" },
    { id: "w2", name: "Ajdaho Groza", category: "weapon", rarity: "mythic", art: "rifle" },
    { id: "w3", name: "Qonli Qarg‘a AKM", category: "weapon", rarity: "legendary", art: "rifle" },
    { id: "w4", name: "Oltin Beryl M762", category: "weapon", rarity: "legendary", art: "rifle" },
    { id: "w5", name: "Yashin UMP45", category: "weapon", rarity: "epic", art: "rifle" },
    { id: "w6", name: "Tungi M24", category: "weapon", rarity: "epic", art: "rifle" },
    { id: "w7", name: "Kar98k — Mergan", category: "weapon", rarity: "rare", art: "rifle" },
    // Personajlar
    { id: "c1", name: "Chrono", category: "character", rarity: "mythic", emoji: "🦸" },
    { id: "c2", name: "Sara", category: "character", rarity: "legendary", emoji: "🏹" },
    { id: "c3", name: "Viktor", category: "character", rarity: "epic", emoji: "🎯" },
    { id: "c4", name: "Anna", category: "character", rarity: "rare", emoji: "🩺" },
    // Aksessuarlar
    { id: "g1", name: "3-daraja Ninja kaskasi", category: "gear", rarity: "legendary", emoji: "🪖" },
    { id: "g2", name: "3-daraja Oltin ryukzak", category: "gear", rarity: "mythic", emoji: "🎒" },
    { id: "g3", name: "Pantera qalqoni", category: "gear", rarity: "epic", emoji: "🐆" },
    { id: "g4", name: "Oltin qo‘lqop", category: "gear", rarity: "rare", emoji: "🥊" },
    { id: "g5", name: "Tutun granatasi — Oltin", category: "gear", rarity: "rare", emoji: "💨" }
  ];

  const OWN_CHANCE = { mythic: 0.36, legendary: 0.52, epic: 0.68, rare: 0.84 };

  /* Account egasining haqiqiy profil ma’lumotlari (skrinshotdan olingan):
     UID 51912506983 · nik "C C C R" · Lv. 54 · Royale Pass 45 · Rossiya · ScreenPlato. */
  const OWNER = {
    id: "51912506983",
    nickname: "C C C R",
    level: 54,
    royalePass: 45,
    country: "Rossiya",
    clan: "ScreenPlato",
    title: "ScreenPlato Member"
  };

  /* ---------- Generator ---------- */

  function buildData(rawName) {
    const nickname = String(rawName || "").trim().slice(0, 16) || "Player";
    const rng = mulberry32(hashString(nickname.toLowerCase()));

    /* Profil */
    const tierIndex = weightedIndex(rng, TIER_WEIGHTS);
    const tierDef = TIERS[tierIndex];
    const rp = randInt(rng, tierDef.min, tierDef.max - 1);
    const progress = Math.round(((rp - tierDef.min) / (tierDef.max - tierDef.min)) * 100);
    const division = tierIndex >= 7 ? "" : pick(rng, ["V", "IV", "III", "II", "I"]);
    const nextTier = TIERS[tierIndex + 1] || null;
    const grad = pick(rng, AVATAR_GRADIENTS);
    const serverRoll = rng();
    const server = serverRoll < 0.8 ? "Osiyo" : serverRoll < 0.93 ? "Yevropa" : "Amerika";

    const profile = {
      nickname: nickname,
      uid: String(randInt(rng, 5100000000, 5999999999)),
      level: randInt(rng, 36, 84),
      exp: randInt(rng, 10, 95),
      clan: pick(rng, CLANS),
      title: pick(rng, TITLES),
      server: server,
      joinedYear: randInt(rng, 2018, 2023),
      avatarGrad: grad,
      tier: {
        index: tierIndex,
        name: tierDef.name,
        label: division ? tierDef.name + " " + division : tierDef.name,
        color: tierDef.color,
        rp: rp,
        progress: progress,
        nextName: nextTier ? nextTier.name : null,
        rpToNext: nextTier ? Math.max(0, nextTier.min - rp) : 0
      }
    };

    /* Account egasi profili: skrinshotdagi haqiqiy ma’lumotlar bilan to‘ldiriladi.
       Qolgan statistika (kill, rank va h.k.) hozircha demo generatordan olinadi. */
    if (nickname === OWNER.id) {
      profile.nickname = OWNER.nickname;
      profile.uid = OWNER.id;
      profile.level = OWNER.level;
      profile.royalePass = OWNER.royalePass;
      profile.country = OWNER.country;
      profile.clan = OWNER.clan;
      profile.title = OWNER.title;
      profile.server = OWNER.country;
      profile.isOwner = true;
    }

    /* Umumiy statistika */
    const matches = randInt(rng, 480, 4200);
    const winRate = 0.045 + rng() * 0.14;
    const wins = Math.max(12, Math.round(matches * winRate));
    const top10Rate = Math.min(0.72, winRate + 0.14 + rng() * 0.16);
    const top10 = Math.min(matches, Math.round(matches * top10Rate));
    const deaths = Math.max(1, matches - wins);
    const kdRoll = 1.15 + Math.pow(rng(), 1.25) * 4.8;
    const kills = Math.max(deaths, Math.round(kdRoll * deaths));
    const kd = kills / deaths;
    const avgKills = kills / matches;
    const avgDamage = Math.round(260 + Math.pow(rng(), 1.2) * 720);
    const totalDamage = avgDamage * matches;
    const headshotRate = 0.15 + rng() * 0.27;
    const headshots = Math.round(kills * headshotRate);
    const survival = 13.5 + rng() * 11.5;
    const bestKills = Math.max(9, Math.min(38, Math.round(avgKills * 3.4) + randInt(rng, 3, 9)));

    const stats = {
      matches: matches,
      wins: wins,
      kills: kills,
      deaths: deaths,
      kd: kd,
      top10: top10,
      winRate: (wins / matches) * 100,
      top10Rate: (top10 / matches) * 100,
      avgKills: avgKills,
      avgDamage: avgDamage,
      totalDamage: totalDamage,
      headshotRate: headshotRate * 100,
      headshots: headshots,
      survival: survival,
      bestKills: bestKills
    };

    /* Qurollar */
    const chosen = shuffle(rng, WEAPONS).slice(0, 6);
    const weights = chosen.map(function () { return 0.45 + rng(); });
    const weightSum = weights.reduce(function (s, w) { return s + w; }, 0);
    const weaponKillsTotal = Math.round(kills * (0.5 + rng() * 0.18));
    const weapons = chosen.map(function (w, i) {
      const wKills = Math.max(15, Math.round(weaponKillsTotal * (weights[i] / weightSum)));
      return {
        name: w.name,
        cls: w.cls,
        short: w.short,
        kills: wKills,
        hs: Math.round((0.12 + rng() * 0.3) * 100),
        damage: wKills * randInt(rng, 190, 420)
      };
    }).sort(function (a, b) { return b.kills - a.kills; });

    /* So‘nggi janglar */
    const matchPool = shuffle(rng, MATCH_POOL).slice(0, 8);
    const recentMatches = matchPool.map(function (m, i) {
      const roll = rng();
      let placement;
      if (roll < 0.13) placement = 1;
      else if (roll < 0.36) placement = randInt(rng, 2, 5);
      else if (roll < 0.66) placement = randInt(rng, 6, 10);
      else placement = randInt(rng, 11, 28);

      let mKills = Math.floor(Math.pow(rng(), 1.8) * 13);
      if (placement === 1) mKills = Math.max(mKills, randInt(rng, 3, 10));
      const damage = mKills * randInt(rng, 70, 140) + randInt(rng, 60, 420);

      let result, resultKey;
      if (placement === 1) { resultKey = "win"; result = "G‘alaba"; }
      else if (placement <= 3) { resultKey = "top3"; result = "Top-3"; }
      else if (placement <= 10) { resultKey = "top10"; result = "Top-10"; }
      else { resultKey = "loss"; result = "Mag‘lubiyat"; }

      return {
        map: m.map,
        mode: m.mode,
        placement: placement,
        kills: mKills,
        damage: damage,
        resultKey: resultKey,
        result: result,
        timeAgo: TIME_AGO[i]
      };
    });

    /* Kolleksiya */
    const owned = [];
    CATALOG.forEach(function (item) {
      if (rng() < OWN_CHANCE[item.rarity]) owned.push(item);
    });
    const sortedCatalog = CATALOG.slice().sort(function (a, b) {
      return RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity] || a.name.localeCompare(b.name, "uz");
    });
    if (owned.length < 9) {
      for (let i = 0; i < sortedCatalog.length && owned.length < 9; i++) {
        if (owned.indexOf(sortedCatalog[i]) === -1) owned.push(sortedCatalog[i]);
      }
    }
    owned.sort(function (a, b) {
      return RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity] || a.name.localeCompare(b.name, "uz");
    });

    const byRarity = { mythic: 0, legendary: 0, epic: 0, rare: 0 };
    owned.forEach(function (item) { byRarity[item.rarity]++; });

    const collection = {
      items: owned.map(function (item) {
        return {
          id: item.id,
          name: item.name,
          category: item.category,
          rarity: item.rarity,
          emoji: item.emoji || null,
          art: item.art || "emoji"
        };
      }),
      ownedCount: owned.length,
      allCount: CATALOG.length,
      byRarity: byRarity
    };

    return {
      demo: true,
      generatedAt: new Date().toISOString(),
      profile: profile,
      stats: stats,
      weapons: weapons,
      matches: recentMatches,
      collection: collection
    };
  }

  return {
    buildData: buildData,
    TIERS: TIERS,
    CATEGORIES: CATEGORIES,
    RARITIES: RARITIES,
    CATALOG: CATALOG
  };
});
