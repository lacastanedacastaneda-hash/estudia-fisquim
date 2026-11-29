import { describe, expect, it } from "vitest";
import { CARD_COLORS, DEFAULT_SETTINGS, THEMES, isDark, parseSettings } from "./settings";

describe("parseSettings", () => {
  it("sense res guardat torna als valors per defecte", () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("")).toEqual(DEFAULT_SETTINGS);
  });

  it("ignora JSON trencat o de tipus incorrecte", () => {
    expect(parseSettings("{no és json")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("42")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("[]")).toEqual(DEFAULT_SETTINGS);
  });

  it("llegeix uns ajustos vàlids", () => {
    expect(parseSettings(JSON.stringify({ theme: "dark", card: "blau", examEnabled: false }))).toEqual({
      theme: "dark",
      card: "blau",
      examEnabled: false,
    });
  });

  it("cada camp invàlid torna al seu valor per defecte sense afectar els altres", () => {
    expect(parseSettings(JSON.stringify({ theme: "fosquíssim", card: "rosa", examEnabled: "no" }))).toEqual({
      theme: "auto",
      card: "rosa",
      examEnabled: true,
    });
  });

  it("accepta tots els temes i colors de targeta", () => {
    for (const t of THEMES) expect(parseSettings(JSON.stringify({ theme: t.id })).theme).toBe(t.id);
    for (const c of CARD_COLORS) expect(parseSettings(JSON.stringify({ card: c.id })).card).toBe(c.id);
  });
});

describe("isDark", () => {
  it("clar i fosc són fixos", () => {
    expect(isDark("light", true)).toBe(false);
    expect(isDark("dark", false)).toBe(true);
  });
  it("automàtic segueix el dispositiu", () => {
    expect(isDark("auto", true)).toBe(true);
    expect(isDark("auto", false)).toBe(false);
  });
});
