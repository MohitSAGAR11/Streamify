import test from "node:test";
import assert from "node:assert/strict";
import User from "../src/models/User.js";
import { getRecommnededUsers } from "../src/controllers/user.controller.js";
import { fakeFind, fakeResponse } from "./fake-users.js";

const people = (count) =>
  Array.from({ length: count }, (_, i) => ({
    _id: `id-${String(i).padStart(3, "0")}`,
    fullName: `Person ${i}`,
    email: `person${i}@example.com`,
    password: "hash",
    bio: "hello",
    profilePic: "pic",
    nativeLanguage: "english",
    learningLanguage: "spanish",
    location: "somewhere",
  }));

async function request(t, query, docs = people(45)) {
  const calls = [];
  t.mock.method(User, "find", fakeFind(docs, calls));
  const res = fakeResponse();
  await getRecommnededUsers({ user: { id: "me", friends: ["f1"] }, query }, res);
  return { res, calls };
}

test("returns 20 people and says there are more", async (t) => {
  const { res, calls } = await request(t, {});

  assert.equal(res.body.recommendedUsers.length, 20);
  assert.equal(res.body.hasMore, true);
  assert.deepEqual(calls[0].sort, { _id: 1 });
  assert.equal(calls[0].limit, 21);
});

test("selects only the fields the home page shows", async (t) => {
  const { res } = await request(t, {});

  assert.deepEqual(Object.keys(res.body.recommendedUsers[0]).sort(), [
    "_id", "bio", "fullName", "learningLanguage", "location", "nativeLanguage", "profilePic",
  ]);
});

test("keeps excluding yourself, friends and people not onboarded", async (t) => {
  const { calls } = await request(t, {});

  assert.deepEqual(calls[0].filter, {
    $and: [{ _id: { $ne: "me" } }, { _id: { $nin: ["f1"] } }, { isOnboarded: true }],
  });
});

test("every person is reachable across pages", async (t) => {
  const seen = [];
  for (let page = 1; ; page++) {
    const { res } = await request(t, { page: String(page) });
    seen.push(...res.body.recommendedUsers.map((user) => user._id));
    if (!res.body.hasMore) break;
  }

  assert.deepEqual(seen, people(45).map((user) => user._id));
});

test("an exactly full last page has no next page", async (t) => {
  const { res } = await request(t, { page: "2" }, people(40));

  assert.equal(res.body.recommendedUsers.length, 20);
  assert.equal(res.body.hasMore, false);
});

test("rejects a bad page or limit without querying", async (t) => {
  const bad = [
    { page: "0" }, { page: "-1" }, { page: "1.5" }, { page: "abc" }, { page: ["1", "2"] },
    { page: "1000001" }, { limit: "0" }, { limit: "51" }, { limit: "" },
  ];
  for (const query of bad) {
    const { res, calls } = await request(t, query);

    assert.equal(res.statusCode, 400, JSON.stringify(query));
    assert.equal(calls.length, 0);
    t.mock.restoreAll();
  }
});
