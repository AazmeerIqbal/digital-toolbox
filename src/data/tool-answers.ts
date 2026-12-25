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
};
