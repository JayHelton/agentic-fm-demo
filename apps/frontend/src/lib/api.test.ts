import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { buildUrl } from "./api";

describe("buildUrl", () => {
  it("returns the path unchanged when base is empty string", () => {
    assert.equal(buildUrl("/api/characters", ""), "/api/characters");
  });

  it("joins a base URL and path correctly", () => {
    assert.equal(
      buildUrl("/api/characters", "http://localhost:4000"),
      "http://localhost:4000/api/characters"
    );
  });

  it("strips a trailing slash from the base before joining", () => {
    assert.equal(
      buildUrl("/api/stats", "http://localhost:4000/"),
      "http://localhost:4000/api/stats"
    );
  });

  it("prepends a leading slash to the path when missing", () => {
    assert.equal(
      buildUrl("api/planets", "http://localhost:4000"),
      "http://localhost:4000/api/planets"
    );
  });

  it("handles an empty path with a base", () => {
    assert.equal(buildUrl("", "http://localhost:4000"), "http://localhost:4000/");
  });

  it("handles a non-API path segment", () => {
    assert.equal(
      buildUrl("/health", "https://api.example.com"),
      "https://api.example.com/health"
    );
  });
});
