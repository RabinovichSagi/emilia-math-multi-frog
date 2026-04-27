export function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function weightedPick(items, getWeight) {
  let total = 0;
  for (const item of items) {
    total += Math.max(0, getWeight(item));
  }

  if (total <= 0) {
    return randomItem(items);
  }

  let point = Math.random() * total;
  for (const item of items) {
    point -= Math.max(0, getWeight(item));
    if (point <= 0) {
      return item;
    }
  }

  return items[items.length - 1];
}
