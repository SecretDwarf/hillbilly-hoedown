const key='hillbilly:showcase:still-camera';

export function readStillCamera(fallback=false, storage){
  try {
    const value=(storage ?? globalThis.localStorage).getItem(key);
    return value==='1' ? true : value==='0' ? false : fallback;
  } catch {
    return fallback;
  }
}

export function saveStillCamera(selected, storage){
  try {
    (storage ?? globalThis.localStorage).setItem(key,selected ? '1' : '0');
    return true;
  } catch {
    return false;
  }
}
