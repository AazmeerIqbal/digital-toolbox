import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Calculator, Ruler, Weight, Thermometer, Beaker, Square, Gauge,
  HardDrive, Clock, ArrowLeftRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  UNITS, convert, formatResult, isBelowAbsoluteZero, type Category,
} from "@/lib/tools/units";

const CATEGORY_ICONS: Record<Category, typeof Ruler> = {
  length: Ruler,
  weight: Weight,
  temperature: Thermometer,
  volume: Beaker,
  area: Square,
  speed: Gauge,
  data: HardDrive,
  time: Clock,
};


export default function UnitConverter() {
  const seoConfig = getSEOConfig("unit-converter");
  const [category, setCategory] = useState<Category>("length");
  const [fromUnit, setFromUnit] = useState("");
  const [toUnit, setToUnit] = useState("");
  const [inputValue, setInputValue] = useState("");

  const parsed = inputValue.trim() === "" ? null : Number(inputValue);

  const result = useMemo(() => {
    if (parsed === null || !Number.isFinite(parsed) || !fromUnit || !toUnit) return "";
    return formatResult(convert(parsed, category, fromUnit, toUnit));
  }, [parsed, fromUnit, toUnit, category]);

  // Physically impossible input is worth saying out loud rather than
  // converting into another impossible number.
  const warning = useMemo(() => {
    if (parsed === null || !Number.isFinite(parsed)) return null;
    if (category === "temperature" && fromUnit && isBelowAbsoluteZero(parsed, fromUnit))
      return "That is below absolute zero (-273.15 °C), which is not physically possible.";
    if (category !== "temperature" && parsed < 0)
      return "Negative values are unusual for this category — check the sign.";
    return null;
  }, [parsed, category, fromUnit]);

  const selectCategory = (next: Category) => {
    setCategory(next);
    // Units belong to a category; carrying them over would mean converting
    // with a unit that does not exist in the new table.
    setFromUnit("");
    setToUnit("");
  };

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const units = UNITS[category];

  return (
    <>
      <SEOHead config={seoConfig} />

      <ToolLayout>
        <div className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">Unit Converter</h1>
              <p className="text-xl text-muted-foreground">Convert between different units of measurement</p>
            </div>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Select Category
                </CardTitle>
                <CardDescription>
                  Choose the type of measurement you want to convert
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {(Object.keys(UNITS) as Category[]).map((key) => {
                    const Icon = CATEGORY_ICONS[key];
                    return (
                    <Card
                      key={key}
                      role="button"
                      tabIndex={0}
                      aria-pressed={category === key}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectCategory(key);
                        }
                      }}
                      className={`cursor-pointer transition-all duration-200 ${
                        category === key 
                          ? 'border-primary bg-primary/5 shadow-md' 
                          : 'hover:border-primary/50'
                      }`}
                      onClick={() => selectCategory(key)}
                    >
                      <CardContent className="p-4 text-center">
                        <Icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                        <h3 className="font-semibold capitalize">{key}</h3>
                      </CardContent>
                    </Card>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {category && (
              <Card>
                <CardHeader>
                  <CardTitle className="capitalize">{category} Converter</CardTitle>
                  <CardDescription>
                    Enter a value and select units to convert
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                      <label htmlFor="uc-value" className="text-sm font-medium mb-2 block">Value</label>
                      <Input
                        id="uc-value"
                        type="number"
                        inputMode="decimal"
                        placeholder="Enter value"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        // A focused number input otherwise swallows page scroll
                        // and silently changes the value.
                        onWheel={(e) => (e.target as HTMLElement).blur()}
                      />
                    </div>

                    <div>
                      <label htmlFor="uc-from" className="text-sm font-medium mb-2 block">From</label>
                      <Select value={fromUnit} onValueChange={setFromUnit}>
                        <SelectTrigger id="uc-from" aria-label="Convert from unit">
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(units).map(([key, unit]) => (
                            <SelectItem key={key} value={key}>
                              {unit.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label htmlFor="uc-to" className="text-sm font-medium mb-2 block">To</label>
                      <Select value={toUnit} onValueChange={setToUnit}>
                        <SelectTrigger id="uc-to" aria-label="Convert to unit">
                          <SelectValue placeholder="Select unit" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(units).map(([key, unit]) => (
                            <SelectItem key={key} value={key}>
                              {unit.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label htmlFor="uc-result" className="text-sm font-medium mb-2 block">Result</label>
                      <Input
                        id="uc-result"
                        type="text"
                        value={result}
                        readOnly
                        placeholder="Result"
                        className="font-mono bg-muted"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={swapUnits}
                      disabled={!fromUnit || !toUnit}
                    >
                      <ArrowLeftRight className="mr-2 h-4 w-4" />
                      Swap units
                    </Button>
                    {result && fromUnit && toUnit && (
                      <p aria-live="polite" className="text-sm text-muted-foreground">
                        {inputValue} {units[fromUnit]?.symbol} = {result}{" "}
                        {units[toUnit]?.symbol}
                      </p>
                    )}
                  </div>

                  {warning && (
                    <p role="alert" className="mt-3 text-sm text-destructive">
                      {warning}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            <ToolExplanation
              title="Unit Converter"
              description="Toolzaply's free online Unit Converter supports eight measurement categories — Length, Weight, Temperature, Volume, Area, Speed, Data and Time — enabling instant, precise conversions between all standard metric and imperial units. Whether you're an engineer computing material tolerances, a traveler converting miles to kilometers, or a chef adjusting a recipe between Celsius and Fahrenheit, this tool delivers results to 10 significant figures using exact SI definitions. Like all tools on Toolzaply, all calculations run entirely within your browser."
              howToUse={[
                "Select the measurement category by clicking one of the eight cards.",
                "Enter the numerical value you wish to convert in the 'Value' input field.",
                "Select the 'From' unit using the first dropdown selector.",
                "Select the 'To' unit using the second dropdown selector.",
                "The converted result appears instantly in the read-only 'Result' field."
              ]}
              features={[
                "Length: supports meters, kilometers, centimeters, millimeters, inches, feet, yards, and miles.",
                "Weight: supports kilograms, grams, pounds, ounces, and metric tons.",
                "Temperature: supports Celsius, Fahrenheit, and Kelvin with non-linear formula conversion.",
                "Significant-figure aware output, so very small and very large results stay accurate instead of rounding to zero.",
                "Instant calculation — updates the result automatically as you type or change units."
              ]}
              faqs={[
                {
                  question: "How does temperature conversion differ from other unit types?",
                  answer: "Unlike length or weight, temperature units (Celsius, Fahrenheit, Kelvin) use non-linear formulas rather than simple multiplication factors. For example, °F to °C uses (°F − 32) × 5/9, not a direct ratio. This tool handles those formulas automatically."
                },
                {
                  question: "How accurate are the conversion results?",
                  answer: "Results use exact SI and international definitions — a mile is exactly 1609.344 m and a pound exactly 0.45359237 kg — and are shown to 10 significant figures, switching to scientific notation for very large or very small values so nothing is silently rounded to zero."
                },
                {
                  question: "Will you add currency or data storage conversions?",
                  answer: "Volume, area, speed, data storage and time are all supported. Currency conversion requires real-time exchange rates and would depend on a live data feed, so it is out of scope for a tool that runs entirely offline in your browser."
                }
              ]}
            />
            <ToolGuide id="unit-converter" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}