import {homeCrossingZones,homeTileEdges,STARTER_PATH_ZONE} from '../homestead/walkway.mjs';
import {STARTER_PROTECTED_ZONES,STARTER_ENTRANCE_ZONES} from '../homestead/starter-anchors.mjs';
import {canOpenRanchBuilder,loadMastery} from '../ranch-mastery/mastery.mjs';

// My Ranch overlays share the authored walking strip and protect every owned join.
// Water on a different venue's map is not in Home's coordinate space.
// A Home scene with water supplies its own authored, centered wet bounds.
export function createHomeBuilder({claims=[],zones=[],waterZones=[],personalBuilds=[],...options}) {
  const {left,right}=homeTileEdges(claims);
  return createBuilder({...options,bounds:{x:(left+right)/2,y:-.5,w:right-left,h:13},
    zones:[...STARTER_PROTECTED_ZONES,...homeCrossingZones(claims),STARTER_PATH_ZONE,
      ...STARTER_ENTRANCE_ZONES,...waterZones.map(zone=>({...zone,label:zone.label??'water'})),...zones],personalBuilds});
}

// One editor entry for buttons and deep links. Recheck the actual proof
// before entry and again on every edit; no route flag can grant access.
export function openHomeBuilderEditor({profileId,storage,claims=[],waterZones=[],personalBuilds=[]}) {
  const canEdit=()=>canOpenRanchBuilder(loadMastery(storage,profileId));
  return canEdit()?createHomeBuilder({profileId,storage,claims,waterZones,personalBuilds,canEdit}):null;
}

// The authored homestead is supplied as geometry. Only its editable overlay is saved.
export const DEFAULT_LAYOUT = Object.freeze({version: 1, coop: null});

// Centered lobby boxes in world units. Hen house dimensions from lobby/lobby.js.
export function coopFootprint({x, y, degrees}) {
  return degrees % 180 ? {x, y, w: 1.9, h: 2.3} : {x, y, w: 2.3, h: 1.9};
}

function box({x, y, w, h, label}) {
  if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0)
    throw new TypeError('Expected a centered rectangle with positive dimensions');
  return {x, y, w, h, label};
}

// Collision uses real dimensions, not just the centers or the grid overlay.
const intersects=(a,b)=>2*Math.abs(a.x-b.x)<a.w+b.w&&2*Math.abs(a.y-b.y)<a.h+b.h;

// Supply protected zones including paths, entrance clearances, terrain and fixed props.
// canEdit reads current mastery externally, including when saving an existing draft.
export function createBuilder({profileId, storage, canEdit, bounds, zones, personalBuilds = [], step = 0.5}) {
  if (typeof profileId !== 'string' || !profileId.trim() || typeof canEdit !== 'function'
      || !Number.isFinite(step) || step <= 0) throw new TypeError('Invalid builder options');
  const key = 'storybook.ranch.v1.' + profileId;
  const area = box(bounds);
  const protectedBoxes = [...zones.map(box),...personalBuilds.map(build=>box({...build,label:build.label??'an existing personal build'}))];
  const history = [];
  let layout = {...DEFAULT_LAYOUT}, hasPersonalCopy = false;

  function validate(coop) {
    if (![0, 90, 180, 270].includes(coop?.degrees) ||
        ![coop.x, coop.y].every(n => Number.isSafeInteger(Math.round(n / step)) &&
          n === Math.round(n / step) * step)) return 'Invalid grid position or rotation';
    const {x, y, w, h} = coopFootprint(coop);
    if (2 * Math.abs(x - area.x) + w > area.w || 2 * Math.abs(y - area.y) + h > area.h)
      return 'Outside build area';
    const hit = protectedBoxes.find(b => intersects({x,y,w,h},b));
    return hit ? 'Blocked by ' + (hit.label || 'protected area') : null;
  }

  function newPlacementReason(coop) {
    const existing=layout.coop;
    if(existing&&intersects(coopFootprint(coop),coopFootprint(existing)))return 'Blocked by your existing hen house';
    return validate(coop)??(existing?'A hen house is already placed':null);
  }

  function moveReason(coop) {
    const existing=layout.coop;
    if(!existing)return 'Place the hen house first';
    if(existing.x===coop.x&&existing.y===coop.y)return 'Choose a different spot';
    return validate(coop);
  }

  function commit(coop) {
    if (coop) {
      const reason = validate(coop);
      if (reason) return reason;
      Object.freeze(coop);
    }
    const old = layout.coop;
    if (old?.x === coop?.x && old?.y === coop?.y && old?.degrees === coop?.degrees)
      return null;
    history.push(layout);
    layout = {version: 1, coop};
    return null;
  }

  function snappedCoop(x,y) {
    if(![x,y].every(Number.isFinite))return null;
    const snap=n=>Math.round(n/step)*step+0;
    const [sx,sy]=[snap(x),snap(y)];
    if(![sx,sy].every(Number.isFinite))return null;
    return {x:sx,y:sy,degrees:layout.coop?.degrees??0};
  }

  function persistExistingCoop(point,{undo=false}={}) {
    const old=layout.coop,next={version:1,coop:Object.freeze(point)},raw=JSON.stringify(next);
    try {
      const stored=JSON.parse(storage.getItem(key));
      if(stored?.version!==1||stored.coop?.x!==old.x||stored.coop.y!==old.y||stored.coop.degrees!==old.degrees)
        return 'Hen house changed; reopen Ranch Builder';
      storage.setItem(key,raw);
      if(storage.getItem(key)!==raw)return 'Hen house change could not be saved';
    } catch { return 'Hen house change could not be saved'; }
    if(undo)history.pop();
    else history.push(layout);
    layout=next;
    return null;
  }

  // Actions return null on success or a feedback string. Reload discards draft history.
  const edit = action => (...args) => canEdit() === true ? action(...args) : 'Builder locked';
  return {
    get layout() { return Object.freeze(layout); },
    get previewGrid() { return Object.freeze({...area,step}); },
    previewCoop(x,y,{moving=false}={}) {
      const point=snappedCoop(x,y);
      if(!point)return null;
      const {w,h}=coopFootprint(point);
      const footprint={left:point.x-w/2,right:point.x+w/2,top:point.y-h/2,bottom:point.y+h/2};
      const cells={
        left:Math.floor(footprint.left/step)*step, right:Math.ceil(footprint.right/step)*step,
        top:Math.floor(footprint.top/step)*step, bottom:Math.ceil(footprint.bottom/step)*step
      };
      return {...point,footprint,cells,reason:moving?moveReason(point):newPlacementReason(point)};
    },
    get hasPersonalCopy() { return hasPersonalCopy; },
    // Creating a copy is explicit, idempotent, and never overwrites a slot.
    createPersonalCopy: edit(() => {
      const copy = structuredClone(DEFAULT_LAYOUT);
      const raw = JSON.stringify(copy);
      try {
        if (storage.getItem(key) !== null) return 'A personal copy already exists';
        storage.setItem(key, raw);
        if (storage.getItem(key) !== raw) return 'Personal copy could not be saved';
      } catch { return 'Personal copy could not be saved'; }
      layout = copy;
      history.length = 0;
      hasPersonalCopy = true;
      return null;
    }),
    // New placement must never replace the occupied slot. Move uses place.
    placeNew: edit((x,y)=>{
      const point=snappedCoop(x,y);
      if(!point)return 'Invalid position';
      return newPlacementReason(point)??commit(point);
    }),
    // Commit the first house to an existing empty personal slot. Re-read
    // the slot so a stale editor cannot replace a house saved in another tab.
    saveNewCoop: edit((x,y)=>{
      const point=snappedCoop(x,y);
      if(!point)return 'Invalid position';
      const reason=newPlacementReason(point);
      if(reason)return reason;
      if(!hasPersonalCopy)return 'Create a personal copy first';
      const next={version:1,coop:Object.freeze(point)},raw=JSON.stringify(next);
      try {
        const current=JSON.parse(storage.getItem(key));
        if(current?.version!==1)return 'Reopen Ranch Builder to check your personal copy';
        if(current.coop!==null)return 'A hen house is already placed; reopen Ranch Builder';
        storage.setItem(key,raw);
        if(storage.getItem(key)!==raw)return 'Hen house could not be saved';
      } catch { return 'Hen house could not be saved'; }
      history.push(layout);
      layout=next;
      return null;
    }),
    get canUndoSavedEdit() { return hasPersonalCopy && !!layout.coop && history.length>0; },
    saveUndo: edit(()=>{
      if(!hasPersonalCopy||!layout.coop||!history.length)return 'Nothing to undo';
      const previous=history.at(-1).coop;
      return (previous && validate(previous))??persistExistingCoop(previous,{undo:true});
    }),
    saveMovedCoop: edit((x,y)=>{
      const point=snappedCoop(x,y);
      if(!point)return 'Invalid position';
      const reason=moveReason(point);
      if(reason)return reason;
      return persistExistingCoop(point);
    }),
    saveRotatedCoop: edit(()=>{
      const current=layout.coop;
      if(!current)return 'Place the hen house first';
      const candidate={...current,degrees:(current.degrees+90)%360};
      return validate(candidate)??persistExistingCoop(candidate);
    }),
    place: edit((x, y) => {
      const point=snappedCoop(x,y);
      return point?commit(point):'Invalid position';
    }),
    rotate: edit(() => layout.coop
      ? commit({...layout.coop, degrees: (layout.coop.degrees + 90) % 360})
      : 'Place the hen house first'),
    undo: edit(() => {
      if (!history.length) return 'Nothing to undo';
      layout = history.pop();
      return null;
    }),
    reset: edit(confirmed => confirmed === true ? commit(null) : 'Confirm reset'),
    save: edit(() => {
      try { storage.setItem(key, JSON.stringify(layout)); }
      catch { return 'Layout could not be saved'; }
      hasPersonalCopy = true;
      return null;
    }),
    reload() {
      let raw;
      try { raw = storage.getItem(key); }
      catch { return 'Layout could not be read'; }
      let saved;
      try { saved = raw === null ? DEFAULT_LAYOUT : JSON.parse(raw); }
      catch { return 'Invalid layout'; }
      if (saved?.version !== 1) return 'Unsupported layout';
      const piece = saved.coop;
      if (piece !== null) {
        const reason = validate(piece);
        if (reason) return reason;
      }
      layout = {version: 1, coop: piece && Object.freeze({
        x: piece.x, y: piece.y, degrees: piece.degrees
      })};
      history.length = 0;
      hasPersonalCopy = raw !== null;
      return null;
    }
  };
}
