import test from "node:test";
import assert from "node:assert/strict";
import { success, failure } from "../src/services/api.js";

function mockResponse() {
  return { statusCode: 200, body: null, status(code) { this.statusCode = code; return this; }, json(value) { this.body = value; return this; } };
}

test("success helper returns a success envelope and status", () => {
  const res = mockResponse();
  success(res, { item: 1 }, 201);
  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.body, { success: true, item: 1 });
});

test("failure helper returns a failure envelope", () => {
  const res = mockResponse();
  failure(res, "Not found", 404, { code: "NOT_FOUND" });
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { success: false, message: "Not found", code: "NOT_FOUND" });
});
