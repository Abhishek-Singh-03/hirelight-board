import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CandidateProfile, AgentSearchPreferences, UserAiConfiguration, AiProvider } from "@/lib/agent/types";
import { extractTextFromFile, parseResumeText } from "@/lib/agent/resumeParser";
import { testAiKeyConnection } from "@/lib/agent/aiProviderClient";
import { toast } from "@/hooks/use-toast";
import {
  Sparkles,
  UploadCloud,
  FileText,
  User,
  Sliders,
  KeyRound,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Plus,
  Loader2,
  ShieldCheck,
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

  // Step 1 & 2: Candidate Profile
  const [profile, setProfile] = useState<CandidateProfile>(() => initialProfile || {
    headline: "Full Stack Engineer",
    experienceYears: 3,
    skills: ["React", "TypeScript", "Node.js", "SQL", "REST APIs"],
    resumeText: "",
    education: "Bachelor's in Computer Science",
    currentCompany: "",
    noticePeriodDays: 30,
  });

  const [newSkillInput, setNewSkillInput] = useState("");

  // Step 3: Preferences
  const [preferences, setPreferences] = useState<AgentSearchPreferences>(() => initialPreferences || {
    desiredTitles: ["Full Stack Engineer", "Frontend Developer", "Software Engineer"],
    preferredLocations: ["Remote", "Bengaluru", "Mumbai"],
    workModes: ["Remote", "Hybrid"],
    minSalary: 0,
    minExperience: 1,
    maxExperience: 6,
    industries: ["Technology", "SaaS", "FinTech"],
    isActive: true,
  });

  const [newTitleInput, setNewTitleInput] = useState("");
  const [newLocInput, setNewLocInput] = useState("");

  // Step 4: BYOK AI Config
  const [aiConfig, setAiConfig] = useState<UserAiConfiguration>(() => initialAiConfig || {
    provider: "groq",
    apiKey: "",
    isValid: false,
  });

  // Handle File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const text = await extractTextFromFile(file);
      const parsed = parseResumeText(text);

      setProfile((prev) => ({
        ...prev,
        ...parsed,
        resumeText: text,
        skills: Array.from(new Set([...(prev.skills || []), ...(parsed.skills || [])])),
      }));

      toast({
        title: "Resume Extracted",
        description: `Successfully identified ${parsed.skills?.length || 0} verified skills from ${file.name}.`,
      });
      setStep(2); // advance to profile verification
    } catch (err: any) {
      toast({
        title: "File Read Error",
        description: err.message || "Could not parse file. You can paste text directly.",
        variant: "destructive",
      });
    } finally {
      setIsExtracting(false);
    }
  };

  // Skill Tags
  const handleAddSkill = () => {
    if (!newSkillInput.trim()) return;
    if (!profile.skills.includes(newSkillInput.trim())) {
      setProfile((prev) => ({ ...prev, skills: [...prev.skills, newSkillInput.trim()] }));
    }
    setNewSkillInput("");
  };

  const handleRemoveSkill = (skill: string) => {
    setProfile((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  // Preferences Tags
  const handleAddTitle = () => {
    if (!newTitleInput.trim()) return;
    if (!preferences.desiredTitles.includes(newTitleInput.trim())) {
      setPreferences((prev) => ({ ...prev, desiredTitles: [...prev.desiredTitles, newTitleInput.trim()] }));
    }
    setNewTitleInput("");
  };

  const handleRemoveTitle = (title: string) => {
    setPreferences((prev) => ({ ...prev, desiredTitles: prev.desiredTitles.filter((t) => t !== title) }));
  };

  const handleAddLoc = () => {
    if (!newLocInput.trim()) return;
    if (!preferences.preferredLocations.includes(newLocInput.trim())) {
      setPreferences((prev) => ({ ...prev, preferredLocations: [...prev.preferredLocations, newLocInput.trim()] }));
    }
    setNewLocInput("");
  };

  const handleRemoveLoc = (loc: string) => {
    setPreferences((prev) => ({ ...prev, preferredLocations: prev.preferredLocations.filter((l) => l !== loc) }));
  };

  // Test BYOK Key
  const handleTestKey = async () => {
    if (!aiConfig.apiKey.trim()) {
      toast({ title: "API Key Required", description: "Please enter an API key to test.", variant: "destructive" });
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
      toast({ title: "Verification Failed", description: result.message, variant: "destructive" });
    }
  };

  // Final Submit
  const handleFinish = () => {
    onComplete({ profile, preferences, aiConfig });
    toast({
      title: "AI Job Agent Ready",
      description: "Your personalized agent is initialized and scanning for opportunities.",
    });
    onOpenChange(false);
  };

  const stepsList = [
    { num: 1, title: "Upload Resume", icon: UploadCloud },
    { num: 2, title: "Profile", icon: User },
    { num: 3, title: "Preferences", icon: Sliders },
    { num: 4, title: "AI Setup (Free)", icon: KeyRound },
    { num: 5, title: "Activate", icon: CheckCircle2 },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden bg-background border border-border shadow-2xl rounded-2xl">
        {/* Modal Top Header with Breadcrumbs */}
        <div className="bg-slate-50/80 dark:bg-slate-900/80 p-5 sm:p-6 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold text-base tracking-tight text-foreground block">AI Job Agent Setup</span>
                <span className="text-xs text-muted-foreground">Personalized discovery engine</span>
              </div>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-muted border border-border rounded-full text-foreground">
              Step {step} of 5
            </span>
          </div>

          {/* Stepper Dots */}
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
            {stepsList.map((s) => {
              const Icon = s.icon;
              const isCurrent = step === s.num;
              const isPast = step > s.num;
              return (
                <button
                  key={s.num}
                  onClick={() => setStep(s.num)}
                  className={`flex items-center space-x-1.5 p-2 rounded-xl text-left transition-all ${isCurrent
                      ? "bg-indigo-600 text-white shadow-sm font-semibold"
                      : isPast
                        ? "text-foreground bg-muted/60 hover:bg-muted"
                        : "text-muted-foreground/60 cursor-not-allowed"
                    }`}
                  disabled={!isPast && !isCurrent}
                >
                  <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${isCurrent ? "bg-white/20 text-white" : isPast ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground"
                    }`}>
                    {s.num}
                  </span>
                  <span className="text-xs hidden md:inline truncate">{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step Body Content */}
        <div className="p-6 max-h-[68vh] overflow-y-auto">
          {/* STEP 1: UPLOAD RESUME */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-foreground">Upload your resume to start</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  We'll extract your verified skills and experience automatically. We never invent or fabricate details.
                </p>
              </div>

              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-indigo-500/50 transition-colors bg-muted/20">
                <div className="mx-auto h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-3">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <h4 className="font-semibold text-base">Select your resume file</h4>
                <p className="text-xs text-muted-foreground mt-1 mb-4">
                  Accepts PDF, DOCX, TXT or Markdown files (up to 5MB)
                </p>
                <label className="inline-flex">
                  <input
                    type="file"
                    accept=".pdf,.docx,.doc,.txt,.md"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={isExtracting}
                  />
                  <Button asChild variant="outline" className="cursor-pointer border-indigo-300 dark:border-indigo-800">
                    <span>
                      {isExtracting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Extracting skills...
                        </>
                      ) : (
                        "Browse Files"
                      )}
                    </span>
                  </Button>
                </label>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Or paste resume plain text directly
                </Label>
                <Textarea
                  placeholder="Paste work experience, key achievements and technical skills..."
                  rows={4}
                  value={profile.resumeText}
                  onChange={(e) => setProfile((p) => ({ ...p, resumeText: e.target.value }))}
                  className="text-sm font-mono"
                />
              </div>
            </div>
          )}

          {/* STEP 2: PROFESSIONAL PROFILE */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-foreground">Verify your professional profile</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Review the extracted skills and background. You can refine or add any skills anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Current or Desired Title</Label>
                  <Input
                    value={profile.headline}
                    onChange={(e) => setProfile((p) => ({ ...p, headline: e.target.value }))}
                    placeholder="e.g. Senior Frontend Engineer"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Total Experience (Years)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="40"
                    value={profile.experienceYears}
                    onChange={(e) => setProfile((p) => ({ ...p, experienceYears: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Current or Most Recent Company</Label>
                  <Input
                    value={profile.currentCompany}
                    onChange={(e) => setProfile((p) => ({ ...p, currentCompany: e.target.value }))}
                    placeholder="e.g. Razorpay, Postman or Freelance"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Notice Period</Label>
                  <Select
                    value={String(profile.noticePeriodDays)}
                    onValueChange={(val) => setProfile((p) => ({ ...p, noticePeriodDays: parseInt(val, 10) }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select notice period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Immediate / Currently Available</SelectItem>
                      <SelectItem value="15">15 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                      <SelectItem value="60">60 Days</SelectItem>
                      <SelectItem value="90">90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Skills Tags List */}
              <div className="space-y-2">
                <Label>Verified Skills ({profile.skills.length})</Label>
                <div className="flex flex-wrap gap-2 p-3 bg-muted/30 border border-border rounded-xl min-h-[60px]">
                  {profile.skills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="px-2.5 py-1 text-xs flex items-center space-x-1.5 bg-background border border-border"
                    >
                      <span>{skill}</span>
                      <button
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {profile.skills.length === 0 && (
                    <span className="text-xs text-muted-foreground italic">No skills added yet. Add skills below.</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder="Add a skill (e.g. Docker, GraphQL, System Design)..."
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddSkill())}
                  />
                  <Button type="button" variant="outline" onClick={handleAddSkill}>
                    <Plus className="h-4 w-4 mr-1" /> Add
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SEARCH PREFERENCES */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xl font-bold text-foreground">Set your search criteria</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Specify preferred job titles, work styles, and locations to guide the discovery engine.
                </p>
              </div>

              {/* Desired Titles */}
              <div className="space-y-2">
                <Label>Desired Job Titles</Label>
                <div className="flex flex-wrap gap-2 p-2.5 bg-muted/30 border border-border rounded-xl">
                  {preferences.desiredTitles.map((title) => (
                    <Badge key={title} variant="default" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                      <span>{title}</span>
                      <button onClick={() => handleRemoveTitle(title)} className="ml-1.5 hover:text-indigo-200">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. AI Engineer, Full Stack Lead..."
                    value={newTitleInput}
                    onChange={(e) => setNewTitleInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTitle())}
                  />
                  <Button type="button" variant="outline" onClick={handleAddTitle}>
                    <Plus className="h-4 w-4 mr-1" /> Add Title
                  </Button>
                </div>
              </div>

              {/* Locations */}
              <div className="space-y-2">
                <Label>Target Locations</Label>
                <div className="flex flex-wrap gap-2 p-2.5 bg-muted/30 border border-border rounded-xl">
                  {preferences.preferredLocations.map((loc) => (
                    <Badge key={loc} variant="outline" className="border-indigo-400 dark:border-indigo-700">
                      <span>{loc}</span>
                      <button onClick={() => handleRemoveLoc(loc)} className="ml-1.5 text-muted-foreground hover:text-foreground">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Remote, Bengaluru, San Francisco..."
                    value={newLocInput}
                    onChange={(e) => setNewLocInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddLoc())}
                  />
                  <Button type="button" variant="outline" onClick={handleAddLoc}>
                    <Plus className="h-4 w-4 mr-1" /> Add Location
                  </Button>
                </div>
              </div>

              {/* Work Mode checkboxes */}
              <div className="space-y-2">
                <Label>Work Arrangement</Label>
                <div className="flex gap-3">
                  {(["Remote", "Hybrid", "On-site"] as const).map((mode) => {
                    const isSelected = preferences.workModes.includes(mode);
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          setPreferences((p) => ({
                            ...p,
                            workModes: isSelected
                              ? p.workModes.filter((m) => m !== mode)
                              : [...p.workModes, mode],
                          }));
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${isSelected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-muted/30 text-muted-foreground border-border hover:border-slate-400"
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

          {/* STEP 4: AI SETUP */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                  <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-2">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>AI Semantic Reasoning • BYOK Support</span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground">Choose your matching engine</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Connect your AI provider for deep semantic evaluations and interview prep, or continue with our built-in free engine.
                  </p>
                </div>

                  {/* Option 1: AI Provider (Recommended) */}
                  <div className="p-4 rounded-2xl border-2 border-indigo-500/30 bg-indigo-50/20 dark:bg-indigo-950/20 space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-foreground">Option 1: Connect Your AI Key</span>
                        <Badge className="bg-indigo-600 text-white text-[10px] font-bold">Recommended</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Groq and Gemini Flash provide free high-speed tier keys. Deep LLM reasoning unlocks transparent skill gap breakdowns and tailored interview preparation.
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      <div className="space-y-1.5">
                        <Label className="text-xs">AI Provider</Label>
                        <Select
                          value={aiConfig.provider}
                          onValueChange={(val: AiProvider) => {
                            setAiConfig((c) => ({ ...c, provider: val, isValid: false }));
                            setKeyTestResult(null);
                          }}
                        >
                          <SelectTrigger className="h-9 text-xs rounded-xl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="groq">Groq (Recommended - Free Tier, Fast Llama 3.3)</SelectItem>
                            <SelectItem value="gemini">Google Gemini (Gemini 1.5 Flash - Free Tier)</SelectItem>
                            <SelectItem value="openai">OpenAI (GPT-4o / GPT-4o-mini)</SelectItem>
                            <SelectItem value="claude">Anthropic Claude (Claude 3.5 Sonnet / Haiku)</SelectItem>
                            <SelectItem value="deepseek">DeepSeek (DeepSeek V3 / R1)</SelectItem>
                            <SelectItem value="custom">Custom Endpoint (OpenRouter / Ollama / Local)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {aiConfig.provider === "custom" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          <div className="space-y-1">
                            <Label className="text-xs">Base URL</Label>
                            <Input
                              placeholder="https://openrouter.ai/api/v1"
                              value={aiConfig.customBaseUrl || ""}
                              onChange={(e) => setAiConfig((c) => ({ ...c, customBaseUrl: e.target.value }))}
                              className="h-9 text-xs font-mono rounded-xl"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Model Identifier</Label>
                            <Input
                              placeholder="e.g. meta-llama/llama-3.3-70b-instruct"
                              value={aiConfig.model || ""}
                              onChange={(e) => setAiConfig((c) => ({ ...c, model: e.target.value }))}
                              className="h-9 text-xs font-mono rounded-xl"
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <Label className="text-xs">API Key</Label>
                        <div className="flex gap-2">
                          <Input
                            type="password"
                            placeholder={
                              aiConfig.provider === "groq"
                                ? "gsk_..."
                                : aiConfig.provider === "gemini"
                                  ? "AIza..."
                                  : aiConfig.provider === "claude"
                                    ? "sk-ant-..."
                                    : aiConfig.provider === "deepseek"
                                      ? "sk-..."
                                      : aiConfig.provider === "custom"
                                        ? "sk-or-... or custom token"
                                        : "sk-proj-..."
                            }
                            value={aiConfig.apiKey}
                            onChange={(e) => {
                              setAiConfig((c) => ({ ...c, apiKey: e.target.value, isValid: false }));
                              setKeyTestResult(null);
                            }}
                            className="font-mono text-xs h-9 rounded-xl"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleTestKey}
                            disabled={isTestingKey || !aiConfig.apiKey}
                            className="rounded-xl text-xs h-9 shrink-0"
                          >
                            {isTestingKey ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
                            Test Key
                          </Button>
                        </div>
                      </div>

                      {keyTestResult && (
                        <div
                          className={`p-3 rounded-xl text-xs flex items-center space-x-2 ${keyTestResult.valid
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                              : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20"
                            }`}
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>{keyTestResult.message}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Option 2: 100% Free Built-in Matching (Fast Start) */}
                  <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-50/20 dark:bg-emerald-950/20 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-foreground">Option 2: Built-in Free Matching Engine</span>
                          <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                            Fast Start • No Key Needed
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Zero configuration required. Evaluates your verified skills, experience, target titles, and location preferences completely free forever.
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 text-xs font-semibold rounded-xl shrink-0"
                        onClick={() => {
                          setAiConfig((c) => ({ ...c, isValid: false }));
                          setStep(5);
                        }}
                      >
                        Use Free Engine (Skip Key) &rarr;
                      </Button>
                    </div>
                  </div>
                </div>
          )}

                {/* STEP 5: REVIEW & ACTIVATE */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-foreground">Review and activate your AI Agent</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Everything is configured. Review your agent setup below and launch your automated discovery process.
                      </p>
                    </div>

                    <div className="bg-muted/30 border border-border rounded-xl p-5 space-y-4">
                      <div className="flex justify-between items-start pb-3 border-b border-border">
                        <div>
                          <span className="text-xs text-muted-foreground uppercase font-semibold">Candidate Headline</span>
                          <p className="text-sm font-bold text-foreground">{profile.headline || "Software Engineer"}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-muted-foreground uppercase font-semibold">Experience</span>
                          <p className="text-sm font-bold text-foreground">{profile.experienceYears} Years</p>
                        </div>
                      </div>

                      <div>
                        <span className="text-xs text-muted-foreground uppercase font-semibold">Verified Skills</span>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {profile.skills.slice(0, 10).map((s) => (
                            <Badge key={s} variant="secondary" className="text-xs">
                              {s}
                            </Badge>
                          ))}
                          {profile.skills.length > 10 && (
                            <span className="text-xs text-muted-foreground self-center">
                              +{profile.skills.length - 10} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="text-xs text-muted-foreground uppercase font-semibold">Target Roles & Locations</span>
                        <p className="text-xs text-foreground mt-1">
                          {preferences.desiredTitles.join(", ")} &bull; {preferences.preferredLocations.join(", ")} (
                          {preferences.workModes.join("/")})
                        </p>
                      </div>

                      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Matching Tier:</span>
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                          {aiConfig.isValid ? `BYOK AI Active (${aiConfig.provider.toUpperCase()})` : "Free Rule Matching Engine"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Bottom Controls */}
              <div className="p-4 bg-muted/40 border-t border-border flex items-center justify-between">
                {step > 1 ? (
                  <Button variant="ghost" size="sm" onClick={() => setStep(step - 1)}>
                    <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
                  </Button>
                ) : (
                  <div />
                )}

                <div className="flex items-center space-x-2">
                  {step < 5 ? (
                    <Button
                      size="sm"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white"
                      onClick={() => setStep(step + 1)}
                    >
                      Continue <ArrowRight className="h-4 w-4 ml-1.5" />
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20"
                      onClick={handleFinish}
                    >
                      <CheckCircle2 className="h-4 w-4 mr-1.5" /> Activate Search Agent
                    </Button>
                  )}
                </div>
              </div>
            </DialogContent>
    </Dialog>
        );
}
