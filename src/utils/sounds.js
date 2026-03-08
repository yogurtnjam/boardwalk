const sounds = {
  click: new Audio('/sounds/click.mp3'),
  send: new Audio('/sounds/send.mp3'),
  receive: new Audio('/sounds/receive.mp3'),
  pageFlip: new Audio('/sounds/page-flip.mp3'),
  pop: new Audio('/sounds/pop.mp3'),
};

Object.values(sounds).forEach((audio) => {
  audio.volume = 0.3;
  audio.preload = 'auto';
});

export function play(name) {
  const audio = sounds[name];
  if (!audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}
