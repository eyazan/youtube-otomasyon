"use strict";
// Voice, captions and sounds of the first 10 s of "Which Worlds Could You Jump Off?" (ImpossibleBrief pilot)
module.exports = {
  voice: [
    { t: 0.05, text: "Same jump. Five worlds. Only one lets you go.", rate: 222 },
    { t: 3.05, text: "The Moon? Under four seconds.", rate: 205 },
    { t: 4.95, text: "Ceres? Twenty one.", rate: 205 },
    { t: 6.5, text: "Deimos, a moon of Mars? You rise two and a half kilometres.", rate: 222 },
  ],
  captions: [
    { from: 0, to: 0.95, text: "SAME JUMP." }, { from: 0.95, to: 1.85, text: "FIVE WORLDS." }, { from: 1.85, to: 3.0, text: "ONLY ONE LETS YOU GO." },
    { from: 3.05, to: 4.9, text: "MOON: UNDER 4 SECONDS" }, { from: 4.95, to: 6.45, text: "CERES: 21 SECONDS" },
    { from: 6.6, to: 8.1, text: "DEIMOS, A MOON OF MARS?" }, { from: 8.1, to: 10, text: "YOU RISE 2.5 KILOMETRES" },
  ],
  sounds: [
    { t: 0, kind: "drone", dur: 10, gain: 0.05, f: 55 }, { t: 0, kind: "whoosh", dur: 0.5, gain: 0.5 }, { t: 0.61, kind: "thud", dur: 0.4, gain: 0.7 }, { t: 3.7, kind: "thud", dur: 0.4, gain: 0.6 },
    { t: 4.4, kind: "whoosh", dur: 1.4, gain: 0.4 }, { t: 5.75, kind: "thud", dur: 0.4, gain: 0.5 }, { t: 6.4, kind: "whoosh", dur: 0.6, gain: 0.6 }, { t: 9.4, kind: "chime", dur: 0.6, gain: 0.2 },
  ],
};
