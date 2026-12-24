import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Merge,
  Split,
  RotateCw,
  Minimize2,
  FileX,
  Upload,
  Download,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { PDFDocument, degrees } from "pdf-lib";
import type { PDFDocumentProxy, TextItem } from "pdfjs-dist/types/src/display/api";
import { MAX_CANVAS_PIXELS } from "@/lib/tools/image";
import { describePages, parsePageRange } from "@/lib/tools/page-range";
import { useToast } from "@/hooks/use-toast";
import { ToolLayout } from "@/components/ToolLayout";

/**
 * Load pdf.js with a worker bundled from the SAME installed version.
 *
 * The worker performs a hard equality check against the API version; pinning
 * a CDN URL to a different release makes every call throw. Bundling also
 * removes a third-party network dependency from a tool whose whole promise
 * is that nothing leaves your device. Imported lazily so the ~400KB library
 * stays out of the route chunk for users who only rotate or merge.
 */
async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }
  return pdfjs;
}

/**
 * Convert a pdf.js image object into a PNG blob.
 *
 * pdf.js hands back either an ImageBitmap (newer builds) or raw pixel data
 * tagged with a `kind`, so both shapes are handled.
 */
async function pdfImageToPngBlob(img: unknown): Promise<Blob | null> {
  if (!img || typeof img !== "object") return null;

  const record = img as {
    width?: number;
    height?: number;
    kind?: number;
    data?: Uint8ClampedArray | Uint8Array;
    bitmap?: ImageBitmap;
  };

  const width = record.width ?? record.bitmap?.width ?? 0;
  const height = record.height ?? record.bitmap?.height ?? 0;
  if (width < 1 || height < 1) return null;
  // Guard against an allocation the browser cannot satisfy.
  if (width * height > MAX_CANVAS_PIXELS) return null;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  if (record.bitmap) {
    ctx.drawImage(record.bitmap, 0, 0);
  } else if (record.data) {
    const src = record.data;
    const out = ctx.createImageData(width, height);
    // kind: 1 = grayscale 1bpp (already expanded by pdf.js to 1 byte/px),
    // 2 = RGB 24bpp, 3 = RGBA 32bpp.
    const kind = record.kind ?? 2;
    for (let i = 0, p = 0; p < width * height; p++) {
      if (kind === 3) {
        out.data[p * 4] = src[i++];
        out.data[p * 4 + 1] = src[i++];
        out.data[p * 4 + 2] = src[i++];
        out.data[p * 4 + 3] = src[i++];
      } else if (kind === 1) {
        const v = src[i++];
        out.data[p * 4] = out.data[p * 4 + 1] = out.data[p * 4 + 2] = v;
        out.data[p * 4 + 3] = 255;
      } else {
        out.data[p * 4] = src[i++];
        out.data[p * 4 + 1] = src[i++];
        out.data[p * 4 + 2] = src[i++];
        out.data[p * 4 + 3] = 255;
      }
    }
    ctx.putImageData(out, 0, 0);
  } else {
    return null;
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  canvas.width = canvas.height = 0;
  return blob;
}

interface ExtractedImage {
  dataUrl: string;
  format: string;
  width: number;
  height: number;
  name: string;
  /** Page the image first appears on; a repeated logo is listed once. */
  page: number;
}

const MAX_FILE_SIZE_MB = 50;

export default function PdfTools() {
  const seoConfig = getSEOConfig("pdf-tools");
  const [activeTab, setActiveTab] = useState<string>("merge");
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);
  const [extractedText, setExtractedText] = useState<string>("");
  const [extractedImages, setExtractedImages] = useState<ExtractedImage[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [rotationAngle, setRotationAngle] = useState<number>(90);
  const [splitPageRange, setSplitPageRange] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // ─── File handling ───────────────────────────────────────────────────────────

  const addFiles = useCallback(
    (incoming: File[]) => {
      const valid = incoming.filter((file) => {
        if (file.type !== "application/pdf") {
          toast({ title: "Invalid file", description: `${file.name} is not a PDF`, variant: "destructive" });
          return false;
        }
        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
          toast({ title: "File too large", description: `${file.name} exceeds ${MAX_FILE_SIZE_MB}MB`, variant: "destructive" });
          return false;
        }
        return true;
      });
      if (valid.length) {
        setFiles((prev) => [...prev, ...valid]);
        toast({ title: "Files added", description: `${valid.length} file(s) added` });
      }
    },
    [toast]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      addFiles(Array.from(e.target.files || []));
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [addFiles]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      addFiles(Array.from(e.dataTransfer.files));
    },
    [addFiles]
  );

  const removeFile = useCallback((index: number) => setFiles((prev) => prev.filter((_, i) => i !== index)), []);

  const clearAll = useCallback(() => {
    setFiles([]);
    setExtractedText("");
    setExtractedImages([]);
  }, []);

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  const downloadBlob = (bytes: Uint8Array, filename: string, mime = "application/pdf") => {
    const blob = new Blob([bytes], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ─── Merge ───────────────────────────────────────────────────────────────────

  const mergePdfs = useCallback(async () => {
    if (files.length < 2) {
      toast({ title: "Error", description: "Select at least 2 PDF files to merge", variant: "destructive" });
      return;
    }
    setProcessing(true);
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const pdf = await PDFDocument.load(await file.arrayBuffer());
        const pages = await merged.copyPages(pdf, pdf.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      downloadBlob(await merged.save(), "merged.pdf");
      toast({ title: "Done", description: `Merged ${files.length} PDFs successfully` });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to merge PDFs", variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  }, [files, toast]);

  // ─── Split ───────────────────────────────────────────────────────────────────

  const splitPdf = useCallback(async () => {
    if (files.length !== 1) {
      toast({ title: "Error", description: "Select exactly one PDF to split", variant: "destructive" });
      return;
    }
    setProcessing(true);
    try {
      const pdf = await PDFDocument.load(await files[0].arrayBuffer());
      const total = pdf.getPageCount();

      const { indices, invalid } = parsePageRange(splitPageRange, total);

      if (invalid.length > 0) {
        // The old parser dropped unreadable fragments silently, so "1-3,9-12"
        // on a 5-page document produced three files and a success message.
        toast({
          title: "Some pages could not be used",
          description: `This document has ${total} page${total === 1 ? "" : "s"}. Ignored: ${invalid.join(", ")}`,
          variant: "destructive",
        });
      }

      if (indices.length === 0) {
        toast({
          title: "Nothing to split",
          description: `No valid pages in "${splitPageRange}". This document has ${total} page${total === 1 ? "" : "s"}.`,
          variant: "destructive",
        });
        setProcessing(false);
        return;
      }

      const base = files[0].name.replace(/\.pdf$/i, "");
      for (const [n, i] of indices.entries()) {
        const newPdf = await PDFDocument.create();
        const [page] = await newPdf.copyPages(pdf, [i]);
        newPdf.addPage(page);
        // Name from the source file so splitting two documents in one
        // session does not overwrite page-1.pdf.
        downloadBlob(await newPdf.save(), `${base}-page-${i + 1}.pdf`);
        // Chrome prompts and then drops the rest of a rapid burst; Safari
        // keeps only the first. Space them out.
        if (n < indices.length - 1) await new Promise((r) => setTimeout(r, 250));
      }

      toast({
        title: "Done",
        description: `Split pages ${describePages(indices)} into ${indices.length} file${indices.length === 1 ? "" : "s"}`,
      });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to split PDF", variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  }, [files, splitPageRange, toast]);

  // ─── Rotate ──────────────────────────────────────────────────────────────────

  const rotatePdf = useCallback(async () => {
    if (files.length !== 1) {
      toast({ title: "Error", description: "Select exactly one PDF to rotate", variant: "destructive" });
      return;
    }
    setProcessing(true);
    try {
      const pdf = await PDFDocument.load(await files[0].arrayBuffer());
      pdf.getPages().forEach((page) => {
        const current = page.getRotation().angle;
        page.setRotation(degrees((current + rotationAngle) % 360));
      });
      downloadBlob(await pdf.save(), "rotated.pdf");
      toast({ title: "Done", description: `All pages rotated ${rotationAngle}°` });
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to rotate PDF", variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  }, [files, rotationAngle, toast]);

  // ─── Compress ────────────────────────────────────────────────────────────────

  const compressPdf = useCallback(async () => {
    if (files.length !== 1) {
      toast({ title: "Error", description: "Select exactly one PDF to compress", variant: "destructive" });
      return;
    }
    setProcessing(true);
    try {
      const original = files[0];
      // ignoreEncryption only suppresses the throw — pdf-lib cannot decrypt,
      // so the copied streams stay ciphertext and the output will not open.
      // The old code shipped that silently, reporting a successful compression.
      const pdf = await PDFDocument.load(await original.arrayBuffer());
      if (pdf.isEncrypted) {
        throw new Error(
          "This PDF is password-protected. Remove the password before compressing.",
        );
      }

      // Save in place rather than copying pages into a fresh document.
      // copyPages does not carry the catalog, so the old approach destroyed
      // AcroForm fields, bookmarks and named destinations — a filled-in form
      // came out with the boxes drawn but no fields and no values. Saving the
      // loaded document is also what useObjectStreams actually operates on.
      pdf.setProducer("Toolzaply");
      pdf.setCreator("Toolzaply");

      const bytes = await pdf.save({ useObjectStreams: true });
      const savedBytes = original.size - bytes.length;
      const pct = ((savedBytes / original.size) * 100).toFixed(1);

      if (bytes.length >= original.size) {
        // Do not hand back a file that is larger than the one they gave us.
        toast({
          title: "Already optimised",
          description:
            "This PDF is already as small as structural compression can make it, so the original was kept.",
        });
        return;
      }

      downloadBlob(bytes, "compressed.pdf");

      if (bytes.length >= original.size) {
        toast({ title: "Done", description: "PDF already optimised — no further structural compression possible." });
      } else {
        toast({ title: "Done", description: `Compressed by ${pct}% (${(savedBytes / 1024).toFixed(0)} KB saved)` });
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Could not compress PDF",
        description: err instanceof Error ? err.message : "Failed to compress PDF",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  }, [files, toast]);

  // ─── Extract Text (pdfjs-dist) ───────────────────────────────────────────────

  const extractText = useCallback(async () => {
    if (files.length !== 1) {
      toast({ title: "Error", description: "Select exactly one PDF to extract text", variant: "destructive" });
      return;
    }
    setProcessing(true);
    setExtractedText("");
    let pdfDoc: PDFDocumentProxy | null = null;
    try {
      const { getDocument } = await loadPdfJs();
      const arrayBuffer = await files[0].arrayBuffer();
      const loadingTask = getDocument({ data: arrayBuffer });
      pdfDoc = await loadingTask.promise;

      let fullText = "";
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const content = await page.getTextContent();
        // Items carry hasEOL precisely so callers can rebuild lines. Joining
        // with " " and collapsing all whitespace flattened every document
        // into one unbroken line per page.
        const pageText = content.items
          .map((item) => {
            const t = item as TextItem;
            return "str" in t ? t.str + (t.hasEOL ? "\n" : "") : "";
          })
          .join("")
          .replace(/[^\S\n]+/g, " ")
          .replace(/\n{3,}/g, "\n\n")
          .trim();
        if (pageText) fullText += `--- Page ${i} ---\n${pageText}\n\n`;
      }

      if (fullText.trim()) {
        setExtractedText(fullText);
        toast({ title: "Done", description: "Text extracted successfully" });
      } else {
        setExtractedText("No selectable text found. This PDF may contain scanned images rather than text.");
        toast({ title: "Info", description: "No text content found in this PDF" });
      }
    } catch (err) {
      console.error(err);
      const name = err && typeof err === "object" && "name" in err ? String(err.name) : "";
      const description =
        name === "PasswordException"
          ? "This PDF is password-protected. Remove the password and try again."
          : name === "InvalidPDFException"
            ? "This file is not a valid PDF, or it is damaged."
            : err instanceof Error
              ? err.message
              : "Failed to extract text";
      toast({ title: "Could not extract text", description, variant: "destructive" });
    } finally {
      // Each parsed document otherwise stays resident in the worker.
      await pdfDoc?.destroy().catch(() => {});
      setProcessing(false);
    }
  }, [files, toast]);

  const downloadText = useCallback(() => {
    if (!extractedText) return;
    const blob = new Blob([extractedText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extracted-text.txt";
    a.click();
    URL.revokeObjectURL(url);
  }, [extractedText]);

  // ─── Extract Images (pdf-lib context traversal) ───────────────────────────────

  const extractedRef = useRef(extractedImages);
  extractedRef.current = extractedImages;
  useEffect(
    () => () => {
      extractedRef.current.forEach((i) => {
        if (i.dataUrl.startsWith("blob:")) URL.revokeObjectURL(i.dataUrl);
      });
    },
    [],
  );

  const extractImages = useCallback(async () => {
    if (files.length !== 1) {
      toast({ title: "Error", description: "Select exactly one PDF to extract images", variant: "destructive" });
      return;
    }
    setProcessing(true);
    setExtractedImages([]);

    let pdfDoc: PDFDocumentProxy | null = null;
    try {
      // Decoding embedded PDF images by hand is not viable: the previous
      // implementation used DecompressionStream("deflate-raw") when
      // /FlateDecode is zlib (not raw DEFLATE), ignored /DecodeParms
      // predictors, hardcoded a 3-byte stride so CMYK and Indexed images
      // came out the wrong colour, and assumed 8 bits per component so
      // 1-bit scans sheared. pdf.js already handles predictors, every
      // colour space, bit depth and SMask correctly.
      const { getDocument, OPS } = await loadPdfJs();
      const data = await files[0].arrayBuffer();
      pdfDoc = await getDocument({ data }).promise;

      const found: ExtractedImage[] = [];
      const seen = new Set<string>();

      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);

        // Rendering is what makes the worker materialise image objects into
        // page.objs; getOperatorList alone leaves them unresolved.
        const viewport = page.getViewport({ scale: 0.1 });
        const scratch = document.createElement("canvas");
        scratch.width = Math.max(1, Math.floor(viewport.width));
        scratch.height = Math.max(1, Math.floor(viewport.height));
        const scratchCtx = scratch.getContext("2d");
        if (scratchCtx) {
          await page.render({ canvasContext: scratchCtx, viewport }).promise.catch(() => {});
        }
        scratch.width = scratch.height = 0;

        const ops = await page.getOperatorList();

        for (let i = 0; i < ops.fnArray.length; i++) {
          if (
            ops.fnArray[i] !== OPS.paintImageXObject &&
            ops.fnArray[i] !== OPS.paintInlineImageXObject
          ) {
            continue;
          }

          const arg = ops.argsArray[i]?.[0];
          const name = typeof arg === "string" ? arg : null;
          // Dedupe by object name: a logo in a repeating header was
          // otherwise extracted once per page.
          if (name && seen.has(name)) continue;
          if (name) seen.add(name);

          try {
            // page.objs.get() only calls back once the worker has produced
            // the image, which for some objects never happens unless the
            // page is actually rendered. Without a bound this hangs the
            // whole operation with the button stuck on "Processing...".
            const img: unknown = name
              ? await Promise.race([
                  new Promise<unknown>((res) => {
                    try {
                      page.objs.get(name, res);
                    } catch {
                      res(null);
                    }
                  }),
                  new Promise<null>((res) => setTimeout(() => res(null), 3000)),
                ])
              : arg;
            const blob = await pdfImageToPngBlob(img);
            if (!blob) continue;

            found.push({
              dataUrl: URL.createObjectURL(blob),
              format: "PNG",
              width: (img as { width?: number }).width ?? 0,
              height: (img as { height?: number }).height ?? 0,
              name: name ?? `inline-${pageNum}-${i}`,
              page: pageNum,
            });
          } catch {
            // One undecodable image must not abort the whole document.
          }
        }
      }

      setExtractedImages(found);
      toast(
        found.length
          ? { title: "Done", description: `Extracted ${found.length} image${found.length === 1 ? "" : "s"}` }
          : {
              title: "No images found",
              description: "This PDF contains no embedded raster images — its graphics may be vector art or text.",
            },
      );
    } catch (err) {
      console.error(err);
      const name = err && typeof err === "object" && "name" in err ? String(err.name) : "";
      toast({
        title: "Could not extract images",
        description:
          name === "PasswordException"
            ? "This PDF is password-protected."
            : err instanceof Error
              ? err.message
              : "Failed to extract images",
        variant: "destructive",
      });
    } finally {
      await pdfDoc?.destroy().catch(() => {});
      setProcessing(false);
    }
  }, [files, toast]);

  const downloadImage = (img: ExtractedImage) => {
    const a = document.createElement("a");
    a.href = img.dataUrl;
    a.download = img.name;
    a.click();
  };

  const downloadAllImages = () => {
    extractedImages.forEach((img) => downloadImage(img));
  };

  // ─── Tool definitions ─────────────────────────────────────────────────────────

  const tools = [
    { id: "merge", title: "Merge PDFs", icon: Merge, description: "Combine multiple PDFs into one", action: mergePdfs, minFiles: 2 },
    { id: "split", title: "Split PDF", icon: Split, description: "Split pages into separate files", action: splitPdf, minFiles: 1, maxFiles: 1 },
    { id: "rotate", title: "Rotate PDF", icon: RotateCw, description: "Rotate all pages by any angle", action: rotatePdf, minFiles: 1, maxFiles: 1 },
    { id: "compress", title: "Compress PDF", icon: Minimize2, description: "Reduce PDF file size", action: compressPdf, minFiles: 1, maxFiles: 1 },
    { id: "extract-text", title: "Extract Text", icon: FileX, description: "Pull all text content from PDF", action: extractText, minFiles: 1, maxFiles: 1 },
    { id: "extract-images", title: "Extract Images", icon: ImageIcon, description: "Download embedded images", action: extractImages, minFiles: 1, maxFiles: 1 },
  ];

  const activeTool = tools.find((t) => t.id === activeTab) ?? tools[0];

  const canProcess = (tool: (typeof tools)[0]) => {
    if (files.length === 0) return false;
    if (tool.minFiles && files.length < tool.minFiles) return false;
    if (tool.maxFiles && files.length > tool.maxFiles) return false;
    return true;
  };

  return (
    <>
      <SEOHead config={seoConfig} />
      <ToolLayout>
        <div className="container mx-auto px-4 py-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-5xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-3">PDF Tools Suite</h1>
              <p className="text-lg text-muted-foreground">Merge, Split, Rotate, Compress, Extract — all in your browser</p>
            </div>

            {/* Tool selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8" role="tablist" aria-label="PDF operation">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Card
                    key={tool.id}
                    role="tab"
                    tabIndex={activeTab === tool.id ? 0 : -1}
                    aria-selected={activeTab === tool.id}
                    onClick={() => setActiveTab(tool.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveTab(tool.id);
                        return;
                      }
                      // Roving focus with the arrow keys, as a tab list
                      // is expected to behave.
                      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                        e.preventDefault();
                        const i = tools.findIndex((t) => t.id === activeTab);
                        const next =
                          (i + (e.key === "ArrowRight" ? 1 : -1) + tools.length) % tools.length;
                        setActiveTab(tools[next].id);
                        const el = e.currentTarget.parentElement?.children[next];
                        (el as HTMLElement | undefined)?.focus();
                      }
                    }}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${activeTab === tool.id ? "ring-2 ring-primary bg-primary/5" : ""}`}
                  >
                    <CardHeader className="p-3 text-center">
                      <Icon className={`h-6 w-6 mx-auto mb-1 ${activeTab === tool.id ? "text-primary" : "text-muted-foreground"}`} />
                      <CardTitle className="text-xs font-medium">
                        {tool.title}
                        {/* State was signalled by ring colour alone. */}
                        {activeTab === tool.id && <span className="sr-only"> (selected)</span>}
                      </CardTitle>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>

            {/* Tool-specific options */}
            {activeTab === "rotate" && (
              <Card className="mb-4">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium whitespace-nowrap">Rotation angle:</label>
                    <Select value={String(rotationAngle)} onValueChange={(v) => setRotationAngle(Number(v))}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="90">90° clockwise</SelectItem>
                        <SelectItem value="180">180°</SelectItem>
                        <SelectItem value="270">270° (90° counter-clockwise)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "split" && (
              <Card className="mb-4">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-4">
                    <label className="text-sm font-medium whitespace-nowrap">Page range (optional):</label>
                    <input
                      type="text"
                      placeholder="e.g. 1-3,5,7-9 — leave blank for all pages"
                      value={splitPageRange}
                      onChange={(e) => setSplitPageRange(e.target.value)}
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Each selected page downloads as a separate PDF file.</p>
                </CardContent>
              </Card>
            )}

            {activeTab === "compress" && (
              <Card className="mb-4">
                <CardContent className="pt-4 pb-4">
                  <p className="text-sm text-muted-foreground">
                    Compression strips metadata and optimises object streams using pdf-lib. For PDFs with large embedded images, the reduction may be modest — the biggest gains come from PDFs with redundant metadata or unoptimised structure.
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Upload area */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-primary" />
                  {activeTab === "merge" ? "Upload PDF Files (2 or more)" : "Upload a PDF File"}
                </CardTitle>
                <CardDescription>{activeTool.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  aria-label="Choose PDF files"
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                >
                  <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm font-medium text-foreground mb-1">Click to choose or drag & drop PDF files here</p>
                  <p className="text-xs text-muted-foreground">Max {MAX_FILE_SIZE_MB}MB per file • PDF only</p>
                  <input ref={fileInputRef} type="file" multiple accept=".pdf,application/pdf" onChange={handleFileSelect} className="hidden" />
                </div>

                {files.length > 0 && (
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold">Selected files ({files.length})</span>
                      <Button variant="ghost" size="sm" onClick={clearAll} className="text-destructive hover:text-destructive h-7">
                        <Trash2 className="h-3.5 w-3.5 mr-1" /> Clear all
                      </Button>
                    </div>
                    {files.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 border rounded-lg bg-muted/40">
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="h-4 w-4 text-primary flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => removeFile(i)} className="text-destructive hover:text-destructive flex-shrink-0">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-center">
                  <Button
                    onClick={() => canProcess(activeTool) && activeTool.action()}
                    disabled={processing || !canProcess(activeTool)}
                    size="lg"
                    className="min-w-[200px]"
                  >
                    {processing ? (
                      <><div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />Processing…</>
                    ) : (
                      `${activeTool.title}`
                    )}
                  </Button>
                </div>

                {!canProcess(activeTool) && files.length > 0 && activeTab === "merge" && (
                  <p className="text-center text-xs text-muted-foreground mt-2">Add at least one more PDF file to merge</p>
                )}
              </CardContent>
            </Card>

            {/* Extracted text output */}
            {extractedText && (
              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Extracted Text</CardTitle>
                    <Button size="sm" variant="outline" onClick={downloadText}>
                      <Download className="h-4 w-4 mr-1" /> Download .txt
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Textarea value={extractedText} readOnly className="h-64 font-mono text-xs" />
                </CardContent>
              </Card>
            )}

            {/* Extracted images output */}
            {extractedImages.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Extracted Images ({extractedImages.length})</CardTitle>
                    <Button size="sm" variant="outline" onClick={downloadAllImages}>
                      <Download className="h-4 w-4 mr-1" /> Download All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {extractedImages.map((img, i) => (
                      <div
                        key={i}
                        onClick={() => downloadImage(img)}
                        className="border rounded-lg overflow-hidden cursor-pointer hover:border-primary transition-colors group"
                        title={`Click to download ${img.name}`}
                      >
                        <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
                          <img
                            src={img.dataUrl}
                            alt={img.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="p-2 text-center">
                          <p className="text-xs font-medium truncate">{img.name}</p>
                          <p className="text-xs text-muted-foreground">{img.width}×{img.height} · {img.format.toUpperCase()}</p>
                          <p className="text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">Click to download</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <ToolExplanation
              title="PDF Tools Suite"
              description="Toolzaply's PDF Tools Suite runs entirely in your browser — your files are never uploaded to any server. Merge multiple PDFs into one, split pages out, rotate mis-oriented scans, compress for email, extract real text content, or pull embedded images directly from any PDF document."
              howToUse={[
                "Click one of the six tool tabs (Merge, Split, Rotate, Compress, Extract Text, Extract Images) to select your operation.",
                "Drag & drop your PDF file(s) into the upload area, or click to browse.",
                "For Merge: upload 2 or more PDFs. For all other tools: upload exactly 1 PDF.",
                "Configure any tool-specific options (rotation angle, page range, etc.) that appear below the tool tabs.",
                "Click the action button. Your processed file downloads automatically.",
              ]}
              features={[
                "Merge: combine unlimited PDFs preserving page order.",
                "Split: extract all pages or a custom range (e.g. '1-3, 5, 7-9') as individual files.",
                "Rotate: rotate all pages by 90°, 180°, or 270° — respects existing page rotation.",
                "Compress: strips metadata and optimises object streams to reduce file size.",
                "Extract Text: uses pdfjs-dist to accurately read all selectable text, page by page.",
                "Extract Images: finds and downloads JPEG, JPEG2000, and raw pixel images embedded in the PDF.",
                "100% client-side — nothing leaves your device.",
              ]}
              faqs={[
                { question: "Why does my PDF produce no extracted text?", answer: "Scanned PDFs contain images of text, not actual text characters. Only PDFs with selectable text (created digitally, not scanned) will yield results from Extract Text." },
                { question: "What image formats can be extracted?", answer: "JPEG (DCTDecode), JPEG2000 (JPXDecode), and raw/FlateDecode pixel data are supported. Vector graphics (SVG/paths drawn in PDF) are not raster images and cannot be extracted." },
                { question: "Why is the compressed file the same size or larger?", answer: "pdf-lib's compression works on PDF structure (metadata, object streams). If the PDF was already structurally optimised, or its size is mostly large images, structural compression has little effect." },
                { question: "Are my files uploaded anywhere?", answer: "No. All processing uses JavaScript running locally in your tab. Your PDFs never leave your device." },
              ]}            />

            <ToolGuide id="pdf-tools" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}
