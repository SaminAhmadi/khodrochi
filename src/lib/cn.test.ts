import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("joins non-empty class names with spaces", () => {
    expect(cn("px-4", "py-2", "text-ink")).toBe("px-4 py-2 text-ink");
  });

  it("omits false, null, undefined, and empty string entries", () => {
    expect(cn("base", false && "hidden", null, undefined, "", "active")).toBe(
      "base active",
    );
  });
});
