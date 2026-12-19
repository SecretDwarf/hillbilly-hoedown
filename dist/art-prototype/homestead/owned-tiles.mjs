// Claimed tiles have their own record. The starter tile is implicit in the authored map.
export const OWNED_TILES_KEY='hillbilly:home-owned-tiles:v1';
export const isClaimSide=side=>side==='west'||side==='east';

export function readOwnedTileClaims(storage) {
 try {
  const raw=storage.getItem(OWNED_TILES_KEY);
  if(raw===null)return [];
  const saved=JSON.parse(raw);
  if(saved?.version!==1||!Array.isArray(saved.claims)||!saved.claims.every(isClaimSide))return null;
  return saved.claims;
 } catch {return null;}
}

// Only the land claim path calls this writer; layout saves never receive this key.
export function appendOwnedTileClaim(side,storage) {
 if(!isClaimSide(side))return false;
 const claims=readOwnedTileClaims(storage);
 if(!claims)return false;
 const raw=JSON.stringify({version:1,claims:[...claims,side]});
 try {
  storage.setItem(OWNED_TILES_KEY,raw);
  return storage.getItem(OWNED_TILES_KEY)===raw;
 } catch {return false;}
}

