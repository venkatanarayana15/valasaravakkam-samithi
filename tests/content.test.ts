import { describe, it, expect } from "vitest";
import { copy } from "@/lib/copy";
import { contentDefaults } from "@/lib/content-defaults";
import { mergeApi, FALLBACK } from "@/lib/data-shape";

describe("copy", () => {
  it("returns the CMS value when present", () => {
    expect(copy({ "home.hero.welcome": "Namaste to" }, "home.hero.welcome", "Welcome to")).toBe("Namaste to");
  });

  it("falls back for missing or blank values", () => {
    expect(copy(undefined, "home.hero.welcome", "Welcome to")).toBe("Welcome to");
    expect(copy({}, "home.hero.welcome", "Welcome to")).toBe("Welcome to");
    expect(copy({ "home.hero.welcome": "   " }, "home.hero.welcome", "Welcome to")).toBe("Welcome to");
  });
});

describe("mergeApi content map", () => {
  it("starts from the shipped defaults when the API has no rows", () => {
    const data = mergeApi({});
    expect(data.content).toEqual(contentDefaults);
  });

  it("lets CMS rows override defaults and keeps unknown keys", () => {
    const data = mergeApi({
      content: [
        { key: "home.hero.welcome", value: "Namaste to" },
        { key: "custom.key", value: "Custom text" },
        { key: "home.events.title", value: "" },
      ],
    });
    expect(data.content["home.hero.welcome"]).toBe("Namaste to");
    expect(data.content["custom.key"]).toBe("Custom text");
    // Blank rows never blank the site.
    expect(data.content["home.events.title"]).toBe(contentDefaults["home.events.title"]);
  });

  it("ignores malformed rows", () => {
    const data = mergeApi({ content: [{ key: "", value: "x" }, { key: "a.b" }, null] as never });
    expect(data.content).toEqual(contentDefaults);
  });

  it("FALLBACK already carries the defaults", () => {
    expect(FALLBACK.content).toEqual(contentDefaults);
  });
});
