/**
 * Browsers cap how many live WebGL contexts a page may hold (~16 in Chrome,
 * and it silently drops the oldest when you exceed it). Garage lists render
 * one preview per vehicle in both the mobile and desktop layouts, so previews
 * share a small budget and anything over it quietly keeps the flat icon.
 */

const LIMIT = 6;

let inUse = 0;

export function acquireContextBudget(): boolean {
  if (inUse >= LIMIT) return false;
  inUse += 1;
  return true;
}

export function releaseContextBudget(): void {
  inUse = Math.max(0, inUse - 1);
}

export function contextBudgetInUse(): number {
  return inUse;
}
