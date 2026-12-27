// Before/after size of the recommended users response, on synthetic users.
// No database: User.find is replaced by an in-memory stand-in. Run: npm run bench
import assert from "node:assert/strict";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import { getRecommnededUsers } from "../src/controllers/user.controller.js";
import { fakeFind, fakeResponse } from "../test/fake-users.js";

const id = () => new mongoose.Types.ObjectId().toString();

const synthetic = (count) =>
  Array.from({ length: count }, (_, i) => ({
    _id: id(),
    fullName: `Synthetic Person ${i}`,
    email: `person${i}@example.com`,
    password: "x".repeat(60), // length of a bcrypt hash
    bio: "I practise on weekday evenings and enjoy talking about films and food.",
    profilePic: "https://avatar.iran.liara.run/public/42.png",
    nativeLanguage: "english",
    learningLanguage: "spanish",
    location: "Bengaluru, India",
    isOnboarded: true,
    friends: Array.from({ length: 3 }, id),
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    __v: 0,
  }));

const bytes = (value) => Buffer.byteLength(JSON.stringify(value));

async function fetchPage(page) {
  const res = fakeResponse();
  await getRecommnededUsers({ user: { id: "me", friends: [] }, query: { page: String(page) } }, res);
  assert.equal(res.statusCode, 200);
  return res.body;
}

for (const count of [20, 100, 1000]) {
  const docs = synthetic(count);
  User.find = fakeFind(docs);

  // before: every document, whole, in one response
  const before = bytes({ success: true, recommendedUsers: docs });

  const first = await fetchPage(1);
  const seen = first.recommendedUsers.map((user) => user._id);
  for (let page = 2, more = first.hasMore; more; page++) {
    const next = await fetchPage(page);
    seen.push(...next.recommendedUsers.map((user) => user._id));
    more = next.hasMore;
  }
  assert.deepEqual(seen, docs.map((doc) => doc._id), "pages must cover the same people");

  const after = bytes(first);
  console.log(
    `${count} users: before ${before} bytes, first page after ${after} bytes (${(before / after).toFixed(1)}x smaller)`
  );
}
