import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Database, User, Mail, Phone, MapPin, FileText, Copy, Download } from "lucide-react";
import { toCsv } from "@/lib/tools/csv";
import { generateFakeData, readSeed, type DataType } from "@/lib/tools/fake-data";
import { toolAnswers } from "@/data/tool-answers";
import { copyText, downloadText } from "@/lib/browser";
import { useToast } from "@/hooks/use-toast";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";

const answers = toolAnswers["fake-data-generator"];

export default function FakeDataGenerator() {
  const seoConfig = getSEOConfig("fake-data-generator");
  const [dataType, setDataType] = useState<DataType>('person');
  const [count, setCount] = useState(5);
  const [seed, setSeed] = useState("");
  const [usedSeed, setUsedSeed] = useState<number | null>(null);
  const [generatedData, setGeneratedData] = useState<string>('');
  const { toast } = useToast();

  const generateData = () => {
    const nextSeed = readSeed(seed);
    if (nextSeed === null) {
      toast({
        variant: "destructive",
        title: "Seed not usable",
        description: "Enter a whole number of up to 9 digits, or leave the seed blank.",
      });
      return;
    }
    // Shown with the result rather than typed into the box: filling the box
    // made every later click return the same data.
    setUsedSeed(nextSeed);
    setGeneratedData(generateFakeData(dataType, count, nextSeed));
    toast({ title: "Success", description: "Data generated successfully!" });
  };

  const copyToClipboard = async () => {
    const result = await copyText(generatedData);
    toast(
      result.ok
        ? { title: "Copied", description: "Data copied to clipboard!" }
        : {
            variant: "destructive",
            title: "Copy failed",
            description: "Select the text and press Ctrl+C instead.",
          },
    );
  };

  const downloadData = () => {
    const isText = dataType === "lorem";
    // The blob was always text/plain while the filename said .json.
    downloadText(
      generatedData,
      `fake-data-${dataType}-${Date.now()}.${isText ? "txt" : "json"}`,
      isText ? "text/plain" : "application/json",
    );
  };

  const downloadCsv = () => {
    try {
      const rows = JSON.parse(generatedData) as Record<string, unknown>[];
      downloadText(
        toCsv(rows),
        `fake-data-${dataType}-${Date.now()}.csv`,
        "text/csv;charset=utf-8",
      );
    } catch {
      toast({
        variant: "destructive",
        title: "CSV unavailable",
        description: "Only the structured data types can be exported as CSV.",
      });
    }
  };

  const dataTypes = [
    { value: 'person', label: 'Person Data', icon: User },
    { value: 'address', label: 'Address Data', icon: MapPin },
    { value: 'contact', label: 'Contact Info', icon: Mail },
    { value: 'lorem', label: 'Lorem Ipsum', icon: FileText },
    { value: 'json', label: 'Product JSON', icon: Database }
  ];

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
              <h1 className="text-4xl font-bold text-foreground mb-4">Fake Data Generator</h1>
              <p className="text-base md:text-xl text-muted-foreground">{answers.summary}</p>
            </div>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Generate Test Data
                </CardTitle>
                <CardDescription>
                  Select data type and configure generation options
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="data-type" className="text-sm font-medium mb-2 block">
                      Data Type
                    </label>
                    <Select value={dataType} onValueChange={(value) => setDataType(value as DataType)}>
                      <SelectTrigger id="data-type">
                        <SelectValue placeholder="Select data type" />
                      </SelectTrigger>
                      <SelectContent>
                        {dataTypes.map((type) => {
                          const Icon = type.icon;
                          return (
                            <SelectItem key={type.value} value={type.value}>
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                {type.label}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label htmlFor="item-count" className="text-sm font-medium mb-2 block">
                      {dataType === 'lorem' ? 'Number of Paragraphs' : 'Number of Items'}
                    </label>
                    <Input
                      id="item-count"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max="100"
                      value={count}
                      onChange={(e) => setCount(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
                      onWheel={(e) => (e.target as HTMLElement).blur()}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="seed" className="text-sm font-medium mb-2 block">
                    Seed <span className="text-muted-foreground">(optional)</span>
                  </label>
                  <Input
                    id="seed"
                    value={seed}
                    onChange={(e) => setSeed(e.target.value)}
                    placeholder="Leave blank for a random seed"
                    inputMode="numeric"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Enter a whole number to get the same data every time. Leave
                    it blank for new data on each click.
                  </p>
                </div>

                <Button onClick={generateData} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                  Generate Data
                </Button>
              </CardContent>
            </Card>

            {generatedData && (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <CardTitle>Generated Data</CardTitle>
                      {usedSeed !== null && (
                        <CardDescription className="mt-1">Seed: {usedSeed}</CardDescription>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" onClick={copyToClipboard}>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </Button>
                      <Button size="sm" variant="outline" onClick={downloadData}>
                        <Download className="h-4 w-4 mr-2" />
                        {dataType === "lorem" ? ".txt" : ".json"}
                      </Button>
                      {dataType !== "lorem" && (
                        <Button size="sm" variant="outline" onClick={downloadCsv}>
                          <Download className="h-4 w-4 mr-2" />
                          .csv
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={generatedData}
                    readOnly
                    className="min-h-[400px] font-mono text-sm"
                  />
                </CardContent>
              </Card>
            )}

            <ToolExplanation
              title="Fake Data Generator"
              description={answers.summary}
              howToUse={answers.steps.map((s) => `${s.title}: ${s.text}`)}
              features={[
                "Person: name, email, phone, date of birth, address and job.",
                "Address: US-style street, city, state and ZIP, plus coordinates.",
                "Contact: name, email, phone, website and company.",
                "Product JSON: name, description, price, category, stock and attributes.",
                "Lorem Ipsum: 1 to 100 paragraphs of placeholder text.",
                "Copy the result, or save it as JSON, CSV or plain text.",
              ]}
              faqs={answers.faqs.map((x) => ({ question: x.q, answer: x.a }))}
            />

            <ToolGuide id="fake-data-generator" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}