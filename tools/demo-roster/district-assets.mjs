// Shared scenery only. Existing gameplay modules stay outside these packages.
import { pathToFileURL } from 'node:url';

const root = 'dist/art-prototype/district-assets/';
const names = [
  [
    "barnyard-pasture",
    "Barnyard & Pasture"
  ],
  [
    "garden-grow-beds",
    "Garden & Grow Beds"
  ],
  [
    "creekbank",
    "Creekbank"
  ],
  [
    "mill-dairy-bake-shed",
    "Mill, Dairy & Bake Shed"
  ],
  [
    "barn-hay-repair",
    "Barn, Hay Yard & Repair Lane"
  ],
  [
    "crossroads-country-road",
    "Crossroads & Country Road"
  ],
  [
    "track-mud-field",
    "Track & Mud Field"
  ],
  [
    "fairground-field-games",
    "Fairground & Field Games"
  ],
  [
    "porch-fair-stage",
    "Porch & Fair Stage"
  ]
];
export const districtAssetPackages = Object.freeze(Object.fromEntries(names.map(
  ([id, district]) => [id, Object.freeze({ district, root: root + id + '/' })]
)));

const visualAsset = /\.(?:png|jpe?g|webp|avif|svg|glb|gltf|bin)$/;
function isPackageAsset(path, prefix) {
  if (typeof path !== 'string' || !path.startsWith(prefix)) return false;
  const relative = path.slice(prefix.length);
  // Canonical repo-relative paths only; never accept scripts or arbitrary config.
  return visualAsset.test(relative) && relative.split('/').every(part => /^[a-z0-9][a-z0-9._-]*$/.test(part));
}

export function validateAssetHandoff(id, paths) {
  const selected = Object.hasOwn(districtAssetPackages,id) ? districtAssetPackages[id] : null;
  if (!selected || !Array.isArray(paths) || paths.length === 0) {
    return { ok: false, rejected: Array.isArray(paths) ? [...paths] : [] };
  }
  const rejected = paths.filter(path => !isPackageAsset(path, selected.root));
  return { ok: rejected.length === 0, rejected };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , id, ...paths] = process.argv;
  const result = validateAssetHandoff(id, paths);
  console.log(JSON.stringify(result));
  if (!result.ok) process.exitCode = 1;
}
