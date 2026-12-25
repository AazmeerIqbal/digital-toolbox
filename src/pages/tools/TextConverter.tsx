import { useState, useMemo, useDeferredValue } from "react";
import {
  charCount, charCountNoSpaces, lineCount, removeExtraSpaces, toAlternatingCase,
  toCamelCase, toConstantCase, toDotCase, toKebabCase, toLower, toPascalCase,
  toSentenceCase, toSnakeCase, toTitleCase, toTrainCase, toUpper, wordCount,
} from "@/lib/tools/text-case";
import { copyText } from "@/lib/browser";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Type, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { toolAnswers } from "@/data/tool-answers";

const answers = toolAnswers["text-converter"];

export default function TextConverter() {
  const seoConfig = getSEOConfig("text-converter");
  const [inputText, setInputText] = useState("");
  const { toast } = useToast();

  // Live transforms recompute for every format on each keystroke; deferring
  // lets the textarea paint first instead of blocking on a 1MB paste.
  const deferredText = useDeferredValue(inputText);

  const transformations = useMemo(
    () => [
      { name: "UPPERCASE", fn: toUpper },
      { name: "lowercase", fn: toLower },
      { name: "Title Case", fn: toTitleCase },
      { name: "Sentence case", fn: toSentenceCase },
      { name: "camelCase", fn: toCamelCase },
      { name: "PascalCase", fn: toPascalCase },
      { name: "snake_case", fn: toSnakeCase },
      { name: "kebab-case", fn: toKebabCase },
      { name: "CONSTANT_CASE", fn: toConstantCase },
      { name: "dot.case", fn: toDotCase },
      { name: "Train-Case", fn: toTrainCase },
      { name: "aLtErNaTiNg CaSe", fn: toAlternatingCase },
    ],
    [],
  );

  const results = useMemo(
    () => transformations.map((t) => ({ name: t.name, value: t.fn(deferredText) })),
    [transformations, deferredText],
  );

  const copyToClipboard = async (text: string, type: string) => {
    // The write was never awaited and never caught, so a rejected copy still
    // showed "Copied!" and the user pasted stale clipboard content.
    const result = await copyText(text);
    if (result.ok) {
      toast({ title: "Copied!", description: `${type} text copied to clipboard` });
    } else {
      toast({
        variant: "destructive",
        title: "Copy failed",
        description: "Select the text and press Ctrl+C instead.",
      });
    }
  };

  const getWordCount = wordCount;
  const getCharCount = charCount;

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
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Text Case Converter
              </h1>
              <p className="text-base md:text-xl text-muted-foreground">{answers.summary}</p>
            </div>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Type className="h-5 w-5" />
                  Input Text
                </CardTitle>
                <CardDescription>
                  Enter or paste your text below to convert to different cases
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Enter your text here..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  aria-label="Text to convert"
                  className="min-h-[120px] mb-4"
                />

                <div
                  aria-live="polite"
                  className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4"
                >
                  <span>Words: {getWordCount(inputText)}</span>
                  <span>Characters: {getCharCount(inputText)}</span>
                  <span>Characters (no spaces): {charCountNoSpaces(inputText)}</span>
                  <span>Lines: {lineCount(inputText)}</span>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setInputText(removeExtraSpaces(inputText))}
                    disabled={!inputText}
                  >
                    Remove Extra Spaces
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setInputText("")}
                    disabled={!inputText}
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>

            {inputText && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.map((transform, index) => (
                  <motion.div
                    key={transform.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.04, 0.3) }}
                  >
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">
                          {transform.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="bg-muted p-3 rounded-lg mb-3 min-h-[60px] font-mono text-sm whitespace-pre-wrap break-words">
                          {transform.value}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(transform.value, transform.name)}
                          aria-label={`Copy ${transform.name} text`}
                          className="w-full"
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Copy
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}

            <ToolExplanation
              title="Text Case Converter"
              description={answers.summary}
              howToUse={answers.steps.map((s) => `${s.title}: ${s.text}`)}
              features={[
                "Writing: UPPERCASE, lowercase, Title Case, Sentence case and aLtErNaTiNg.",
                "Code: camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, dot.case and Train-Case.",
                "Live counts of words, characters and lines.",
                "Remove Extra Spaces keeps your paragraphs.",
                "Works with accented letters and other alphabets.",
              ]}
              faqs={answers.faqs.map((x) => ({ question: x.q, answer: x.a }))}
            />

            <ToolGuide id="text-converter" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}
