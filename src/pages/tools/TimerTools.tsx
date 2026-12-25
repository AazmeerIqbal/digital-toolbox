import { useState } from "react";
import {
  formatDuration,
  playChime,
  prepareChime,
  useWallClockTimer,
} from "@/hooks/use-wall-clock-timer";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Timer, Clock, Play, Pause, RotateCcw } from "lucide-react";
import { ToolLayout } from "@/components/ToolLayout";
import { SEOHead } from "@/components/SEOHead";
import { getSEOConfig } from "@/lib/seo-config";
import { ToolExplanation } from "@/components/ToolExplanation";
import { ToolGuide } from "@/components/ToolGuide";
import { toolAnswers } from "@/data/tool-answers";

const answers = toolAnswers["timer-tools"];

const SESSIONS = [
  { label: "Focus", minutes: 25 },
  { label: "Short break", minutes: 5 },
  { label: "Long break", minutes: 15 },
];

export default function TimerTools() {
  const seoConfig = getSEOConfig("timer-tools");
  const [session, setSession] = useState(SESSIONS[0]);
  const [countdownMinutes, setCountdownMinutes] = useState(5);
  const [minutesDraft, setMinutesDraft] = useState("5");

  const pomodoro = useWallClockTimer(session.minutes * 60, "down", playChime);
  const stopwatch = useWallClockTimer(0, "up");
  const countdown = useWallClockTimer(countdownMinutes * 60, "down", playChime);

  const pomodoroTime = Math.ceil(pomodoro.seconds);
  const stopwatchTime = Math.floor(stopwatch.seconds);
  const countdownTime = Math.ceil(countdown.seconds);
  const pomodoroRunning = pomodoro.running;
  const stopwatchRunning = stopwatch.running;
  const countdownRunning = countdown.running;

  const formatTime = formatDuration;

  const resetPomodoro = () => pomodoro.reset(session.minutes * 60);
  const chooseSession = (next: (typeof SESSIONS)[number]) => {
    setSession(next);
    pomodoro.reset(next.minutes * 60);
  };
  const resetStopwatch = () => stopwatch.reset(0);
  const resetCountdown = () => countdown.reset(countdownMinutes * 60);

  return (
    <>
      <SEOHead config={seoConfig} />

      <ToolLayout>
        <div className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-6xl mx-auto"
          >
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Pomodoro Timer & Stopwatch
              </h1>
              <p className="text-base md:text-xl text-muted-foreground">{answers.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Pomodoro Timer */}
              <Card className="text-center">
                <CardHeader>
                  <CardTitle className="flex items-center justify-center gap-2">
                    <Timer className="h-5 w-5 text-red-500" />
                    Pomodoro Timer
                  </CardTitle>
                  <CardDescription>
                    25 minutes of focus, then a 5 or 15 minute break
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div
                      className={`text-6xl font-mono font-bold ${
                        pomodoroTime <= 60 ? "text-red-500" : "text-foreground"
                      }`}
                    >
                      {formatTime(pomodoroTime)}
                    </div>

                    <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Session type">
                      {SESSIONS.map((s) => (
                        <Button
                          key={s.label}
                          size="sm"
                          variant={s === session ? "secondary" : "ghost"}
                          aria-pressed={s === session}
                          onClick={() => chooseSession(s)}
                        >
                          {s.label}
                        </Button>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          prepareChime();
                          pomodoro.toggle();
                        }}
                        aria-label={pomodoroRunning ? "Pause Pomodoro timer" : "Start Pomodoro timer"}
                        disabled={pomodoroTime === 0}
                        className="flex-1"
                      >
                        {pomodoroRunning ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                      <Button variant="outline" onClick={resetPomodoro} aria-label="Reset Pomodoro timer">
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="text-sm text-muted-foreground" role="status">
                      {pomodoroTime > 0
                        ? session.label
                        : session === SESSIONS[0]
                          ? "Time's up! Take a break."
                          : "Break over. Ready for the next session?"}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Stopwatch */}
              <Card className="text-center">
                <CardHeader>
                  <CardTitle className="flex items-center justify-center gap-2">
                    <Clock className="h-5 w-5 text-blue-500" />
                    Stopwatch
                  </CardTitle>
                  <CardDescription>Track elapsed time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="text-6xl font-mono font-bold text-foreground">
                      {formatTime(stopwatchTime)}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={stopwatch.toggle}
                        aria-label={stopwatchRunning ? "Pause stopwatch" : "Start stopwatch"}
                        className="flex-1"
                      >
                        {stopwatchRunning ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                      <Button variant="outline" onClick={resetStopwatch} aria-label="Reset stopwatch">
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      {stopwatchRunning ? "Running..." : "Ready to start"}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Countdown Timer */}
              <Card className="text-center">
                <CardHeader>
                  <CardTitle className="flex items-center justify-center gap-2">
                    <Timer className="h-5 w-5 text-green-500" />
                    Countdown Timer
                  </CardTitle>
                  <CardDescription>Custom countdown timer</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div
                      className={`text-6xl font-mono font-bold ${
                        countdownTime <= 60 ? "text-red-500" : "text-foreground"
                      }`}
                    >
                      {formatTime(countdownTime)}
                    </div>
                    {/* Only the end is announced; every second was noise. */}
                    <div role="status" className="sr-only">
                      {countdown.finished ? "Countdown finished" : ""}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          prepareChime();
                          countdown.toggle();
                        }}
                        aria-label={countdownRunning ? "Pause countdown" : "Start countdown"}
                        disabled={countdownTime === 0}
                        className="flex-1"
                      >
                        {countdownRunning ? (
                          <Pause className="h-4 w-4" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                      </Button>
                      <Button variant="outline" onClick={resetCountdown} aria-label="Reset countdown">
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="countdown-minutes" className="sr-only">
                        Countdown duration in minutes
                      </label>
                      <Input
                        id="countdown-minutes"
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max="60"
                        // Hold the raw string so the field can be emptied
                        // while retyping; clamp on commit rather than on
                        // every keystroke.
                        value={minutesDraft}
                        onChange={(e) => setMinutesDraft(e.target.value)}
                        onBlur={() => {
                          const n = Number(minutesDraft);
                          const clamped = Number.isFinite(n)
                            ? Math.min(60, Math.max(1, Math.round(n)))
                            : countdownMinutes;
                          setMinutesDraft(String(clamped));
                          // Leaving the box unchanged must not wipe a paused countdown.
                          if (clamped === countdownMinutes) return;
                          setCountdownMinutes(clamped);
                          countdown.reset(clamped * 60);
                        }}
                        onWheel={(e) => (e.target as HTMLElement).blur()}
                        disabled={countdownRunning}
                        className="text-center"
                      />
                      <div className="text-xs text-muted-foreground">Minutes</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <ToolExplanation
              title="Pomodoro Timer & Stopwatch"
              description={answers.summary}
              howToUse={answers.steps.map((s) => `${s.title}: ${s.text}`)}
              features={[
                "Pomodoro timer: 25-minute focus, 5-minute and 15-minute breaks.",
                "Countdown from 1 to 60 minutes.",
                "Stopwatch that counts up in seconds.",
                "A sound when a session or countdown ends.",
                "All three can run at the same time.",
              ]}
              faqs={answers.faqs.map((x) => ({ question: x.q, answer: x.a }))}
            />

            <ToolGuide id="timer-tools" />
          </motion.div>
        </div>
      </ToolLayout>
    </>
  );
}
