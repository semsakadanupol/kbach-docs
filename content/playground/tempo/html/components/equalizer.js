// equalizer(classes): four bars that dance while the song plays, and rest when it's paused: the
// component around it is a group/player with data-playing on it.
export const equalizer = (classes) => `
  <span aria-hidden="true" class="flex items-end gap-[2px] ${classes}">
    ${[0, -320, -560, -150].map((delay) => `<span style="animation-delay: ${delay}ms" class="h-full w-[3px] origin-bottom animate-eq animate-paused rounded-full bg-current group-data-playing/player:animate-running"></span>`).join('')}
  </span>`;
