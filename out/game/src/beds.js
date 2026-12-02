// beds.js — garden beds: tilling, planting, growth stages, watering, harvest.
// A bed is one plot of soil in the 4x3 garden grid.

import { flowerById, stageOf, isBloomed } from './flowers.js';

export const BED_COLS = 4;
export const BED_ROWS = 3;

export function createBeds() {
  const beds = [];
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      beds.push({
        col: c, row: r,
        tilled: false,
        flowerId: null,      // planted flower id
        grown: 0,            // watered growth seconds accumulated
        watered: false,      // watered this stretch (dries after a while)
        waterTimer: 0,       // seconds of water left
        wilt: 0,             // seconds unwatered while planted (wilts at 25s)
        sparkle: 0,          // crossbreed sparkle timer
        flash: 0,            // harvest flash timer
      });
    }
  }
  return beds;
}

export function bedAt(beds, col, row) {
  return beds.find((b) => b.col === col && b.row === row) || null;
}

export function tillBed(bed) {
  if (bed.tilled || bed.flowerId) return false;
  bed.tilled = true;
  return true;
}

export function plantBed(bed, flowerId) {
  if (!bed.tilled || bed.flowerId) return false;
  bed.flowerId = flowerId;
  bed.grown = 0;
  bed.watered = false;
  bed.waterTimer = 0;
  bed.wilt = 0;
  return true;
}

export function waterBed(bed) {
  if (!bed.flowerId) return false;
  bed.watered = true;
  bed.waterTimer = 12; // soil stays wet for 12 seconds
  bed.wilt = 0;
  return true;
}

export function harvestBed(bed) {
  if (!bed.flowerId) return null;
  const flower = flowerById(bed.flowerId);
  if (!flower || !isBloomed(flower, bed.grown)) return null;
  const id = bed.flowerId;
  bed.flowerId = null;
  bed.grown = 0;
  bed.watered = false;
  bed.waterTimer = 0;
  bed.wilt = 0;
  bed.flash = 0.6;
  return id;
}

export function bedStage(bed) {
  if (!bed.flowerId) return -1;
  return stageOf(flowerById(bed.flowerId), bed.grown);
}

export function bedIsBloomed(bed) {
  return bed.flowerId !== null && bedStage(bed) >= 3;
}

// Advance growth for watered beds; dry planted beds slowly wilt.
export function updateBeds(beds, dt, seasonId) {
  for (const bed of beds) {
    if (bed.flash > 0) bed.flash -= dt;
    if (bed.sparkle > 0) bed.sparkle -= dt;
    if (!bed.flowerId) continue;
    const flower = flowerById(bed.flowerId);
    if (!flower) continue;
    if (bed.waterTimer > 0) {
      bed.waterTimer -= dt;
      if (bed.waterTimer <= 0) bed.watered = false;
      const mult = flower.season === seasonId ? 1.5 : 1;
      bed.grown += dt * mult;
    } else {
      bed.wilt += dt;
    }
  }
}

// Neighbour pairs (right and below) used for crossbreeding checks.
export function neighbourPairs(beds) {
  const pairs = [];
  for (const bed of beds) {
    const right = bedAt(beds, bed.col + 1, bed.row);
    const below = bedAt(beds, bed.col, bed.row + 1);
    if (right) pairs.push([bed, right]);
    if (below) pairs.push([bed, below]);
  }
  return pairs;
}

export function countBloomed(beds) {
  return beds.filter((b) => bedIsBloomed(b)).length;
}

export function countPlanted(beds) {
  return beds.filter((b) => b.flowerId !== null).length;
}
