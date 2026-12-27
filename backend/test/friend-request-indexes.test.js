import test from "node:test";
import assert from "node:assert/strict";
import FriendRequest from "../src/models/FriendRequest.js";

test("friend request lookups are indexed", () => {
  const keys = FriendRequest.schema.indexes().map(([fields]) => fields);

  assert.deepEqual(keys, [
    { recipient: 1, status: 1 },
    { sender: 1, recipient: 1 },
  ]);
});
