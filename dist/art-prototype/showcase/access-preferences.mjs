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

// System reduced motion takes priority without overwriting a personal choice.
export function bindStillCamera({control,media,notice,storage}){
  let personal=readStillCamera(false,storage);
  const render=()=>{
    control.checked=media.matches||personal;
    control.disabled=media.matches;
    notice.hidden=!media.matches;
  };
  control.addEventListener('change',()=>{
    if(!media.matches){
      personal=control.checked;
      saveStillCamera(personal,storage);
    }
    render();
  });
  media.addEventListener('change',render);
  const restore=()=>{
    personal=readStillCamera(personal,storage);
    render();
  };
  render();
  return {
    active(){
      // Some browsers update matches before they dispatch the change event.
      if(control.disabled!==media.matches)render();
      return media.matches||personal;
    },
    restore
  };
}
