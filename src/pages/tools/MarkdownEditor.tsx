import { useState, useEffect, useRef, useDeferredValue } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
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
import { Edit3, Eye, Download, Save, Check } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { downloadText, safeStorage } from "@/lib/browser";
import { useToast } from "@/hooks/use-toast";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { toolAnswers } from "@/data/tool-answers";

const answers = toolAnswers["markdown-editor"];

const STORAGE_KEY = "markdown-content";

function toHtmlDocument(body: string, markdown: string): string {
  const heading = /^#\s+(.+)$/m.exec(markdown)?.[1] ?? "Document";
  const title = heading.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? c);
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
body { font-family: system-ui, sans-serif; line-height: 1.6; max-width: 46rem; margin: 2rem auto; padding: 0 1rem; }
pre { background: #f4f4f5; padding: 1rem; overflow: auto; }
table { border-collapse: collapse; } th, td { border: 1px solid #ccc; padding: 0.4rem 0.7rem; }
blockquote { border-left: 4px solid #ccc; margin-left: 0; padding-left: 1rem; } img { max-width: 100%; }
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

export default function MarkdownEditor() {
  const seoConfig = getSEOConfig("markdown-editor");
  const [markdown, setMarkdown] = useState("");
  const [saved, setSaved] = useState(true);
  const { toast } = useToast();
  // Defer the preview so a keystroke paints immediately even on a large
  // document; React renders the editor first and the preview when idle.
  const deferredMarkdown = useDeferredValue(markdown);
  const loaded = useRef(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const [mobilePane, setMobilePane] = useState<"editor" | "preview">("editor");

  useEffect(() => {
    const stored = safeStorage.get(STORAGE_KEY);
    if (stored) setMarkdown(stored);
    loaded.current = true;
  }, []);

  // Debounced autosave. The page copy promises work is kept between sessions,
  // so saving must not depend on the user remembering to press Save.
  useEffect(() => {
    if (!loaded.current) return;
    setSaved(false);
    const id = setTimeout(() => {
      if (safeStorage.set(STORAGE_KEY, markdown)) setSaved(true);
    }, 500);
    return () => clearTimeout(id);
  }, [markdown]);

  // Guard against losing unsaved work if storage is unavailable or full.
  useEffect(() => {
    if (saved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [saved]);

  const saveToLocalStorage = () => {
    if (safeStorage.set(STORAGE_KEY, markdown)) {
      setSaved(true);
      toast({ title: "Saved", description: "Your document is stored in this browser." });
    } else {
      toast({
        variant: "destructive",
        title: "Could not save",
        description: "Browser storage is full or unavailable. Download the file instead.",
      });
    }
  };

  const downloadAsMarkdown = () => downloadText(markdown, "document.md", "text/markdown");
  // Exports what the preview shows, which React has already made safe.
  const downloadAsHtml = () =>
    downloadText(toHtmlDocument(previewRef.current?.innerHTML ?? "", markdown), "document.html", "text/html");
  const downloadAsText = () => downloadText(markdown, "document.txt", "text/plain");

  return (
    <>
      <SEOHead config={seoConfig} />

      <ToolLayout>
        <div className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl mx-auto"
          >
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Markdown Notepad
              </h1>
              <p className="text-base md:text-xl text-muted-foreground">{answers.summary}</p>
            </div>

            {/* Below lg the two 600px panes stacked, so the preview began
                ~700px under the editor and you could never see source and
                rendering together — the whole point of the tool. */}
            <div className="mb-4 lg:hidden">
              <Tabs value={mobilePane} onValueChange={(v) => setMobilePane(v as "editor" | "preview")}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="editor">Editor</TabsTrigger>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Editor */}
              <Card
                className={`h-[600px] flex-col lg:flex ${
                  mobilePane === "editor" ? "flex" : "hidden"
                }`}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Edit3 className="h-5 w-5" />
                    Editor
                  </CardTitle>
                  <CardDescription>
                    Write your markdown content here
                  </CardDescription>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={saveToLocalStorage}>
                      {saved ? (
                        <Check className="mr-2 h-4 w-4" />
                      ) : (
                        <Save className="mr-2 h-4 w-4" />
                      )}
                      {saved ? "Saved" : "Save"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={downloadAsMarkdown}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      .md
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={downloadAsText}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      .txt
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={downloadAsHtml}
                      disabled={!markdown.trim()}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      .html
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 pb-6">
                  <Textarea
                    placeholder="# Welcome to Markdown Notepad

Write your markdown here...

## Features
- **Bold text**
- *Italic text*
- [Links](https://example.com)
- Headers"
                    value={markdown}
                    onChange={(e) => setMarkdown(e.target.value)}
                    aria-label="Markdown source"
                    className="h-full resize-none font-mono text-sm"
                  />
                </CardContent>
              </Card>

              {/* Preview */}
              <Card
                className={`h-[600px] flex-col lg:flex ${
                  mobilePane === "preview" ? "flex" : "hidden"
                }`}
              >
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Preview
                  </CardTitle>
                  <CardDescription>
                    Live preview of your markdown
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 min-h-0 pb-6">
                  <div
                    ref={previewRef}
                    role="region"
                    aria-label="Rendered preview"
                    className="h-full overflow-auto p-4 bg-muted/30 rounded-lg prose prose-sm dark:prose-invert max-w-none break-words"
                  >
                    {deferredMarkdown ? (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {deferredMarkdown}
                      </ReactMarkdown>
                    ) : (
                      <p className="text-muted-foreground">
                        Your preview will appear here...
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Markdown Reference */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Markdown Quick Reference</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <div>
                    <h4 className="font-semibold mb-2">Headers</h4>
                    <code className="text-xs">
                      # H1<br />## H2<br />### H3
                    </code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Emphasis</h4>
                    <code className="text-xs">
                      **bold**<br />*italic*<br />`inline code`
                    </code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Links</h4>
                    <code className="text-xs">[text](url)</code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Lists</h4>
                    <code className="text-xs">
                      - item (unordered)<br />1. item (ordered)
                    </code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Blockquote</h4>
                    <code className="text-xs">{"> quoted text"}</code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Divider</h4>
                    <code className="text-xs">---</code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Table</h4>
                    <code className="text-xs">
                      | A | B |<br />| --- | --- |<br />| 1 | 2 |
                    </code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Task list</h4>
                    <code className="text-xs">
                      - [ ] to do<br />- [x] done
                    </code>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Code block</h4>
                    <code className="text-xs">
                      ```<br />code here<br />```
                    </code>
                  </div>
                </div>
              </CardContent>
            </Card>

            <ToolExplanation
              title="Markdown Notepad"
              description={answers.summary}
              howToUse={answers.steps.map((s) => `${s.title}: ${s.text}`)}
              features={[
                "Preview that updates as you type.",
                "Headings, lists, links, images, quotes and code.",
                "Tables, task lists, strikethrough and footnotes, as on GitHub.",
                "Saved in your browser as you type.",
                "Download as .md, .txt or .html.",
              ]}
              faqs={answers.faqs.map((x) => ({ question: x.q, answer: x.a }))}
            />

            <ToolGuide id="markdown-editor" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}
