// Keep the existing showcase preference compatible with its two menu options.
const key = 'hillbilly:showcase:look';
export const DEFAULT_LOOK = 'field';
export const wardrobe = Object.freeze({
  field: 'Field',
  pond: 'Pond'
});

// Render-time only: the saved preference belongs to the human seat, not its opponent.
export function cosmeticSeatLook(id,humanSeat,renderedSeat) {
  return Number.isInteger(humanSeat)&&renderedSeat===humanSeat&&valid(id)?id:DEFAULT_LOOK;
}

function valid(id) {
  return typeof id === 'string' && Object.hasOwn(wardrobe, id);
}

export function readLook(storage) {
  try {
    const id = (storage ?? globalThis.localStorage).getItem(key);
    return valid(id) ? id : DEFAULT_LOOK;
  } catch {
    return DEFAULT_LOOK;
  }
}

// Keep the chosen look in the current view even if the browser blocks writes.
export function saveLook(id, storage) {
  if (!valid(id)) throw new RangeError('Unknown wardrobe selection');
  try {
    (storage ?? globalThis.localStorage).setItem(key, id);
    return true;
  } catch {
    return false;
  }
}
