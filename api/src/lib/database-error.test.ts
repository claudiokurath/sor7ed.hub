import { expect, it } from "vitest";
import { databaseErrorMetadata } from "./database-error.js";
it("extracts a wrapped database code without exposing the failed query or parameters", () => {
  const error = { message: "private SQL and URL", query: "private query", params: ["private token"], cause: { code: "23502", constraint: "saved_items_source_check", detail: "private row" } };
  expect(databaseErrorMetadata(error)).toEqual({ databaseCode: "23502", constraint: "saved_items_source_check" });
});
it("does not log arbitrary error text as database metadata", () => {
  expect(databaseErrorMetadata({ code: "private token", constraint: "private token" })).toEqual({ databaseCode: "unknown" });
});
