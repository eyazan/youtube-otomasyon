"use strict";
// Single source for the full draft: narration lines, the frame shown during each line, and the claims
// (see the claim -> page table in 02-anlatim-metni.md). build-full.js renders the MP4 and subtitles from
// this file; make-docs.js writes the narration text into 02 from it.
module.exports = [
  { title: "Opening — the mechanism", lines: [
    ["f0", "How does a clogged drain help bring down a bridge?", []],
    ["f1", "Rain on this bridge was supposed to leave through drains and pipes, away from the steel.", ["C09"]],
    ["f2", "But the drains clogged. Water seeped through the deck, ran down the steel legs, and pooled at their feet with leaves and dirt.", ["C10", "C12"]],
    ["f3", "That matters, because this steel protects itself with a layer of rust, but only if it dries out between soakings.", ["C15"]],
    ["f4", "Steel that stays wet never forms that layer. It just keeps losing metal.", ["C16", "C17"]],
    ["f5", "After the collapse, investigators examined one critical piece: the tie plate at the foot of the southwest leg. Across much of that one plate, only about an eighth of its original thickness was left. That is one plate, not the whole bridge.", ["C22"]],
    ["fQ", "And here is what makes this story worth telling. Inspection reports had flagged these drains, and this rust, for years. So if the inspections saw it, why was it never fixed?", ["C02", "C24"]],
  ]},
  { title: "The bridge", lines: [
    ["p1", "This is the Fern Hollow Bridge in Pittsburgh. On January 28, 2022, at about 6:37 in the morning, the 447-foot steel bridge fell about 100 feet into the park below.", ["C01"]],
    ["p2", "A transit bus and four cars were on it. A fifth car drove off the end after the collapse began. Nine people were involved. Two were seriously injured, and nobody died.", ["C03", "C04"]],
    ["p3", "To answer that question, we will follow the official investigation by the National Transportation Safety Board, with the report's page numbers on screen.", []],
  ]},
  { title: "Why one plate mattered", lines: [
    ["d1", "First, why could one small plate matter so much? Fern Hollow opened in 1973. It was a three-span steel bridge with a rigid K-frame: long girders held up in the middle by slanted steel legs, which pushed down into concrete blocks in the hillside.", ["C05"]],
    ["d2", "Near the foot of each leg sat the transverse tie plate. It held the leg's parts together, and it was pulled in tension.", ["C06"]],
    ["d3", "A steel part in tension with no backup, where one failure can bring the bridge down, is called a fracture-critical member. Remember that term. It comes back later.", ["C07"]],
    ["d4", "And the whole frame was made of uncoated weathering steel, the kind of steel we met at the start.", ["C08"]],
  ]},
  { title: "What the inspections saw", lines: [
    ["t1", "So what did the inspections see? The paper trail starts in 2005, when a report noted water from the deck drainage leaking directly onto the southwest leg.", ["C11"]],
    ["t2", "That same year, inspectors found holes up to 2 by 4 inches in that leg, and described the legs as being in fair to poor condition.", ["C19"]],
    ["t3", "In 2009, a rehabilitation project replaced the downspouts. By 2011, some drains were clogged again. Between 2005 and 2022, the water problem was addressed only that one time.", ["C13", "C14"]],
    ["t4", "In 2013, inspectors recorded an area of complete section loss, 11 by 11 inches, and stiffeners on all four legs rusted through.", ["C20"]],
    ["t5", "By 2019 and 2021, there were holes up to 12 by 12 inches. In 2021, the legs were described as being in poor condition.", ["C21"]],
    ["t6", "And almost every routine inspection report recommended the same simple fix: clean the clogged drains.", ["C24"]],
    ["t7", "A fair question: was the special rusting steel itself the problem? The NTSB says no. Neither the weathering steel nor the bridge's design was a factor in the collapse.", ["C18"]],
    ["t8", "The material can work. What failed here were the conditions around it, and the response to what inspectors kept reporting.", []],
  ]},
  { title: "Why it was not fixed", lines: [
    ["q1", "So the problem was seen, measured, and written down. Why was it not fixed?", []],
    ["q2", "Starting in 2007, the reports recommended repairing the section loss in the legs within 24 months. That repair was never done.", ["C25"]],
    ["q3", "Each recommendation got a priority code, from zero, the most urgent, down to five. The leg repairs were coded two.", ["C25", "C26"]],
    ["q3b", "Code two meant: do it within 24 months. Code zero meant: act within seven days.", ["C25", "C28"]],
    ["q4", "But the tracking system only produced reports on codes zero and one. Everything from two to five, in the words of a PennDOT engineer, would \"fall off of any type of report.\"", ["C26"]],
    ["q5", "So year after year, the repair was recommended again, and year after year, the legs stayed as they were.", ["C25"]],
  ]},
  { title: "What the inspections missed", lines: [
    ["i1", "The inspections themselves also missed how bad it was. For more than 15 years, inspectors did not clean off the corrosion before measuring,", ["C27"]],
    ["i2", "did not accurately measure how much steel remained, and did not recommend a structural review of the legs.", ["C27"]],
    ["i3", "Remember fracture-critical? The legs and their tie plates were never identified as fracture-critical members.", ["C28"]],
    ["i4", "If they had been, the NTSB says, the leg repairs would likely have been given priority code zero, with action within seven days.", ["C28"]],
  ]},
  { title: "The math", lines: [
    ["m1", "Then there was the math. In 2014, the bridge was load-rated and posted with a 26-ton weight limit.", ["C29"]],
    ["m2", "That rating assumed three inches of asphalt on the deck. Investigators measured almost double: up to about six and a half inches at the west end.", ["C30"]],
    ["m2b", "Extra asphalt is extra weight that the bridge carries every day, before a single car drives onto it.", []],
    ["m3", "The rating also used the wrong buckling factor for the legs, and spread the local damage out across the whole leg.", ["C30"]],
    ["m4", "Done correctly, the NTSB found, the rating would have required closing the bridge.", ["C30"]],
  ]},
  { title: "So, was it the drains?", lines: [
    ["o1", "Above the city, the state's oversight of Pittsburgh's bridge inspection program was, in the NTSB's word, insufficient.", ["C31"]],
    ["o2", "So, was it the drains? Here is the probable cause, in the NTSB's words: the tie plate on the southwest leg failed \"due to corrosion and section loss resulting from the City of Pittsburgh's failure to act on repeated maintenance and repair recommendations from inspection reports.\"", ["C32"]],
    ["o3", "Contributing were poor-quality inspections, the incomplete identification of fracture-critical members, incorrect load rating calculations, and insufficient state oversight.", ["C33"]],
    ["o4", "The clogged drains are where the corrosion started. The collapse took something more: years of warnings that were written down, and not acted on.", []],
    ["o5", "Nothing in this chain was hidden. The drains, the holes, the repair that kept being recommended: it was all in the reports.", []],
  ]},
  { title: "What changed", lines: [
    ["w1", "After the collapse, Pittsburgh added bridge staff, streamlined its funding process, and reviewed its load ratings. PennDOT carried out field examinations of fracture-critical K-frame bridges.", ["C34"]],
    ["w2", "The NTSB issued 11 new safety recommendations. One goes straight at the problem in this story.", ["C35"]],
    ["w3", "It asks PennDOT to publish yearly data on bridge maintenance and repair recommendations, so that their completion can be monitored.", ["C36"]],
    ["w4", "In other words, a repair should not be able to quietly fall off the list.", []],
    ["end", "Which link in this chain do you think was easiest to break: the drains, the inspections, the math, or the follow-up?", []],
  ]},
];
