// 144 medals: sixteen measured feats in each of the nine districts.
// Every medal reads a real counter in the district ledger, so the atlas
// wall only fills when the valley has actually been crossed that way.
import { DISTRICTS } from './districts.js';

export const FEATS = [
  ['First Light', 'wakes', 1, 'Wake any landmark here'],
  ['Half Awake', 'wakes', 2, 'Wake 2 landmarks here'],
  ['Full Dawn', 'wakes', 4, 'Wake all 4 landmarks here'],
  ['Parcel Friend', 'deliveries', 1, 'Deliver a parcel here'],
  ['Post Regular', 'deliveries', 3, 'Deliver 3 parcels here'],
  ['Post Legend', 'deliveries', 6, 'Deliver 6 parcels here'],
  ['Boots On', 'foot', 400, 'Cross 400 paces on foot here'],
  ['Long Walker', 'foot', 1600, 'Cross 1,600 paces on foot here'],
  ['Wheels Down', 'vehicle', 400, 'Cross 400 paces by vehicle here'],
  ['Road Runner', 'vehicle', 1600, 'Cross 1,600 paces by vehicle here'],
  ['Keeper\'s Ear', 'keeperTalks', 1, 'Hear the keeper out here'],
  ['Dawn Keeper', 'litSeconds', 60, 'Hold dawn here for 60 seconds'],
  ['Sun Gardener', 'litSeconds', 240, 'Hold dawn here for 4 minutes'],
  ['Route Artist', 'waypoints', 3, 'Plot 3 route waypoints here'],
  ['Streak Keeper', 'bestStreak', 3, 'Deliver 3 in a row touching here'],
  ['Atlas Stamp', 'stamps', 4, 'Collect all 4 atlas stamps here'],
];

export const MEDALS = [];
DISTRICTS.forEach((d, di) => {
  FEATS.forEach(([feat, stat, need, how], fi) => {
    MEDALS.push({
      id: `medal-${di}-${fi}`,
      district: di,
      districtName: d.name,
      name: `${d.name} ${feat}`,
      feat,
      stat,
      need,
      how,
    });
  });
});

export function freshLedger() {
  return DISTRICTS.map(() => ({
    wakes: 0, deliveries: 0, foot: 0, vehicle: 0, keeperTalks: 0,
    litSeconds: 0, waypoints: 0, bestStreak: 0, stamps: 0,
  }));
}

export function earnedMedals(ledger) {
  return MEDALS.filter((m) => (ledger[m.district][m.stat] || 0) >= m.need);
}
