/** Every tool route, shared by the e2e specs. */
export const TOOL_ROUTES = [
  { slug: "image-to-pdf", name: "Image to PDF" },
  { slug: "pdf-tools", name: "PDF Tools" },
  { slug: "word-to-pdf", name: "Word to PDF" },
  { slug: "image-compressor", name: "Image Compressor" },
  { slug: "qr-tools", name: "QR Tools" },
  { slug: "color-tools", name: "Color Tools" },
  { slug: "text-converter", name: "Text Converter" },
  { slug: "markdown-editor", name: "Markdown Editor" },
  { slug: "fake-data-generator", name: "Fake Data Generator" },
  { slug: "unit-converter", name: "Unit Converter" },
  { slug: "age-calculator", name: "Age Calculator" },
  { slug: "timer-tools", name: "Timer Tools" },
  { slug: "typing-test", name: "Typing Test" },
  { slug: "resume-builder", name: "Resume Builder" },
] as const;

/**
 * Console noise that is not the application's fault. AdSense cannot lay out a
 * slot in a headless viewport and throws; third-party script loads fail with
 * no network. Anything NOT matched here is treated as a real defect.
 */
const THIRD_PARTY_NOISE = [
  /adsbygoogle/i,
  /googlesyndication/i,
  /googletagmanager/i,
  /ERR_BLOCKED_BY_CLIENT/i,
  /ERR_INTERNET_DISCONNECTED/i,
  /ERR_NAME_NOT_RESOLVED/i,
  /Failed to load resource/i,
];

export const isAppError = (text: string) =>
  !THIRD_PARTY_NOISE.some((re) => re.test(text));
