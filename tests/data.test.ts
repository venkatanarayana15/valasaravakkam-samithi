import { describe, it, expect } from "vitest";
import {
  siteConfig,
  navLinks,
  socialLinks,
  galleryCategories,
  coordinators,
  asset,
  ASSET_BASE,
  normalizeMapsEmbed,
} from "@/lib/data";

describe("siteConfig", () => {
  it("has complete public contact details", () => {
    expect(siteConfig.name).toBeTruthy();
    expect(siteConfig.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    expect(siteConfig.phone.replace(/\D/g, "")).toMatch(/^\d{10,12}$/);
    expect(siteConfig.address).toBeTruthy();
  });

  it("uses https for every external URL", () => {
    const urls = [siteConfig.whatsappGroup, siteConfig.youtube, siteConfig.mapsEmbed, siteConfig.mapsDirections];
    for (const u of urls) expect(u.startsWith("https://")).toBe(true);
  });
});

describe("normalizeMapsEmbed", () => {
  it("rewrites the legacy output=embed URL to the direct embed endpoint", () => {
    expect(normalizeMapsEmbed("https://www.google.com/maps?q=Chennai&output=embed")).toBe(
      "https://www.google.com/maps/embed?pb=!1m2!2m1!1sChennai"
    );
  });

  it("keeps already-direct and non-Google URLs unchanged", () => {
    const direct = "https://www.google.com/maps/embed?pb=!1m2!2m1!1sChennai";
    expect(normalizeMapsEmbed(direct)).toBe(direct);
    expect(normalizeMapsEmbed("https://example.com/map")).toBe("https://example.com/map");
  });
});

describe("navLinks", () => {
  it("every link is a real hash section on the home page or an app route", () => {
    // Every hash link must map to a real section id — broken section anchors
    // silently kill the BottomNav/SiteHeader active-state highlighting.
    for (const l of navLinks) expect(l.href).toMatch(/^(\/#[\w-]+|\/[\w-]+)$/);
    const ids = navLinks
      .filter((l) => l.href.startsWith("/#"))
      .map((l) => l.href.replace(/^\/#/, ""));
    expect(ids).toContain("hero");
    expect(ids).toContain("contact");
    expect(navLinks.map((l) => l.href)).toContain("/gallery");
  });

  it("uses icons that the header/footer icon maps understand", () => {
    const known = ["bi-house", "bi-file-earmark-text", "bi-images", "bi-hdd-stack", "bi-mortarboard", "bi-people", "bi-person", "bi-envelope"];
    for (const l of navLinks) expect(known).toContain(l.icon);
  });
});

describe("socialLinks", () => {
  it("never ships javascript: or data: hrefs", () => {
    for (const l of socialLinks) {
      expect(l.href.startsWith("javascript:")).toBe(false);
      expect(l.href.startsWith("data:")).toBe(false);
    }
  });
});

describe("galleryCategories", () => {
  it("every referenced image is a local path that starts with /assets", () => {
    for (const cat of galleryCategories) {
      expect(cat.slug).toMatch(/^[a-z0-9-]+$/);
      for (const img of cat.images) {
        expect(img.src.startsWith(`${ASSET_BASE}/assets/`)).toBe(true);
        expect(img.title).toBeTruthy();
      }
    }
  });

  it("slugs are unique (route params + sitemap depend on them)", () => {
    const slugs = galleryCategories.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("coordinators", () => {
  it("every coordinator has name and role, and any photo is a real asset path", () => {
    for (const c of coordinators) {
      expect(c.name.trim()).toBeTruthy();
      expect(c.role.trim()).toBeTruthy();
      // Empty image = the UI shows an initials avatar instead of a fake photo.
      if (c.image) {
        expect(c.image.startsWith(`${ASSET_BASE}/assets/`)).toBe(true);
      }
    }
  });
});

describe("asset()", () => {
  it("encodes unsafe characters in paths (spaces in filenames)", () => {
    const url = asset("/assets/img/example folder/photo one.jpg");
    expect(url).not.toContain(" ");
    expect(url).toContain("example%20folder/photo%20one.jpg");
  });
});
