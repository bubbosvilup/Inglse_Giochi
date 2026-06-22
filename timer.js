const defaultClock = {
  setInterval: (callback, delay) => window.setInterval(callback, delay),
  clearInterval: (id) => window.clearInterval(id),
  setTimeout: (callback, delay) => window.setTimeout(callback, delay),
  clearTimeout: (id) => window.clearTimeout(id),
};

export function createWordTimer({
  onTick,
  onExpire,
  onAdvance,
  durationSeconds = 60,
  pauseMilliseconds = 5_000,
  clock = defaultClock,
}) {
  let intervalId;
  let advanceId;

  function stop() {
    if (intervalId !== undefined) clock.clearInterval(intervalId);
    if (advanceId !== undefined) clock.clearTimeout(advanceId);
    intervalId = undefined;
    advanceId = undefined;
  }

  function start() {
    stop();
    let remaining = durationSeconds;
    onTick(remaining);
    intervalId = clock.setInterval(() => {
      remaining -= 1;
      onTick(remaining);
      if (remaining > 0) return;

      clock.clearInterval(intervalId);
      intervalId = undefined;
      onExpire();
      advanceId = clock.setTimeout(() => {
        advanceId = undefined;
        onAdvance();
      }, pauseMilliseconds);
    }, 1_000);
  }

  return { start, stop };
}
