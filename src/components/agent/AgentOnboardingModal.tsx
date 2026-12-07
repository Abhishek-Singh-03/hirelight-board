import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CandidateProfile, AgentSearchPreferences, UserAiConfiguration, AiProvider } from "@/lib/agent/types";
import {
  extractTextFromFile,
  parseResumeText,
  inferPreferencesFromResume,
  sanitizeResumeText,
} from "@/lib/agent/resumeParser";
import { testAiKeyConnection } from "@/lib/agent/aiProviderClient";
import { toast } from "@/hooks/use-toast";
import {
  Upload,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Plus,
  Loader2,
} from "lucide-react";

interface AgentOnboardingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialProfile?: CandidateProfile | null;
  initialPreferences?: AgentSearchPreferences | null;
  initialAiConfig?: UserAiConfiguration | null;
  onComplete: (data: {
    profile: CandidateProfile;
    preferences: AgentSearchPreferences;
    aiConfig: UserAiConfiguration;
  }) => void;
}

const DEFAULT_PROFILE: CandidateProfile = {
  headline: "",
  experienceYears: 1,
  skills: [],
  resumeText: "",
  education: "",
  currentCompany: "",
  noticePeriodDays: 30,
};

const DEFAULT_PREFERENCES: AgentSearchPreferences = {
  desiredTitles: ["Software Engineer"],
  preferredLocations: ["Remote"],
  workModes: ["Remote", "Hybrid"],
  minSalary: 0,
  minExperience: 0,
  maxExperience: 5,
  industries: ["Technology"],
  isActive: true,
};

export function AgentOnboardingModal({
  open,
  onOpenChange,
  initialProfile,
  initialPreferences,
  initialAiConfig,
  onComplete,
}: AgentOnboardingModalProps) {
  const [step, setStep] = useState(1);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [keyTestResult, setKeyTestResult] = useState<{ valid: boolean; message: string } | null>(null);
  const [lastParsedText, setLastParsedText] = useState<string>("");
  const [extractedFromName, setExtractedFromName] = useState<string | null>(null);

  const [profile, setProfile] = useState<CandidateProfile>(() =>
    initialProfile
      ? { ...initialProfile, resumeText: sanitizeResumeText(initialProfile.resumeText || "") }
      : DEFAULT_PROFILE
  );
  const [newSkillInput, setNewSkillInput] = useState("");

  const [preferences, setPreferences] = useState<AgentSearchPreferences>(() => initialPreferences || DEFAULT_PREFERENCES);
  const [newTitleInput, setNewTitleInput] = useState("");
  const [newLocInput, setNewLocInput] = useState("");

  const [aiConfig, setAiConfig] = useState<UserAiConfiguration>(
    () =>
      initialAiConfig || {
        provider: "groq",
        apiKey: "",
        isValid: false,
      }
  );

  useEffect(() => {
    if (open) {
      if (initialProfile) {
        const cleanText = sanitizeResumeText(initialProfile.resumeText || "");
        setProfile({ ...initialProfile, resumeText: cleanText });
        setLastParsedText(cleanText);
      }
      if (initialPreferences) {
        setPreferences(initialPreferences);
      }
      if (initialAiConfig) {
        setAiConfig(initialAiConfig);
      }
    }
  }, [open, initialProfile, initialPreferences, initialAiConfig]);

  const applyParsedResume = (rawText: string, sourceLabel: string) => {
    const cleanText = sanitizeResumeText(rawText);
    const parsed = parseResumeText(cleanText);
    const inferredPrefs = inferPreferencesFromResume(cleanText, parsed);

    setProfile((prev) => ({
      ...prev,
      headline: parsed.headline || prev.headline,
      experienceYears: parsed.experienceYears !== undefined ? parsed.experienceYears : prev.experienceYears,
      skills: parsed.skills || [],
      education: parsed.education || "",
      currentCompany: parsed.currentCompany || "",
      resumeText: cleanText.slice(0, 8000),
    }));

    setPreferences((prev) => ({
      ...prev,
      desiredTitles: inferredPrefs.desiredTitles?.length ? inferredPrefs.desiredTitles : prev.desiredTitles,
      preferredLocations: inferredPrefs.preferredLocations?.length ? inferredPrefs.preferredLocations : prev.preferredLocations,
      minExperience: inferredPrefs.minExperience ?? prev.minExperience,
      maxExperience: inferredPrefs.maxExperience ?? prev.maxExperience,
    }));

    setLastParsedText(cleanText);
    setExtractedFromName(sourceLabel);
    return parsed;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const text = await extractTextFromFile(file);
      const parsed = applyParsedResume(text, file.name);

      if ((parsed.skills?.length || 0) > 0) {
        toast({
          title: "Resume parsed",
          description: `Extracted ${parsed.skills?.length} skills and profile details from ${file.name}.`,
        });
      } else {
        toast({
          title: "Resume loaded",
          description: `Read text from ${file.name}. Review and add your skills in Step 2.`,
        });
      }
      setStep(2);
    } catch (err: any) {
      toast({
        title: "Could not read file",
        description: err.message || "Try pasting your resume text below instead.",
        variant: "destructive",
      });
    } finally {
      setIsExtracting(false);
      e.target.value = "";
    }
  };

  const handleAddSkill = () => {
    const val = newSkillInput.trim();
    if (!val) return;
    if (!profile.skills.includes(val)) {
      setProfile((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    }
    setNewSkillInput("");
  };

  const handleRemoveSkill = (skill: string) => {
    setProfile((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const handleAddTitle = () => {
    const val = newTitleInput.trim();
    if (!val) return;
    if (!preferences.desiredTitles.includes(val)) {
      setPreferences((prev) => ({ ...prev, desiredTitles: [...prev.desiredTitles, val] }));
    }
    setNewTitleInput("");
  };

  const handleRemoveTitle = (title: string) => {
    setPreferences((prev) => ({ ...prev, desiredTitles: prev.desiredTitles.filter((t) => t !== title) }));
  };

  const handleAddLoc = () => {
    const val = newLocInput.trim();
    if (!val) return;
    if (!preferences.preferredLocations.includes(val)) {
      setPreferences((prev) => ({ ...prev, preferredLocations: [...prev.preferredLocations, val] }));
    }
    setNewLocInput("");
  };

  const handleRemoveLoc = (loc: string) => {
    setPreferences((prev) => ({ ...prev, preferredLocations: prev.preferredLocations.filter((l) => l !== loc) }));
  };

  const handleTestKey = async () => {
    if (!aiConfig.apiKey.trim()) {
      toast({ title: "API key required", description: "Enter an API key to test.", variant: "destructive" });
      return;
    }
    setIsTestingKey(true);
    setKeyTestResult(null);

    const result = await testAiKeyConnection(aiConfig.provider, aiConfig.apiKey, aiConfig.customBaseUrl);
    setIsTestingKey(false);
    setKeyTestResult(result);

    if (result.valid) {
      setAiConfig((prev) => ({
        ...prev,
        isValid: true,
        model: result.selectedModel || prev.model,
        lastTestedAt: new Date().toISOString(),
      }));
      toast({ title: "Connected", description: result.message });
    } else {
      setAiConfig((prev) => ({ ...prev, isValid: false }));
      toast({ title: "Verification failed", description: result.message, variant: "destructive" });
    }
  };

  const handleFinish = () => {
    const cleanProfile: CandidateProfile = {
      ...profile,
      headline: profile.headline.trim() || preferences.desiredTitles[0] || "Software Engineer",
      resumeText: sanitizeResumeText(profile.resumeText),
    };
    onComplete({ profile: cleanProfile, preferences, aiConfig });
    toast({
      title: "Preferences saved",
      description: "Searching matching jobs based on your profile.",
    });
    onOpenChange(false);
  };

  const stepsList = [
    { num: 1, title: "Resume" },
    { num: 2, title: "Profile" },
    { num: 3, title: "Preferences" },
    { num: 4, title: "Matching" },
    { num: 5, title: "Review" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:w-full max-w-2xl max-h-[90dvh] flex flex-col p-0 overflow-hidden bg-background border border-border rounded-xl shadow-xl">
        {/* Header */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 border-b border-border bg-muted/20 shrink-0">
          <div className="flex items-center justify-between pr-8 mb-3">
            <DialogTitle className="text-base sm:text-lg font-semibold text-foreground">
              Job Match Setup
            </DialogTitle>
            <DialogDescription className="sr-only">
              Configure your resume, profile, job preferences, and matching method.
            </DialogDescription>
            <span className="text-xs text-muted-foreground font-medium">
              Step {step} of 5
            </span>
          </div>

          {/* Clean 5-step progress tabs */}
          <div className="grid grid-cols-5 gap-1.5">
            {stepsList.map((s) => {
              const isCurrent = step === s.num;
              const isPast = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => isPast && setStep(s.num)}
                  disabled={!isPast && !isCurrent}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium border text-center transition-colors truncate ${
                    isCurrent
                      ? "bg-primary text-primary-foreground border-primary"
                      : isPast
                        ? "bg-muted text-foreground border-border hover:bg-muted/80"
                        : "bg-background text-muted-foreground border-border/60 opacity-60 cursor-not-allowed"
                  }`}
                >
                  <span className="sm:hidden">{s.num}</span>
                  <span className="hidden sm:inline">{s.num}. {s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-5">
          {/* STEP 1: RESUME */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground">Upload your resume</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  We extract your role, experience, and skills automatically from PDF, DOCX, or TXT files.
                </p>
              </div>

              <div className="border border-dashed border-border rounded-lg p-6 text-center bg-muted/20">
                <Upload className="h-6 w-6 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm font-medium text-foreground">Choose a resume file</p>
                <p className="text-xs text-muted-foreground mt-0.5 mb-3">
                  Supports PDF, DOCX, TXT, MD
                </p>
                <label className="inline-flex">
                  <input
                    type="file"
                    accept=".pdf,.docx,.doc,.txt,.md"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={isExtracting}
                  />
                  <Button asChild variant="outline" size="sm" className="cursor-pointer">
                    <span>
                      {isExtracting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                          Reading file...
                        </>
                      ) : (
                        "Browse Files"
                      )}
                    </span>
                  </Button>
                </label>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  Or paste resume text directly
                </Label>
                <Textarea
                  placeholder="Paste your experience, skills, and job titles here..."
                  rows={5}
                  value={profile.resumeText}
                  onChange={(e) => setProfile((p) => ({ ...p, resumeText: e.target.value }))}
                  className="text-xs sm:text-sm"
                />
              </div>
            </div>
          )}

          {/* STEP 2: PROFILE */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground">Profile details</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Review and adjust your extracted title, experience, and skills.
                </p>
              </div>

              {extractedFromName && (
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    Extracted from <strong>{extractedFromName}</strong> ({profile.skills.length} skills found)
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <Label className="text-xs">Current or Target Title</Label>
                  <Input
                    value={profile.headline}
                    onChange={(e) => setProfile((p) => ({ ...p, headline: e.target.value }))}
                    placeholder="e.g. Backend Engineer"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Years of Experience</Label>
                  <Input
                    type="number"
                    min="0"
                    max="40"
                    value={profile.experienceYears}
                    onChange={(e) => {
                      const nextExp = Math.max(0, parseFloat(e.target.value) || 0);
                      setProfile((p) => ({ ...p, experienceYears: nextExp }));
                      setPreferences((prev) => ({
                        ...prev,
                        minExperience: nextExp <= 1 ? 0 : Math.max(0, Math.floor(nextExp - 1)),
                        maxExperience: nextExp === 0 ? 1 : nextExp === 1 ? 2 : Math.round(nextExp + 3),
                      }));
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Recent Company (Optional)</Label>
                  <Input
                    value={profile.currentCompany}
                    onChange={(e) => setProfile((p) => ({ ...p, currentCompany: e.target.value }))}
                    placeholder="e.g. Razorpay, Acme Corp"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Notice Period</Label>
                  <Select
                    value={String(profile.noticePeriodDays)}
                    onValueChange={(val) => setProfile((p) => ({ ...p, noticePeriodDays: parseInt(val, 10) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Immediate</SelectItem>
                      <SelectItem value="15">15 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                      <SelectItem value="60">60 Days</SelectItem>
                      <SelectItem value="90">90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Skills ({profile.skills.length})</Label>
                <div className="flex flex-wrap gap-1.5 p-3 bg-muted/20 border border-border rounded-lg min-h-[54px]">
                  {profile.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="px-2 py-0.5 text-xs flex items-center gap-1 font-normal">
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {profile.skills.length === 0 && (
                    <span className="text-xs text-muted-foreground">No skills listed yet. Add your skills below.</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Add a skill (e.g. Python, SQL, React)"
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSkill())}
                    className="text-sm"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={handleAddSkill} className="shrink-0">
                    <Plus className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">Add</span>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PREFERENCES */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground">Job preferences</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Choose the job titles, locations, and work style you want to target.
                </p>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Desired Job Titles</Label>
                <div className="flex flex-wrap gap-1.5 p-2.5 bg-muted/20 border border-border rounded-lg">
                  {preferences.desiredTitles.map((title) => (
                    <Badge key={title} variant="secondary" className="text-xs flex items-center gap-1">
                      <span>{title}</span>
                      <button type="button" onClick={() => handleRemoveTitle(title)} className="text-muted-foreground hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Java Developer, Product Manager"
                    value={newTitleInput}
                    onChange={(e) => setNewTitleInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTitle())}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={handleAddTitle} className="shrink-0">
                    <Plus className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">Add</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Preferred Locations</Label>
                <div className="flex flex-wrap gap-1.5 p-2.5 bg-muted/20 border border-border rounded-lg">
                  {preferences.preferredLocations.map((loc) => (
                    <Badge key={loc} variant="outline" className="text-xs flex items-center gap-1">
                      <span>{loc}</span>
                      <button type="button" onClick={() => handleRemoveLoc(loc)} className="text-muted-foreground hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Remote, Bengaluru, London"
                    value={newLocInput}
                    onChange={(e) => setNewLocInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddLoc())}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={handleAddLoc} className="shrink-0">
                    <Plus className="h-4 w-4 sm:mr-1" />
                    <span className="hidden sm:inline">Add</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Work Mode</Label>
                <div className="flex flex-wrap gap-2">
                  {(["Remote", "Hybrid", "On-site"] as const).map((mode) => {
                    const isSelected = preferences.workModes.includes(mode);
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() =>
                          setPreferences((p) => ({
                            ...p,
                            workModes: isSelected
                              ? p.workModes.filter((m) => m !== mode)
                              : [...p.workModes, mode],
                          }))
                        }
                        className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background text-muted-foreground border-border hover:text-foreground"
                        }`}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: MATCHING ENGINE */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground">Matching method</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Use the built-in free matcher or connect an AI API key for deeper evaluations.
                </p>
              </div>

              <div className="p-4 rounded-lg border border-border bg-card space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Built-in Free Matcher</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Matches skills, job titles, and location locally with no API key required.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="w-full sm:w-auto shrink-0"
                    onClick={() => {
                      setAiConfig((c) => ({ ...c, isValid: false }));
                      setStep(5);
                    }}
                  >
                    Use Free Matcher &rarr;
                  </Button>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-border bg-muted/10 space-y-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">Connect AI Key (Optional)</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Supports Groq, Gemini, OpenAI, Claude, DeepSeek, or custom OpenAI-compatible endpoints.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="space-y-1">
                    <Label className="text-xs">Provider</Label>
                    <Select
                      value={aiConfig.provider}
                      onValueChange={(val: AiProvider) => {
                        setAiConfig((c) => ({ ...c, provider: val, isValid: false }));
                        setKeyTestResult(null);
                      }}
                    >
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="groq">Groq (Llama 3.3 - Free Tier)</SelectItem>
                        <SelectItem value="gemini">Google Gemini (Free Tier)</SelectItem>
                        <SelectItem value="openai">OpenAI (GPT-4o / GPT-4o-mini)</SelectItem>
                        <SelectItem value="claude">Anthropic Claude</SelectItem>
                        <SelectItem value="deepseek">DeepSeek</SelectItem>
                        <SelectItem value="custom">Custom Endpoint (OpenRouter / Ollama)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {aiConfig.provider === "custom" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Input
                        placeholder="Base URL (https://openrouter.ai/api/v1)"
                        value={aiConfig.customBaseUrl || ""}
                        onChange={(e) => setAiConfig((c) => ({ ...c, customBaseUrl: e.target.value }))}
                        className="h-9 text-xs font-mono"
                      />
                      <Input
                        placeholder="Model ID"
                        value={aiConfig.model || ""}
                        onChange={(e) => setAiConfig((c) => ({ ...c, model: e.target.value }))}
                        className="h-9 text-xs font-mono"
                      />
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Input
                      type="password"
                      placeholder="Paste API key..."
                      value={aiConfig.apiKey}
                      onChange={(e) => {
                        setAiConfig((c) => ({ ...c, apiKey: e.target.value, isValid: false }));
                        setKeyTestResult(null);
                      }}
                      className="font-mono text-xs h-9"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleTestKey}
                      disabled={isTestingKey || !aiConfig.apiKey}
                      className="h-9 text-xs shrink-0"
                    >
                      {isTestingKey ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                      Test
                    </Button>
                  </div>

                  {keyTestResult && (
                    <div
                      className={`p-2.5 rounded-md text-xs border ${
                        keyTestResult.valid
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
                          : "bg-destructive/10 text-destructive border-destructive/25"
                      }`}
                    >
                      {keyTestResult.message}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground">Review summary</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Confirm your profile and preferences before searching.
                </p>
              </div>

              <div className="border border-border rounded-lg p-4 space-y-3 bg-muted/20 text-xs">
                <div className="flex justify-between items-start gap-2 pb-2.5 border-b border-border">
                  <div>
                    <span className="text-muted-foreground">Role</span>
                    <p className="text-sm font-semibold text-foreground">{profile.headline || "Software Engineer"}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-muted-foreground">Experience</span>
                    <p className="text-sm font-semibold text-foreground">{profile.experienceYears} yrs</p>
                  </div>
                </div>

                <div>
                  <span className="text-muted-foreground block mb-1">Skills ({profile.skills.length})</span>
                  <div className="flex flex-wrap gap-1">
                    {profile.skills.slice(0, 12).map((s) => (
                      <Badge key={s} variant="secondary" className="text-[11px] font-normal">
                        {s}
                      </Badge>
                    ))}
                    {profile.skills.length > 12 && (
                      <span className="text-muted-foreground self-center">+{profile.skills.length - 12} more</span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-border">
                  <span className="text-muted-foreground">Target Titles &amp; Locations</span>
                  <p className="text-foreground mt-0.5">
                    {preferences.desiredTitles.join(", ")} &bull; {preferences.preferredLocations.join(", ")}
                  </p>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <span className="text-muted-foreground">Matching Engine</span>
                  <span className="font-medium text-foreground">
                    {aiConfig.isValid ? `AI Key (${aiConfig.provider.toUpperCase()})` : "Built-in Free Matcher"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 sm:px-6 border-t border-border bg-muted/20 flex items-center justify-between shrink-0">
          {step > 1 ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setStep(step - 1)}>
              <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
            </Button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (step === 1 && profile.resumeText.trim().length > 30 && profile.resumeText !== lastParsedText) {
                  const parsed = applyParsedResume(profile.resumeText, "Pasted Resume");
                  toast({
                    title: "Resume parsed",
                    description: `Extracted ${parsed.skills?.length || 0} skills from your text.`,
                  });
                }
                setStep(step + 1);
              }}
            >
              Continue <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          ) : (
            <Button type="button" size="sm" onClick={handleFinish}>
              <CheckCircle2 className="h-4 w-4 mr-1.5" /> Find Matching Jobs
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
