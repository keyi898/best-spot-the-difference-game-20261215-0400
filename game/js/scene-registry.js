// scene-registry.js — the three scenes in play order, with their difficulty,
// time allowance and the painter + difference list each one uses.
'use strict';

const SCENES = [
  {
    id: 'lantern-market',
    title: 'Lantern Row Night Market',
    difficulty: 'Easy',
    dots: '●○○',
    seconds: 150,
    hints: 3,
    blurb: 'Nine changes hide among the lanterns, stalls and shoppers.',
    paint: paintLanternMarket,
    differences: MARKET_DIFFERENCES,
  },
  {
    id: 'clock-workshop',
    title: "The Clockmaker's Workshop",
    difficulty: 'Medium',
    dots: '●●○',
    seconds: 180,
    hints: 3,
    blurb: 'Ten changes among the gears, clocks and tools. Mind the ticket numbers.',
    paint: paintClockWorkshop,
    differences: WORKSHOP_DIFFERENCES,
  },
  {
    id: 'rooftop-garden',
    title: 'Rooftop Garden at Sunrise',
    difficulty: 'Hard',
    dots: '●●●',
    seconds: 210,
    hints: 2,
    blurb: 'Ten small changes tucked into busy planting. The bees know something.',
    paint: paintRooftopGarden,
    differences: GARDEN_DIFFERENCES,
  },
];

function sceneByIndex(index) {
  return SCENES[Math.max(0, Math.min(SCENES.length - 1, index))];
}

function totalDifferences() {
  return SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
}
