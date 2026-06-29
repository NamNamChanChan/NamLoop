import { describe, expect, it } from "vitest";
import { parseTimeParam, parseVideoId, startSecondsFromUrl } from "./youtube";

const ID = "dQw4w9WgXcQ";

describe("parseVideoId", () => {
  it("accepts a bare 11-char ID", () => {
    expect(parseVideoId(ID)).toBe(ID);
  });

  it("parses standard watch URLs", () => {
    expect(parseVideoId(`https://www.youtube.com/watch?v=${ID}`)).toBe(ID);
    expect(parseVideoId(`http://youtube.com/watch?v=${ID}`)).toBe(ID);
    expect(parseVideoId(`https://m.youtube.com/watch?v=${ID}`)).toBe(ID);
  });

  it("parses watch URLs with extra params in any order", () => {
    expect(parseVideoId(`https://www.youtube.com/watch?v=${ID}&t=42s`)).toBe(ID);
    expect(parseVideoId(`https://www.youtube.com/watch?list=PL123&v=${ID}`)).toBe(ID);
  });

  it("parses youtu.be short links", () => {
    expect(parseVideoId(`https://youtu.be/${ID}`)).toBe(ID);
    expect(parseVideoId(`https://youtu.be/${ID}?t=90`)).toBe(ID);
  });

  it("parses embed, shorts, v, and live paths", () => {
    expect(parseVideoId(`https://www.youtube.com/embed/${ID}`)).toBe(ID);
    expect(parseVideoId(`https://www.youtube.com/shorts/${ID}`)).toBe(ID);
    expect(parseVideoId(`https://www.youtube.com/v/${ID}`)).toBe(ID);
    expect(parseVideoId(`https://www.youtube.com/live/${ID}`)).toBe(ID);
  });

  it("parses youtube-nocookie embeds", () => {
    expect(parseVideoId(`https://www.youtube-nocookie.com/embed/${ID}`)).toBe(ID);
  });

  it("ignores surrounding whitespace", () => {
    expect(parseVideoId(`  https://youtu.be/${ID}  `)).toBe(ID);
  });

  it("returns null for invalid input", () => {
    expect(parseVideoId("")).toBeNull();
    expect(parseVideoId("not a url")).toBeNull();
    expect(parseVideoId("https://example.com/watch?v=abc")).toBeNull();
    expect(parseVideoId("https://www.youtube.com/watch?v=short")).toBeNull();
    expect(parseVideoId("https://vimeo.com/123456")).toBeNull();
  });
});

describe("parseTimeParam", () => {
  it("parses plain seconds", () => {
    expect(parseTimeParam("90")).toBe(90);
  });
  it("parses unit-suffixed times", () => {
    expect(parseTimeParam("90s")).toBe(90);
    expect(parseTimeParam("1m30s")).toBe(90);
    expect(parseTimeParam("1h2m3s")).toBe(3723);
  });
  it("returns null for empty/invalid", () => {
    expect(parseTimeParam(null)).toBeNull();
    expect(parseTimeParam("")).toBeNull();
    expect(parseTimeParam("abc")).toBeNull();
  });
});

describe("startSecondsFromUrl", () => {
  it("reads ?t= and ?start=", () => {
    expect(startSecondsFromUrl(`https://youtu.be/${ID}?t=1m30s`)).toBe(90);
    expect(startSecondsFromUrl(`https://www.youtube.com/watch?v=${ID}&start=42`)).toBe(42);
  });
  it("returns null when absent", () => {
    expect(startSecondsFromUrl(`https://youtu.be/${ID}`)).toBeNull();
  });
});
