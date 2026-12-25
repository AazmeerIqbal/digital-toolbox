import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Palette, Copy, Shuffle } from "lucide-react";
import {
  generateHarmony, hexToHsl, hexToRgb, normalizeHex, parseColor, rgbToCmyk, wcagCheck,
  type HarmonyName,
} from "@/lib/tools/color";
import { copyText } from "@/lib/browser";
import { useToast } from "@/hooks/use-toast";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InContentAd } from "@/components/AdSense";
import { toolAnswers } from "@/data/tool-answers";

const answers = toolAnswers["color-tools"];

export default function ColorTools() {
  const seoConfig = getSEOConfig("color-tools");
  const [selectedColor, setSelectedColor] = useState("#3b82f6");
  // A separate draft so a half-typed value does not blank the output cards
  // or reset the native picker to black mid-keystroke.
  const [hexDraft, setHexDraft] = useState("#3b82f6");
  const [palette, setPalette] = useState<string[]>([]);
  const [harmony, setHarmony] = useState<HarmonyName>("complementary");
  const [contrastBg, setContrastBg] = useState("#ffffff");
  const { toast } = useToast();

  const copyToClipboard = async (value: string, format: string) => {
    // Never awaited or caught before, so a rejected write still showed
    // "Copied!" and the user pasted stale clipboard content.
    const result = await copyText(value);
    toast(
      result.ok
        ? { title: "Copied!", description: `${format} copied to clipboard` }
        : {
            variant: "destructive",
            title: "Copy failed",
            description: "Select the value and press Ctrl+C instead.",
          },
    );
  };

  const normalized = parseColor(hexDraft) ?? normalizeHex(selectedColor);
  const rgb = normalized ? hexToRgb(normalized) : null;
  const hsl = normalized ? hexToHsl(normalized) : null;
  const cmyk = rgb ? rgbToCmyk(rgb) : null;

  const contrastRgb = hexToRgb(contrastBg);
  const wcag = rgb && contrastRgb ? wcagCheck(rgb, contrastRgb) : null;

  const generatePalette = () => {
    // Derived from the chosen colour; the old version picked a fresh random
    // hue on every click and ignored the user's selection entirely.
    setPalette(generateHarmony(normalized ?? selectedColor, harmony));
  };


  // Gradient gallery data and helpers
  type Gradient = {
    name: string;
    colors: string[]; // hex stops
    direction:
      | "to-r"
      | "to-l"
      | "to-b"
      | "to-t"
      | "to-tr"
      | "to-tl"
      | "to-br"
      | "to-bl";
    category: string;
  };

  const gradients: Gradient[] = useMemo(
    () => [
      {
        name: "Sunset",
        colors: ["#ef4444", "#f59e0b"],
        direction: "to-r",
        category: "Warm",
      },
      {
        name: "Ocean",
        colors: ["#0ea5e9", "#7c3aed"],
        direction: "to-r",
        category: "Cool",
      },
      {
        name: "Dusk",
        colors: ["#8b5cf6", "#ec4899"],
        direction: "to-r",
        category: "Purple",
      },
      {
        name: "Sunrise",
        colors: ["#ec4899", "#ef4444", "#f97316"],
        direction: "to-r",
        category: "Warm",
      },
      {
        name: "Cool Water",
        colors: ["#06b6d4", "#60a5fa", "#93c5fd"],
        direction: "to-r",
        category: "Cool",
      },
      {
        name: "Warm Sand",
        colors: ["#f59e0b", "#ef4444"],
        direction: "to-r",
        category: "Earth",
      },
      {
        name: "Tropical Rainforest",
        colors: ["#10b981", "#14b8a6"],
        direction: "to-r",
        category: "Nature",
      },
      {
        name: "Desert",
        colors: ["#f59e0b", "#ef4444"],
        direction: "to-r",
        category: "Earth",
      },
      {
        name: "Iceberg",
        colors: ["#3b82f6", "#14b8a6"],
        direction: "to-r",
        category: "Cool",
      },
      {
        name: "Aurora",
        colors: ["#22c55e", "#10b981", "#06b6d4"],
        direction: "to-tr",
        category: "Nature",
      },
      {
        name: "Lavender",
        colors: ["#a78bfa", "#f0abfc"],
        direction: "to-r",
        category: "Pastel",
      },
      {
        name: "Peach",
        colors: ["#fb923c", "#fda4af"],
        direction: "to-r",
        category: "Pastel",
      },
      {
        name: "Berry",
        colors: ["#ec4899", "#8b5cf6"],
        direction: "to-tr",
        category: "Purple",
      },
      {
        name: "Forest",
        colors: ["#14532d", "#16a34a"],
        direction: "to-r",
        category: "Nature",
      },
      {
        name: "Sky",
        colors: ["#38bdf8", "#818cf8"],
        direction: "to-r",
        category: "Cool",
      },
      {
        name: "Neon",
        colors: ["#22d3ee", "#a3e635", "#fb7185"],
        direction: "to-r",
        category: "Neon",
      },
      {
        name: "Fire",
        colors: ["#ef4444", "#f97316", "#f59e0b"],
        direction: "to-r",
        category: "Warm",
      },
      {
        name: "Mint",
        colors: ["#99f6e4", "#34d399"],
        direction: "to-r",
        category: "Pastel",
      },
    ],
    []
  );

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(gradients.map((g) => g.category)))],
    [gradients]
  );
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const directionToCss: Record<Gradient["direction"], string> = {
    "to-r": "to right",
    "to-l": "to left",
    "to-b": "to bottom",
    "to-t": "to top",
    "to-tr": "to top right",
    "to-tl": "to top left",
    "to-br": "to bottom right",
    "to-bl": "to bottom left",
  };

  const directionToTw: Record<Gradient["direction"], string> = {
    "to-r": "bg-gradient-to-r",
    "to-l": "bg-gradient-to-l",
    "to-b": "bg-gradient-to-b",
    "to-t": "bg-gradient-to-t",
    "to-tr": "bg-gradient-to-tr",
    "to-tl": "bg-gradient-to-tl",
    "to-br": "bg-gradient-to-br",
    "to-bl": "bg-gradient-to-bl",
  };

  const asCssGradient = (g: Gradient) =>
    `linear-gradient(${directionToCss[g.direction]}, ${g.colors.join(", ")})`;
  const asTailwindUtilities = (g: Gradient) => {
    const stops = [
      `from-[${g.colors[0]}]`,
      ...(g.colors.length === 3 ? [`via-[${g.colors[1]}]`] : []),
      `to-[${g.colors[g.colors.length - 1]}]`,
    ];
    return `${directionToTw[g.direction]} ${stops.join(" ")}`;
  };
  const asTailwindArbitrary = (g: Gradient) => {
    const css = asCssGradient(g).replace(/ /g, "_").replace(/,/g, ",_");
    return `bg-[${css}]`;
  };

  const visibleGradients = useMemo(
    () =>
      gradients.filter(
        (g) => activeCategory === "All" || g.category === activeCategory
      ),
    [gradients, activeCategory]
  );

  return (
    <>
      <SEOHead config={seoConfig} />

      <ToolLayout>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Color Tools Suite
            </h1>
            <p className="text-lg text-muted-foreground">
              {answers.summary}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Color Picker */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Color Picker
                </CardTitle>
                <CardDescription>
                  Pick a color, or type a HEX, RGB or HSL value
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <input
                      id="color-picker"
                      type="color"
                      aria-label="Pick a colour"
                      // Driven by the normalised value: <input type="color">
                      // coerces anything that is not #rrggbb to black, so a
                      // half-typed hex made the swatch flash black.
                      value={normalized ?? "#000000"}
                      onChange={(e) => {
                        setSelectedColor(e.target.value);
                        setHexDraft(e.target.value);
                      }}
                      className="w-16 h-16 rounded-lg border border-border cursor-pointer"
                    />
                    <div
                      className="flex-1 h-16 rounded-lg border border-border"
                      style={{ backgroundColor: normalized ?? "transparent" }}
                    />
                  </div>

                  <label htmlFor="hex-input" className="block text-sm font-medium">
                    HEX, RGB or HSL value
                  </label>
                  <Input
                    id="hex-input"
                    value={hexDraft}
                    onChange={(e) => {
                      setHexDraft(e.target.value);
                      const ok = parseColor(e.target.value);
                      if (ok) setSelectedColor(ok);
                    }}
                    aria-invalid={hexDraft.trim() !== "" && !parseColor(hexDraft)}
                    placeholder="#3b82f6 or rgb(59, 130, 246)"
                  />
                  {hexDraft.trim() !== "" && !parseColor(hexDraft) && (
                    <p role="alert" className="text-sm text-destructive">
                      Not a color we can read. Try #3b82f6, rgb(59, 130, 246) or hsl(217, 91%, 60%).
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Color Formats */}
            <Card>
              <CardHeader>
                <CardTitle>Color Formats</CardTitle>
                <CardDescription>
                  Color values in different formats
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <div className="font-medium">HEX</div>
                      <div className="text-sm font-mono">{normalized ?? "—"}</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        copyToClipboard(normalized ?? "", "HEX value")
                      }
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>

                  {rgb && (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <div className="font-medium">RGB</div>
                        <div className="text-sm font-mono">
                          rgb({rgb.r}, {rgb.g}, {rgb.b})
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          copyToClipboard(
                            `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
                            "RGB value"
                          )
                        }
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {hsl && (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <div className="font-medium">HSL</div>
                        <div className="text-sm font-mono">
                          hsl({hsl.h}, {hsl.s}%, {hsl.l}%)
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          copyToClipboard(
                            `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
                            "HSL value"
                          )
                        }
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {cmyk && (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <div className="font-medium">CMYK</div>
                        <div className="text-sm font-mono">
                          cmyk({cmyk.c}%, {cmyk.m}%, {cmyk.y}%, {cmyk.k}%)
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label="Copy CMYK value"
                        onClick={() =>
                          copyToClipboard(
                            `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
                            "CMYK value",
                          )
                        }
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Contrast checker — advertised in the page metadata but never
                actually implemented. */}
            <Card>
              <CardHeader>
                <CardTitle>Contrast Checker</CardTitle>
                <CardDescription>
                  WCAG contrast of the selected color against a background
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <label htmlFor="contrast-bg" className="text-sm font-medium">
                    Background
                  </label>
                  <input
                    id="contrast-bg"
                    type="color"
                    value={contrastBg}
                    onChange={(e) => setContrastBg(e.target.value)}
                    className="h-10 w-16 cursor-pointer rounded border border-border"
                  />
                  <span className="font-mono text-sm text-muted-foreground">
                    {contrastBg}
                  </span>
                </div>

                {wcag && normalized && (
                  <div aria-live="polite" className="space-y-3">
                    <div
                      className="rounded-lg border border-border p-4 text-center"
                      style={{ background: contrastBg, color: normalized }}
                    >
                      <span className="text-base">Normal text sample</span>
                      <span className="ml-3 text-2xl font-bold">Large</span>
                    </div>

                    <p className="text-2xl font-bold">
                      {wcag.ratio.toFixed(2)}:1
                    </p>

                    <ul className="grid grid-cols-2 gap-2 text-sm">
                      {[
                        ["AA normal", wcag.aaNormal],
                        ["AA large", wcag.aaLarge],
                        ["AAA normal", wcag.aaaNormal],
                        ["AAA large", wcag.aaaLarge],
                      ].map(([label, pass]) => (
                        <li
                          key={label as string}
                          className={`rounded-md px-3 py-2 ${
                            pass
                              ? "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200"
                              : "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
                          }`}
                        >
                          {/* Text, not colour alone, carries the result. */}
                          {pass ? "Pass" : "Fail"} — {label as string}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* In-Content Ad */}
          <InContentAd />

          {/* Palette Generator */}
          <Card>
            <CardHeader>
              <CardTitle>Palette Generator</CardTitle>
              <CardDescription>
                Build a palette from the color you picked
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-3">
                  <label htmlFor="harmony" className="block text-sm font-medium">
                    Harmony
                  </label>
                  <select
                    id="harmony"
                    value={harmony}
                    onChange={(e) => setHarmony(e.target.value as HarmonyName)}
                    className="w-full rounded-lg border border-border bg-background p-2"
                  >
                    <option value="complementary">Complementary</option>
                    <option value="analogous">Analogous</option>
                    <option value="triadic">Triadic</option>
                    <option value="split-complementary">Split complementary</option>
                    <option value="tetradic">Tetradic</option>
                    <option value="monochromatic">Monochromatic</option>
                  </select>
                  <Button onClick={generatePalette} className="w-full">
                    <Shuffle className="mr-2 h-4 w-4" />
                    Generate palette from this color
                  </Button>
                </div>

                {palette.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                    {palette.map((color, index) => (
                      <button
                        type="button"
                        key={`${color}-${index}`}
                        className="h-20 rounded-lg border border-border flex items-end justify-center pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        style={{ backgroundColor: color }}
                        aria-label={`Copy ${color}`}
                        onClick={() => copyToClipboard(color, "Color value")}
                      >
                        <span className="text-[10px] text-white bg-black/60 px-1.5 py-0.5 rounded font-mono">
                          {color}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Gradient Gallery */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Gradient Gallery</CardTitle>
              <CardDescription>
                Ready-made gradients to copy as CSS or Tailwind classes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                <TabsList className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <TabsTrigger key={c} value={c} className="capitalize">
                      {c}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {categories.map((c) => (
                  <TabsContent key={c} value={c} className="mt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {visibleGradients.map((g) => (
                        <div
                          key={`${c}-${g.name}`}
                          className="rounded-xl overflow-hidden border"
                        >
                          <div
                            className="h-28"
                            style={{
                              backgroundImage: asCssGradient(g),
                            }}
                          />
                          <div className="px-4 py-3 bg-muted/60 backdrop-blur flex items-center justify-between">
                            <div className="font-medium">{g.name}</div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  copyToClipboard(
                                    asCssGradient(g),
                                    `${g.name} (CSS gradient)`
                                  )
                                }
                              >
                                CSS
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  copyToClipboard(
                                    asTailwindUtilities(g),
                                    `${g.name} (Tailwind gradient)`
                                  )
                                }
                              >
                                TW
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>

          <ToolExplanation
            title="Color Tools Suite"
            description={answers.summary}
            howToUse={answers.steps.map((s) => `${s.title}: ${s.text}`)}
            features={[
              "Color picker with HEX, RGB, HSL and CMYK values to copy.",
              "Accepts HEX, RGB and HSL input.",
              "Contrast checker for WCAG AA and AAA, for normal and large text.",
              "Six palette types built from your color.",
              "18 ready-made gradients to copy as CSS or Tailwind classes.",
            ]}
            faqs={answers.faqs.map((x) => ({ question: x.q, answer: x.a }))}
          />

          <ToolGuide id="color-tools" />
        </motion.div>
      </ToolLayout>
    </>
  );
}
