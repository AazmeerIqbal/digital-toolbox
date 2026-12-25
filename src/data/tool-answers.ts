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
  "text-converter": {
    summary:
      "Change uppercase to lowercase, or turn text into Title Case, Sentence case, camelCase, snake_case and seven other styles. Paste your text and every version appears at once, ready to copy. Free, with no account.",
    stepsTitle: "How to Change Uppercase to Lowercase",
    steps: [
      {
        title: "Paste your text",
        text: "Type or paste it into the box. The word, character and line counts update as you type.",
      },
      {
        title: "Find the version you need",
        text: "All 12 styles are shown at the same time, so there is nothing to select.",
      },
      {
        title: "Copy it",
        text: "Click Copy next to lowercase, or next to any other style.",
      },
    ],
    faqs: [
      {
        q: "How do I change capital letters to lowercase without retyping?",
        a: "Paste the text into the box and copy the lowercase result. To keep a capital at the start of each sentence, copy Sentence case instead.",
      },
      {
        q: "What is the difference between Title Case and Sentence case?",
        a: "Title Case capitalizes the main words, as in The Lord of the Rings. Sentence case capitalizes only the first word of each sentence, as in The lord of the rings.",
      },
      {
        q: "Does Sentence case keep names and the word I in capitals?",
        a: "No. It cannot tell a name from an ordinary word, so names, acronyms and the word I become lowercase unless they start a sentence. Read the result and put those capitals back.",
      },
      {
        q: "Which small words stay lowercase in Title Case?",
        a: "Short words such as a, the, of and to stay lowercase unless they come first or last. Style guides differ on longer words such as from and with, so check yours if the rules matter.",
      },
      {
        q: "How do I convert camelCase to snake_case?",
        a: "Paste the name, such as userProfileId, and copy the snake_case result: user_profile_id. A new word starts at each capital letter, space or punctuation mark.",
      },
      {
        q: "Does it work with accents and other alphabets?",
        a: "Yes. The writing styles keep accented letters. The code styles, such as snake_case, remove accents from Latin letters, so café becomes cafe. Scripts without capitals, such as Hindi and Arabic, have no upper or lower case to change.",
      },
    ],
  },
  "markdown-editor": {
    summary:
      "Write Markdown on one side and see the formatted page on the other as you type. Tables, task lists and code blocks work. Your text is saved in your browser, and you can download it as .md, .txt or .html. Free, with no login.",
    stepsTitle: "How to Use the Online Markdown Editor",
    steps: [
      {
        title: "Start typing",
        text: "Write or paste Markdown in the editor. The cheat sheet on the page shows the common symbols.",
      },
      {
        title: "Check the preview",
        text: "The formatted version updates as you type.",
      },
      {
        title: "Download a copy",
        text: "Choose .md to keep the Markdown, .txt for plain text, or .html for a web page.",
      },
    ],
    faqs: [
      {
        q: "Is my text saved automatically?",
        a: "Yes, in this browser on this device, shortly after you stop typing. It is not sent to us and does not appear on your other devices. Clearing your browser data deletes it, so download anything important.",
      },
      {
        q: "How do I convert Markdown to HTML?",
        a: "Paste the Markdown and click .html. You get a complete web page with simple styling that opens in any browser.",
      },
      {
        q: "Does it support tables and task lists?",
        a: "Yes. It follows GitHub Flavored Markdown, so tables, task lists, strikethrough, footnotes and fenced code blocks all work. Code is shown without syntax coloring.",
      },
      {
        q: "Can I use HTML tags in my Markdown?",
        a: "No. HTML tags are not run, which keeps pasted text from executing scripts on the page. Use Markdown symbols instead.",
      },
      {
        q: "Can I open an existing .md file?",
        a: "There is no file button. Open the file in any text editor, copy the contents and paste them here.",
      },
      {
        q: "Can I add pictures?",
        a: "Yes, if they are already online. Write ![description](https://address-of-the-picture). You cannot add a picture from your device.",
      },
    ],
  },
  "timer-tools": {
    summary:
      "A Pomodoro timer with 25-minute focus sessions and 5 or 15 minute breaks, plus a countdown and a stopwatch. A sound plays when time is up. Free, with nothing to install, and it keeps correct time in a background tab.",
    stepsTitle: "How to Use the Pomodoro Timer",
    steps: [
      {
        title: "Choose one task and start",
        text: "Leave the timer on Focus and press the play button. It counts down from 25 minutes.",
      },
      {
        title: "Take a short break",
        text: "When you hear the sound, choose Short break and press play for 5 minutes.",
      },
      {
        title: "Repeat",
        text: "After four focus sessions, choose Long break for 15 minutes.",
      },
    ],
    faqs: [
      {
        q: "Does the break start by itself?",
        a: "No. Choose Short break or Long break and press play. The timer does not count your sessions, so keep a tally on paper.",
      },
      {
        q: "Will it work if I switch to another tab?",
        a: "Yes. The time left is worked out from the clock, so it stays correct. The sound needs the tab open and the device awake. Phones often pause pages when the screen locks, so use the phone's own alarm for anything important.",
      },
      {
        q: "Can I set my own time?",
        a: "Yes, with the Countdown timer. Enter 1 to 60 whole minutes. The Pomodoro lengths are fixed at 25, 5 and 15 minutes.",
      },
      {
        q: "Does the stopwatch record laps?",
        a: "No. It counts up in seconds, and you can pause, resume and reset it. It shows no hundredths, so it is not suited to timing races.",
      },
      {
        q: "Why can I not hear the sound?",
        a: "Check that the tab is not muted and that the device volume is up. Run a 1-minute countdown to test it before you rely on it.",
      },
      {
        q: "What happens if I close or refresh the page?",
        a: "The timer stops and resets. Keep the tab open until it finishes.",
      },
    ],
  },
  "image-compressor": {
    summary:
      "Make JPG, PNG and WebP images smaller with a quality slider, and compare the size before and after. Add several at once, up to 20 MB each. Free, with no account, and your images are not uploaded.",
    stepsTitle: "How to Compress an Image",
    steps: [
      {
        title: "Add your images",
        text: "Choose or drop one or more pictures. They are compressed straight away.",
      },
      {
        title: "Adjust the quality",
        text: "Start at about 80%. If the picture still looks good, try 70% and compress again.",
      },
      {
        title: "Compare and download",
        text: "Check the new size and look closely at the picture before you download it.",
      },
    ],
    faqs: [
      {
        q: "Which quality setting should I use?",
        a: "About 80% suits most photos. In our test, a 1.6 MB photo saved again at 80% as a JPEG came out 77% smaller. Lower settings saved much less extra space and lost more detail.",
      },
      {
        q: "Does compressing reduce quality?",
        a: "Yes, a little, because some detail is removed for good. At 70 to 80% it is often hard to see in a photo. Keep your original file.",
      },
      {
        q: "Why did my PNG become a JPG or WebP?",
        a: "The quality slider needs a format that supports it, and PNG does not. A PNG with transparency becomes WebP, which keeps the transparency. Any other PNG becomes a JPG. If your browser cannot write WebP, the file stays a PNG.",
      },
      {
        q: "Why did my image not get smaller?",
        a: "It was probably compressed already, or it is a simple graphic that its format stores well. If the new version would be larger, you get your original file back.",
      },
      {
        q: "Does it change the size in pixels?",
        a: "Only for very large pictures. Anything over 16 megapixels is scaled down to fit, and the page tells you the new size. There is no resize control.",
      },
      {
        q: "Is the photo's location removed?",
        a: "Yes, when the image is compressed: the new file has no camera or location data. If you are given your original back, that data is still in it.",
      },
      {
        q: "Can I compress an animated GIF?",
        a: "No. Only one frame would be saved, as a still picture.",
      },
    ],
  },
  "age-calculator": {
    summary:
      "Enter a date of birth to get the exact age in years, months and days. You also see the total days lived, the weekday of birth, the zodiac sign and the days until the next birthday. Free, and the date is not sent to us.",
    stepsTitle: "How to Calculate Your Age",
    steps: [
      {
        title: "Enter the date of birth",
        text: "Pick it from the calendar or type it in.",
      },
      {
        title: "Calculate",
        text: "Click the button to see the age as of today.",
      },
      {
        title: "Read the details",
        text: "Below the age are the total days, the weekday of birth, the zodiac sign and the days to the next birthday.",
      },
    ],
    faqs: [
      {
        q: "How is my age in years, months and days worked out?",
        a: "It counts the full months since the date of birth, then the days left over. For example, from 31 January to 1 March is 1 month and 1 day, because February has no 31st and its last day completes the month.",
      },
      {
        q: "What if I was born on 29 February?",
        a: "In years without a 29 February, this calculator counts 28 February as the birthday. The law differs by country: the UK, for example, uses 1 March.",
      },
      {
        q: "How many days old am I?",
        a: "Enter your date of birth and look at the total days. Leap days are included.",
      },
      {
        q: "Can I find my age on another date?",
        a: "No. The result is always for today, by the clock on your device. A future date of birth gives an error.",
      },
      {
        q: "Can I use it to check a legal age limit?",
        a: "Use it as a guide only. Rules on when an age is reached differ between countries and contracts, so check with the organization that sets the limit.",
      },
      {
        q: "Are the hours and minutes exact?",
        a: "No. They are counted from midnight at the start of the birth date, because the tool does not ask for a time of birth.",
      },
    ],
  },
};
