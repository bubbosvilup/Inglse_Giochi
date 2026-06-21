import test from "node:test";
import assert from "node:assert/strict";

import { buildDeck, createSession, nextCard } from "../game.js";

const cards = [
  { word: "Apple", level: "easy", forbidden: ["fruit"] },
  { word: "Journey", level: "medium", forbidden: ["travel"] },
  { word: "Dilemma", level: "hard", forbidden: ["choice"] },
];

test("buildDeck includes only selected difficulty levels", () => {
  const deck = buildDeck(cards, ["easy", "hard"], () => 0.5);

  assert.deepEqual(
    deck.map((card) => card.level).sort(),
    ["easy", "hard"],
  );
});

test("buildDeck does not mutate the source cards", () => {
  const snapshot = structuredClone(cards);

  buildDeck(cards, ["easy", "medium", "hard"], () => 0);

  assert.deepEqual(cards, snapshot);
});

test("createSession rejects an empty difficulty selection", () => {
  assert.throws(() => createSession(cards, []), /difficulty/i);
});

test("nextCard advances without repeating until the deck ends", () => {
  let session = createSession(cards, ["easy", "medium", "hard"], () => 0.5);
  const shown = [];

  for (let index = 0; index < cards.length; index += 1) {
    session = nextCard(session);
    shown.push(session.current.word);
  }

  assert.equal(new Set(shown).size, cards.length);
  assert.equal(session.remaining.length, 0);
});

test("nextCard reshuffles selected levels after exhausting the deck", () => {
  let session = createSession(cards, ["easy"], () => 0.5);
  session = nextCard(session);
  session = nextCard(session);

  assert.equal(session.current.level, "easy");
  assert.equal(session.remaining.length, 0);
});
