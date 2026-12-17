import { createFurnitureContext } from './furniture_helpers.js?v=3';
import { populateApt20 } from './furniture_apt20.js?v=3';
import { populateSharedHallwayAndApt19 } from './furniture_apt19.js?v=3';

export function buildFurniture({
  tv20,
  tv19,
  audio,
  arch,
  onSit,
  onCaption,
  onBinoculars,
  onTextureLoaded = null,
}) {
  const ctx = createFurnitureContext({ audio, onCaption, onTextureLoaded });

  const { apt20Mirror, syncTv20Glow } = populateApt20(ctx, {
    tvController: tv20,
    audio,
    arch,
    onSit,
    onCaption,
    onBinoculars,
  });

  const { apt19Mirror, syncTv19Glow } = populateSharedHallwayAndApt19(ctx, {
    tvController: tv19,
    audio,
    arch,
    onSit,
    onCaption,
    onTextureLoaded,
  });

  return {
    group: ctx.group,
    colliders: ctx.colliders,
    dynamicColliders: ctx.dynamicColliders,
    interactables: ctx.interactables,
    updaters: ctx.updaters,
    lampEntries: ctx.lampEntries,
    bathMirrors: { apt20: apt20Mirror, apt19: apt19Mirror },
    syncTvGlow: () => {
      syncTv20Glow();
      syncTv19Glow();
    },
  };
}
