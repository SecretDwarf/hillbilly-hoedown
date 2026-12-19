// Claimed tiles have their own record. The starter tile is implicit in the authored map.
export const OWNED_TILES_KEY='hillbilly:home-owned-tiles:v1';
export const isClaimSide=side=>side==='west'||side==='east';

// The authored acreage is an east/west strip, with the starter at (0, 0).
// A saved side represents the next square on that side, not an absolute tile.
export function adjacentHomePlots(claims) {
 const west=claims.filter(side=>side==='west').length;
 const east=claims.filter(side=>side==='east').length;
 return [{side:'west',column:-west-1,row:0},{side:'east',column:east+1,row:0}];
}

export function resolveHomePlotSide(choice,claims) {
 if(isClaimSide(choice))return choice; // The original buttons target the current edge.
 if(!choice||!Number.isSafeInteger(choice.column)||choice.row!==0)return null;
 return adjacentHomePlots(claims).find(plot=>plot.column===choice.column)?.side??null;
}

function readOwnedRecord(storage) {
 try {
  const raw=storage.getItem(OWNED_TILES_KEY);
  if(raw===null)return {version:1,claims:[]};
  const saved=JSON.parse(raw);
  if(saved?.version!==1||!Array.isArray(saved.claims)||!saved.claims.every(isClaimSide))return null;
  return {version:1,claims:saved.claims,...(saved.legacyImported===true?{legacyImported:true}:{})};
 } catch {return null;}
}

function writeOwnedRecord(record,storage) {
 const raw=JSON.stringify(record);
 try {
  storage.setItem(OWNED_TILES_KEY,raw);
  return storage.getItem(OWNED_TILES_KEY)===raw;
 } catch {return false;}
}

// Commit the old + new tiles and the import marker as one record. Keep the
// original progress record as a fallback if the write fails, and don't add
// legacy tiles again on later reads. Repeated sides represent different tiles.
export function normalizeOwnedTileClaims(legacy,storage) {
 const current=readOwnedRecord(storage);
 if(!current)return [...legacy];
 if(current.legacyImported||legacy.length===0)return current.claims;
 const claims=[...legacy,...current.claims];
 writeOwnedRecord({version:1,claims,legacyImported:true},storage);
 return claims;
}

export function appendOwnedTileClaim(choice,storage) {
 const current=readOwnedRecord(storage);
 if(!current)return false;
 const side=resolveHomePlotSide(choice,current.claims);
 return Boolean(side&&writeOwnedRecord({...current,claims:[...current.claims,side]},storage));
}

