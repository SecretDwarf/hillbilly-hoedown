import {DEFAULT_LAYOUT} from './layout.mjs';

// View selection never saves or resets a layout. Re-read the valid personal slot on each switch.
export function readRanchLayoutView(reader, requested) {
 const hasPersonalCopy=reader.reload()===null && reader.hasPersonalCopy;
 const mode=requested==='default' || !hasPersonalCopy?'default':'personal';
 return {mode,hasPersonalCopy,layout:mode==='personal'?reader.layout:DEFAULT_LAYOUT};
}
