import test from "node:test";
import assert from "node:assert/strict";
import { StreamChat } from "stream-chat";
import User from "../src/models/User.js";
import { fakeResponse } from "./fake-users.js";

// set before the controller loads backend/.env, so the real keys never reach a test
process.env.STREAM_API_KEY = "test-key";
process.env.STREAM_API_SECRET = "test-secret";
const { login, onboard, signup } = await import("../src/controllers/auth.controller.js");

const profile = {
  fullName: "Test User",
  bio: "hello",
  nativeLanguage: "english",
  learningLanguage: "spanish",
  location: "Pune",
  profilePic: "https://example.com/1.png",
};

// runs the controller without a database or Stream, and returns what it tried to save
async function finishOnboarding(t, body) {
  const saved = [];
  t.mock.method(StreamChat.prototype, "upsertUsers", async () => ({}));
  t.mock.method(User, "findByIdAndUpdate", async (_id, update) => {
    saved.push(update);
    return new User({ email: "test@example.com", password: "hash", ...profile });
  });
  const res = fakeResponse();
  await onboard({ user: { _id: "me" }, body }, res);
  return { res, saved };
}

test("onboarding saves the profile and marks it as finished", async (t) => {
  const { res, saved } = await finishOnboarding(t, profile);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(saved, [{ ...profile, isOnboarded: true }]);
});

test("onboarding ignores every other field", async (t) => {
  const { saved } = await finishOnboarding(t, {
    ...profile,
    email: "someone-else@example.com",
    password: "plain text",
    friends: ["stranger"],
    isOnboarded: false,
    $set: { email: "someone-else@example.com" },
  });

  assert.deepEqual(saved, [{ ...profile, isOnboarded: true }]);
});

test("onboarding keeps the current picture when none is sent", async (t) => {
  const { profilePic, ...withoutPicture } = profile;
  const { saved } = await finishOnboarding(t, withoutPicture);

  assert.deepEqual(saved, [{ ...withoutPicture, isOnboarded: true }]);
});

test("onboarding names the fields that are missing or not text", async (t) => {
  const { res, saved } = await finishOnboarding(t, { ...profile, bio: { $gt: "" }, location: "" });

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body.missingFields, ["bio", "location"]);
  assert.deepEqual(saved, []);
});

test("login accepts only text, so a query operator can't stand in for an email", async (t) => {
  const findOne = t.mock.method(User, "findOne", async () => null);
  const bad = [
    { email: { $ne: null }, password: "secret123" },
    { email: "test@example.com", password: { length: 9 } },
    { email: "", password: "secret123" },
  ];
  for (const body of bad) {
    const res = fakeResponse();
    await login({ body }, res);
    assert.equal(res.statusCode, 400, JSON.stringify(body));
  }
  assert.equal(findOne.mock.callCount(), 0);
});

test("signup accepts only text too", async (t) => {
  const findOne = t.mock.method(User, "findOne", async () => null);
  const account = { email: "test@example.com", password: "secret123", fullName: "Test User" };
  for (const field of Object.keys(account)) {
    const res = fakeResponse();
    await signup({ body: { ...account, [field]: [account[field]] } }, res);
    assert.equal(res.statusCode, 400, field);
  }
  assert.equal(findOne.mock.callCount(), 0);
});

test("signup explains that the password is too short", async () => {
  const res = fakeResponse();
  await signup({ body: { email: "test@example.com", password: "12345", fullName: "Test User" } }, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /6 characters/);
});
