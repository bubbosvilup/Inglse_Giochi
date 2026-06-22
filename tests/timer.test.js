import test from "node:test";
import assert from "node:assert/strict";

import { createWordTimer } from "../timer.js";

function createFakeClock() {
  let now = 0;
  let nextId = 1;
  const tasks = new Map();

  function schedule(callback, delay, repeating) {
    const id = nextId++;
    tasks.set(id, { callback, delay, at: now + delay, repeating });
    return id;
  }

  function advance(milliseconds) {
    const target = now + milliseconds;
    while (true) {
      const due = [...tasks.entries()]
        .filter(([, task]) => task.at <= target)
        .sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;

      const [id, task] = due;
      now = task.at;
      if (task.repeating) task.at += task.delay;
      else tasks.delete(id);
      task.callback();
    }
    now = target;
  }

  return {
    setInterval: (callback, delay) => schedule(callback, delay, true),
    clearInterval: (id) => tasks.delete(id),
    setTimeout: (callback, delay) => schedule(callback, delay, false),
    clearTimeout: (id) => tasks.delete(id),
    advance,
  };
}

test("word timer expires after 60 seconds and advances after a 5 second pause", () => {
  const clock = createFakeClock();
  const events = [];
  const timer = createWordTimer({
    onTick: (seconds) => events.push(`tick:${seconds}`),
    onExpire: () => events.push("expired"),
    onAdvance: () => events.push("advanced"),
    clock,
  });

  timer.start();
  clock.advance(59_000);
  assert.equal(events.at(-1), "tick:1");

  clock.advance(1_000);
  assert.deepEqual(events.slice(-2), ["tick:0", "expired"]);

  clock.advance(4_999);
  assert.notEqual(events.at(-1), "advanced");
  clock.advance(1);
  assert.equal(events.at(-1), "advanced");
});

test("restarting the timer cancels the previous countdown and pause", () => {
  const clock = createFakeClock();
  let expirations = 0;
  let advances = 0;
  const timer = createWordTimer({
    onTick: () => {},
    onExpire: () => { expirations += 1; },
    onAdvance: () => { advances += 1; },
    clock,
  });

  timer.start();
  clock.advance(60_000);
  timer.start();
  clock.advance(5_000);

  assert.equal(expirations, 1);
  assert.equal(advances, 0);
});

test("stopping the timer prevents expiration", () => {
  const clock = createFakeClock();
  let expired = false;
  const timer = createWordTimer({
    onTick: () => {},
    onExpire: () => { expired = true; },
    onAdvance: () => {},
    clock,
  });

  timer.start();
  clock.advance(30_000);
  timer.stop();
  clock.advance(60_000);

  assert.equal(expired, false);
});
