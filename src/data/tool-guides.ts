export interface ToolGuideSection {
  heading: string;
  paragraphs: string[];
}

export interface ToolGuideData {
  headline: string;
  intro: string;
  sections: ToolGuideSection[];
  tips: string[];
  mistakes: string[];
}

export const toolGuides: Record<string, ToolGuideData> = {

  "word-to-pdf": {
    headline: "The Complete Guide to Converting Word Documents to PDF",
    intro: "Converting a Word document to PDF is one of the most common document tasks in professional and academic life. Yet despite how routine it sounds, doing it correctly — preserving formatting, ensuring compatibility, and protecting your content — requires understanding what actually happens during conversion. This guide covers everything from the technical differences between .docx and PDF to practical tips for perfect output every time.",
    sections: [
      {
        heading: "Why PDF Is the Universal Standard for Sharing Documents",
        paragraphs: [
          "PDF — Portable Document Format — was invented by Adobe in 1993 with a specific goal: create a document format that looks exactly the same regardless of which computer, operating system, or software opens it. Before PDF existed, sharing documents electronically was a nightmare. A Word document formatted on a Windows machine with Arial fonts would look completely different when opened on a Mac with different fonts installed. Page breaks would shift, tables would collapse, and carefully laid-out resumes would turn into jumbled messes.",
          "PDF solved this by essentially 'printing' the document into a fixed format. Text, images and layout are stored in the file, usually along with the fonts. The reader's computer doesn't need the same fonts or software; it just needs any PDF reader, which is available free on every platform. This is why PDFs became the standard for resumes, legal contracts, academic papers, and any document where appearance matters.",
          "A Word .docx file, by contrast, is a living document. It stores text with formatting instructions, but the actual visual rendering depends on the software and fonts available on the computer reading it. This flexibility is great for editing, but terrible for sharing. Converting to PDF locks in the appearance permanently, which is exactly what you want when sharing documents professionally."
        ]
      },
      {
        heading: "Understanding .docx vs. .doc: Which Format Can Be Converted?",
        paragraphs: [
          "Microsoft Word has used two fundamentally different file formats over its history. The older .doc format (used through Word 2003) is a binary format — a complex structure built around older versions of Word. The newer .docx format (introduced with Word 2007) is actually a ZIP archive containing XML files, images, and other assets. This open structure is why browser-based converters can support .docx but not .doc.",
          "If you have an old .doc file, the solution is straightforward: open it in Microsoft Word, Google Docs, or LibreOffice and save it as .docx. In Word, use File → Save As → Word Document (.docx). In Google Docs, upload the .doc file and it will automatically convert; then download it as .docx. This two-step process takes less than a minute and makes the file compatible with modern converters.",
          "It's worth noting that .docx files from newer versions of Word (2016, 2019, Microsoft 365) are structurally identical to those from Word 2007. The format has been stable for nearly two decades, which is why browser-based tools can reliably support it."
        ]
      },
      {
        heading: "What Gets Preserved (and What Doesn't) in Browser Conversion",
        paragraphs: [
          "This converter draws each page of your document in the browser, then saves each page as a high-resolution image inside the PDF. Fonts, colors, tables, headers, footers and pictures keep their place, and the PDF page matches the size and direction set in Word, so US Letter and landscape pages stay that way.",
          "The trade-off is that the text in the PDF cannot be selected, searched, copied or read aloud by a screen reader, and links cannot be clicked. That is fine for printing or for sending something to be looked at. If the recipient needs to search the document, or you are uploading a resume to a job site, use File → Save As → PDF in Word, or File → Download → PDF in Google Docs.",
          "Some Word-specific features are also hard to draw in a browser. SmartArt diagrams, which are Word's proprietary flowchart/diagram feature, may not render correctly. Embedded charts from Excel are similarly complex. Word Art — the styled text effects — may fall back to plain text. Text boxes may move. Footnotes are placed at the end of their section instead of at the foot of each page, and a table's heading row is not repeated when the table runs onto another page.",
          "For documents with heavy use of these advanced features, server-based converters (which run a full copy of LibreOffice) or desktop software like Adobe Acrobat produce better results. For letters, reports and forms, check the preview: what you see there is what the PDF will contain."
        ]
      },
      {
        heading: "When and Why to Convert Word to PDF",
        paragraphs: [
          "The most common reason to convert Word to PDF is ensuring your document looks exactly as intended on the recipient's computer. If you send a recruiter your resume as a .docx file, there's a real risk it will look different on their machine — especially if they're using a different version of Word, Google Docs, or LibreOffice. A PDF looks the same on both. For a resume, export it from Word or Google Docs so that hiring software can read the text.",
          "PDF also provides a degree of content protection. While PDF files can be copied from, they're not as easily edited as Word files. For contracts, invoices, certificates, and official documents, PDF signals finality — this document is complete and not meant for further editing. Some organizations require PDF submissions specifically because they want an uneditable record.",
          "PDF is also the usual format for electronic signatures. Services such as Adobe Acrobat Sign and DocuSign accept it, so converting first is a sensible step when a document has to be signed.",
          "Many universities and journals ask for papers and theses as PDFs, because the layout stays fixed. Check whether they need searchable text. If they do, export the PDF from your word processor."
        ]
      },
      {
        heading: "Getting the Best Quality Output",
        paragraphs: [
          "The converter uses the fonts installed on your device. If a document uses a font you do not have, the browser substitutes another one, and line and page breaks can move. Opening the preview on the computer where the document was written gives the closest match.",
          "Page breaks deserve a second look. The converter fills each page to the size set in Word, then carries on to the next, splitting long paragraphs between lines and tables between rows. Browsers lay out text slightly differently from Word, so a paragraph that just fits at the bottom of a page in Word may not fit here. Insert a page break in Word where a new page matters, instead of pressing Enter until the text moves down.",
          "Pages are drawn at about 190 dots per inch and saved as high-quality JPEG images. That is clear on screen and for everyday printing. For professional print work, export the PDF from Word instead."
        ]
      }
    ],
    tips: [
      "Always preview the converted document before downloading the PDF — this lets you spot any formatting issues before sharing",
      "Convert on the computer where the document was written, so the same fonts are available",
      "If your file is a .doc (old format), open it in Google Docs first and download as .docx — conversion will then work perfectly",
      "For documents with complex layouts, or when the text must stay searchable, use the PDF export in Word or Google Docs",
      "Use common fonts such as Arial or Times New Roman, so the browser does not have to substitute another one"
    ],
    mistakes: [
      "Sending .docx files when the recipient might not have Word — always convert to PDF when sharing final documents",
      "Using this kind of PDF for a job application — the text is part of a picture, so hiring software cannot read it",
      "Uploading sensitive documents to unknown online converters that store files on their servers — use browser-based tools that process locally",
      "Trying to convert .doc files directly — these old binary format files require an extra conversion step to .docx first",
      "Not checking the preview — what looks perfect in Word sometimes needs a tweak after conversion, and reviewing before download saves confusion"
    ]
  },


  "imagecompressor": {
    headline: "Image Compression Guide: Formats, Quality and File Size",
    intro: "Large pictures make web pages slow and emails bounce. Most photos can be made much smaller with little visible change, if you choose the right format and setting. This guide uses results we measured with the same browser encoder as this tool.",
    sections: [
      {
        heading: "How Compression Works",
        paragraphs: [
          "Lossless compression stores the same picture in less space, and every pixel comes back exactly. PNG works this way.",
          "Lossy compression throws away detail that people are unlikely to notice. JPEG works this way, and WebP can use either method. The removed detail cannot be recovered, and each new lossy save starts from an already reduced copy.",
          "JPEG removes mostly fine detail, because eyes are less sensitive to it than to broad shapes and brightness. That suits photos. Around sharp edges, such as text, it leaves faint smudges."
        ]
      },
      {
        heading: "Choosing a Format",
        paragraphs: [
          "Photos: use JPEG or WebP. In Google's own study, WebP files were 25 to 34% smaller than JPEGs of the same measured quality. Current versions of Chrome, Edge, Firefox and Safari all show WebP, but some older programs cannot open it.",
          "Screenshots, diagrams and text: use PNG or WebP. In our test, a screenshot saved as a JPEG at 90% came out larger than the original PNG, and less faithful to it.",
          "Logos and icons: use SVG if you have it, because it stays sharp at any size. Otherwise use PNG or WebP, which both support transparency. JPEG does not.",
          "This tool chooses the format for you. JPEG stays JPEG, WebP stays WebP, a PNG with transparency becomes WebP, and any other PNG becomes JPEG. For that reason it is not a good choice for screenshots you want to keep as PNG."
        ]
      },
      {
        heading: "Choosing a Quality Setting",
        paragraphs: [
          "Quality is a setting, not a percentage of the original picture. We saved one detailed 1.6 MB photo as a JPEG at several settings. At 90% it was 579 KB, at 80% it was 373 KB, at 70% it was 298 KB and at 50% it was 226 KB.",
          "Most of the saving came by 80%. Below that, each step removed more detail for less benefit. Start at 80%, look at the result at normal size, and try 70% if you cannot see a difference. Our article on JPEG and WebP has the full table."
        ]
      },
      {
        heading: "Why Pixel Size Matters More",
        paragraphs: [
          "A picture 4,000 pixels wide shown in a space 800 pixels wide is mostly wasted. In our test, halving the width and height of the photo saved more than dropping the quality from 80% to 30%.",
          "This tool has no resize control, so resize first in your phone's photo editor, Paint or Preview. For a website, about twice the displayed width is enough for sharp screens.",
          "Smaller pictures help pages load faster, and Google uses loading speed as one of many ranking signals. It will not make up for a page that does not answer the question."
        ]
      }
    ],
    tips: [
      "Resize first, then compress once.",
      "Always work from the original picture, not from a copy that was already compressed.",
      "Look at faces, skies and text at full size before you download. Problems show there first.",
      "Check the upload limit of the site or email service, and stop when the file is small enough."
    ],
    mistakes: [
      "Compressing the same file again and again. Each pass removes more detail.",
      "Saving photos as PNG for a website. The files are usually many times larger than a JPEG.",
      "Turning screenshots into JPEG. Text gets fuzzy, and the file may even grow.",
      "Deleting the original. You cannot get the lost detail back."
    ]
  },

  "image-to-pdf": {
    headline: "The Complete Guide to Converting Images to PDF",
    intro: "Converting images to PDF is a fundamental skill in modern document management. Whether you are consolidating a multi-page scanned form, compiling a professional photography portfolio, or preparing an application package, the PDF format offers portability, consistency, and professionalism that standalone image files cannot match. This guide explains not just how to convert images, but when and why — so you always choose the right approach for your situation.",
    sections: [
      {
        heading: "Why PDF Is the Professional Standard for Documents",
        paragraphs: [
          "The Portable Document Format was created by Adobe in 1993 with a single goal: ensure a document looks identical no matter what device, operating system, or application is used to view it. Before PDF, documents created on a Mac might look completely different when opened on a Windows PC — fonts would substitute, layouts would shift, and images would misalign. PDF solved this by embedding all fonts, images, and layout information directly within the file.",
          "Today, PDF has become the universal format for professional documents. It is the required submission format for most government forms, court filings, academic journals, grant applications, and visa documentation worldwide. When you receive a document as a PDF, you know it will look exactly as intended. When you send one, you can be confident the recipient sees what you meant to send.",
          "For images specifically, converting to PDF adds several important advantages. Multiple images can be organized into a single, ordered document with predictable page numbering. A PDF also opens the same way on a phone, tablet, laptop or desktop. This tool makes a plain PDF; to add a password, title or author, use a PDF editor afterwards."
        ]
      },
      {
        heading: "When to Convert Images to PDF vs. Keeping Them as Images",
        paragraphs: [
          "Not every image should become a PDF. Understanding when to convert — and when not to — saves time and produces better results. Convert to PDF when you need to: share multiple images as a single ordered document; submit an image to a system that requires PDF format (government portals, legal systems, HR departments); archive a document for long-term storage with consistent formatting; or add watermarks, signatures, or annotations to an image.",
          "Keep images in their native format when: the recipient needs to edit the image in photo editing software; the image will be used as a web asset (JPEG, PNG, and WebP serve websites; PDFs do not); the file will be processed by an API or script that expects a specific image format; or you need to maintain the smallest possible file size for bandwidth-constrained sharing.",
          "A common use case that benefits enormously from image-to-PDF conversion is document scanning. Modern smartphone camera apps can scan a multi-page document, but they produce individual image files for each page. Converting these images into a single PDF creates a proper document with sequential pages, consistent margins, and a logical structure."
        ]
      },
      {
        heading: "Preparing Your Images Before Conversion",
        paragraphs: [
          "The quality of your output PDF is almost entirely determined by the quality of your source images. A few minutes of preparation before conversion makes a significant difference. First, sort and rename your image files in the order you want them to appear in the PDF. Most tools add images to the PDF in the order they are selected, and file names are often the easiest way to control order — using numeric prefixes like 01_, 02_, 03_ ensures correct sequencing.",
          "Turn any image that is sideways or upside down before you add it. Every page this tool makes is A4 portrait, so a landscape image is shown across the width with empty space above and below. Similarly, if some images are much higher resolution than others, the final PDF may look inconsistent as some pages appear much sharper than others.",
          "Consider the intended use of the final PDF. For a document that will only be viewed on screen, image resolutions of 96–150 DPI are sufficient and will keep the file size small. For a document intended for professional printing, ensure your source images are at least 300 DPI — anything lower will appear visibly blurry when printed at full size."
        ]
      },
      {
        heading: "File Size and Compression Considerations",
        paragraphs: [
          "A common frustration with image-to-PDF conversion is unexpectedly large output files. A collection of ten high-resolution smartphone photos, each 3–5 MB, can easily produce a 30–50 MB PDF — too large to email and slow to open on most devices. Understanding why this happens and how to control it is essential.",
          "A PDF is about as large as the images inside it. This tool saves each one as a high-quality JPEG, so a heavily compressed photo can come out larger than it went in, while a large PNG photo usually comes out smaller. To make the PDF smaller, reduce the width and height of the images first, for example with the Image Compressor. Fewer pixels make the biggest difference.",
          "For a typical multi-page document PDF intended for screen viewing, aim for 100–200 KB per page. For a document that will also be printed, 300–500 KB per page maintains sufficient quality. These targets require compressing source images appropriately before conversion."
        ]
      }
    ],
    tips: [
      "Name your image files with numeric prefixes (01_photo.jpg, 02_photo.jpg) before selecting them to guarantee correct page order in the PDF.",
      "Compress your images first using an image compressor, then convert to PDF. This gives you full control over output file size.",
      "For scanned documents, scan at 300 DPI for text-heavy pages and 150 DPI for image-heavy pages to balance quality and file size.",
      "If your PDF will be submitted to an official system (government, legal, academic), check whether the system specifies a maximum file size before you begin — and plan your compression accordingly.",
      "For personal photo albums or portfolios, consider using a consistent image ratio (all portrait or all landscape) so every page in the PDF feels intentional and professional."
    ],
    mistakes: [
      "Converting images without sorting them first: images are added in the order you select them, and getting the page order wrong means re-doing the whole conversion.",
      "Using very high resolution source images without compressing first: a 50 MB PDF is impractical to email, upload, or review on mobile.",
      "Leaving a sideways photo of a document as it is: turn it upright first, or the text will be small and hard to read on a portrait page.",
      "Assuming PDF preserves editing capability: once an image is in a PDF, you cannot easily edit individual pixels without specialized software."
    ]
  },

  "pdf-tools": {
    headline: "The Complete Guide to PDF Management: Merge, Split, Compress, and More",
    intro: "PDF files are the backbone of professional document exchange, but they can feel like locked boxes — difficult to modify, split, or reorganize once created. Modern browser-based PDF tools have changed this completely. You can merge PDFs, extract specific pages, compact text-heavy files, and copy out embedded text without installing any software. This guide explains what each operation does to your file.",
    sections: [
      {
        heading: "Understanding the PDF Format",
        paragraphs: [
          "The Portable Document Format is more complex than most people realize. A PDF is not simply a picture of a page — it is a structured container that can hold text (as actual characters, not just pixels), vector graphics, raster images, fonts, form fields, digital signatures, bookmarks, hyperlinks, metadata, and even embedded JavaScript. This richness is what makes PDF so versatile, and also what makes operations like text extraction and compression more nuanced than they first appear.",
          "Inside a PDF, content is organized into objects: page objects, content streams, font objects, and image objects. Each page has a content stream — a sequence of drawing instructions that tell the PDF viewer how to render text and graphics. Text within a content stream is stored as character codes mapped to a font, which is why you can search and select text in most PDFs. Scanned documents, by contrast, store the page as a raster image — a photograph of the page — which means the text is just pixels, not characters, and cannot be searched or selected without OCR processing."
        ]
      },
      {
        heading: "Merging PDFs: When and How",
        paragraphs: [
          "Merging PDFs combines multiple separate files into one continuous document. This is one of the most common PDF operations, particularly useful when you have scanned a multi-page document as individual pages, received separate PDFs from different sources that belong together, need to assemble a complete report from multiple component documents, or want to compile multiple invoices into a single attachment.",
          "When merging PDFs, the order of files matters enormously. This tool joins files in the order shown in the list, and the list cannot be rearranged, so add them in the right order. Renaming files with numbers (01_cover.pdf, 02_chapter.pdf) helps when you select many at once. After merging, always open the output file and verify that page order is correct and that every page rendered properly — some PDFs with non-standard fonts or complex graphics can corrupt when merged with incompatible files.",
          "The merged file is usually about as large as its parts added together. If the merged result is too large, compress it after merging rather than before — compressing individual components and then merging adds unnecessary steps."
        ]
      },
      {
        heading: "Splitting PDFs: Extracting Exactly What You Need",
        paragraphs: [
          "Splitting saves each page you choose as its own PDF. To get one PDF with several pages, split out the pages you need and then merge them. The use cases are varied: taking one section of a large report to share with a colleague who only needs that section, removing the first or last page of a scanned document that contains administrative information not relevant to the recipient, separating a combined billing statement into individual monthly statements, or creating a highlight reel of the most important slides from a long deck.",
          "When specifying pages to extract, you can typically use comma-separated page numbers and ranges. For example, entering '1-3, 7, 12-15' would extract pages 1 through 3, page 7, and pages 12 through 15. This page range notation is standard across most PDF tools and gives you very precise control over what gets extracted. If you need non-consecutive pages, simply list each range or page number separated by commas.",
          "One important consideration: splitting does not delete pages from the original file. The original PDF remains unchanged. If you need to permanently remove pages from a document, you need to split it into the pages you want to keep and then discard the rest — or use a dedicated page deletion feature if your tool supports it."
        ]
      },
      {
        heading: "Compressing PDFs: What Changes and What Doesn't",
        paragraphs: [
          "PDF compression can mean two different things. Some programs shrink the pictures inside the file, which lowers their quality. This tool does not. It uses structural compression, which packs the internal parts of the PDF more tightly and leaves text and pictures exactly as they were.",
          "That makes the result safe but not always dramatic. In our own test, a 20-page text PDF went from 50 KB to 27 KB, while a PDF of two large photos shrank by only 0.03%. Files that were already packed this way will not get smaller, and in that case the tool tells you and keeps your original.",
          "To shrink a PDF made of photos or scans, compress the pictures first with the Image Compressor, then build a new PDF from them with Image to PDF. Form fields and bookmarks stay in place when you compress here, but they can be lost when you merge."
        ]
      }
    ],
    tips: [
      "Compress your PDF after all other operations are complete — merging, splitting, rotating — to avoid having to compress multiple times.",
      "When extracting text from a PDF, be aware that text extraction only works for PDFs with actual text content, not scanned image-PDFs. If your text extraction returns empty results, the PDF is a scanned image.",
      "If a PDF contains a filled-in form, print it to PDF before merging. Merging copies the pages but not the form fields.",
      "Password-protected PDFs cannot be opened here. Open the file in your PDF reader, print it to a new PDF, and use that copy.",
      "If you need to regularly work with the same large PDF, split it into logical sections once and save the splits — it's faster than re-splitting every time you need a specific section."
    ],
    mistakes: [
      "Expecting photo or scan PDFs to shrink much: structural compression does not touch pictures, so compress the images before building the PDF.",
      "Using page numbers from the document's printed numbers vs. the PDF's actual page count: a PDF might start on printed page 5 (because the first four pages are front matter), so 'page 1' in the tool is the actual first page of the file, not page 5.",
      "Assuming text extraction will work on all PDFs: scanned documents are images, not text. Text extraction requires a PDF with embedded character data.",
      "Forgetting to verify the merged output: PDFs from different sources sometimes conflict in font embeddings or color spaces, causing some pages to render incorrectly after merging."
    ]
  },

  "text-converter": {
    headline: "Text Case Explained: Which Style to Use and When",
    intro: "Changing the case of a paragraph by hand is slow, and choosing the wrong style can look careless or, in code, break something. This guide explains the common styles and what a converter cannot decide for you.",
    sections: [
      {
        heading: "Case in Everyday Writing",
        paragraphs: [
          "Sentence case capitalizes the first word and names: How to compress images for the web. It reads like normal writing, which is why many websites and technical documents use it for headings.",
          "Title Case capitalizes the main words: How to Compress Images for the Web. It is common for book titles and formal headings. Style guides agree on the idea but not on the details. Most keep a, an, the and short linking words in lowercase, but they treat longer prepositions such as between differently.",
          "ALL CAPS suits short labels, abbreviations and warnings. In messages it is often read as shouting, and long passages are tiring because words lose their familiar shapes."
        ]
      },
      {
        heading: "Case in Programming",
        paragraphs: [
          "camelCase starts with a small letter and capitalizes each word after it: maxRetryCount. It is the usual choice for variables and functions in JavaScript, Java and Swift. PascalCase capitalizes the first word too: UserProfile. It is widely used for class names, and React needs component names to start with a capital letter.",
          "snake_case joins lowercase words with underscores: max_retry_count. Python uses it for variables and functions, and it is common for database columns. CONSTANT_CASE is the same in capitals, and usually marks a value that should not change.",
          "kebab-case joins words with hyphens: max-retry-count. It is common in web addresses and CSS class names. Most languages do not allow it in variable names, because the hyphen means minus.",
          "Capital letters matter in most languages. In JavaScript, userName and username are two different variables."
        ]
      },
      {
        heading: "What a Converter Gets Wrong",
        paragraphs: [
          "A converter works with letters, not meaning. Once text is in capitals, nothing shows that PARIS was a name and TABLE was not. Sentence case will write both in lowercase.",
          "In mixed text, our Title Case leaves words already in capitals alone, so NASA stays NASA. When the whole text is in capitals, it converts every word, so NASA becomes Nasa. Brand names with unusual capitals, such as iPhone, also need checking.",
          "The code styles split words at capitals, spaces and punctuation, and drop apostrophes. So don't stop becomes dont_stop in snake_case."
        ]
      }
    ],
    tips: [
      "For web addresses, use lowercase kebab-case, such as /summer-sale-2026.",
      "In code, follow the style the project already uses, even if you prefer another.",
      "Use Remove Extra Spaces after copying text from a PDF or an email.",
      "If a teacher, publisher or client names a style guide, check the title against it."
    ],
    mistakes: [
      "Converting a long document and not reading it through. Names and abbreviations are the usual casualties.",
      "Mixing styles in one project, such as userId in one file and user_id in the next.",
      "Renaming a variable in one place only. Change every use, or the code will stop working.",
      "Putting whole paragraphs in capitals for emphasis. Bold one or two words instead."
    ]
  },

  "unit-converter": {
    headline: "The Complete Guide to Unit Conversion: Metric, Imperial, and Everything Between",
    intro: "Unit conversion errors have caused some of history's most dramatic and expensive failures. In 1999, NASA's Mars Climate Orbiter burned up in the Martian atmosphere because one engineering team sent thruster data in pound-force seconds while another team expected Newton-seconds — a simple unit mismatch destroyed a $327 million spacecraft. In 1983, Air Canada Flight 143 ran out of fuel mid-flight because ground crew calculated fuel in pounds instead of kilograms. Understanding unit systems and converting accurately between them is not just a mathematical exercise — it is a critical professional skill.",
    sections: [
      {
        heading: "The Metric System: Why Most of the World Chose It",
        paragraphs: [
          "The International System of Units (SI), commonly called the metric system, is used by every country in the world for scientific measurement and by the vast majority of countries for everyday life. The United States is the main exception: people there still use miles, pounds and Fahrenheit every day, although science and medicine use metric units.",
          "The metric system's defining characteristic is its base-10 structure. Every unit is related to every other unit by a power of 10, and a consistent set of prefixes (kilo-, centi-, milli-, mega-, etc.) apply across all measurement types. This means that converting within the metric system is always just a matter of moving a decimal point — 1 kilometer is exactly 1,000 meters, 1 kilogram is exactly 1,000 grams, 1 centimeter is exactly 0.01 meters.",
          "This elegant consistency makes metric calculations dramatically easier than Imperial calculations. Converting 2.5 kilometers to meters takes a fraction of a second (2,500 meters). The equivalent Imperial conversion — 1.55 miles to feet — requires multiplying by 5,280, a number that has no logical relationship to any other conversion factor. The cognitive overhead of memorizing arbitrary Imperial conversion factors is why scientists worldwide, regardless of their home country, use metric units exclusively."
        ]
      },
      {
        heading: "The Imperial System: History and Current Use",
        paragraphs: [
          "The Imperial system evolved organically over centuries, with units derived from practical measurements that varied by region and purpose. The foot was literally the length of a human foot. The acre was the amount of land a yoke of oxen could plow in one day. The gallon originated as the volume of eight pounds of wheat. These human-scale origins made the units intuitive for their original purposes, but their arbitrary relationships to each other — 12 inches in a foot, 3 feet in a yard, 1,760 yards in a mile, 8 pints in a gallon — create significant mental overhead.",
          "Today, the Imperial system (or its American variant, US Customary units) is primarily used in the United States for everyday measurements: height in feet and inches, weight in pounds, distance in miles, temperature in Fahrenheit, and cooking volumes in cups and tablespoons. The UK officially uses metric but retains Imperial for road distances (miles) and some everyday contexts (pints at pubs, pounds and ounces in informal use). Understanding both systems is essential for anyone working internationally."
        ]
      },
      {
        heading: "The Most Important Conversions to Know",
        paragraphs: [
          "For length, the key anchor point is that 1 inch equals exactly 2.54 centimeters — this is the legal definition and an exact value, not an approximation. From this, you can derive everything else: 1 foot = 30.48 cm, 1 yard = 91.44 cm, 1 mile = 1.60934 km. For quick mental estimates, remember that a mile is roughly 1.6 kilometers, and a kilometer is roughly 0.6 miles.",
          "For weight, 1 kilogram equals approximately 2.205 pounds. A useful mental shortcut: to convert kilograms to pounds, multiply by 2 and add 10% (a 70 kg person weighs about 154 lbs: 70 × 2 = 140, plus 10% = 14, total 154). For cooking, 1 ounce equals 28.35 grams — often rounded to 28 for quick calculations.",
          "Temperature conversions are the most mathematically complex because they involve an offset in addition to scaling. To convert Celsius to Fahrenheit: multiply by 9/5 and add 32. To convert Fahrenheit to Celsius: subtract 32 and multiply by 5/9. Key reference points to memorize: 0°C = 32°F (water freezes), 20°C = 68°F (comfortable room temperature), 37°C = 98.6°F (human body temperature), 100°C = 212°F (water boils at sea level)."
        ]
      },
      {
        heading: "Volume, Area, and Speed Conversions",
        paragraphs: [
          "Volume conversions are complicated by the fact that the US and UK define some units differently. A US gallon is 3.785 liters, while a UK (Imperial) gallon is 4.546 liters — a difference of about 20%. A US pint is 473 mL, while a UK pint is 568 mL. This discrepancy has caused real confusion in recipes, fuel calculations, and industrial applications.",
          "For area, note that conversion factors are squared relative to linear conversions. Since 1 foot = 0.3048 meters, 1 square foot = 0.3048² = 0.0929 square meters. The acre (US) is 43,560 square feet or 4,047 square meters or 0.4047 hectares. For speed, 1 mile per hour = 1.609 km/h; 100 km/h (a common speed limit) ≈ 62.1 mph."
        ]
      }
    ],
    tips: [
      "For quick mental metric-to-Imperial estimates: km × 0.6 ≈ miles, kg × 2.2 ≈ pounds, liters × 0.26 ≈ US gallons.",
      "When cooking from international recipes, check whether the recipe uses US cups (about 237 mL) or metric cups (250 mL). The difference is about 6%, which can matter in baking.",
      "For international business, always specify the unit system explicitly in written communications and contracts. Never assume the other party uses the same system.",
      "Scientific calculations should always use SI units unless specifically required otherwise. Convert to SI first, calculate, then convert back — this prevents compounding errors from converting mid-calculation.",
      "Temperature matters for travel more than you might think: 30°C (86°F) is very hot, 20°C (68°F) is comfortable, 10°C (50°F) requires a jacket."
    ],
    mistakes: [
      "Confusing US and UK definitions of gallon, pint, and fluid ounce — these are NOT the same values despite having the same names.",
      "Using approximate conversion factors for precision work: 1 inch ≈ 2.5 cm is fine for estimates, but use 2.54 exactly for engineering or manufacturing.",
      "Forgetting that area and volume conversions use squared and cubed conversion factors: you cannot use the linear conversion factor directly for area or volume.",
      "Assuming Celsius and Fahrenheit are related by a simple multiplication: they share no common zero point, so the offset (+32 / -32) is always necessary in addition to the scale factor."
    ]
  },

  "qr-tools": {
    headline: "The Complete Guide to QR Codes: Generation, Scanning, and Real-World Use",
    intro: "QR codes have undergone a remarkable evolution from a niche industrial tracking technology to a ubiquitous part of everyday life. In 1994, Masahiro Hara invented the QR code at Denso Wave — a Toyota subsidiary — to solve a specific manufacturing problem: standard barcodes could only store about 20 characters, far too little to track complex automotive parts through production. The QR code's two-dimensional design increased capacity by several thousand percent while maintaining fast, reliable scanning. Today, QR codes appear on restaurant menus, payment terminals, museum exhibits, business cards, event tickets, and public health campaigns worldwide.",
    sections: [
      {
        heading: "How to Create a Scannable QR Code from a Website URL or Link",
        paragraphs: [
          "Creating a scannable QR code from any website URL or link is straightforward with Toolzaply. Simply paste your complete link (e.g., https://yourwebsite.com) into the input field above. The tool immediately renders a high-contrast matrix that can be recognized by iOS Camera, Google Lens, and all Android camera scanners.",
          "To ensure the highest scannability when printing on flyers, business cards, or packaging, keep your URLs as short as possible. Shorter destination links produce cleaner, less dense QR code grids with larger module squares, making them easy to scan even from a distance or under dim lighting conditions.",
          "Once generated, you can download your custom QR code directly as a crisp PNG image. Because the generation runs entirely in your browser using local client-side processing, there are no subscriptions, watermarks or daily limits."
        ]
      },
      {
        heading: "Generating QR Codes from Plain Text, Emails, and WiFi Passwords",
        paragraphs: [
          "Beyond simple website links, QR codes can store plain text notes, email draft triggers (mailto:), SMS templates, and automated WiFi connection strings. When guests scan a WiFi QR code, modern smartphones automatically detect the network SSID and encryption key, prompting the user to connect without typing long, complex passwords.",
          "Plain text QR codes are widely used for inventory tracking, digital business cards (vCard), coupon codes, and event check-in passes. Error correction lets a scanner recover the content when part of the code is scratched or covered: about 15% at the default Medium setting and about 30% at High."
        ]
      },
      {
        heading: "How to Scan QR Codes Online Directly in Your Web Browser",
        paragraphs: [
          "You no longer need to download ad-heavy mobile apps or third-party scanner utilities to read QR codes. Toolzaply includes a scanner that uses your device's camera, or reads a saved picture, inside the browser.",
          "Click Start Scanner in the QR Code Scanner box and allow camera access, or choose Scan an Image File to read a screenshot. The link or text appears below with a copy button, so you can check where a code leads before you open it. The camera picture is processed on your device and is not recorded or uploaded."
        ]
      },
      {
        heading: "Why Client-Side QR Codes Never Expire and Protect Privacy",
        paragraphs: [
          "Some QR code services create 'dynamic' codes. These hold a short link that passes through the service's own servers, so the code depends on that service and can stop working if a trial or subscription ends. Toolzaply makes static codes instead.",
          "A static code holds your actual link or text. Nothing sits in between, so nobody counts the scans and the code itself cannot expire. The trade-off is that you cannot edit it later or see how often it was scanned. If you need either, a dynamic service is the better choice."
        ]
      },
      {
        heading: "How QR Codes Store and Encode Data",
        paragraphs: [
          "A QR code is essentially a two-dimensional barcode — a grid of black and white squares (called modules) that encode information in both horizontal and vertical dimensions. Unlike a traditional barcode that can only be read in one direction, a QR code can be scanned from any angle, even upside down. This is possible because of three finder patterns — the distinctive square spirals in three corners of every QR code — that tell the scanner both where the code is and how it's oriented.",
          "The data itself is stored in the remaining modules using a binary encoding scheme: dark module = 1, light module = 0. Depending on the content type, the code uses one of four encoding modes: Numeric (digits only, most efficient), Alphanumeric (uppercase letters and some symbols), Byte (full ASCII/UTF-8), and Kanji (Japanese characters). A standard QR code can hold up to 7,089 numeric characters or 4,296 alphanumeric characters. More data requires more modules, which creates a larger, denser code.",
          "A critical feature that makes QR codes robust in real-world conditions is Reed-Solomon error correction — the same algorithm used to recover data from scratched CDs. QR codes can be scanned successfully even with up to 30% of their surface damaged, obscured, or decorated (which is why you can put a company logo in the center of a QR code and it still scans). The error correction level trades capacity for resilience: Level L (7% recovery), Level M (15%), Level Q (25%), Level H (30%)."
        ]
      },
      {
        heading: "Real-World Applications Across Industries",
        paragraphs: [
          "In retail and marketing, QR codes bridge the gap between physical and digital. Product packaging links to instructional videos, ingredient databases, sustainability certifications, or promotional offers. Print advertisements link to landing pages, allowing marketers to track campaign effectiveness with URL analytics. Restaurant table tents link to menus that can be updated in real time without reprinting.",
          "In healthcare, QR codes on patient wristbands give medical staff instant access to medication records, allergies, and care plans. Vaccine certificates distributed as QR codes during the COVID-19 pandemic allowed instant verification without sharing underlying personal data — the code could encode a signed cryptographic certificate that could be verified offline. Medication packaging uses QR codes to link to prescribing information and patient support resources.",
          "For payments, QR codes power some of the world's largest payment ecosystems. Alipay and WeChat Pay in China are both built around QR code payments. The user presents a QR code generated on their phone that the merchant scans, or scans a QR code displayed by the merchant. This system works without NFC hardware and functions reliably on older devices, which contributed to its massive adoption."
        ]
      }
    ],
    tips: [
      "Shorten long links before encoding them, ideally with a short page on your own website. A public URL shortener also works, but your code then stops working if that service does.",
      "Add a brief text label below your printed QR code ('Scan to visit website' or 'Scan to connect WiFi') — users are much more likely to scan when expectations are clear.",
      "For business cards, encode your direct portfolio link or website rather than a massive 500-word vCard so the printed code remains clean and easy to scan.",
      "Test your printed QR code under varied lighting conditions before mass printing.",
      "Static QR codes generated here have no expiration date — they will scan indefinitely."
    ],
    mistakes: [
      "Making the printed QR code smaller than 2cm x 2cm for normal handheld reading.",
      "Removing the white quiet zone padding around the code which scanners need to detect boundaries.",
      "Printing a dynamic code from a free trial without checking what happens to it when the trial ends.",
      "Inverting colors to dark backgrounds with light modules without verifying scanner compatibility."
    ]
  },


  "markdown-editor": {
    headline: "Markdown Guide: The Syntax You Need and Where It Works",
    intro: "Markdown is a way to format plain text with a few symbols. John Gruber published it in 2004 so that people could write for the web without typing HTML. Today GitHub, Reddit, Stack Overflow and many note-taking apps use it or something close to it.",
    sections: [
      {
        heading: "Why People Use Markdown",
        paragraphs: [
          "A Markdown file is ordinary text. Any text editor on any computer can open it, and it is readable even before it is formatted. A line starting with # looks like a heading, and a line starting with a hyphen looks like a list item.",
          "Plain text also works well with version control such as Git, which can show exactly which lines changed. A Word .docx file is a compressed package, so the same tools cannot show its changes clearly without extra help.",
          "Markdown is less suited to documents where the layout matters, such as a resume or a brochure. It has no standard way to set fonts, columns or page breaks."
        ]
      },
      {
        heading: "The Symbols You Will Use Most",
        paragraphs: [
          "Headings: put one to six # symbols and a space before the text. One # is the largest. Use the levels in order, because screen readers use them to move around a page.",
          "Emphasis: *one asterisk* gives italic and **two asterisks** give bold.",
          "Links and images: a link is [text](https://example.com). An image is the same with an exclamation mark in front: ![what the picture shows](https://example.com/photo.jpg). The words in brackets are read aloud to people who cannot see the picture.",
          "Lists: start each line with a hyphen, or with 1. for a numbered list. Indent a line to place it under the one above.",
          "Code: put single backticks around a short piece of code. For several lines, put three backticks on the line before and the line after."
        ]
      },
      {
        heading: "Tables, Task Lists and Other Extras",
        paragraphs: [
          "The original Markdown had no tables. GitHub added them, along with task lists and strikethrough, in a version called GitHub Flavored Markdown. This editor supports those features too.",
          "A table needs a row of headings, a row of hyphens and then the data, with a pipe symbol between columns. The hyphens do not have to line up. Colons in the hyphen row set the alignment, so :---: centers a column.",
          "A task list item is - [ ] for open and - [x] for done. In our preview the boxes show the state but cannot be clicked. Change the text to tick one.",
          "Not every website supports these extras. Slack and Discord, for example, use their own smaller sets of symbols. Check the preview on the site where you will publish."
        ]
      }
    ],
    tips: [
      "Leave a blank line before and after headings, lists and code blocks. Some sites need it.",
      "Write a real description for each image, unless it is only decoration.",
      "Put a backslash before a symbol to show it as it is: \\* prints an asterisk.",
      "Download the .md file when you finish. It is your editable copy, and the browser copy can be cleared."
    ],
    mistakes: [
      "Leaving out the space after #. Many sites then show the symbol instead of a heading.",
      "Pressing Enter once and expecting a new paragraph. Leave an empty line between paragraphs.",
      "Skipping heading levels to get a smaller size. The levels describe structure, not appearance.",
      "Relying on the browser copy alone. It is on one device, and clearing browser data removes it."
    ]
  },

  "color-tools": {
    headline: "The Complete Guide to Color Theory and Color Formats for Designers and Developers",
    intro: "Color is simultaneously the most subjective and most scientific aspect of design. The colors you choose for a website, app, or brand communicate tone, evoke emotion, and signal professionalism before a visitor reads a single word. Yet color decisions are often made intuitively, without understanding the underlying mathematics — which leads to palettes that clash, interfaces that are inaccessible, and brands that look different across screens. This guide bridges the gap between color theory and the technical color formats used in web development.",
    sections: [
      {
        heading: "How Digital Color Works: The RGB Model",
        paragraphs: [
          "Computer screens create color by combining red, green, and blue light — the three primary colors of light (as opposed to pigment, which uses red, yellow, and blue as primaries). This is called the RGB color model. Each color channel can have an intensity from 0 (completely off) to 255 (fully on). Combining these three channels at different intensities produces approximately 16.7 million possible colors.",
          "Pure red is rgb(255, 0, 0) — red fully on, green and blue off. Pure white is rgb(255, 255, 255) — all three channels fully on. Pure black is rgb(0, 0, 0) — all channels off. A neutral gray is created when all three channels are equal: rgb(128, 128, 128). Understanding this model helps you predict how colors mix: adding more of a channel moves toward that primary; reducing all channels equally darkens without shifting hue.",
          "The human eye's sensitivity is not uniform across these channels. We are most sensitive to green, less sensitive to red, and least sensitive to blue. This non-uniformity influences how compression algorithms prioritize color data and why green channel errors are more noticeable to viewers than equivalent errors in the blue channel."
        ]
      },
      {
        heading: "Understanding Color Formats: HEX, RGB, and HSL",
        paragraphs: [
          "HEX (hexadecimal) notation represents each color channel as a two-digit hexadecimal number: #RRGGBB. Hexadecimal uses digits 0-9 and letters A-F, giving 16 values per digit — so each two-character pair can represent 16 × 16 = 256 values (0–255), matching the RGB range exactly. #FF0000 is pure red (FF=255 in decimal for red, 00=0 for green, 00=0 for blue). HEX is compact, universally recognized, and the standard for storing and sharing specific color values.",
          "HSL (Hue, Saturation, Lightness) describes color in terms that are easier to reason about than three RGB numbers. Hue is the actual color on the color wheel, expressed in degrees from 0 to 360 (0°=red, 120°=green, 240°=blue). Saturation is how vivid the color is — 100% is a pure, vibrant color, 0% is a neutral gray. Lightness is how light or dark — 0% is black, 100% is white, 50% is the full color. HSL is the most useful format for programmatically generating palettes: to create five shades of a color, keep Hue and Saturation constant and vary Lightness from 20% to 80%.",
          "RGBA and HSLA add a fourth Alpha channel (0 = fully transparent, 1 = fully opaque) to enable semi-transparent colors. rgba(0, 0, 0, 0.5) is a 50% transparent black — commonly used for overlays, shadows, and hover effects. The alpha channel in RGBA is expressed as a decimal (0.0–1.0), not a percentage or 0–255 value."
        ]
      },
      {
        heading: "Color Theory: Building Palettes That Work",
        paragraphs: [
          "A monochromatic palette uses different lightness and saturation values of a single hue. This creates a clean, cohesive, and professional look — using one blue at 20% lightness for the darkest background, 50% for primary elements, and 80% for hover states and highlights. Monochromatic palettes are low risk and widely used in modern minimal design.",
          "Complementary colors sit directly opposite each other on the color wheel — blue and orange, red and green, purple and yellow. High contrast complementary pairings create energy and visual interest, making them ideal for call-to-action elements. A blue background with an orange button draws the eye immediately. However, two fully saturated complementary colors in large areas can feel garish; one is typically used as the dominant color and the other as an accent.",
          "Analogous palettes use 2–4 colors that are adjacent on the color wheel — blue, blue-green, and green for example. Analogous palettes feel natural and harmonious, mimicking the way colors appear in nature (sunsets blend through orange, red, and yellow; forests blend through green, blue-green, and yellow-green). These palettes are harder to misuse than complementary schemes and are a safe choice for most design contexts."
        ]
      },
      {
        heading: "Accessibility and Color Contrast",
        paragraphs: [
          "The Web Content Accessibility Guidelines (WCAG) specify minimum contrast ratios between text and background colors to ensure readability for users with low vision or color blindness. For normal text, the minimum contrast ratio is 4.5:1 (AA standard) or 7:1 (AAA standard). For large text (18pt+ or 14pt bold), the minimum is 3:1. Accessibility laws in many countries refer to these guidelines, especially for government websites, so check the rules that apply to yours.",
          "Approximately 8% of men and 0.5% of women have some form of color vision deficiency, most commonly red-green color blindness. Never use color alone to convey information — always pair it with another indicator like an icon, label, or pattern. Red and green status indicators can look alike to people with red-green color blindness; add a clear text label or icon to distinguish them."
        ]
      }
    ],
    tips: [
      "Use HSL to create consistent tint/shade scales for your design system: pick your brand color, then generate 5-9 shades by varying lightness from 95% (near-white) to 10% (near-black).",
      "For dark mode, don't simply invert your light mode colors — many people find pure white text on pure black (#000000) tiring to read. Use dark gray (~#121212) for backgrounds and slightly off-white (#e8e8e8) for text.",
      "Use the Contrast Checker on this page before finalizing any text/background combination — many visually appealing combinations fail accessibility standards.",
      "When choosing a brand color, test it on both white and dark backgrounds, in small sizes (favicon, social profile picture), and at the opacity levels you'll use for overlays.",
      "The 60-30-10 rule: 60% of your UI should be your dominant neutral color, 30% your secondary color, and 10% your accent color. This ratio creates visual hierarchy without overwhelm."
    ],
    mistakes: [
      "Using color alone to convey meaning: red for errors, green for success, but no icon or text label — inaccessible to colorblind users.",
      "Insufficient contrast between text and background: light gray text on white backgrounds looks sophisticated but fails accessibility standards and is hard to read in bright sunlight.",
      "Choosing complementary colors at full saturation for large areas: fully saturated blue and orange together are visually aggressive and tiring. Use one dominant, one accent.",
      "Assuming colors look the same across screens: colors vary significantly between uncalibrated monitors. Test on multiple displays if color accuracy is critical."
    ]
  },

  "timer-tools": {
    headline: "How to Work with a Timer: Pomodoro, Countdown and Stopwatch",
    intro: "A timer does two simple jobs: it helps you start, and it tells you when to stop. This guide covers the Pomodoro method, other lengths worth trying, and what a timer in a browser can and cannot do.",
    sections: [
      {
        heading: "The Pomodoro Technique",
        paragraphs: [
          "Francesco Cirillo developed the method as a student in the late 1980s and named it after his tomato-shaped kitchen timer. Pomodoro is Italian for tomato.",
          "You pick one task, work on it for 25 minutes, then rest for 5. After four rounds you take a longer break, usually 15 to 30 minutes. Four rounds with their breaks take about two hours.",
          "The short session makes a dull task easier to begin. Knowing that a break is coming also makes it easier to leave messages alone until then."
        ]
      },
      {
        heading: "What the Research Says",
        paragraphs: [
          "There is some evidence that short breaks help. In a University of Illinois study published in 2011, 84 people did a repetitive 50-minute computer task. Those given two brief diversions kept their performance steady, while the others got worse. It was one task in a laboratory, not a normal working day.",
          "There is no proof that 25 minutes is the best length. Studies that compared Pomodoro breaks with breaks people chose for themselves have had mixed results. Treat 25 and 5 as a starting point and change them if they do not suit you. Our article on the Pomodoro Technique goes into the studies in more detail."
        ]
      },
      {
        heading: "Choosing a Different Length",
        paragraphs: [
          "For a task you keep putting off, set the countdown to 10 minutes. The aim is only to begin.",
          "For writing, programming or anything that takes a while to get into, try 45 or 50 minutes followed by a 10-minute break.",
          "In a meeting, set a countdown for each item on the agenda and share your screen so everyone can see it. When it ends, decide together whether to continue or move on.",
          "Use the stopwatch when you want to know how long something takes. People often guess badly, and a week of real numbers makes planning easier."
        ]
      },
      {
        heading: "Timers in a Browser",
        paragraphs: [
          "Browsers slow down pages in background tabs to save power. A simple timer that counts seconds falls behind when that happens. Ours works from the clock, so the time shown is right when you return.",
          "The sound is less certain. It needs the tab open, the device awake and the volume up. If missing the end would matter, for example with cooking or medicine, use a phone alarm or a kitchen timer."
        ]
      }
    ],
    tips: [
      "Write down the task before you press play. Finish the introduction is better than work on the report.",
      "Keep paper nearby. When you remember another job, write it down and carry on.",
      "Stand up during the break and look at something other than a screen.",
      "Mark each finished session on paper. You will soon see how many your usual jobs need."
    ],
    mistakes: [
      "Skipping breaks because the work is going well. Doing so now and then is fine, but doing it all day defeats the purpose.",
      "Opening messages in a 5-minute break. They often take longer than the break.",
      "Starting the timer before choosing a task, then spending the session deciding.",
      "Treating the count as a score. A session on the right task is worth more than four on the wrong one."
    ]
  },

  "resume-builder": {
    headline: "The Complete Guide to Writing a Professional Resume That Gets Interviews",
    intro: "A recruiter's first look at a resume is short. A 2018 eye-tracking study by the job site Ladders put it at 7.4 seconds on average, though the report did not say how many recruiters took part. Resumes with a clear summary at the top, bold job titles and short statements did best in that study; cluttered pages with long sentences and several columns did worst. Put what matters most for the job near the top.",
    sections: [
      {
        heading: "Understanding Your Two Audiences: ATS and Human Recruiters",
        paragraphs: [
          "A modern resume must satisfy two fundamentally different readers: Applicant Tracking Systems (ATS) and human recruiters. An ATS is the software many employers use to collect and search applications. It extracts the text from your resume, and recruiters then search or sort by skills, job titles and other terms. You may read that most resumes are rejected automatically before anyone sees them; we could not find reliable evidence for that. The real risk is simpler: if the software cannot read your file, a search will not find you.",
          "ATS systems have specific weaknesses. They struggle with complex formatting: multi-column layouts often cause text to be read out of order; tables confuse the parser; headers and footers are frequently skipped; text embedded in images is invisible; unusual section names ('My Professional Journey' instead of 'Work Experience') are not recognized. A two-column resume with a sidebar may look good to a person and still come out jumbled as text.",
          "Human recruiters, however, also need to be impressed. When a recruiter opens your resume, they need to quickly find the information they are looking for — your most recent role, your years of experience, your skills, your education — and be compelled by what they find. Clarity, strong accomplishment statements, and professional formatting become paramount at this stage."
        ]
      },
      {
        heading: "Formatting for Maximum ATS Compatibility",
        paragraphs: [
          "Use a single-column layout. Some software reads straight across the page, so text from a sidebar can end up mixed into the main column. The ATS version from this tool uses one column.",
          "Use standard section headings that ATS systems recognize: 'Work Experience' or 'Professional Experience,' 'Education,' 'Skills,' 'Certifications.' Creative alternatives like 'What I've Built' or 'Career Highlights' will not be categorized correctly by most systems.",
          "Submit as a text-based PDF, not an image-based PDF. If you can select words in the PDF, it is text-based; Word and Google Docs both make this kind. An image-based PDF is a picture of the page, with no text for software to read. In this tool, Download ATS version makes a text-based PDF and Download PDF makes an image-based one."
        ]
      },
      {
        heading: "Writing Accomplishment Statements That Stand Out",
        paragraphs: [
          "The most common resume mistake is listing job responsibilities instead of accomplishments. Responsibilities describe what you were supposed to do; accomplishments describe what you actually achieved. 'Responsible for managing social media accounts' is a responsibility. 'Grew Instagram following from 2,000 to 28,000 in 12 months through a strategic content calendar and influencer partnerships, resulting in a 35% increase in website traffic' is an accomplishment.",
          "The most effective accomplishment statements follow the CAR formula: Context, Action, Result. Context provides a brief frame (the situation or challenge). Action describes what you specifically did. Result quantifies the outcome with numbers wherever possible. Numbers are crucial: they give recruiters an immediately graspable sense of the scale of your work and differentiate you from candidates who list the same generic responsibilities.",
          "If you struggle to quantify results, think in terms of: percentage improvements (increased efficiency by 30%), absolute numbers (managed a team of 12, handled 50 client accounts), time savings (reduced processing time from 3 days to 4 hours), money (reduced costs by $40K annually, generated $2M in pipeline), and scope (supported 5 offices across 3 countries)."
        ]
      },
      {
        heading: "Tailoring Your Resume for Each Application",
        paragraphs: [
          "A generic resume sent to hundreds of jobs is far less effective than a tailored resume sent to dozens. The most important tailoring step is keyword matching: read the job description carefully and identify the key skills, technologies, and qualifications listed. Ensure these exact terms appear in your resume — not synonyms, but the exact words used in the job posting. If the job says 'Salesforce CRM' and your resume says 'CRM software,' an ATS may not make the connection.",
          "Your professional summary at the top of the resume should reflect the specific role you are applying for. A single-sentence summary written for a data analyst role (emphasizing statistical analysis and visualization) should be rewritten for a product manager role (emphasizing cross-functional collaboration and roadmap planning) even if your background qualifies you for both. The summary is the first thing both ATS and humans read — it should immediately establish relevance."
        ]
      }
    ],
    tips: [
      "Use the job advert's own words where they are true of you. A recruiter who searches for 'accounts payable' may not find a resume that only says 'invoice processing'.",
      "Keep your resume to one page if you have fewer than 10 years of experience. Two pages is appropriate for 10–20 years. Three pages is appropriate only for senior academics or executives with extensive publications and board positions.",
      "Use a clean, professional font (Calibri, Arial, or Garamond) at 10–12pt for body text and 14–16pt for your name. Decorative or unusual fonts may not render correctly in all PDF viewers.",
      "Include a brief skills section near the top listing your key technical and professional skills — this helps ATS systems find qualifications that might be embedded deep in your experience bullet points.",
      "Update your resume every 6–12 months even if you are not actively job hunting — it is much easier to recall and quantify accomplishments shortly after they happen than a year or two later."
    ],
    mistakes: [
      "Using a creative template with complex formatting: visually impressive to humans but frequently unreadable by ATS systems. Prioritize structure over aesthetics.",
      "Listing responsibilities instead of accomplishments: 'managed projects' tells employers nothing; 'delivered 8 projects on time and under budget over 2 years' tells them your track record.",
      "Including a photo: in the United States, Canada, and UK, including a photo invites unconscious bias and is explicitly discouraged by most employers. In Germany and parts of Europe, the norm is different — know your market.",
      "Using the same resume for every application without tailoring: a resume that uses the terms from the advert is easier to find in a search and easier to match to the job."
    ]
  },

  "fake-data-generator": {
    headline: "The Complete Guide to Fake Data Generation for Developers and Testers",
    intro: "Every software project reaches a moment where the developers need data — realistic, structured, varied data to populate interfaces, test database performance, demonstrate features to clients, or validate business logic. The instinctive but problematic solution is to use real user data from production. This approach introduces legal liability, security risk, and ethical violations that far outweigh the convenience. Synthetic data generation — creating fake data that structurally mirrors real data without containing any real personal information — avoids all three.",
    sections: [
      {
        heading: "Why Real Data in Development Is Dangerous",
        paragraphs: [
          "Copying production data into development and staging environments puts it at risk. These environments are usually less protected than production: they are accessed by more people (including contractors, junior developers, and external testers), they often lack production-grade encryption, they may be backed up to less secure storage, and they are more likely to be misconfigured or temporarily exposed. When production data is copied into such an environment, every security gap in that environment becomes a gap protecting real user data.",
          "The legal consequences are severe. The General Data Protection Regulation (GDPR) in the European Union requires that personal data be processed only for specified, legitimate purposes under appropriate safeguards. Copying production user data to a development environment — where it may be accessed by developers for debugging, logged for analysis, or included in error reports — can breach these requirements. GDPR violations can result in fines up to 4% of global annual revenue or €20 million, whichever is higher. Other privacy laws, such as the California Consumer Privacy Act (CCPA), also limit how personal data may be used.",
          "Beyond compliance, there is a practical security argument. A breach of a development database containing only synthetic data exposes no real user. A breach of a development database containing real names, email addresses, payment information, and health records can lead to notification costs, fines and lost trust. The risk/benefit calculation is straightforward: never use real data where synthetic data will serve."
        ]
      },
      {
        heading: "What Makes Fake Data 'Good'",
        paragraphs: [
          "Good synthetic data is not random strings. A random string in a Name field ('xk3mQ92j') does not reveal format validation bugs, UI truncation issues, or font rendering problems that a realistic name like 'Bartholomew Pennington-Clarke' would expose. Good fake data must be semantically valid: names that look like names, email addresses with valid formats, phone numbers in correct regional formats, dates within plausible ranges, addresses in real geographic formats.",
          "Good fake data is also varied. If all generated users have similar name lengths, you miss UI bugs that appear only with very short names (like 'Xi Li') or very long names (like 'Maximilian von Hohenzollern-Sigmaringen'). If all generated phone numbers follow the same format, you miss validation logic bugs. Random data covers ordinary variety, but add the extreme cases by hand.",
          "Referential integrity is another requirement for database testing. If you generate 1,000 fake users and 500 fake orders, the orders must reference valid user IDs. Generated data that violates foreign key constraints will prevent loading it into a relational database at all. This tool creates separate records and does not link them, so add those references in your own seed script."
        ]
      },
      {
        heading: "Types of Fake Data and Their Uses",
        paragraphs: [
          "Personal information — names, addresses, phone numbers, email addresses, and dates of birth — is the most commonly needed category and the most sensitive to generate correctly. Names should reflect the demographic of the target market (primarily English names for a US-focused product, a mix of international names for a global product). Email addresses should follow the standard username@domain.extension format and use domains reserved for the purpose (example.com, example.net, example.org), as this tool does. Do not make up a domain: test.org, for instance, is a real one.",
          "This tool does not create payment data, which requires particular care. Credit card numbers should use the Luhn algorithm structure so that your validation logic can be tested. The safest choice is the list of test card numbers your payment provider publishes. The card industry's security standard, PCI DSS, does not allow live card numbers to be used for testing in development systems. Generated IBAN numbers, bank account numbers, and routing numbers should follow their respective country's format specifications for testing financial systems.",
          "For development and API testing, structured data types — UUIDs, hashes (SHA-256, MD5), JWT tokens, IP addresses, MAC addresses, and URL formats — need to be generated in exact specification-compliant formats. A UUID that's one character off will fail format validation in strongly-typed systems, defeating the purpose of the test data."
        ]
      }
    ],
    tips: [
      "Use realistic but obviously fake domains for generated email addresses (user@example.com, user@example.org) — these are reserved for documentation and testing, so no message can reach a real person.",
      "For internationalization testing, add names from different regions, which this tool does not create, to expose UI issues with non-ASCII characters (umlauts, accents, Chinese/Japanese/Korean characters, right-to-left scripts).",
      "Enter a fixed number in the Seed box when generating test data that needs to be reproducible across team members and CI/CD runs.",
      "Generate a small, carefully designed dataset for unit tests (where you need to assert specific values) and a large randomly generated dataset for performance and load tests.",
      "Document your test data generation approach — which generator you used, what seed, what parameters — so your team can recreate it and understand it."
    ],
    mistakes: [
      "Using real personal data even 'temporarily' in development: there is no safe version of this. Generate synthetic data from the start.",
      "Generating only happy-path data: test systems need edge cases — very long strings, special characters, empty fields, boundary dates — not just the most common valid cases.",
      "Not cleaning up test data between test runs: accumulated test data in a shared environment makes debugging harder and can cause tests to interfere with each other.",
      "Forgetting that phone number and address formats vary internationally: a US phone number format (555-867-5309) will fail validation in a German phone number field (+49 89 123456)."
    ]
  },

  "age-calculator": {
    headline: "How Age Is Calculated: Months, Leap Days and Legal Ages",
    intro: "Working out an age looks like simple subtraction, but months of different lengths and leap days cause real disagreements. This guide explains the choices behind the answer.",
    sections: [
      {
        heading: "Years, Months and Days",
        paragraphs: [
          "Subtracting the birth year from this year is right only after the birthday. Someone born on 31 December 1990 was still 33 on 30 December 2024, not 34.",
          "Months are harder, because they have 28 to 31 days. This calculator counts full months from the date of birth, then the days left over. When a month is too short to have the birth day, its last day completes the month. So from 31 January to 28 February is one full month in an ordinary year, and 1 March adds a day.",
          "Other calculators may count the leftover days differently and give an answer a day or more apart. The total number of days has no such problem, so use it when two results disagree."
        ]
      },
      {
        heading: "Birthdays on 29 February",
        paragraphs: [
          "People born on 29 February have that date only in leap years, which are usually four years apart. Years such as 1900 and 2100 are not leap years, because a century year must divide by 400.",
          "In other years, some celebrate on 28 February and some on 1 March. The law varies as well. In the UK, a person born on 29 February reaches a new age on 1 March in an ordinary year. In New Zealand it is 28 February.",
          "This calculator uses 28 February, both for the age and for the days until the next birthday. If the law where you live uses 1 March, add a day."
        ]
      },
      {
        heading: "Legal Ages",
        paragraphs: [
          "Laws state not only an age but also when it is reached. In England and Wales, the Family Law Reform Act 1969 sets it at the start of the birthday itself. Older common law counted it as the day before, and some places still treat certain rules that way.",
          "Insurers often use either the age at the last birthday or the age at the nearest birthday. The two can differ by a year, so check which one a form asks for."
        ]
      },
      {
        heading: "Other Ways to Count",
        paragraphs: [
          "For babies, age is usually given in weeks and then months, because a few weeks make a visible difference. For a baby born early, doctors may use a corrected age, counted from the due date. Your doctor or health visitor can tell you which to use.",
          "In family history, watch for calendar changes. Britain moved from the Julian to the Gregorian calendar in 1752 and skipped 11 days, and Russia changed in 1918. A date from before the change may need adjusting before you compare it with a modern one.",
          "Time zones matter too. At any moment it can be two different dates around the world. This calculator uses today's date on your device."
        ]
      }
    ],
    tips: [
      "Check the year after typing it. A wrong digit is the most common mistake.",
      "To compare two people's ages, calculate both and compare the total days.",
      "For an official form, use the date the form names, which may not be today.",
      "For genealogy, note whether each date is Old Style or New Style."
    ],
    mistakes: [
      "Subtracting years without checking whether the birthday has passed.",
      "Dividing total days by 365. Leap days make the answer slightly too high.",
      "Assuming that a 29 February birthday is treated the same way everywhere.",
      "Using any online calculator as proof of age. Only an official document does that."
    ]
  },

  "typing-test": {
    headline: "The Complete Guide to Improving Typing Speed and Accuracy",
    intro: "Typing is the primary interface between human thought and the digital world, yet most people never consciously improve it. In a 2018 study of 168,000 volunteers by Aalto University and the University of Cambridge, people averaged 52 words per minute (WPM), and the fastest reached 120. For developers, writers, and anyone who spends significant time at a keyboard, deliberate improvement in typing speed is one of the highest-return investments in professional productivity.",
    sections: [
      {
        heading: "Understanding WPM, Net WPM, and Accuracy",
        paragraphs: [
          "Words Per Minute (WPM) is the standard metric for typing speed, but the definition of 'word' varies between tests. The most common standard defines one word as five characters (including spaces) — this character-based definition is more consistent than counting actual words because it controls for the length of words in the test passage. Under this standard, typing 'the quick brown fox' (19 characters including spaces = 3.8 words) in one minute would be 3.8 WPM, not 4 WPM.",
          "Gross WPM is the raw speed — total characters typed divided by 5, divided by time in minutes. Net WPM adjusts for errors, and tests do this in different ways. This one counts only correct characters: 400 characters in a minute with 20 wrong is 80 raw WPM and 76 net WPM. Some other tests take off a full word for every error, so the same typing would score lower there. Compare your results only with results from the same test. Professional accuracy standards for administrative and legal work typically require 95% accuracy minimum.",
          "Consistency is a metric measured by some advanced typing tests that tracks how evenly you maintain your speed throughout a test. A typist who bursts to 100 WPM on easy words then slows dramatically on difficult ones has low consistency. High consistency is associated with well-established muscle memory — the mark of a trained touch typist — whereas low consistency suggests the typist is still consciously thinking about individual keystrokes."
        ]
      },
      {
        heading: "Touch Typing: The Foundation of High Speed",
        paragraphs: [
          "Touch typing is the technique of typing without looking at the keyboard, relying entirely on muscle memory to find each key. It is the single most important skill to develop for anyone who wants to type above 60–70 WPM. The physical mechanics of touch typing are straightforward: your left hand covers the keys Q, A, Z (leftmost), W, S, X (second column), E, D, C (third column), and R, F, V plus T, G, B (fourth column, with some overlap). Your right hand covers Y, H, N plus U, J, M (fourth column), I, K (fifth), O, L (sixth), and P, semicolon, slash (seventh).",
          "The home row — the middle row of the keyboard — is the resting position for your fingers. Left hand rests on A, S, D, F. Right hand rests on J, K, L, semicolon. The small bumps on the F and J keys allow you to locate home position without looking. Every keystroke is a movement away from and back to this home position. Your thumbs rest on or hover over the space bar.",
          "The most common mistake made by people learning touch typing is looking at the keyboard for confirmation. Every glance down breaks the visual flow between the source text and the screen, and more importantly, it prevents muscle memory from forming. The finger must locate the key by spatial memory and proprioception alone. This phase — where you know where the key is intellectually but your fingers still hesitate — is frustrating but temporary. Consistent practice for 2–4 weeks typically resolves it for most people."
        ]
      },
      {
        heading: "Building Speed: Practice Strategies",
        paragraphs: [
          "The counterintuitive secret to building typing speed is to practice slowly and accurately. Speed is a byproduct of accuracy — when a keystroke is made with certainty, it is made quickly. When a keystroke is made tentatively (because the correct key is not fully memorized), it is made slowly and often incorrectly. Practice at a pace where you make no more than 2–3 errors per minute, then allow speed to increase naturally as accuracy becomes automatic.",
          "Deliberate practice — focused on your weakest areas rather than your comfortable strengths — is significantly more effective than general typing practice. Identify which specific keys or sequences slow you down. Common problem areas include: the top row numbers and symbols (which many touch typists never fully memorize); uncommon letter combinations (qu, xc, ph, wh); and the reach keys (Q, Z, P, backslash) that require longer finger movements from home position. Drill these weak areas specifically rather than practicing easy text you can already type quickly.",
          "Typing programs that provide randomized, unusual English words (rather than common words) are better for developing mechanical skill because they prevent the 'chunking' effect — the brain begins to see common words like 'the,' 'and,' and 'that' as single units rather than sequences of keystrokes, making their speed less representative of true letter-level accuracy. Programs like TypeRacer and tools in monkeytype style measure real text, which combines chunked common words with unfamiliar sequences."
        ]
      },
      {
        heading: "Ergonomics: Protecting Your Hands While Building Speed",
        paragraphs: [
          "Typing injuries — particularly repetitive strain injuries (RSI) and carpal tunnel syndrome — are real occupational hazards for high-volume typists. The risk increases with speed if it comes at the cost of correct posture and technique. Your wrists should hover slightly above the keyboard surface while typing, not rest on the desk or wrist rest. Resting wrists while actively typing causes extension of the wrist tendons under load, a primary mechanism of RSI.",
          "Keyboard tilt affects wrist angle. Standard keyboards have fold-out legs that raise the back edge, creating positive tilt — this forces the wrists into extension (bent back) during typing, which increases strain. A flat or slightly negative tilt (back edge lower than front) keeps the wrists in a more neutral position. If your keyboard cannot be tilted negatively, a thick wrist rest positioned at the front of the keyboard can help approximate the effect."
        ]
      }
    ],
    tips: [
      "Practice for 15–20 minutes daily rather than for hours once a week — muscle memory is built through frequency, not volume. Consistent daily practice produces dramatically faster improvement.",
      "Use a free typing test at the beginning and end of each week to track progress objectively. Subjective feeling of improvement is unreliable; measured WPM over time tells the real story.",
      "Prioritize accuracy over speed during practice. A 95% accurate 50 WPM typist will reach 70 WPM much faster through consistent practice than a 70% accurate 65 WPM typist who practices bad habits.",
      "Learn keyboard shortcuts for your most-used applications. Reaching for the mouse breaks typing flow and is significantly slower than keyboard shortcuts for common actions. Vim or Emacs navigation keybindings, once learned, eliminate most mouse usage in text editing.",
      "If you feel pain or numbness in your wrists, hands, or forearms, stop typing and consult a doctor before resuming high-volume typing. Early intervention prevents long-term injury."
    ],
    mistakes: [
      "Practicing at maximum speed rather than comfortable accuracy: reinforcing sloppy technique builds a speed ceiling that becomes very hard to break through later.",
      "Practicing only text you find easy: easy text builds comfort, not capability. Unfamiliar words, punctuation-heavy text, and technical terminology are the practice content that improves real-world typing.",
      "Neglecting the number row and symbols: many typists develop strong letter speeds but dramatically slow down when they hit numbers or punctuation. For developers, these characters are particularly important.",
      "Using only one hand to type: some experienced keyboard users develop a hybrid technique with one or two 'anchor' fingers for certain keys. This creates a hard ceiling well below 60 WPM and is very difficult to unlearn."
    ]
  }

};

// Alias for kebab-case ID consistency
toolGuides["image-compressor"] = toolGuides["imagecompressor"];
