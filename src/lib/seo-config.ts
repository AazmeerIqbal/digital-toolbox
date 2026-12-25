import { toolAnswers } from "../data/tool-answers";

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonical?: string;
  structuredData?: object | object[];
  additionalMeta?: Array<{ name: string; content: string }>;
}

export const siteConfig = {
  name: "Toolzaply",
  url: "https://toolzaply.com",
  /** The company that builds and runs the site. */
  company: { name: "Pen Technologies", url: "https://www.pen-technologies.com/" },
  description: "Free online tools for productivity, PDF conversion, image compression, QR codes, and more. No registration, no uploads — everything runs in your browser.",
  ogImage: "https://toolzaply.com/og-image.png",
  keywords: [
    "free online tools",
    "browser tools no upload",
    "productivity tools online",
    "pdf converter free",
    "image tools online",
    "text tools online",
    "no registration tools",
  ],
};

const breadcrumb = (name: string, path: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
    // There is no /tools page, so the trail goes straight to the tool.
    { "@type": "ListItem", position: 2, name: name, item: `${siteConfig.url}${path}` },
  ],
});

const softwareApp = (name: string, desc: string, path: string, category: string, features: string[]) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name,
  description: desc,
  url: `${siteConfig.url}${path}`,
  applicationCategory: category,
  operatingSystem: "Web Browser",
  browserRequirements: "Requires JavaScript",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: features,
  author: { "@type": "Organization", name: "Toolzaply", url: siteConfig.url },
});

const faqSchema = (faqs: Array<{ q: string; a: string }>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});

export const seoConfigs: Record<string, SEOConfig> = {
  home: {
    title: "Toolzaply — Free Online Tools: PDF, Image, Text, QR & More",
    description:
      "14 free browser-based tools: convert images to PDF, compress images, generate QR codes, check typing speed, build resumes, and more. No sign-up. No uploads.",
    keywords: [
      "free online tools",
      "image to pdf converter",
      "compress image online",
      "qr code generator",
      "typing speed test",
      "unit converter",
      "resume builder free",
      "text case converter",
      "color picker online",
      "pomodoro timer",
      "age calculator",
      "markdown editor online",
      "fake data generator",
      "browser tools no registration",
      "online productivity tools",
    ],
    ogTitle: "Toolzaply — 14 Free Online Tools, No Sign-Up Required",
    ogDescription:
      "Convert PDFs, compress images, generate QR codes, test typing speed, and more — all free, all in your browser.",
    ogImage: siteConfig.ogImage,
    canonical: siteConfig.url,
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Toolzaply",
        url: siteConfig.url,
        description: siteConfig.description,
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${siteConfig.url}/?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Toolzaply",
        url: siteConfig.url,
        logo: `${siteConfig.url}/icon-512.png`,
        sameAs: [],
      },
    ],
  },

  "word-to-pdf": {
    title: "Word to PDF Converter — Free DOCX to PDF, No Upload",
    description:
      "Convert a Word .docx to PDF free in your browser. Preview every page before you download. No sign-up, and your document is not uploaded.",
    keywords: [
      "convert docx to pdf without uploading",
      "word to pdf no upload",
      "free word to pdf converter online",
      "convert word document to pdf private",
      "docx to pdf browser",
      "convert .docx to pdf",
      "word document to pdf download",
      "microsoft word to pdf free",
      "word to pdf without microsoft office",
      "online word to pdf converter",
      "docx pdf converter no registration",
      "local data processing word to pdf",
    ],
    ogTitle: "Word to PDF Converter — Free DOCX to PDF, No Upload",
    ogDescription:
      "Convert .docx files to PDF and preview every page first. Your document stays on your device. Free, no sign-up.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/word-to-pdf`,
    structuredData: [
      softwareApp(
        "Word to PDF Converter",
        "Convert Microsoft Word .docx documents to PDF directly in your browser without uploading files to any server.",
        "/tools/word-to-pdf",
        "UtilitiesApplication",
        ["DOCX to PDF conversion", "Preview of every page", "Keeps A4, US Letter and landscape page sizes", "Headers, footers and page numbers", "No file upload to server", "No registration required"]
      ),
      breadcrumb("Word to PDF Converter", "/tools/word-to-pdf"),
      faqSchema(toolAnswers["word-to-pdf"].faqs),
    ],
  },

  "image-to-pdf": {
    title: "JPG to PDF Converter — Combine Images into One PDF, Free",
    description:
      "Combine JPG, PNG and WebP images into one PDF, one image per page. Free, no sign-up, no watermark, and your images are not uploaded.",
    keywords: [
      "convert multiple images to pdf free",
      "jpg to pdf no upload no sign up",
      "combine images to pdf offline",
      "image to pdf converter",
      "png to pdf online free",
      "convert jpg to pdf",
      "jpeg to pdf converter",
      "merge images into pdf",
      "photos to pdf online",
      "multiple images to pdf",
      "image to pdf no upload",
      "free jpg to pdf converter",
      "how to convert image to pdf online",
      "batch image to pdf converter",
    ],
    ogTitle: "JPG to PDF Converter — Combine Images into One PDF, Free",
    ogDescription:
      "Convert JPG, PNG, and WebP images to PDF instantly. Merge multiple photos into one PDF. No sign-up, no upload.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/image-to-pdf`,
    structuredData: [
      softwareApp(
        "Image to PDF Converter",
        "Convert JPG, PNG, and WebP images to PDF online for free. Merge multiple images into a single PDF document instantly in your browser.",
        "/tools/image-to-pdf",
        "UtilityApplication",
        [
          "Convert JPG to PDF",
          "Convert PNG to PDF",
          "Merge multiple images into PDF",
          "No file upload required",
          "Instant PDF download",
          "Supports JPG, PNG, WebP, GIF and BMP",
        ]
      ),
      breadcrumb("Image to PDF Converter", "/tools/image-to-pdf"),
      faqSchema(toolAnswers["image-to-pdf"].faqs),
    ],
  },

  "pdf-tools": {
    title: "PDF Tools — Merge, Split, Rotate & Compress PDFs Free",
    description:
      "Merge PDFs into one, split out pages, rotate, compress, or extract text and images. Free, no sign-up, and your files are not uploaded.",
    keywords: [
      "merge pdf files locally in browser",
      "split pdf no upload private",
      "rotate pdf pages free",
      "merge pdf online free",
      "pdf merger free",
      "split pdf online",
      "compress pdf online free",
      "combine pdf files free",
      "pdf tools free",
      "extract text from pdf",
      "reduce pdf file size online",
      "merge pdf without adobe",
      "pdf splitter online",
      "online pdf tools no registration",
    ],
    ogTitle: "PDF Tools — Merge, Split, Rotate & Compress PDFs Free",
    ogDescription:
      "Merge, split, rotate and compress PDFs, or extract their text and images. Free, no sign-up, nothing to install.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/pdf-tools`,
    structuredData: [
      softwareApp(
        "PDF Tools Suite",
        "Free online PDF tools: merge, split, rotate and compress PDFs, and extract text and images, all in your browser.",
        "/tools/pdf-tools",
        "UtilityApplication",
        ["Merge PDF files", "Split PDF pages", "Rotate PDF documents", "Compress PDF structure", "Extract text from PDF", "Extract images from PDF"]
      ),
      breadcrumb("PDF Tools", "/tools/pdf-tools"),
      faqSchema(toolAnswers["pdf-tools"].faqs),
    ],
  },


  "text-converter": {
    title: "Uppercase to Lowercase Converter — Free Text Case Tool",
    description:
      "Change uppercase to lowercase, or get Title Case, Sentence case, camelCase and snake_case. Paste once and copy any of 12 styles. Free, no sign-up.",
    keywords: [
      "text case converter",
      "uppercase converter online",
      "lowercase converter",
      "title case converter",
      "camelcase converter online",
      "snake case converter",
      "kebab case converter",
      "convert text to uppercase",
      "sentence case converter",
      "text transformer online",
      "change text case online free",
      "string case converter",
      "capitalize text online",
      "text case changer tool",
    ],
    ogTitle: "Uppercase to Lowercase Converter — Free Text Case Tool",
    ogDescription:
      "Paste text once and copy it in 12 styles, from lowercase and Title Case to camelCase and snake_case. Free, no sign-up.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/text-converter`,
    structuredData: [
      softwareApp(
        "Text Case Converter",
        "Free online text case converter. Shows your text in 12 styles at once, including uppercase, lowercase, title case, sentence case, camelCase and snake_case.",
        "/tools/text-converter",
        "UtilityApplication",
        ["Uppercase to lowercase", "Title Case and Sentence case", "camelCase and PascalCase", "snake_case and kebab-case", "CONSTANT_CASE, dot.case and Train-Case", "Word, character and line counts", "Remove extra spaces"]
      ),
      breadcrumb("Text Case Converter", "/tools/text-converter"),
      faqSchema(toolAnswers["text-converter"].faqs),
    ],
  },

  "unit-converter": {
    title: "Unit Converter — Length, Weight, Temperature, Volume & More",
    description:
      "Convert meters to feet, kg to lbs, Celsius to Fahrenheit and more. Free unit converter for length, weight, volume, area, speed, data and time.",
    keywords: [
      "unit converter online free",
      "length converter",
      "weight converter kg to lbs",
      "temperature converter celsius to fahrenheit",
      "meters to feet converter",
      "km to miles converter",
      "metric to imperial converter",
      "volume converter",
      "speed converter",
      "area converter",
      "data size converter",
      "how to convert celsius to fahrenheit",
      "convert kg to pounds online",
      "online measurement converter",
      "unit conversion calculator",
    ],
    ogTitle: "Free Unit Converter — Length, Weight, Temp, Volume & More",
    ogDescription:
      "Convert any unit instantly: metres to feet, kg to lbs, °C to °F, litres to gallons and more. Free online unit converter, no sign-up.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/unit-converter`,
    structuredData: [
      softwareApp(
        "Unit Converter",
        "Free online unit converter for length, weight, temperature, area, volume, speed, and digital data. Supports metric and imperial units.",
        "/tools/unit-converter",
        "UtilityApplication",
        ["Length converter (meters, feet, miles, km)", "Weight converter (kg, lbs, oz)", "Temperature converter (°C, °F, K)", "Volume converter", "Speed converter", "Area converter", "Data size converter (MB, GB, MiB, GiB)", "Time converter"]
      ),
      breadcrumb("Unit Converter", "/tools/unit-converter"),
      faqSchema(toolAnswers["unit-converter"].faqs),
    ],
  },

  "qr-tools": {
    title: "Free QR Code Generator for Links, Text & WiFi — No Expiry",
    description:
      "Turn a link, text or WiFi login into a QR code and download it as a PNG. No watermark, no sign-up, and codes never expire. Scan QR codes online too.",
    keywords: [
      "create qr code from url",
      "scannable qr code",
      "qr code url",
      "qr url",
      "link to qr code generator online",
      "text to qr code online",
      "scan code generator",
      "make qr code from url",
      "create qr code to url",
      "generate qr code for url",
      "qr from url",
      "qr code generator free",
      "free qr code generator no watermark",
      "qr code maker online",
      "qr code for link",
      "free qr code no expiry",
      "how to create a scan code",
      "word to qr code",
      "link to scanner",
      "qr code website",
    ],
    ogTitle: "Free QR Code Generator for Links, Text & WiFi — No Expiry",
    ogDescription:
      "Make QR codes for links, text and WiFi passwords. Download a PNG with no watermark, no expiry and no account.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/qr-tools`,
    structuredData: [
      softwareApp(
        "QR Code Generator & Scanner",
        "Free online QR code generator and scanner. Create scannable QR codes from URLs, links, text, WiFi, and contact info. Download PNG instantly with no watermark.",
        "/tools/qr-tools",
        "UtilityApplication",
        [
          "Create QR code from URL or link",
          "Text to QR code generator",
          "Scan QR codes with a camera or from an image",
          "WiFi and Contact QR codes",
          "PNG download at 128, 256 or 512 pixels",
          "No watermark and no expiration",
          "100% client-side private generation",
        ]
      ),
      breadcrumb("QR Code Generator", "/tools/qr-tools"),
      faqSchema(toolAnswers["qr-tools"].faqs),
    ],
  },

  "markdown-editor": {
    title: "Online Markdown Editor with Live Preview — Free, No Login",
    description:
      "Write Markdown online and see it formatted as you type. Tables, task lists, autosave in your browser, and .md, .txt or .html download. No login.",
    keywords: [
      "markdown editor online",
      "markdown live preview",
      "online markdown editor free",
      "markdown to html online",
      "write markdown online",
      "markdown preview tool",
      "free markdown editor no login",
      "real time markdown preview",
      "markdown notepad online",
      "markdown converter online",
      "markdown cheat sheet editor",
      "github flavored markdown editor",
      "markdown text editor browser",
    ],
    ogTitle: "Online Markdown Editor with Live Preview — Free, No Login",
    ogDescription:
      "Write Markdown and see it formatted as you type. Saved in your browser. Download as .md, .txt or .html. Free, no login.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/markdown-editor`,
    structuredData: [
      softwareApp(
        "Markdown Editor",
        "Free online Markdown editor with live preview, automatic saving in your browser, and .md, .txt and .html download.",
        "/tools/markdown-editor",
        "ProductivityApplication",
        ["Live preview", "Tables, task lists, strikethrough and footnotes", "Automatic saving in your browser", "Download as .md, .txt or .html", "Markdown cheat sheet"]
      ),
      breadcrumb("Markdown Editor", "/tools/markdown-editor"),
      faqSchema(toolAnswers["markdown-editor"].faqs),
    ],
  },

  "color-tools": {
    title: "RGB to HEX Converter & Color Picker — Free Color Tools",
    description:
      "Convert RGB to HEX, HEX to RGB, HSL and CMYK. Pick a color, check WCAG text contrast and build matching palettes. Free, no sign-up.",
    keywords: [
      "color picker online",
      "rgb to hex converter",
      "hex to rgb converter",
      "hsl to hex converter",
      "color palette generator",
      "css color picker",
      "color code converter",
      "web color picker free",
      "hex color picker",
      "color scheme generator",
      "complementary color finder",
      "color contrast checker",
      "color tools for designers",
    ],
    ogTitle: "RGB to HEX Converter & Color Picker — Free Color Tools",
    ogDescription:
      "Convert RGB, HEX, HSL and CMYK, check text contrast, and build palettes from any color. Free, no sign-up.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/color-tools`,
    structuredData: [
      softwareApp(
        "Color Tools Suite",
        "Free online color tools: color picker, HEX, RGB, HSL and CMYK converter, WCAG contrast checker and palette generator.",
        "/tools/color-tools",
        "DesignApplication",
        ["Color picker", "RGB to HEX converter", "HEX to RGB converter", "HSL and CMYK values", "WCAG contrast checker", "Color palette generator", "Ready-made CSS and Tailwind gradients"]
      ),
      breadcrumb("Color Tools", "/tools/color-tools"),
      faqSchema(toolAnswers["color-tools"].faqs),
    ],
  },

  "timer-tools": {
    title: "Pomodoro Timer Online — Free Countdown Timer & Stopwatch",
    description:
      "Free Pomodoro timer with 25-minute focus sessions and 5 or 15 minute breaks, plus a countdown and stopwatch. A sound plays when time is up.",
    keywords: [
      "pomodoro timer online free",
      "25 minute timer",
      "online stopwatch free",
      "countdown timer online",
      "pomodoro technique timer",
      "focus timer online",
      "study timer pomodoro",
      "work timer free",
      "online timer no download",
      "pomodoro timer 25 minutes",
      "5 minute break timer",
      "productivity timer online",
      "free countdown clock online",
      "time management tool online",
    ],
    ogTitle: "Pomodoro Timer Online — Free Countdown Timer & Stopwatch",
    ogDescription:
      "25-minute focus sessions, 5 and 15 minute breaks, a countdown and a stopwatch. Free, with nothing to install.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/timer-tools`,
    structuredData: [
      softwareApp(
        "Pomodoro Timer & Stopwatch",
        "Free online Pomodoro timer with focus and break sessions, a countdown timer and a stopwatch.",
        "/tools/timer-tools",
        "ProductivityApplication",
        ["25-minute focus timer", "5-minute and 15-minute breaks", "Countdown from 1 to 60 minutes", "Stopwatch", "Sound when time is up", "Keeps correct time in a background tab"]
      ),
      breadcrumb("Pomodoro Timer", "/tools/timer-tools"),
      faqSchema(toolAnswers["timer-tools"].faqs),
    ],
  },

  "resume-builder": {
    title: "Free Resume Builder — Make & Download a PDF, No Sign-Up",
    description:
      "Make a resume online free: pick a template, fill in your details and download a PDF. Includes a plain ATS version. No account, no watermark.",
    keywords: [
      "free resume builder online",
      "resume builder no sign up",
      "create resume online free",
      "resume maker free download pdf",
      "professional resume template free",
      "cv builder online free",
      "resume generator free",
      "ats friendly resume builder",
      "online resume creator pdf",
      "resume builder no watermark",
      "free cv maker online",
      "how to make a resume online for free",
      "resume template download free",
      "job resume builder free",
      "resume builder no registration",
    ],
    ogTitle: "Free Online Resume Builder — Download PDF, No Sign-Up",
    ogDescription:
      "Pick a template, add your details and download a PDF, or a plain ATS version for online applications. No account, no watermark.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/resume-builder`,
    structuredData: [
      softwareApp(
        "Resume Builder",
        "Free online resume builder with professional templates and PDF export. Includes a plain ATS version for online applications. No registration or watermarks.",
        "/tools/resume-builder",
        "ProductivityApplication",
        ["Three templates and seven colors", "PDF download", "No watermark", "Dedicated ATS export with a real text layer", "Skills, experience, education sections", "No account required"]
      ),
      breadcrumb("Resume Builder", "/tools/resume-builder"),
      faqSchema(toolAnswers["resume-builder"].faqs),
    ],
  },

  "fake-data-generator": {
    title: "Fake Data Generator — Test Names, Addresses, JSON & CSV",
    description:
      "Generate up to 100 fake people, addresses, contacts or products for testing. Safe example emails, repeatable seeds, JSON and CSV download. Free.",
    keywords: [
      "fake data generator online",
      "random name generator",
      "fake email address generator",
      "random address generator",
      "mock data generator",
      "test data generator free",
      "generate fake json data",
      "random user data generator",
      "dummy data generator",
      "fake person generator",
      "synthetic data generator",
      "random phone number generator",
      "fake data for testing",
      "sample data generator",
      "placeholder data generator",
    ],
    ogTitle: "Fake Data Generator — Test Names, Addresses, JSON & CSV",
    ogDescription:
      "Fake people, addresses, contacts and products for testing. Safe example emails, JSON and CSV download. Free.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/fake-data-generator`,
    structuredData: [
      softwareApp(
        "Fake Data Generator",
        "Free online fake data generator for developers and testers. Create names, example emails, addresses, phone numbers and products as JSON or CSV.",
        "/tools/fake-data-generator",
        "DeveloperApplication",
        ["Fake names and contact details", "Reserved example.com emails", "US-style addresses", "Product records", "JSON and CSV download", "Repeatable results from a seed", "Up to 100 records at once"]
      ),
      breadcrumb("Fake Data Generator", "/tools/fake-data-generator"),
      faqSchema(toolAnswers["fake-data-generator"].faqs),
    ],
  },

  "image-compressor": {
    title: "Free Image Compressor — Reduce JPG, PNG & WebP Size",
    description:
      "Make JPG, PNG and WebP images smaller with a quality slider and see the size before and after. Free, no sign-up, and your images are not uploaded.",
    keywords: [
      "compress image locally in browser",
      "compress image online free",
      "reduce image size online",
      "jpg compressor online free",
      "png compressor online",
      "reduce photo size online free",
      "image optimizer online",
      "compress image for web",
      "bulk image compressor",
      "reduce jpeg size online free",
      "webp image compressor",
      "compress image file size",
      "photo size reducer online",
      "local data processing image compression",
      "shrink image file size online",
    ],
    ogTitle: "Free Image Compressor — Reduce JPG, PNG & WebP Size",
    ogDescription:
      "Reduce JPG, PNG and WebP file size with a quality slider. Your images stay on your device. Free, no sign-up.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/image-compressor`,
    structuredData: [
      softwareApp(
        "Image Compressor",
        "Free online image compressor for JPG, PNG and WebP. Choose the quality and compare sizes, entirely in your browser.",
        "/tools/image-compressor",
        "UtilityApplication",
        ["JPG, PNG and WebP input", "Quality slider", "Several images at once", "Size before and after", "Returns your original if compressing does not help", "No file upload to server"]
      ),
      breadcrumb("Image Compressor", "/tools/image-compressor"),
      faqSchema(toolAnswers["image-compressor"].faqs),
    ],
  },


  "age-calculator": {
    title: "Age Calculator — Exact Age in Years, Months and Days",
    description:
      "Find your exact age in years, months and days from your date of birth, plus total days lived, weekday of birth and days to your next birthday. Free.",
    keywords: [
      "age calculator",
      "how old am i calculator",
      "age from date of birth",
      "exact age calculator",
      "calculate age in years months days",
      "birthday age calculator",
      "date of birth calculator",
      "how many days old am i",
      "zodiac sign calculator by birthday",
      "days until my birthday",
      "calculate age online free",
      "age calculator years and months",
      "age finder by date of birth",
    ],
    ogTitle: "Age Calculator — Exact Age in Years, Months and Days",
    ogDescription:
      "Enter a date of birth to see the exact age, total days lived, zodiac sign and days until the next birthday. Free.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/age-calculator`,
    structuredData: [
      softwareApp(
        "Age Calculator",
        "Free online age calculator. Find an exact age in years, months and days, with total days, weekday of birth, zodiac sign and days to the next birthday.",
        "/tools/age-calculator",
        "UtilityApplication",
        ["Age in years, months and days", "Total days, hours and minutes", "Weekday of birth", "Days until next birthday", "Western zodiac sign"]
      ),
      breadcrumb("Age Calculator", "/tools/age-calculator"),
      faqSchema(toolAnswers["age-calculator"].faqs),
    ],
  },

  "typing-test": {
    title: "Typing Speed Test — Free Online WPM & Accuracy Test",
    description:
      "Check your typing speed free: take a 15, 30, 60 or 120 second test and see your WPM, accuracy, errors and consistency. No sign-up, new words every time.",
    keywords: [
      "typing speed test",
      "free typing test online",
      "wpm typing test",
      "words per minute test",
      "typing speed test free",
      "online typing test no registration",
      "how fast can i type test",
      "typing accuracy test",
      "keyboard speed test",
      "typing practice test online",
      "typing test 1 minute",
      "wpm calculator online",
      "touch typing test",
      "improve typing speed test",
      "typing test for beginners",
    ],
    ogTitle: "Free Typing Speed Test — Check Your WPM & Accuracy Online",
    ogDescription:
      "Find out how fast you type with our free WPM test. Get your words per minute, accuracy %, and error count. No sign-up, unlimited tests.",
    ogImage: siteConfig.ogImage,
    canonical: `${siteConfig.url}/tools/typing-test`,
    structuredData: [
      softwareApp(
        "Typing Speed Test",
        "Free online typing speed test. Measure your WPM (words per minute), accuracy percentage, errors and consistency. No registration required.",
        "/tools/typing-test",
        "EducationalApplication",
        ["WPM (words per minute) measurement", "Accuracy percentage", "Error count and consistency score", "Optional punctuation and numbers", "Unlimited practice tests", "Real-time feedback"]
      ),
      breadcrumb("Typing Speed Test", "/tools/typing-test"),
      faqSchema(toolAnswers["typing-test"].faqs),
    ],
  },

  // Legal Pages
  about: {
    title: "About Toolzaply — Free Online Tools for Everyone",
    description:
      "Toolzaply provides 14 free browser-based tools for productivity, PDF work, image editing, and more. No accounts, no uploads, no cost — just open and use.",
    keywords: ["about toolzaply", "free online tools", "privacy-focused browser tools", "no upload tools", "toolzaply mission"],
    canonical: `${siteConfig.url}/about`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About Toolzaply",
      url: `${siteConfig.url}/about`,
      mainEntity: {
        "@type": "Organization",
        name: "Toolzaply",
        url: siteConfig.url,
        description: "Provider of free browser-based online productivity and utility tools",
        parentOrganization: {
          "@type": "Organization",
          name: siteConfig.company.name,
          url: siteConfig.company.url,
        },
      },
    },
  },

  privacy: {
    title: "Privacy Policy — Toolzaply",
    description: "Toolzaply's privacy policy. Your files never leave your device — all tools process data locally in your browser. Learn what data we collect and why.",
    keywords: ["privacy policy", "data security", "local processing", "no data collection", "browser tools privacy"],
    canonical: `${siteConfig.url}/privacy`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Privacy Policy — Toolzaply",
      url: `${siteConfig.url}/privacy`,
    },
  },

  terms: {
    title: "Terms of Service — Toolzaply",
    description: "Read Toolzaply's Terms of Service. Learn the rules and guidelines for using our free online tools and website.",
    keywords: ["terms of service", "terms and conditions", "user agreement", "toolzaply terms"],
    canonical: `${siteConfig.url}/terms`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Terms of Service — Toolzaply",
      url: `${siteConfig.url}/terms`,
    },
  },

  contact: {
    title: "Contact Toolzaply — Support, Feedback & Feature Requests",
    description: "Get in touch with Toolzaply for support, bug reports, or feature suggestions. We're here to help improve your experience with our free tools.",
    keywords: ["contact toolzaply", "support", "feedback", "bug report", "feature request"],
    canonical: `${siteConfig.url}/contact`,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: "Contact Toolzaply",
      url: `${siteConfig.url}/contact`,
    },
  },
};

export const getSEOConfig = (toolId: string): SEOConfig => {
  const normalized = toolId.toLowerCase().replace(/_/g, "-");
  if (seoConfigs[normalized]) return seoConfigs[normalized];
  if (normalized === "imagecompressor") return seoConfigs["image-compressor"];
  if (normalized === "wordtopdf") return seoConfigs["word-to-pdf"];
  if (normalized === "imagetopdf") return seoConfigs["image-to-pdf"];
  if (normalized === "pdftools") return seoConfigs["pdf-tools"];
  if (normalized === "qrtools" || normalized === "qr-generator") return seoConfigs["qr-tools"];
  // Falling back to the homepage config silently ships the homepage canonical
  // on a tool page, which tells Google the page is a duplicate of "/". Four
  // tools shipped that way. Make the next typo impossible to miss.
  if (import.meta.env.DEV) {
    console.warn(
      `[seo-config] No entry for "${toolId}" — falling back to the homepage ` +
        `config, which will emit the wrong canonical URL. Add "${normalized}" ` +
        `to seoConfigs or add an alias in getSEOConfig.`,
    );
  }
  return seoConfigs.home;
};

