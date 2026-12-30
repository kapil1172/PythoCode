import { useEffect, useRef, useState } from "react";
import { Download, Moon, RotateCcw, Sun, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useProgress } from "@/components/learning/progress-provider";
import { THEMES } from "@/lib/progress/types";
import type { DailyGoal } from "@/lib/progress/types";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange(open: boolean): void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { state, setName, setTheme, setDailyGoal, exportProgress, importProgress, resetProgress } =
    useProgress();
  const [draftName, setDraftName] = useState(state.name);
  const [message, setMessage] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDraftName(state.name);
      setMessage("");
      setConfirmReset(false);
    }
  }, [open, state.name]);

  const download = () => {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pypath-progress.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    setMessage("Progress exported as pypath-progress.json.");
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      importProgress(await file.text());
      setMessage("Progress imported successfully.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "The progress file could not be imported.",
      );
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription className="sr-only">
            Name, theme, daily goal and data.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <section>
            <h3 className="text-sm font-semibold">
              Your name <span className="font-normal text-muted-foreground">(optional)</span>
            </h3>
            <div className="mt-2 flex gap-2">
              <input
                aria-label="Your name"
                value={draftName}
                onChange={(event) => setDraftName(event.target.value)}
                maxLength={40}
                placeholder="How should we greet you?"
                className="min-w-0 flex-1 rounded-md border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring"
              />
              <Button
                variant="outline"
                onClick={() => {
                  setName(draftName.trim());
                  setMessage("Name saved.");
                }}
              >
                Save
              </Button>
            </div>
          </section>
          <section>
            <h3 className="text-sm font-semibold">Theme</h3>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {THEMES.map((theme) => {
                const active = state.theme === theme.id;
                return (
                  <Button
                    key={theme.id}
                    variant={active ? "default" : "outline"}
                    onClick={() => setTheme(theme.id)}
                    aria-pressed={active}
                  >
                    {theme.dark ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
                    {theme.label}
                    {theme.id === "graphite" ? " (default)" : ""}
                  </Button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Graphite is the default. Switching applies instantly and is saved on this device.
            </p>
          </section>
          <section>
            <h3 className="text-sm font-semibold">Daily XP goal</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A day counts toward your streak when you reach this goal.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {([20, 50, 100] as DailyGoal[]).map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setDailyGoal(goal)}
                  aria-pressed={state.dailyGoal === goal}
                  className={`rounded-md border px-3 py-3 text-left transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${state.dailyGoal === goal ? "border-primary bg-accent" : "bg-card hover:bg-secondary"}`}
                >
                  <span className="block text-sm font-semibold">{goal} XP</span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {goal === 20 ? "Casual" : goal === 50 ? "Regular" : "Serious"}
                  </span>
                </button>
              ))}
            </div>
          </section>
          <section className="space-y-3 border-t pt-5">
            <h3 className="text-sm font-semibold">Your data</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={download}>
                <Download aria-hidden="true" />
                Export progress
              </Button>
              <Button variant="outline" onClick={() => fileRef.current?.click()}>
                <Upload aria-hidden="true" />
                Import progress
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                aria-label="Import progress JSON file"
                onChange={(event) => void importFile(event.target.files?.[0])}
              />
            </div>
            {message ? (
              <p className="text-sm text-muted-foreground" role="status">
                {message}
              </p>
            ) : null}
          </section>
          <section className="border-t pt-5">
            {!confirmReset ? (
              <Button
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw aria-hidden="true" />
                Reset progress
              </Button>
            ) : (
              <div className="rounded-md border border-destructive p-4">
                <p className="text-sm font-medium">Reset all learning progress?</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  This removes lessons, XP, streaks, settings, and playground code from this device.
                  Export first if you want a backup.
                </p>
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="destructive"
                    onClick={() => {
                      resetProgress();
                      setConfirmReset(false);
                    }}
                  >
                    Yes, reset everything
                  </Button>
                  <Button variant="outline" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
