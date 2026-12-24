# Quaternius Monster Pack Animated

- Author: Quaternius
- Pack: Monster Pack Animated (August 2018)
- Source page: https://quaternius.com/packs/animatedmonster.html
- License: CC0 1.0, copied in `License.txt`
- Included models: `Bat.fbx`, `Skeleton.fbx`, `Dragon.fbx`
- SHA-256:
  - `Bat.fbx`: `b31b1f94800c4fbd9204c42bd8853d91c0df16e27612ae6c0d6168c6bc64be51`
  - `Skeleton.fbx`: `be0a5992b677e563c6c9601e76fdcb9d50e91c195aebb1eb70604fbfe8fb26d5`
  - `Dragon.fbx`: `31a334a1c5918b4f4480cd5f6c542b3aea9b8f00a70aeb7feefd7f70528780cc`

The official page currently points to Google Drive. These exact files were
retrieved from the public GitHub mirror
[`beep2bleep/FreeAssetsByKenneyNLandQuaternius`](https://github.com/beep2bleep/FreeAssetsByKenneyNLandQuaternius)
under the copied CC0 license.

Animation variants differ from the RPG humanoid:

- `Bat.fbx`: `Bat_Flying`, `Bat_Attack`, `Bat_Attack2`, `Bat_Death`, `Bat_Hit`
- `Skeleton.fbx`: `Skeleton_Idle`, `Skeleton_Running`, `Skeleton_Attack`, `Skeleton_Spawn`, `Skeleton_Death`
- `Dragon.fbx`: `Dragon_Flying`, `Dragon_Attack`, `Dragon_Attack2`, `Dragon_Death`, `Dragon_Hit`

The renderer accepts these names through its action aliases. Flying-only models
use `Flying` for both the idle reference and directional movement preview. The
FBX files remain production sources; the game will only load validated ASCII.

The imported materials are deliberately much darker than the wolf and lose
almost all surface color in Eevee. The production preview therefore rebuilds
them as unlit emission materials: `gamma 0.6` for the bat and dragon, `gamma 1`
for the bone-colored skeleton, with emission strength `1`. This is a controlled
source-lighting transform, not a change to the game renderer or team colors.
