"use strict";
// Voice, captions and sounds of the first 10 s of "The Strip That Stops an Aircraft Skin Crack" (Failure Reconstructed pilot).
// Source of the claim: FAA Lessons Learned, Aloha Airlines 243 (N73711): tear straps arrest the rupture of a crack and let
// the skin flap, for a safe decompression. https://www.faa.gov/lessons_learned/transport_airplane/accidents/N73711
module.exports = {
  voice: [
    { t: 0.05, text: "This crack is racing through a plane's skin. Watch the strip.", rate: 215 },
    { t: 3.1, text: "It hits, and turns.", rate: 195 },
    { t: 4.75, text: "The skin flaps open, and the pressure escapes.", rate: 212 },
    { t: 7.35, text: "Now, take the strip away.", rate: 195 },
  ],
  captions: [
    { from: 0, to: 1.95, text: "A CRACK IS RACING THROUGH" }, { from: 1.95, to: 3.05, text: "WATCH THE STRIP" }, { from: 3.1, to: 4.7, text: "IT HITS. AND TURNS." },
    { from: 4.75, to: 5.9, text: "THE SKIN FLAPS OPEN" }, { from: 5.9, to: 7.3, text: "THE PRESSURE ESCAPES" }, { from: 7.35, to: 8.8, text: "NOW TAKE THE STRIP AWAY" },
  ],
  sounds: [
    { t: 0, kind: "drone", dur: 10, gain: 0.07, f: 62 }, { t: 0, kind: "crackle", dur: 3, gain: 0.5 }, { t: 3.0, kind: "thud", dur: 0.5, gain: 0.8 }, { t: 3.15, kind: "crackle", dur: 1.4, gain: 0.3 },
    { t: 4.6, kind: "whoosh", dur: 2.6, gain: 0.8 }, { t: 7.3, kind: "whoosh", dur: 0.4, gain: 0.5 }, { t: 7.7, kind: "tick", dur: 0.2, gain: 0.3 }, { t: 8.15, kind: "crackle", dur: 1.85, gain: 0.8 }, { t: 9.1, kind: "whoosh", dur: 0.9, gain: 0.9 },
  ],
};
