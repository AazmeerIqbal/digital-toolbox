import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { useState } from "react";
import {
  calculateAge as computeAge,
  parseLocalDate,
  todayInputValue,
} from "@/lib/tools/age";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, Gift, Star, Clock } from "lucide-react";

interface AgeData {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  zodiacSign: string;
  dayOfWeek: string;
  nextBirthday: number;
}

export default function AgeCalculator() {
  const seoConfig = getSEOConfig("age-calculator");
  const [birthDate, setBirthDate] = useState('');
  const [ageData, setAgeData] = useState<AgeData | null>(null);

  const zodiacSigns = [
    { sign: "Capricorn", start: [12, 22], end: [1, 19], element: "Earth", symbol: "♑" },
    { sign: "Aquarius", start: [1, 20], end: [2, 18], element: "Air", symbol: "♒" },
    { sign: "Pisces", start: [2, 19], end: [3, 20], element: "Water", symbol: "♓" },
    { sign: "Aries", start: [3, 21], end: [4, 19], element: "Fire", symbol: "♈" },
    { sign: "Taurus", start: [4, 20], end: [5, 20], element: "Earth", symbol: "♉" },
    { sign: "Gemini", start: [5, 21], end: [6, 20], element: "Air", symbol: "♊" },
    { sign: "Cancer", start: [6, 21], end: [7, 22], element: "Water", symbol: "♋" },
    { sign: "Leo", start: [7, 23], end: [8, 22], element: "Fire", symbol: "♌" },
    { sign: "Virgo", start: [8, 23], end: [9, 22], element: "Earth", symbol: "♍" },
    { sign: "Libra", start: [9, 23], end: [10, 22], element: "Air", symbol: "♎" },
    { sign: "Scorpio", start: [10, 23], end: [11, 21], element: "Water", symbol: "♏" },
    { sign: "Sagittarius", start: [11, 22], end: [12, 21], element: "Fire", symbol: "♐" }
  ];

  const getZodiacSign = (month: number, day: number): string => {
    for (const zodiac of zodiacSigns) {
      const [startMonth, startDay] = zodiac.start;
      const [endMonth, endDay] = zodiac.end;
      
      if (
        (month === startMonth && day >= startDay) ||
        (month === endMonth && day <= endDay) ||
        (startMonth > endMonth && (month === startMonth && day >= startDay || month === endMonth && day <= endDay))
      ) {
        return `${zodiac.symbol} ${zodiac.sign} (${zodiac.element})`;
      }
    }
    return "Unknown";
  };

  const [error, setError] = useState<string | null>(null);

  const calculateAge = () => {
    setError(null);

    // Parsed as a LOCAL date; `new Date("2000-01-01")` is UTC midnight and
    // lands on the previous day for every negative UTC offset.
    const birth = parseLocalDate(birthDate);
    if (!birth) {
      setError("Enter a valid date.");
      setAgeData(null);
      return;
    }

    const age = computeAge(birth);
    if (!age) {
      setError("That date is in the future — enter your date of birth.");
      setAgeData(null);
      return;
    }

    const ms = Date.now() - birth.getTime();
    setAgeData({
      years: age.years,
      months: age.months,
      days: age.days,
      hours: Math.floor(ms / 3_600_000) % 24,
      minutes: Math.floor(ms / 60_000) % 60,
      totalDays: age.totalDays,
      // Derived from the real elapsed time, not from a floored day count
      // multiplied up, which carried no extra information.
      totalHours: Math.floor(ms / 3_600_000),
      totalMinutes: Math.floor(ms / 60_000),
      zodiacSign: getZodiacSign(birth.getMonth() + 1, birth.getDate()),
      dayOfWeek: age.weekday,
      nextBirthday: age.daysToNextBirthday,
    });
  };

  const funFacts = ageData ? [
    `You've been alive for ${ageData.totalDays.toLocaleString()} days!`,
    `That's ${ageData.totalHours.toLocaleString()} hours since midnight on your birth date!`,
    `Or ${ageData.totalMinutes.toLocaleString()} minutes!`,
    `You were born on a ${ageData.dayOfWeek}`,
    `Your zodiac sign is ${ageData.zodiacSign}`,
    `Your next birthday is in ${ageData.nextBirthday} days`
  ] : [];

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
              <h1 className="text-4xl font-bold text-foreground mb-4">Age Calculator</h1>
              <p className="text-xl text-muted-foreground">Calculate your exact age and discover interesting facts</p>
            </div>

            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Enter Your Birth Date
                </CardTitle>
                <CardDescription>
                  Select your birth date to calculate your exact age
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1">
                    <label htmlFor="birth-date" className="text-sm font-medium mb-2 block">
                      Birth Date
                    </label>
                    <Input
                      id="birth-date"
                      type="date"
                      value={birthDate}
                      onChange={(e) => {
                        setBirthDate(e.target.value);
                        // Otherwise the previous result stays on screen,
                        // silently describing a different date.
                        setAgeData(null);
                        setError(null);
                      }}
                      max={todayInputValue()}
                    />
                  </div>
                  <Button onClick={calculateAge} disabled={!birthDate} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Calculate Age
                  </Button>
                </div>
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
              </CardContent>
            </Card>

            <div role="status" aria-live="polite">
            {ageData && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary mb-2">{ageData.years}</div>
                        <div className="text-sm text-muted-foreground">Years</div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary mb-2">{ageData.months}</div>
                        <div className="text-sm text-muted-foreground">Months</div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary mb-2">{ageData.days}</div>
                        <div className="text-sm text-muted-foreground">Days</div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-primary mb-2">{ageData.nextBirthday}</div>
                        <div className="text-sm text-muted-foreground">Days to Birthday</div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Detailed Breakdown
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span>Total Days:</span>
                        <span className="font-semibold">{ageData.totalDays.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Hours:</span>
                        <span className="font-semibold">{ageData.totalHours.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Total Minutes:</span>
                        <span className="font-semibold">{ageData.totalMinutes.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Birth Day:</span>
                        <span className="font-semibold">{ageData.dayOfWeek}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5" />
                        Fun Facts
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {funFacts.map((fact, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <Gift className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{fact}</span>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            </div>

            <ToolExplanation
              title="Age Calculator"
              description="Toolzaply's free online Age Calculator is a highly versatile utility designed to compute your exact age down to the minute. In addition to calculating your age in years, months, and days, it determines your zodiac sign, elemental association, day of birth, and counts down the exact number of days remaining until your next birthday. Designed with privacy in mind, all operations are executed strictly within your local web browser, meaning your personal date of birth is never uploaded or shared with any third party."
              howToUse={[
                "Locate the 'Enter Your Birth Date' card on the page.",
                "Click on the date input field to display the calendar selector.",
                "Select your year, month, and day of birth.",
                "Click the 'Calculate Age' button to run the processing algorithm.",
                "Examine the detailed metrics card, fun facts section, and countdown cards."
              ]}
              features={[
                "Precise breakdown of your age in years, months, days, hours, and minutes.",
                "Displays day of birth (e.g., Monday, Sunday) and zodiac sign symbol.",
                "Calculates the exact number of days left until your next birthday.",
                "100% private: Date parsing runs client-side using JavaScript APIs; no server logs are created.",
                "Fully responsive layout optimized for mobile screens, tablets, and desktop displays."
              ]}
              faqs={[
                {
                  question: "Is my birth date sent to any server?",
                  answer: "No, absolutely not. Toolzaply prioritizes user privacy. All calculations are performed inside your browser's execution engine. Your date of birth is never transmitted over the internet."
                },
                {
                  question: "How does the tool calculate the days to the next birthday?",
                  answer: "The tool compares today's date with your upcoming birth anniversary in the current or next calendar year, factoring in leap years to calculate the exact calendar days remaining."
                },
                {
                  question: "Is there a limit on how many times I can use the tool?",
                  answer: "No. All tools on Toolzaply are completely free and unlimited. You do not need to register an account or pay a fee."
                }
              ]}            />

            <ToolGuide id="age-calculator" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}