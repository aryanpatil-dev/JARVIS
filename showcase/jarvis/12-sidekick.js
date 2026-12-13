// The chosen sidekick: the LED matrix dither blob, without the drips, with the agent layer on top.
Jarvis.register(Jarvis.ditherKit({
  id: 'sidekick', label: 'Sidekick', matrix: true, pixel: 1.3, glow: 0.55, speed: 80,
  pal: [[12, 8, 2], [112, 53, 0], [219, 112, 0], [255, 190, 36], [255, 250, 225]],
  plugin: (kit) => Jarvis.agentPlugin?.(kit) ?? null,
}));
