export function buildDeck(cards, levels, random = Math.random) {
  const selected = cards.filter((card) => levels.includes(card.level));

  for (let index = selected.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [selected[index], selected[target]] = [selected[target], selected[index]];
  }

  return selected;
}

export function createSession(cards, levels, random = Math.random) {
  if (levels.length === 0) {
    throw new Error("Select at least one difficulty");
  }

  return {
    cards,
    levels: [...levels],
    random,
    current: null,
    remaining: buildDeck(cards, levels, random),
  };
}

export function nextCard(session) {
  const remaining = session.remaining.length
    ? [...session.remaining]
    : buildDeck(session.cards, session.levels, session.random);

  return {
    ...session,
    current: remaining.shift(),
    remaining,
  };
}
