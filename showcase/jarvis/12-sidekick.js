// The chosen sidekick: the LED matrix dither blob, without the drips, with the agent layer on top.
Jarvis.register(Jarvis.ditherKit({
  id: 'sidekick', label: 'Sidekick', matrix: true, pixel: 1.3, glow: 0.55, speed: 80,
  pal: [[18, 12, 4], [102, 58, 6], [204, 128, 12], [255, 184, 0], [255, 240, 194]],
  plugin: (kit) => Jarvis.agentPlugin?.(kit) ?? null,
}));
