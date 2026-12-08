import test from "node:test";
import assert from "node:assert/strict";

test("Pagination - calculates chunk boundaries correctly", () => {
  const items = Array.from({ length: 65 }, (_, i) => ({ id: `item-${i + 1}`, index: i + 1 }));
  const pageSize = 20;
  const totalPages = Math.ceil(items.length / pageSize);

  assert.equal(totalPages, 4);

  // Page 1: 0 to 20
  const page1 = items.slice(0, 20);
  assert.equal(page1.length, 20);
  assert.equal(page1[0]?.id, "item-1");
  assert.equal(page1[19]?.id, "item-20");

  // Page 4: 60 to 65
  const page4 = items.slice(60, 80);
  assert.equal(page4.length, 5);
  assert.equal(page4[0]?.id, "item-61");
  assert.equal(page4[4]?.id, "item-65");
});

test("Pagination - handles empty list gracefully", () => {
  const items: unknown[] = [];
  const pageSize = 24;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  assert.equal(totalPages, 1);
  const slice = items.slice(0, 24);
  assert.equal(slice.length, 0);
});
