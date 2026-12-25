import { describe, it, expect } from "vitest";
import {
  charCount,
  lineCount,
  removeExtraSpaces,
  toAlternatingCase,
  toCamelCase,
  toConstantCase,
  toKebabCase,
  toPascalCase,
  toSentenceCase,
  toSnakeCase,
  toTitleCase,
  tokenize,
  wordCount,
} from "./text-case";

describe("non-ASCII text is preserved, not deleted", () => {
  // Every one of these previously lost characters outright.
  it.each([
    ["élan vital", "elan_vital"],
    ["café au lait", "cafe_au_lait"],
    ["Ångström unit", "angstrom_unit"],
    ["ñandú run", "nandu_run"],
  ])("snake_case(%j) === %j", (input, expected) => {
    expect(toSnakeCase(input)).toBe(expected);
  });

  it("keeps non-Latin scripts rather than reducing them to a separator", () => {
    // Old output: "" for CJK and "_" for Cyrillic.
    expect(toSnakeCase("日本語")).toBe("日本語");
    expect(toSnakeCase("Привет мир")).toBe("привет_мир");
  });

  it("capitalises accented words at the START, not mid-word", () => {
    // Old output: "éLan Vital" — the capital appeared inside the word.
    expect(toTitleCase("élan vital")).toBe("Élan Vital");
    expect(toTitleCase("ñandú run")).toBe("Ñandú Run");
  });

  it("capitalises sentences that begin with a non-ASCII letter", () => {
    expect(toSentenceCase("élan vital")).toBe("Élan vital");
    expect(toSentenceCase("привет мир")).toBe("Привет мир");
  });
});

describe("letters outside the Latin alphabet stay whole", () => {
  it.each([
    ["Мой дом", "мой_дом"],
    ["हिन्दी भाषा", "हिन्दी_भाषा"],
    ["がぎ ぐ", "がぎ_ぐ"],
  ])("snake_case(%j) === %j", (input, expected) => {
    expect(toSnakeCase(input)).toBe(expected);
  });
});

describe("toTitleCase", () => {
  it("keeps stop words lowercase except first and last", () => {
    expect(toTitleCase("a tale of the city")).toBe("A Tale of the City");
    expect(toTitleCase("the end of the")).toBe("The End of The");
  });

  it("preserves acronyms", () => {
    expect(toTitleCase("NASA and NATO")).toBe("NASA and NATO");
  });

  it("capitalises after apostrophes and hyphens", () => {
    expect(toTitleCase("o'brien smith")).toBe("O'Brien Smith");
    expect(toTitleCase("well-known fact")).toBe("Well-Known Fact");
  });

  it("converts text that is all capitals", () => {
    expect(toTitleCase("HELLO WORLD OF TEXT")).toBe("Hello World of Text");
    expect(toTitleCase("NASA")).toBe("NASA");
  });

  it("starts again after a sentence, a colon and a new line", () => {
    expect(toTitleCase("stop here. the end: a story\nthe start")).toBe("Stop Here. The End: A Story\nThe Start");
  });

  it("keeps contractions together in code styles", () => {
    expect(toSnakeCase("don't stop")).toBe("dont_stop");
  });

  it("leaves contractions alone and looks past quotes and brackets", () => {
    expect(toTitleCase("don't stop, we're here")).toBe("Don't Stop, We're Here");
    expect(toTitleCase('"hello" (world) 3rd')).toBe('"Hello" (World) 3rd');
  });

  it("preserves the original spacing", () => {
    expect(toTitleCase("a  b")).toBe("A  B");
  });
});

describe("toSentenceCase", () => {
  it("capitalises each new line", () => {
    expect(toSentenceCase("line one\nline two")).toBe("Line one\nLine two");
  });

  it("looks past quotes and brackets", () => {
    expect(toSentenceCase('HE SAID. "WHY NOT?" (YES.) OK')).toBe('He said. "Why not?" (Yes.) Ok');
  });

  it("capitalises after terminal punctuation", () => {
    expect(toSentenceCase("one. two! three?  four")).toBe("One. Two! Three?  Four");
  });
});

describe("identifier formats agree with each other", () => {
  const input = "hello, world! Foo_barBaz";

  it("produces clean identifiers with no leftover punctuation", () => {
    // camelCase previously kept the comma and the exclamation mark.
    expect(toCamelCase(input)).toBe("helloWorldFooBarBaz");
    expect(toPascalCase(input)).toBe("HelloWorldFooBarBaz");
    expect(toSnakeCase(input)).toBe("hello_world_foo_bar_baz");
    expect(toKebabCase(input)).toBe("hello-world-foo-bar-baz");
    expect(toConstantCase(input)).toBe("HELLO_WORLD_FOO_BAR_BAZ");
  });

  it("splits existing camelCase instead of flattening it", () => {
    // Old camelCase output: "helloworldTest".
    expect(toCamelCase("helloWorld test")).toBe("helloWorldTest");
    expect(toSnakeCase("helloWorld")).toBe("hello_world");
    expect(toSnakeCase("XMLHttpRequest")).toBe("xml_http_request");
  });

  it("collapses separator runs and trims the edges", () => {
    // Old: "a---b", "a___b", "_lead_trail_", "2__3__4".
    expect(toKebabCase("a - b")).toBe("a-b");
    expect(toSnakeCase("a _ b")).toBe("a_b");
    expect(toSnakeCase("-lead-trail-")).toBe("lead_trail");
    expect(toSnakeCase("2 * 3 * 4")).toBe("2_3_4");
  });

  it("treats a dot as a separator rather than fusing the words", () => {
    // Old: "helloworld" — the period was deleted, joining two words.
    expect(toSnakeCase("hello.world")).toBe("hello_world");
  });

  it("does not join separate lines into one token", () => {
    expect(toCamelCase("line one\nline two")).toBe("lineOneLineTwo");
    expect(toSnakeCase("line one\nline two")).toBe("line_one_line_two");
  });
});

describe("tokenize", () => {
  it("handles empty and separator-only input", () => {
    expect(tokenize("")).toEqual([]);
    expect(tokenize("   ---   ")).toEqual([]);
  });
});

describe("toAlternatingCase", () => {
  it("alternates over letters, skipping punctuation and spaces", () => {
    // Old behaviour alternated on raw index, so "a - b" came back unchanged.
    expect(toAlternatingCase("ab cd")).toBe("aB cD");
    expect(toAlternatingCase("a - b")).toBe("a - B");
  });

  it("does not let an emoji shift the alternation", () => {
    // split("") broke the surrogate pair, consuming two slots.
    expect(toAlternatingCase("😀abc")).toBe("😀aBc");
  });
});

describe("counts", () => {
  it("counts words correctly at the edges", () => {
    expect(wordCount("")).toBe(0);
    expect(wordCount("   ")).toBe(0);
    expect(wordCount("a   b")).toBe(2);
    expect(wordCount("hi\n")).toBe(1);
    expect(wordCount("a\r\nb\r\nc")).toBe(3);
  });

  it("counts user-perceived characters, not UTF-16 units", () => {
    expect("😀".length).toBe(2); // the old count
    expect(charCount("😀")).toBe(1);
    expect(charCount("👨‍👩‍👧‍👦")).toBe(1);
    expect(charCount("abc")).toBe(3);
  });

  it("counts lines, handling CRLF and empty input", () => {
    expect(lineCount("")).toBe(0);
    expect(lineCount("one")).toBe(1);
    expect(lineCount("one\ntwo")).toBe(2);
    expect(lineCount("one\r\ntwo")).toBe(2);
  });
});

describe("removeExtraSpaces", () => {
  it("collapses spaces without destroying paragraphs", () => {
    // The old /\s+/g version flattened the whole document to one line.
    expect(removeExtraSpaces("para  one\n\npara   two")).toBe("para one\n\npara two");
    expect(removeExtraSpaces("  leading and   trailing  ")).toBe("leading and trailing");
  });

  it("caps runs of blank lines", () => {
    expect(removeExtraSpaces("a\n\n\n\n\nb")).toBe("a\n\nb");
  });
});
