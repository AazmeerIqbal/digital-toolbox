import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Database, User, Mail, Phone, MapPin, FileText, Copy, Download } from "lucide-react";
import { faker } from "@faker-js/faker";
import { toCsv } from "@/lib/tools/csv";
import { copyText, downloadText } from "@/lib/browser";
import { useToast } from "@/hooks/use-toast";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";

type DataType = 'person' | 'address' | 'contact' | 'lorem' | 'json';

export default function FakeDataGenerator() {
  const seoConfig = getSEOConfig("fake-data-generator");
  const [dataType, setDataType] = useState<DataType>('person');
  const [count, setCount] = useState(5);
  const [seed, setSeed] = useState("");
  const [generatedData, setGeneratedData] = useState<string>('');
  const { toast } = useToast();

  const generatePersonData = (num: number) => {
    const people = [];
    for (let i = 0; i < num; i++) {
      people.push({
        id: faker.string.uuid(),
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        dateOfBirth: faker.date.birthdate().toISOString().split('T')[0],
        address: {
          street: faker.location.streetAddress(),
          city: faker.location.city(),
          state: faker.location.state(),
          zipCode: faker.location.zipCode(),
          country: faker.location.country()
        },
        job: {
          title: faker.person.jobTitle(),
          company: faker.company.name(),
          department: faker.person.jobArea()
        }
      });
    }
    return JSON.stringify(people, null, 2);
  };

  const generateAddressData = (num: number) => {
    const addresses = [];
    for (let i = 0; i < num; i++) {
      addresses.push({
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state(),
        zipCode: faker.location.zipCode(),
        // The default faker locale is en (US), so street/state/zip are
        // US-shaped; drawing a random world country produced records like
        // "state: Nebraska, country: Chad".
        country: "United States",
        coordinates: {
          latitude: faker.location.latitude(),
          longitude: faker.location.longitude()
        }
      });
    }
    return JSON.stringify(addresses, null, 2);
  };

  const generateContactData = (num: number) => {
    const contacts = [];
    for (let i = 0; i < num; i++) {
      contacts.push({
        name: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        website: faker.internet.url(),
        company: faker.company.name()
      });
    }
    return JSON.stringify(contacts, null, 2);
  };

  const generateLoremText = (num: number) => {
    const paragraphs = [];
    for (let i = 0; i < num; i++) {
      paragraphs.push(faker.lorem.paragraph());
    }
    return paragraphs.join('\n\n');
  };

  const generateJsonData = (num: number) => {
    const objects = [];
    for (let i = 0; i < num; i++) {
      objects.push({
        id: faker.string.uuid(),
        name: faker.commerce.productName(),
        description: faker.commerce.productDescription(),
        // price() returns a string in faker v9; emit a real number
        // so the schema is consistent with weight below.
        price: Number(faker.commerce.price()),
        category: faker.commerce.department(),
        inStock: faker.datatype.boolean(),
        createdAt: faker.date.recent().toISOString(),
        attributes: {
          color: faker.color.human(),
          size: faker.helpers.arrayElement(['XS', 'S', 'M', 'L', 'XL']),
          weight: faker.number.float({ min: 0.1, max: 10, fractionDigits: 2 })
        }
      });
    }
    return JSON.stringify(objects, null, 2);
  };

  const generateData = () => {
    // Without a seed the output is irreproducible, which defeats the stated
    // use case of database seeding and test fixtures — close the tab and the
    // dataset is gone for good.
    const usedSeed = seed.trim() === "" ? Math.floor(Math.random() * 1e9) : Number(seed);
    if (Number.isFinite(usedSeed)) {
      faker.seed(usedSeed);
      setSeed(String(usedSeed));
    }

    let data = '';
    
    switch (dataType) {
      case 'person':
        data = generatePersonData(count);
        break;
      case 'address':
        data = generateAddressData(count);
        break;
      case 'contact':
        data = generateContactData(count);
        break;
      case 'lorem':
        data = generateLoremText(count);
        break;
      case 'json':
        data = generateJsonData(count);
        break;
    }
    
    setGeneratedData(data);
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
              <p className="text-xl text-muted-foreground">Generate test data for development and testing</p>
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
                    The same seed always produces the same data, so you can
                    regenerate or share an exact dataset.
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
                  <div className="flex items-center justify-between">
                    <CardTitle>Generated Data</CardTitle>
                    <div className="flex gap-2">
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
              description="Toolzaply's free online Fake Data Generator is a developer-focused utility designed to quickly compile randomized placeholder datasets including mock user profiles, street addresses, email contacts, product catalogs, and raw Lorem Ipsum texts. It supports instant data counts up to 100 entries and exports directly as JSON or text format. All mock libraries are generated purely client-side using JavaScript, which guarantees that zero user specifications are ever sent to an external database."
              howToUse={[
                "Select your desired data schema type (e.g., Person, Address, Contact Info, Lorem Ipsum, Product JSON).",
                "Enter the number of items or paragraphs you wish to output (between 1 and 100).",
                "Click 'Generate Data' to execute the mock data compiler.",
                "Examine the generated dataset in the syntax-highlighted editor box.",
                "Click 'Copy' to copy the dataset to your clipboard, or click 'Download' to save the file locally as a .json or .txt file."
              ]}
              features={[
                "Generates detailed nested user schemas including names, UUIDs, addresses, and careers.",
                "Generates standard geographic locations and geo-coordinates.",
                "Generates commerce objects with prices, inventory booleans, and custom parameters.",
                "Single-click copy-to-clipboard and local file downloading.",
                "100% browser-based generation powered by the Faker engine; works entirely offline."
              ]}
              faqs={[
                {
                  question: "What format is the output data provided in?",
                  answer: "All structured schemas (People, Addresses, Contacts, Products) are generated as valid, pretty-printed JSON arrays. The Lorem Ipsum generator outputs raw plain text paragraphs."
                },
                {
                  question: "Is there any risk of exposing real user information?",
                  answer: "No. The Faker library compiles data using predefined token patterns and dictionary maps. None of the details represent actual individuals, emails, addresses, or phone numbers."
                },
                {
                  question: "Can I use this generated data for commercial testing?",
                  answer: "Yes, the generated data is completely license-free and can be used in commercial mock APIs, unit testing suites, database seeding, or design mockups without restriction."
                }
              ]}            />

            <ToolGuide id="fake-data-generator" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}