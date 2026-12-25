/**
 * Short answers for a tool page: what it does, how to use it, and its FAQ.
 *
 * The React page, the prerendered HTML and the FAQ structured data all read
 * from here, so what a crawler sees always matches what a visitor sees.
 */
export interface ToolAnswers {
  summary: string;
  stepsTitle: string;
  steps: Array<{ title: string; text: string }>;
  faqs: Array<{ q: string; a: string }>;
}

export const toolAnswers: Record<string, ToolAnswers> = {
  "qr-tools": {
    summary:
      "Turn a link, text or WiFi login into a QR code and download it as a PNG. The codes have no watermark, need no account and never expire, because your content is stored in the code itself. You can also scan QR codes with your camera or from a saved image.",
    stepsTitle: "How to Make a QR Code from a Link or Text",
    steps: [
      {
        title: "Paste your link or text",
        text: "Type or paste a URL, a message, an email address or WiFi details. The code appears as you type.",
      },
      {
        title: "Choose size and error correction",
        text: "Pick 128, 256 or 512 pixels. Medium error correction suits most uses; choose High for print that may get scratched.",
      },
      {
        title: "Download and test",
        text: "Click Download QR Code to save a PNG, then scan it with your phone before you print or share it.",
      },
    ],
    faqs: [
      {
        q: "How do I turn a link into a QR code?",
        a: "Paste the full link, including https://, into the QR Code Generator box. The code appears straight away. Click Download QR Code to save it as a PNG image. There is no watermark and no sign-up.",
      },
      {
        q: "Do these QR codes expire?",
        a: "No. They are static codes: your link or text is stored in the pattern itself, so they do not depend on Toolzaply. A code can still lead nowhere if the page it links to is moved or deleted.",
      },
      {
        q: "Can I change the link after I have made the code?",
        a: "No. The content of a static QR code is fixed, so a new link needs a new code. If you may need to change the destination later, encode an address on your own website and redirect that page.",
      },
      {
        q: "How do I make a WiFi QR code?",
        a: "Click the WiFi template, then replace MyNetwork and MyPassword with your own network name and password. Most current phones offer to join the network when they scan the code.",
      },
      {
        q: "How much can one QR code hold?",
        a: "At the default Medium error correction, up to 2,331 bytes, which is about 2,300 ordinary characters. At Low it is 2,953. Shorter content makes a simpler code that scans more easily.",
      },
      {
        q: "Can I scan a QR code from an image or screenshot?",
        a: "Yes. Click Start Scanner, choose Scan an Image File, and select the picture. You can also allow camera access and point your camera at a code. Both are read in your browser.",
      },
      {
        q: "Can I use the codes commercially, and add colors or a logo?",
        a: "You can use the codes in commercial and printed work at no cost. The generator makes plain black-and-white codes and does not add colors or logos.",
      },
    ],
  },
  "typing-test": {
    summary:
      "Check your typing speed in words per minute (WPM) and your accuracy, free and without an account. The test starts on your first keystroke and lasts 30 seconds by default; you can switch to 15, 60 or 120 seconds, a set number of words, or a quote.",
    stepsTitle: "How to Test Your Typing Speed",
    steps: [
      {
        title: "Pick a mode",
        text: "Time ends when the clock runs out, words ends when you finish the word count, and quote uses a full passage.",
      },
      {
        title: "Set the difficulty",
        text: "Turn on punctuation or numbers for a harder, more realistic test.",
      },
      {
        title: "Start typing",
        text: "The timer starts on your first keystroke and stops when the time or text runs out.",
      },
      {
        title: "Read your result",
        text: "You see net WPM, raw WPM, accuracy, errors and consistency. Press Esc to start again with new words.",
      },
    ],
    faqs: [
      {
        q: "What is a good typing speed?",
        a: "Above about 52 WPM is faster than average. That was the average in a 2018 study of 168,000 volunteers by Aalto University and the University of Cambridge. The fastest people in it reached 120 WPM. Many of the volunteers had taken a typing course, so the average for everyone may be lower.",
      },
      {
        q: "How is WPM calculated?",
        a: "Net WPM is the number of correct characters divided by 5, divided by the minutes taken. Five characters count as one word. For example, 200 correct characters in one minute is 40 WPM. Raw WPM uses every character, including wrong ones.",
      },
      {
        q: "Do mistakes I correct lower my score?",
        a: "Not directly. The test compares your final text with the original, so a mistake you fix is not counted as an error. Going back to fix it still takes time, which lowers your WPM.",
      },
      {
        q: "How long is the typing test?",
        a: "30 seconds by default. You can also choose 15, 60 or 120 seconds, or a test of 10, 25, 50 or 100 words. Longer tests give a steadier result.",
      },
      {
        q: "What is the consistency score?",
        a: "It shows how steady your speed was during the test. 100% means an even pace; a lower score means bursts and pauses.",
      },
      {
        q: "Can I take the test on a phone?",
        a: "Yes, with the on-screen keyboard. Phone and keyboard scores are not comparable, so use a physical keyboard if you want to measure touch typing.",
      },
    ],
  },
  "image-to-pdf": {
    summary:
      "Combine JPG, PNG, WebP, GIF and BMP images into one PDF, free and without an account. Each image gets its own A4 page, in the order you add them. The PDF is made in your browser, so your images are not uploaded.",
    stepsTitle: "How to Convert JPG or Other Images to PDF",
    steps: [
      {
        title: "Add your images",
        text: "Click Choose Images, or drag files onto the box. You can select several at once, up to 10 MB each.",
      },
      {
        title: "Check the order",
        text: "Pages follow the order of the previews. To move an image to the end, remove it and add it again.",
      },
      {
        title: "Convert and download",
        text: "Click Convert to PDF. One PDF with all your images downloads to your device.",
      },
    ],
    faqs: [
      {
        q: "How do I combine several JPG files into one PDF?",
        a: "Click Choose Images, select all the JPG files, then click Convert to PDF. You get a single PDF with one image per page. You can mix JPG, PNG, WebP, GIF and BMP files in the same PDF.",
      },
      {
        q: "Can I change the order of the pages?",
        a: "Not by dragging. Pages follow the order in which you add the images, so add them one at a time if the order matters, or remove an image and add it again to move it to the end.",
      },
      {
        q: "Is there a size limit?",
        a: "Each image can be up to 10 MB. There is no fixed limit on the number of images, but a large batch uses a lot of memory, so split it up if your device slows down.",
      },
      {
        q: "Does converting to PDF reduce image quality?",
        a: "Slightly. Each image is saved inside the PDF as a high-quality JPEG, and the difference is hard to see at normal size. Images above 16 megapixels are scaled down to that size. Keep your originals if you need them unchanged.",
      },
      {
        q: "What page size does the PDF use?",
        a: "Every page is A4 in portrait, with a 1 cm margin. Each image is centered and made as large as fits without cropping. A landscape photo therefore leaves empty space above and below; rotate it first if you want it to fill the page.",
      },
      {
        q: "Can I convert iPhone HEIC photos?",
        a: "Not directly. Save or export the photo as a JPG first. To make an iPhone take JPG photos from now on, open Settings, Camera, Formats and choose Most Compatible.",
      },
      {
        q: "Are my images uploaded?",
        a: "No. The PDF is made by your own browser, and the images stay on your device.",
      },
    ],
  },
  "unit-converter": {
    summary:
      "Convert length, weight, temperature, volume, area, speed, data size and time between metric and US or imperial units. Choose a category, type a number and pick two units; the result appears as you type.",
    stepsTitle: "How to Convert Units",
    steps: [
      {
        title: "Choose a category",
        text: "Pick length, weight, temperature, volume, area, speed, data or time.",
      },
      {
        title: "Enter your number",
        text: "Type it in the Value box. Decimals are fine.",
      },
      {
        title: "Pick the two units",
        text: "Select what you have under From and what you want under To. The result appears at once, and Swap units reverses it.",
      },
    ],
    faqs: [
      {
        q: "How many feet are in a meter?",
        a: "1 meter is about 3.28084 feet. A foot is exactly 0.3048 meters, so divide meters by 0.3048 to get feet.",
      },
      {
        q: "How do I convert kilograms to pounds?",
        a: "Multiply kilograms by 2.20462. For example, 70 kg is about 154.32 lb. For a quick estimate, double the kilograms and add 10%.",
      },
      {
        q: "How do I convert Celsius to Fahrenheit?",
        a: "Multiply by 9/5, then add 32. For example, 25 °C is 77 °F. To go the other way, subtract 32, then multiply by 5/9.",
      },
      {
        q: "How many kilometers are in a mile?",
        a: "1 mile is exactly 1.609344 kilometers. 1 kilometer is about 0.621371 miles.",
      },
      {
        q: "Is a US gallon the same as a UK gallon?",
        a: "No. A US gallon is about 3.785 liters and a UK (imperial) gallon is about 4.546 liters, roughly 20% more. The converter lists both. Its cups, pints and fluid ounces are US sizes.",
      },
      {
        q: "What is the difference between GB and GiB?",
        a: "1 GB is 1,000,000,000 bytes and 1 GiB is 1,073,741,824 bytes. Windows counts in GiB but labels it GB, which is why a 500 GB drive shows as about 466 GB.",
      },
      {
        q: "How accurate are the results?",
        a: "Results are shown to 10 significant digits, using the exact definitions of units such as the inch, pound and US gallon. A year is counted as 365.25 days.",
      },
    ],
  },
  "resume-builder": {
    summary:
      "Make a resume online and download it as a PDF, free, with no account and no watermark. Choose from three templates and seven colors, or download a plain ATS version for online applications. Your details stay in your browser.",
    stepsTitle: "How to Make a Resume",
    steps: [
      {
        title: "Choose a template and color",
        text: "Modern has a sidebar, Classic is centered and Minimal uses a timeline.",
      },
      {
        title: "Fill in your details",
        text: "Work through Personal, Experience, Education, Skills and Extras. Put each achievement on its own line to get bullet points.",
      },
      {
        title: "Check the preview",
        text: "The A4 preview updates as you type, and your work is saved in this browser.",
      },
      {
        title: "Download the right PDF",
        text: "Use Download PDF for the designed version, or Download ATS version when you upload it to a job site.",
      },
    ],
    faqs: [
      {
        q: "Is the resume builder really free?",
        a: "Yes. You can fill in, preview and download your resume without paying or signing up, and there is no watermark. The site is paid for by ads.",
      },
      {
        q: "Which download should I send to an online application?",
        a: "The ATS version. It contains real text under standard headings, which application software can read. The designed templates are saved as a picture, so software finds no text in them. Use those for printing or for emailing a person.",
      },
      {
        q: "Can I save my resume and edit it later?",
        a: "Yes. Your text is saved in this browser as you type and is there when you come back on the same device. The template and color go back to the default, so choose them again. Clearing your browser data deletes the resume.",
      },
      {
        q: "Is it safe on a shared computer?",
        a: "Your details are not uploaded, but they stay in the browser after you leave. On a shared computer, click Clear resume when you have finished.",
      },
      {
        q: "Does it work in every language?",
        a: "The designed templates show any language your device can display. The ATS version covers only Western European letters. For Polish, Turkish, Cyrillic, Arabic, Urdu or Chinese text, make your resume in Word or Google Docs and export a PDF from there.",
      },
      {
        q: "Can I download a Word file?",
        a: "No, only PDF. If an employer asks for a .docx file, use Word or Google Docs.",
      },
    ],
  },
  "pdf-tools": {
    summary:
      "Merge, split, rotate and compress PDFs, or pull out their text and pictures, free and without an account. Files are processed in your browser and are not uploaded. Each PDF can be up to 50 MB.",
    stepsTitle: "How to Merge PDF Files",
    steps: [
      {
        title: "Select Merge PDFs",
        text: "It is the first of the six tools. The others are Split, Rotate, Compress, Extract Text and Extract Images.",
      },
      {
        title: "Add your files in order",
        text: "Choose or drop two or more PDFs. They are joined in the order shown in the list, so add the first one first.",
      },
      {
        title: "Merge and check",
        text: "Click Merge PDFs to download merged.pdf, then open it and check the pages.",
      },
    ],
    faqs: [
      {
        q: "How do I change the order of the files I am merging?",
        a: "Files are joined in the order they appear in the list. The list cannot be rearranged, so remove a file and add it again to move it to the end.",
      },
      {
        q: "How do I split a PDF?",
        a: "Select Split PDF, add one file and enter the pages you want, such as 1-3, 5, 7-9. Leave the box empty for every page. Each page is saved as its own PDF. To get one PDF with several pages, merge those files afterwards.",
      },
      {
        q: "Why did my PDF hardly get smaller?",
        a: "Compress packs the file's internal structure and does not touch the pictures. In our test a 20-page text PDF shrank by 46%, while a PDF of two photos shrank by 0.03%. For photo PDFs, compress the images first and build a new PDF from them.",
      },
      {
        q: "Will merging keep form fields and bookmarks?",
        a: "No. Merging copies the pages but not form fields or bookmarks. Print a filled-in form to PDF before you merge it.",
      },
      {
        q: "Why is no text found in my PDF?",
        a: "It is probably a scan, which is a picture of a page. Extract Text reads only real, selectable text and does not include OCR.",
      },
      {
        q: "Can I use a password-protected PDF?",
        a: "No. If you know the password, open the file in your PDF reader, print it to a new PDF and use that copy.",
      },
    ],
  },
  "word-to-pdf": {
    summary:
      "Convert a Word .docx file to PDF, free and without an account. You see every page before you download, and your document is not uploaded. The pages are saved as images, so the text in the PDF cannot be selected or searched.",
    stepsTitle: "How to Convert Word to PDF",
    steps: [
      {
        title: "Add your document",
        text: "Choose or drop a .docx file of up to 50 MB.",
      },
      {
        title: "Check the preview",
        text: "Look at the page breaks, tables and pictures. The PDF will have the same pages.",
      },
      {
        title: "Download the PDF",
        text: "Click Download PDF. Long documents take a little longer, because each page is drawn in turn.",
      },
    ],
    faqs: [
      {
        q: "Can I select or search the text in the PDF?",
        a: "No. Each page is saved as a picture, so text cannot be selected, searched or read by a screen reader, and links do not work. If you need that, use File, Save As, PDF in Word or File, Download, PDF in Google Docs.",
      },
      {
        q: "Should I use it for a resume?",
        a: "Not for online applications, because hiring software cannot read text in a picture. Export the PDF from Word or Google Docs, or use the ATS version in our Resume Builder.",
      },
      {
        q: "Will the page breaks match Word?",
        a: "Usually closely, but not always. Browsers space lines a little differently from Word, and a missing font is replaced by another. Insert a page break in Word wherever a new page matters, then check the preview.",
      },
      {
        q: "Can I convert an old .doc file?",
        a: "Not directly. Open it in Word, Google Docs or LibreOffice, save it as .docx and convert that.",
      },
      {
        q: "What may not convert correctly?",
        a: "SmartArt, charts, WordArt and complex text boxes may be missing or look different. Footnotes are placed at the end of their section, and table heading rows are not repeated on each page.",
      },
      {
        q: "Is my document uploaded?",
        a: "No. It is converted in your browser, on your own device.",
      },
    ],
  },
  "color-tools": {
    summary:
      "Convert colors between HEX, RGB, HSL and CMYK, check text contrast, and build a palette from any color. Pick a color or type its value, then click to copy the result. Free, with no account.",
    stepsTitle: "How to Convert RGB to HEX",
    steps: [
      {
        title: "Type your color",
        text: "Enter a value such as rgb(255, 99, 72) in the box, or use the color picker.",
      },
      {
        title: "Copy the format you need",
        text: "HEX, RGB, HSL and CMYK appear together, each with a copy button.",
      },
      {
        title: "Check contrast or build a palette",
        text: "Set a background to see whether text passes WCAG, or choose a palette type to get matching colors.",
      },
    ],
    faqs: [
      {
        q: "How do I convert RGB to HEX?",
        a: "Write each of the three numbers as a two-digit hexadecimal number and join them after a #. For example, rgb(255, 99, 72) is #ff6348, because 255 is ff, 99 is 63 and 72 is 48. Type the RGB value above to do it automatically.",
      },
      {
        q: "How do I convert HEX to RGB?",
        a: "Split the code into three pairs and convert each from hexadecimal. #3b82f6 becomes 3b, 82 and f6, which is rgb(59, 130, 246).",
      },
      {
        q: "What contrast ratio does text need?",
        a: "WCAG level AA asks for at least 4.5:1 for normal text and 3:1 for large text. Level AAA asks for 7:1 and 4.5:1. Large means at least 24 pixels, or about 18.7 pixels in bold.",
      },
      {
        q: "Can I use the CMYK values for printing?",
        a: "Only as a starting point. They are calculated from RGB without a color profile, and the printed result depends on the printer, ink and paper. Ask your printer for the values to use.",
      },
      {
        q: "Which palettes can I make?",
        a: "Complementary, analogous, triadic, split complementary, tetradic and monochromatic. Each has five colors and starts from the color you picked.",
      },
      {
        q: "What does the TW button on a gradient copy?",
        a: "Tailwind CSS classes, such as bg-gradient-to-r from-[#ef4444] to-[#f59e0b]. The CSS button copies a standard linear-gradient value.",
      },
    ],
  },
  "fake-data-generator": {
    summary:
      "Generate up to 100 fake people, addresses, contacts or products for testing, and save them as JSON or CSV. Emails use reserved example domains and phone numbers use 555-01xx, so test messages cannot reach a real person.",
    stepsTitle: "How to Generate Test Data",
    steps: [
      {
        title: "Choose a data type",
        text: "Pick Person, Address, Contact, Product JSON or Lorem Ipsum.",
      },
      {
        title: "Set the number of items",
        text: "Enter 1 to 100. Add a seed if you want to get the same data again.",
      },
      {
        title: "Generate and save",
        text: "Click Generate Data, then copy the result or download it as .json or .csv.",
      },
    ],
    faqs: [
      {
        q: "Are the names and addresses real?",
        a: "They are put together at random from word lists. A name or street can match a real one by chance, but the record does not describe a real person. Emails end in example.com, example.net or example.org, which are reserved and have no mailboxes.",
      },
      {
        q: "How do I get the same data again?",
        a: "Use a seed. Each result shows the seed that made it. Enter that number with the same data type and number of items, and you get the same data, including the dates.",
      },
      {
        q: "Can I generate more than 100 records?",
        a: "Not in one go. Generate several batches with different seeds, or use the open-source Faker library, which this tool is built on, in your own code.",
      },
      {
        q: "Do the city, state and ZIP code match?",
        a: "No. Each is chosen separately, so a ZIP code can belong to another state, and coordinates can be anywhere in the world. Do not use them to test address checking or maps.",
      },
      {
        q: "Can I use the data in a commercial project?",
        a: "Yes. It is made up, and we place no limits on how you use it.",
      },
      {
        q: "Can it create names from other countries?",
        a: "No. Names and addresses are in US English. For other languages, use the Faker library with the locale you need.",
      },
    ],
  },
};
