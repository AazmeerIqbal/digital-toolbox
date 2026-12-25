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
};
