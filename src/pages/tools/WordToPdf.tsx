import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  CheckCircle,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { toolAnswers } from "@/data/tool-answers";
import jsPDF from "jspdf";

const answers = toolAnswers["word-to-pdf"];

interface DocInfo {
  name: string;
  originalSize: number;
  arrayBuffer: ArrayBuffer;
}

function formatSize(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return (bytes / Math.pow(k, i)).toFixed(1) + " " + ["B", "KB", "MB", "GB"][i];
}

export default function WordToPdf() {
  const seoConfig = getSEOConfig("word-to-pdf");
  const [doc, setDoc] = useState<DocInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [showPreview, setShowPreview] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const renderDocx = useCallback(async (arrayBuffer: ArrayBuffer) => {
    if (!previewContainerRef.current) return;
    const { renderDocxPages } = await import("@/lib/tools/docx-pages");
    // Laid out off screen, so it also works while the preview is hidden. The
    // styles move with it, so clearing the container removes them as well.
    const { host } = await renderDocxPages(arrayBuffer);
    previewContainerRef.current.replaceChildren(...Array.from(host.childNodes));
    host.remove();
  }, []);

  const processFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".docx")) {
      toast({
        title: "Unsupported format",
        description: "Please upload a .docx file. Old .doc files are not supported.",
        variant: "destructive",
      });
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Maximum file size is 50 MB.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setDoc(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const docInfo: DocInfo = {
        name: file.name.replace(/\.docx$/i, ""),
        originalSize: file.size,
        arrayBuffer,
      };
      setDoc(docInfo);
      // Let React render the container div before filling it
      await new Promise((r) => setTimeout(r, 80));
      await renderDocx(arrayBuffer);
      toast({ title: "Document ready", description: "Preview loaded — click Download PDF." });
    } catch (err) {
      console.error(err);
      toast({
        title: "Conversion failed",
        description: "Could not parse the file. Make sure it's a valid .docx document.",
        variant: "destructive",
      });
      setDoc(null);
    } finally {
      setLoading(false);
    }
  }, [renderDocx, toast]);

  const downloadPdf = useCallback(async () => {
    if (!doc) return;

    setExporting(true);
    setExportProgress(5);

    let offscreen: HTMLElement | null = null;

    try {
      // The same layout as the on-screen preview, so the PDF has the pages
      // the user has just checked.
      const { renderDocxPages } = await import("@/lib/tools/docx-pages");
      const rendered = await renderDocxPages(doc.arrayBuffer);
      offscreen = rendered.host;
      const pages = rendered.pages;
      if (pages.length === 0) throw new Error("No pages rendered");

      setExportProgress(15);

      // docx-preview clips each page. Let anything that pokes out show.
      for (const page of pages) page.style.overflow = "visible";

      // html-to-image uses the browser's own renderer (SVG foreignObject),
      // so the capture is pixel-identical to the preview — unlike html2canvas
      // which re-implements rendering and misplaces text.
      // Note: its toCanvas() hangs on large SVGs in Chromium (img.decode bug),
      // so we call toSvg() and rasterize the result ourselves.
      const { toSvg } = await import("html-to-image");

      const svgToCanvas = (svgDataUrl: string, w: number, h: number, ratio: number) =>
        new Promise<HTMLCanvasElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = Math.round(w * ratio);
            c.height = Math.round(h * ratio);
            const ctx = c.getContext("2d")!;
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(img, 0, 0, c.width, c.height);
            resolve(c);
          };
          img.onerror = () => reject(new Error("Failed to rasterize page"));
          img.src = svgDataUrl;
        });

      /**
       * Race the render against a timeout.
       *
       * svgToCanvas resolves only on img.onload and rejects only on
       * img.onerror. A large page with embedded base64 photos can leave the
       * <img> in a state where NEITHER fires, which left `exporting` true
       * forever: the download button, the hide-preview button and both
       * reset buttons are all disabled while exporting, so the only way out
       * was a page reload, which discarded the document.
       */
      const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
        Promise.race([
          promise,
          new Promise<never>((_, reject) =>
            setTimeout(
              () => reject(new Error(`Page render timed out after ${ms / 1000}s. The document may contain very large images.`)),
              ms,
            ),
          ),
        ]);

      // Page size is derived per section rather than assumed to be A4
      // portrait. docx-preview sizes sections from the document's own
      // settings, so a US Letter docx (816x1056 CSS px) was being squeezed
      // into A4 and left a 1-inch blank strip at the foot of every page,
      // with all content shrunk ~8%. A landscape section was worse: it was
      // letterboxed into the top half of a portrait sheet at half scale.
      const CSS_PX_TO_PT = 0.75; // 96dpi -> 72pt per inch
      let pdf: jsPDF | null = null;

      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];

        const pageW = page.offsetWidth;
        // The size set in Word. A page is only taller when it holds one
        // block that cannot be cut, such as a table row longer than a page.
        const pageH = page.offsetHeight;
        const ptW = pageW * CSS_PX_TO_PT;
        const ptH = pageH * CSS_PX_TO_PT;
        const orientation = ptW > ptH ? "landscape" : "portrait";

        if (!pdf) {
          pdf = new jsPDF({ unit: "pt", format: [ptW, ptH], orientation, compress: true });
        } else {
          pdf.addPage([ptW, ptH], orientation);
        }

        const svg = await toSvg(page, {
          backgroundColor: "#ffffff",
          width: pageW,
          height: pageH,
          // Word docs use system fonts (Calibri, Times, Arial) that the PDF
          // viewer resolves anyway — embedding page fonts hangs the capture
          // on external font fetches, so skip it.
          skipFonts: true,
          style: {
            overflow: "visible",
            margin: "0",
            boxShadow: "none",
          },
        });

        // Chrome caps a canvas at 16384px per side and ~268MP total; past
        // that the backing store is silently invalid and toDataURL returns a
        // blank white image, which shipped as a blank PDF page reported as
        // success. Clamp the supersampling ratio to stay inside both limits.
        const MAX_DIM = 16384;
        const MAX_AREA = 268_000_000;
        const ratio = Math.max(
          1,
          Math.min(
            2,
            MAX_DIM / Math.max(pageW, pageH),
            Math.sqrt(MAX_AREA / Math.max(pageW * pageH, 1)),
          ),
        );

        const canvas = await withTimeout(svgToCanvas(svg, pageW, pageH, ratio), 30_000);

        // The page box is now exactly the section size, so the image fills
        // it with no letterboxing and no rescaling of the content.
        pdf.addImage(
          canvas.toDataURL("image/jpeg", 0.95),
          "JPEG",
          0,
          0,
          ptW,
          ptH,
        );
        // Release the backing store; a long document otherwise holds every
        // page canvas until the loop ends.
        canvas.width = canvas.height = 0;

        setExportProgress(15 + Math.round(((i + 1) / pages.length) * 85));
      }

      if (!pdf) throw new Error("No pages were rendered from this document.");
      pdf.save(`${doc.name}.pdf`);
      toast({
        title: "PDF downloaded!",
        description: `${doc.name}.pdf — ${pages.length} page${pages.length !== 1 ? "s" : ""} saved.`,
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Export failed",
        description:
          err instanceof Error
            ? err.message
            : "Could not generate the PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      offscreen?.remove();
      setExporting(false);
      setExportProgress(0);
    }
  }, [doc, toast]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const reset = () => {
    setDoc(null);
    if (previewContainerRef.current) previewContainerRef.current.innerHTML = "";
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <>
      <SEOHead config={seoConfig} />
      <ToolLayout>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <FileText className="h-10 w-10 text-primary" />
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Word to PDF Converter
              </h1>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              {answers.summary}
            </p>
          </div>

          {/* Upload Area */}
          {!doc && (
            <Card className="border-border/50">
              <CardContent className="pt-6">
                <div
                  className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer
                    ${dragActive
                      ? "border-primary bg-primary/5 scale-[1.01]"
                      : "border-border/60 hover:border-primary/50 hover:bg-muted/30"
                    }`}
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".docx"
                    onChange={handleSelect}
                    className="hidden"
                  />

                  {loading ? (
                    <div className="flex flex-col items-center gap-4">
                      <Loader2 className="h-12 w-12 text-primary animate-spin" />
                      <p className="text-lg font-medium text-foreground">Rendering document…</p>
                      <p className="text-sm text-muted-foreground">Laying out the pages</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 rounded-full bg-primary/10">
                        <Upload className="h-10 w-10 text-primary" />
                      </div>
                      <div>
                        <p className="text-xl font-semibold text-foreground mb-1">
                          Drop your Word document here
                        </p>
                        <p className="text-muted-foreground">
                          or <span className="text-primary font-medium">click to browse</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 text-green-500" /> Headers & page numbers
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 text-green-500" /> Letter, A4 & landscape
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 text-green-500" /> Tables & images
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4 text-green-500" /> Direct PDF download
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Result Controls */}
          {doc && (
            <Card className="border-green-500/30 bg-green-50/30 dark:bg-green-950/20">
              <CardContent className="py-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/40">
                      <FileText className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{doc.name}.docx</p>
                      <p className="text-sm text-muted-foreground">
                        {formatSize(doc.originalSize)} · Ready to export
                      </p>
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400">
                      Rendered
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowPreview((v) => !v)}
                      disabled={exporting}
                    >
                      {showPreview
                        ? <><EyeOff className="h-4 w-4 mr-1" /> Hide Preview</>
                        : <><Eye className="h-4 w-4 mr-1" /> Show Preview</>
                      }
                    </Button>
                    <Button onClick={downloadPdf} disabled={exporting} className="gap-2 min-w-[160px]">
                      {exporting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {exportProgress > 0 ? `${exportProgress}%…` : "Preparing…"}
                        </>
                      ) : (
                        <><Download className="h-4 w-4" /> Download PDF</>
                      )}
                    </Button>
                    <Button variant="outline" size="sm" onClick={reset} disabled={exporting}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Progress bar */}
                {exporting && (
                  <div className="mt-3 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-300"
                      style={{ width: `${exportProgress}%` }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Document Preview — always mounted so ref is available */}
          <div className={doc && showPreview ? "block" : "hidden"}>
            <Card className="border-border/50 overflow-hidden">
              <CardHeader className="py-3 px-4 bg-muted/40 border-b">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Eye className="h-4 w-4" /> Document Preview
                  <span className="text-xs opacity-60 ml-2">Scroll to see all pages</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-auto max-h-[800px] bg-gray-100 dark:bg-gray-900">
                <div ref={previewContainerRef} />
              </CardContent>
            </Card>
          </div>

          {/* Another file button */}
          {doc && (
            <div className="text-center">
              <Button variant="outline" onClick={reset} disabled={exporting}>
                <Upload className="h-4 w-4 mr-2" /> Convert Another Document
              </Button>
            </div>
          )}

          {/* How it works — shown before upload */}
          {!doc && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { step: "1", title: "Upload .docx", desc: "Drag & drop or click to select your Word document" },
                { step: "2", title: "Preview", desc: "See the pages the PDF will contain and check the page breaks" },
                { step: "3", title: "Download PDF", desc: "Click Download PDF — no print dialog, direct file save" },
              ].map((s) => (
                <Card key={s.step} className="border-border/50 text-center">
                  <CardContent className="pt-6">
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-lg flex items-center justify-center mx-auto mb-3">
                      {s.step}
                    </div>
                    <h3 className="font-semibold mb-1">{s.title}</h3>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <ToolExplanation
            title="Word to PDF Converter"
            description={answers.summary}
            howToUse={answers.steps.map((s) => `${s.title}: ${s.text}`)}
            features={[
              "Pages in the size and direction set in Word, including US Letter and landscape",
              "Headers, footers and page numbers on every page",
              "Numbered and bulleted lists, tables, pictures and text colors",
              "A preview of every page before you download",
              "Your document is converted on your device and is not uploaded",
            ]}
            faqs={answers.faqs.map((x) => ({ question: x.q, answer: x.a }))}
          />

          <ToolGuide id="word-to-pdf" />
        </motion.div>
      </ToolLayout>
    </>
  );
}
