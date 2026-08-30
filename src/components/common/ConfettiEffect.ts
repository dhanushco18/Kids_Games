import confetti from 'canvas-confetti';

export const triggerConfetti = () => {
  // Burst 1
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#FFD700', '#FF3366', '#48E59B', '#4DAFFF', '#9B59FF'],
  });

  // Burst 2 (stars)
  setTimeout(() => {
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#FFD700', '#FFA500', '#FFFFFF'],
      shapes: ['star'],
    });
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#FFD700', '#FFA500', '#FFFFFF'],
      shapes: ['star'],
    });
  }, 250);
};
