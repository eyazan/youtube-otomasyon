"use strict";
// Experiment hold: while it is active, the automatic lanes of the named channels produce and upload nothing except the
// slugs listed in allowSlugs, so an experiment is not mixed with the previous format.
//
// Ships OFF (config/experiment-hold.json, enabled: false) and then changes nothing. To switch it on, the owner sets
// enabled: true, startsAt, endsAt (ISO instants) and allowSlugs. It ends by itself at endsAt.
// Checked at the two points every path passes: shorts-sira.js (before a topic is chosen, so nothing is rendered or
// reserved) and youtube-yukle.js (the last step before YouTube). An enabled hold that cannot be read, or whose window is
// invalid, holds every channel: a typing error must not let a video through.
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "..", "config", "experiment-hold.json");

// { held, until, why }; slug: the topic about to be produced or uploaded, or null when none is chosen yet
function check(channelSlug, slug = null, { file = FILE, now = new Date() } = {}) {
  if (!fs.existsSync(file)) return { held: false };
  const closed = (why) => ({ held: true, until: null, why: `EXPERIMENT_HOLD: ${why}; held until config/experiment-hold.json is corrected` });
  let c;
  try { c = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { return closed("config/experiment-hold.json is not valid JSON"); }
  if (c.enabled === false) return { held: false };
  if (c.enabled !== true) return closed("enabled must be true or false");
  const start = Date.parse(c.startsAt), end = Date.parse(c.endsAt);
  if (!(end > start)) return closed("startsAt/endsAt is not a valid window");
  if (!Array.isArray(c.channels) || !Array.isArray(c.allowSlugs)) return closed("channels and allowSlugs must be lists");
  if (now.getTime() < start || now.getTime() >= end || !c.channels.includes(channelSlug)) return { held: false };
  if (slug && c.allowSlugs.includes(slug)) return { held: false };
  return { held: true, until: c.endsAt, why: `EXPERIMENT_HOLD: ${channelSlug}${slug ? `/${slug}` : ""} is held until ${c.endsAt}` };
}

module.exports = { check, FILE };
