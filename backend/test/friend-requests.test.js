import test from "node:test";
import assert from "node:assert/strict";
import FriendRequest from "../src/models/FriendRequest.js";
import { getFriendRequests } from "../src/controllers/user.controller.js";
import { fakeResponse } from "./fake-users.js";

const requests = [
  { _id: "1", sender: "ana", recipient: "me", status: "pending" },
  { _id: "2", sender: "ben", recipient: "me", status: "accepted" },
  { _id: "3", sender: "me", recipient: "cleo", status: "accepted" },
  { _id: "4", sender: "me", recipient: "dev", status: "pending" },
];

// In-memory stand-in for FriendRequest.find(filter).populate(path, fields)
const fakeFind = (filter) => ({
  populate: async (path) =>
    requests
      .filter((request) => Object.entries(filter).every(([key, value]) => request[key] === value))
      .map((request) => ({ ...request, [path]: { fullName: request[path] } })),
});

test("notifications show who asked me and who accepted my request", async (t) => {
  t.mock.method(FriendRequest, "find", fakeFind);
  const res = fakeResponse();
  await getFriendRequests({ user: { id: "me" } }, res);

  assert.deepEqual(res.body.incomingReqs.map((request) => request.sender.fullName), ["ana"]);
  assert.deepEqual(res.body.acceptedReqs.map((request) => request.recipient.fullName), ["cleo"]);
});

test("a failed lookup is logged and answered", async (t) => {
  t.mock.method(FriendRequest, "find", () => {
    throw new Error("database is down");
  });
  const log = t.mock.method(console, "log", () => {});
  const res = fakeResponse();
  await getFriendRequests({ user: { id: "me" } }, res);

  assert.equal(res.statusCode, 500);
  assert.equal(log.mock.callCount(), 1);
});
