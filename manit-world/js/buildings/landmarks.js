// Guest house, temple, shops, clubs and small eateries, lakeside.
import {guestHouse,gardenProps} from './sp_guest.js';
import {yardProps} from './sp_util.js';
import {shopProps,shopRow,susangat,brothersCafe,bankCorner} from './sp_shops.js';
import {templeProps,temple,officersClub,lakeside} from './sp_temple.js';
/** Circles [x, z, radius] to keep free of trees: fronts of the guest house, temple, shops, dispensary, eateries, bank, club and lake view. */
export const NO_TREES=[[-128,-340,14],[-120,-333,8],[-731,68,9],[576,392,11],[-447,258,9],[-434,241,10],[-461,276,9],[-505,294,11],[437,612,9],[373,391,8],[-405,-140,7],[-447,600,12],[-462,600,8]];
export default async function build(W){(W.noTrees||(W.noTrees=[])).push(...NO_TREES);
  yardProps(W);gardenProps(W);shopProps(W);templeProps(W);
  const run=(n,f)=>{try{return f()}catch(e){console.error('landmark '+n,e.stack||e)}};
  run('guest house',()=>guestHouse(W));const S=run('shops',()=>shopRow(W))||{shops:[]};run('susangat',()=>susangat(W,S));run('brothers',()=>brothersCafe(W,S));run('bank',()=>bankCorner(W));
  run('temple',()=>temple(W));run('club',()=>officersClub(W));run('lake',()=>lakeside(W));
  W.anchor('shops',S.shops)}
