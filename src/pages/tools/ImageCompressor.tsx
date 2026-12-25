import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ImageIcon, Upload, Download, Trash2, Settings, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  fitWithinCanvasBudget,
  formatBytes,
  hasTransparency,
} from "@/lib/tools/image";
import { downloadBlob } from "@/lib/browser";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { toolAnswers } from "@/data/tool-answers";

const answers = toolAnswers["image-compressor"];

interface CompressedImage {
  original: File;
  compressed: Blob;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  previewUrl: string;
  outputExt: string;
  /** True when compressing did not help and the original is kept. */
  kept: boolean;
  /** Set when a very large picture had to be made smaller, e.g. "4898 × 3265". */
  resizedTo?: string;
}

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/png": "png",
};

async function compressImage(
  file: File,
  quality: number // 0.0 – 1.0
): Promise<{ blob: Blob; ext: string; resizedTo?: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const canvas = document.createElement("canvas");
      // iOS Safari returns a blank canvas past ~16.7MP rather than failing,
      // which produced an all-white JPEG reported as a successful compression.
      const fitted = fitWithinCanvasBudget(img.naturalWidth, img.naturalHeight);
      canvas.width = fitted.width;
      canvas.height = fitted.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("This browser could not allocate a canvas for that image."));
        return;
      }
      // drawImage with explicit dimensions scales uniformly, so the aspect
      // ratio is preserved when the image had to be reduced.
      const draw = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const save = (type: string) =>
        canvas.toBlob(
          (blob) => {
            canvas.width = canvas.height = 0;
            if (!blob) {
              reject(new Error("This browser could not save that image."));
              return;
            }
            // Safari cannot write WebP and returns PNG instead, so name the
            // file after what it is, not after what was asked for.
            resolve({
              blob,
              ext: EXTENSIONS[blob.type] ?? "jpg",
              resizedTo: fitted.scaled ? `${fitted.width} × ${fitted.height}` : undefined,
            });
          },
          type,
          quality,
        );

      const isPng = file.type === "image/png";
      const isWebp = file.type === "image/webp";

      if (isPng) {
        draw();
        const transparent = hasTransparency(
          ctx.getImageData(0, 0, canvas.width, canvas.height).data,
        );

        if (transparent) {
          save("image/webp"); // keeps the transparency
        } else {
          save("image/jpeg");
        }
      } else if (isWebp) {
        draw();
        save("image/webp");
      } else {
        // JPEG, GIF, BMP: anything transparent is placed on white.
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        draw();
        save("image/jpeg");
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to load image"));
    };

    img.src = objectUrl;
  });
}

function qualityLabel(q: number): { text: string; color: string } {
  if (q >= 0.85) return { text: "Maximum", color: "bg-blue-500" };
  if (q >= 0.70) return { text: "High", color: "bg-green-500" };
  if (q >= 0.50) return { text: "Medium", color: "bg-yellow-500" };
  if (q >= 0.30) return { text: "Low", color: "bg-orange-500" };
  return { text: "Minimum", color: "bg-red-500" };
}

export default function ImageCompressor() {
  const seoConfig = getSEOConfig("imagecompressor");
  const [images, setImages] = useState<CompressedImage[]>([]);
  const [processing, setProcessing] = useState(false);
  const [recompressing, setRecompressing] = useState(false);
  const [quality, setQuality] = useState([0.8]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const MAX_FILE_SIZE_MB = 20;

  const validateFiles = (files: File[]): File[] =>
    files.filter((f) => {
      if (!f.type.startsWith("image/")) {
        toast({ title: "Invalid file", description: `${f.name} is not an image`, variant: "destructive" });
        return false;
      }
      if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast({ title: "File too large", description: `${f.name} exceeds ${MAX_FILE_SIZE_MB} MB`, variant: "destructive" });
        return false;
      }
      return true;
    });

  const processFiles = async (files: File[], q: number): Promise<CompressedImage[]> => {
    const results: CompressedImage[] = [];
    for (const file of files) {
      let result: Awaited<ReturnType<typeof compressImage>>;
      try {
        result = await compressImage(file, q);
      } catch {
        // One unreadable file must not lose the others.
        toast({
          title: "Could not compress a file",
          description: `This browser cannot open ${file.name}.`,
          variant: "destructive",
        });
        continue;
      }
      // Never hand back a file larger than the one we were given.
      const kept = result.blob.size >= file.size;
      const blob = kept ? file : result.blob;
      const ext = kept ? (/\.([^.]+)$/.exec(file.name)?.[1] ?? result.ext) : result.ext;
      const previewUrl = URL.createObjectURL(blob);
      const ratio = ((file.size - blob.size) / file.size) * 100;
      results.push({
        original: file,
        compressed: blob,
        originalSize: file.size,
        compressedSize: blob.size,
        compressionRatio: ratio,
        previewUrl,
        outputExt: ext,
        kept,
        resizedTo: kept ? undefined : result.resizedTo,
      });
    }
    return results;
  };

  const handleFiles = async (rawFiles: File[]) => {
    const valid = validateFiles(rawFiles);
    if (!valid.length) return;
    setProcessing(true);
    try {
      const results = await processFiles(valid, quality[0]);
      setImages((prev) => [...prev, ...results]);
      if (results.length > 0) {
        toast({ title: "Done", description: `${results.length} image${results.length === 1 ? "" : "s"} ready.` });
      }
    } catch {
      toast({ title: "Error", description: "Compression failed. Please try again.", variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const recompressAll = async () => {
    if (!images.length) return;
    setRecompressing(true);
    try {
      const originals = images.map((i) => i.original);
      const results = await processFiles(originals, quality[0]);
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      setImages(results);
      toast({ title: "Re-compressed", description: `All images re-compressed at ${Math.round(quality[0] * 100)}% quality.` });
    } catch {
      toast({ title: "Error", description: "Re-compression failed.", variant: "destructive" });
    } finally {
      setRecompressing(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    await handleFiles(files);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    await handleFiles(Array.from(e.dataTransfer.files));
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(images[index].previewUrl);
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAll = () => {
    images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    setImages([]);
  };

  // Keep a ref in sync so the unmount cleanup sees the final list without
  // re-running on every change.
  const imagesRef = useRef(images);
  imagesRef.current = images;
  useEffect(
    () => () => {
      imagesRef.current.forEach((i) => URL.revokeObjectURL(i.previewUrl));
    },
    [],
  );

  const downloadImage = (img: CompressedImage) => {
    const baseName = img.original.name.replace(/\.[^.]+$/, "");
    downloadBlob(img.compressed, `${baseName}${img.kept ? "" : "-compressed"}.${img.outputExt}`);
  };

  // Browsers block a burst of programmatic downloads: Chrome prompts and then
  // drops the rest, Safari keeps only the first. Stagger them so all arrive.
  const downloadAll = async () => {
    for (const img of images) {
      downloadImage(img);
      await new Promise((r) => setTimeout(r, 300));
    }
  };

  const q = quality[0];
  const ql = qualityLabel(q);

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
              <h1 className="text-4xl font-bold text-foreground mb-4">Image Compressor</h1>
              <p className="text-base md:text-xl text-muted-foreground">{answers.summary}</p>
            </div>

            {/* Settings */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Compression Quality
                </CardTitle>
                <CardDescription>
                  Lower quality = smaller file. Higher quality = better image. Recommended: 70–85% for web.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">Quality: {Math.round(q * 100)}%</span>
                    <span className={`text-xs text-white px-2 py-0.5 rounded-full ${ql.color}`}>
                      {ql.text}
                    </span>
                  </div>
                  <Slider
                    value={quality}
                    onValueChange={setQuality}
                    min={0.05}
                    max={1}
                    step={0.05}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>5% — Smallest file</span>
                    <span className="text-center">70–85% — Recommended</span>
                    <span>100% — Best quality</span>
                  </div>

                  {images.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={recompressAll}
                      disabled={recompressing || processing}
                      className="mt-2"
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${recompressing ? "animate-spin" : ""}`} />
                      {recompressing ? "Re-compressing…" : `Re-compress all at ${Math.round(q * 100)}%`}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Upload */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Upload Images
                </CardTitle>
                <CardDescription>
                  JPG, PNG, WebP, GIF supported · Max {MAX_FILE_SIZE_MB} MB per file
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-10 text-center transition-colors cursor-pointer ${
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  aria-label="Choose images to compress"
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                >
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm font-medium mb-1">
                    {processing ? "Compressing…" : "Click to choose images or drag & drop"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Compresses at <strong>{Math.round(q * 100)}% quality</strong> ({ql.text})
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={processing}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            {images.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <CardTitle>Compressed Images ({images.length})</CardTitle>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={clearAll}
                        className="text-destructive hover:text-destructive"
                      >
                        Clear All
                      </Button>
                      <Button onClick={downloadAll}>
                        <Download className="mr-2 h-4 w-4" />
                        Download All
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {images.map((img, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex flex-wrap items-center gap-4 sm:flex-nowrap">
                          <img
                            src={img.previewUrl}
                            alt={img.original.name}
                            className="w-16 h-16 object-cover rounded border flex-shrink-0"
                          />

                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{img.original.name}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                              <span>Original: <strong>{formatBytes(img.originalSize)}</strong></span>
                              <span>→</span>
                              <span>Compressed: <strong>{formatBytes(img.compressedSize)}</strong></span>
                              <Badge variant="outline" className="text-xs">
                                .{img.outputExt}
                              </Badge>
                            </div>
                            {img.resizedTo && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                Resized to {img.resizedTo} pixels (16 megapixel limit)
                              </p>
                            )}
                            <div className="mt-2">
                              {img.compressionRatio > 0 ? (
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-muted rounded-full h-1.5">
                                    <div
                                      className="bg-green-500 h-1.5 rounded-full transition-all"
                                      style={{ width: `${Math.min(img.compressionRatio, 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-green-600 text-xs font-semibold whitespace-nowrap">
                                    −{img.compressionRatio.toFixed(1)}%
                                  </span>
                                </div>
                              ) : (
                                <span className="text-yellow-600 text-xs">
                                  Kept your original: compressing at this quality did not make it smaller
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex w-full justify-end gap-2 flex-shrink-0 sm:w-auto">
                            <Button size="sm" variant="outline" onClick={() => downloadImage(img)} title="Download">
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => removeImage(index)} title="Remove">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <ToolExplanation
              title="Image Compressor"
              description={answers.summary}
              howToUse={answers.steps.map((s) => `${s.title}: ${s.text}`)}
              features={[
                "A quality slider from 5% to 100%.",
                "Several images at once, each up to 20 MB.",
                "See the size before and after for every image.",
                "Change the quality and compress again without adding the files twice.",
                "If compressing does not help, you get your original back.",
              ]}
              faqs={answers.faqs.map((x) => ({ question: x.q, answer: x.a }))}
            />

            <ToolGuide id="imagecompressor" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}
