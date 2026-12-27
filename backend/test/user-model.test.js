import test from "node:test";
import assert from "node:assert/strict";
import User from "../src/models/User.js";

const account = () =>
  new User({
    fullName: "Test User",
    email: "test@example.com",
    password: "hashed-password-value",
  });

test("JSON output never includes the password", () => {
  const sent = JSON.parse(JSON.stringify({ user: account() }));

  assert.equal("password" in sent.user, false);
  assert.equal(sent.user.email, "test@example.com");
});

test("password stays readable on the server for login", () => {
  assert.equal(account().password, "hashed-password-value");
});

test("matchPassword still checks against the stored hash", async () => {
  const { default: bcrypt } = await import("bcryptjs");
  const user = account();
  user.password = await bcrypt.hash("secret123", 4);

  assert.equal(await user.matchPassword("secret123"), true);
  assert.equal(await user.matchPassword("wrong"), false);
});
