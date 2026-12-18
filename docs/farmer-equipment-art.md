# Shared farmer equipment attachments

This pass extends the existing farmer art preview and five upper-body clips. It reuses the original tool meshes, rectangular hay bale and the open wooden crate. Nothing is added to a live inventory, pickup, interaction rule, or scored round.

## Preview

From repository root:

    py -m http.server 8000 --directory dist

Open `http://localhost:8000/art-prototype/`. In **Held equipment**, choose Hammer, Bucket, Watering can, Hay bale or Produce crate. One-handed props can switch hands. Two-handed props start at the completed carry pose. Use the original camera buttons and Frame slider to inspect alignment. Choosing an incompatible clip (or idle, walk or wave) removes the prop. No claim is made that the existing movement or wave shader has equipment support yet.

## Reuse

`farmerHandSockets(model, pose)` in `farmer-actions.mjs` returns both palm centers and local XYZ axes in farmer-local +Z-up coordinates. The socket and lower-arm vertices share the same transform, including elbow flex, outward spread and shoulder pitch.

`farmer-equipment.mjs` provides `createEquipmentPreview(id, team)`, `equipmentTransform(equipment, sockets, hand)`, and `poseEquipmentMesh(equipment, sockets, hand, targetBuffer)`. The equipment profile determines a fixed uniform size, grip location and orientation. Single-handed tools use the existing model grip. The bale and crate use authored rear-side contact points so the bulk extends forward in the held pose. Paired props align the local X grip span to the palms and report residual error without changing scale.

The sizing is a character-scale visual prototype, not the ranch prop's physics scale. Long tools with two grip points, a dedicated basket and serving poses are future profiles. One-handed props currently support ready, reach and carry only; two-handed props support carry only. Early carry frames are alignment tests, not a true pickup or collision-free interaction. Precise clearance, IK, finger poses, releasing, walk-with-equipment, world conversion and multiplayer state remain outside this pass.

## Verification

Run `node --test tests/*.test.mjs`. Tests cover socket agreement with posed vertices, original prop reuse, fixed size, grip error, colors, and preview wiring. All 32 farmer configurations are tested. Single grips match their selected socket to floating-point tolerance; max observed pair alignment error was less than 0.01 model units over the sampled carry frames.

Visual review still required: inspect hands, torso clearance, early carry frames, hats and team colors from front, side, gameplay and phone-landscape camera views. No rendered-WebGL test or screenshot claim is made.
