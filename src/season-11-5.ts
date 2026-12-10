export const season115ChangesPath = "/season-11.5-team-up-changes";
export const season115Reviewed = "2026-12-09";

type Change = {
  heroId: string;
  impact: "buff" | "nerf" | "neutral";
  summary: string;
};

export const season115Changes: readonly Change[] = [
  { heroId: "captain-america", impact: "buff", summary: "Voltaic Union’s Lightning Shield now homes in like the regular shield throw and deals 50 damage per throw, up from 45." },
  { heroId: "deadpool-vanguard", impact: "buff", summary: "Gumbo Chimichangas with Gambit now has a faster forward dash." },
  { heroId: "doctor-strange", impact: "nerf", summary: "Psionic Vortex with Invisible Woman and Gamma Maelstrom with Hulk each convert energy into damage at 1.2 per point, down from 1.3." },
  { heroId: "groot", impact: "nerf", summary: "Bubble Buddies with Jeff the Land Shark grants 350 barrier Health on cast, down from 400." },
  { heroId: "peni-parker", impact: "nerf", summary: "Rocket Network’s Armored Spider-Nest has 200 Health, down from 250." },
  { heroId: "the-hood", impact: "nerf", summary: "The Lunar Barrier from New Moon’s Shadow still explodes when broken, but the explosion no longer reduces enemy damage or healing. The underlying Abyssal Veil also loses its pass-through Blind." },
  { heroId: "cyclops", impact: "neutral", summary: "Kinetic Kin adds a passive 12% attack speed boost for Optic Blast and 8% for Concussive Beam. Slim & Red with Phoenix burns for 10 damage per second, down from 14." },
  { heroId: "daredevil", impact: "nerf", summary: "Devilish Affair with Black Widow still Slows targets. The Slow drops from 40% to 25%." },
  { heroId: "deadpool-duelist", impact: "buff", summary: "Gumbo Chimichangas with Gambit now has a faster forward dash." },
  { heroId: "elsa-bloodstone", impact: "neutral", summary: "Smoky Snare is visible from the moment it is cast. Once deployed, it cannot be destroyed until triggered. This also affects Prehistoric Trap with Devil Dinosaur." },
  { heroId: "mister-fantastic", impact: "nerf", summary: "Clobberin’ Research Dept. now caps fully charged damage at 90 (was 100) and Bonus Health at 50 (was 75), with 15 m reach (was 20 m). Brawling Punch no longer incorrectly hits through summons." },
  { heroId: "phoenix", impact: "neutral", summary: "Circle of Life with Hela loses Healing Reduction. Its first spell field deals 20 damage instead of 15, and Phoenix Netherfire’s cooldown falls from 10 to 8 seconds." },
  { heroId: "punisher", impact: "buff", summary: "Bestial Hunt with Daredevil raises Adjudication’s piercing-round base damage from 20 to 21." },
  { heroId: "cloak-and-dagger", impact: "neutral", summary: "Fixed a bug where Oblivion Shroud’s Launch with The Hood also briefly disabled enemy abilities." },
  { heroId: "deadpool-strategist", impact: "buff", summary: "Gumbo Chimichangas with Gambit now has a faster forward dash." },
  { heroId: "gambit", impact: "buff", summary: "Deflecting a projectile with the Jubilee Team-Up now restores one card to Gambit’s hand." },
  { heroId: "invisible-woman", impact: "neutral", summary: "United Siblings’ Flame Shield gives a 12% projectile boost (was 20%) and 225 base or 300 enhanced shield value (was 300 or 400). It recovers in 5 seconds after shattering (was 6). First Family’s re-stealth delay drops from 1 to 0.6 seconds." },
  { heroId: "jeff-the-land-shark", impact: "neutral", summary: "Enemy barriers now correctly block Guardian of the Deep from affecting allies with either its base or enhanced effect." },
  { heroId: "nightcrawler", impact: "nerf", summary: "With Demon Disciple selected, triggering Hope & Soul restores 30 Health to Nightcrawler, down from 40." },
];
