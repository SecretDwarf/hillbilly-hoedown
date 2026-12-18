import {TEAM_COLORS} from '../farmer.js';
import {outfitMesh} from '../outfits/outfits.js';

const looks = {
  field: {hat:'straw', body:'toolbelt', feet:'work'},
  pond: {hat:'cap', body:'lifevest', feet:'rubber'}
};

// Build on appearance changes only. Each renderer owns its mutable lighting buffer.
export function farmerLook(team, look='field') {
  if (!Object.hasOwn(TEAM_COLORS, team) || !Object.hasOwn(looks, look)) {
    throw new RangeError('Unknown farmer team or look');
  }
  const {data, waveSections} = outfitMesh({
    team, style:'mustache', overrides:looks[look]
  });
  return {data, waveSections};
}
