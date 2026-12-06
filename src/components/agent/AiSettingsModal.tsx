import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserAiConfiguration, AiProvider } from "@/lib/agent/types";
import { testAiKeyConnection } from "@/lib/agent/aiProviderClient";
import { toast } from "@/hooks/use-toast";
import { KeyRound, ShieldCheck, CheckCircle2, Trash2, Loader2, ExternalLink } from "lucide-react";

interface AiSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: UserAiConfiguration;
  onSave: (config: UserAiConfiguration) => void;
  onDelete: () => void;
}

export function AiSettingsModal({ open, onOpenChange, config, onSave, onDelete }: AiSettingsModalProps) {
  const [provider, setProvider] = useState<AiProvider>(config.provider || "groq");
  const [apiKey, setApiKey] = useState(config.apiKey || "");
  const [customBaseUrl, setCustomBaseUrl] = useState(config.customBaseUrl || "");
  const [model, setModel] = useState(config.model || "");
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ valid: boolean; message: string; selectedModel?: string } | null>(null);

  const handleTest = async () => {
    if (!apiKey.trim()) {
      toast({ title: "API Key Required", description: "Please enter an API key to test.", variant: "destructive" });
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    const res = await testAiKeyConnection(provider, apiKey, customBaseUrl);
    setIsTesting(false);
    setTestResult(res);

    if (res.valid) {
      if (res.selectedModel && !model) {
        setModel(res.selectedModel);
      }
      toast({ title: "Success", description: res.message });
    } else {
      toast({ title: "Verification Failed", description: res.message, variant: "destructive" });
    }
  };

  const handleSave = () => {
    onSave({
      provider,
      apiKey: apiKey.trim(),
      customBaseUrl: customBaseUrl.trim() || undefined,
      model: model.trim() || undefined,
      isValid: testResult ? testResult.valid : Boolean(apiKey.trim()),
      lastTestedAt: new Date().toISOString(),
    });
    toast({ title: "AI Settings Saved", description: "Your AI configuration has been updated." });
    onOpenChange(false);
  };

  const providerLinks: Record<AiProvider, { name: string; url: string; note: string }> = {
    groq: {
      name: "Groq Cloud Console",
      url: "https://console.groq.com/keys",
      note: "Free generous rate limits with ultra-fast Llama 3.3 70B inference.",
    },
    gemini: {
      name: "Google AI Studio",
      url: "https://aistudio.google.com/app/apikey",
      note: "Generous free tier for Gemini 1.5 Flash models.",
    },
    openai: {
      name: "OpenAI Platform",
      url: "https://platform.openai.com/api-keys",
      note: "Standard OpenAI API key (supports GPT-4o and GPT-4o-mini).",
    },
    claude: {
      name: "Anthropic Console",
      url: "https://console.anthropic.com/settings/keys",
      note: "Anthropic API key for Claude 3.5 Sonnet & Claude 3.5 Haiku.",
    },
    deepseek: {
      name: "DeepSeek Platform",
      url: "https://platform.deepseek.com/api_keys",
      note: "DeepSeek API key for DeepSeek V3 and DeepSeek R1 reasoning.",
    },
    custom: {
      name: "OpenRouter / Custom Endpoint",
      url: "https://openrouter.ai/keys",
      note: "Connect any OpenAI-compatible API endpoint (OpenRouter, Ollama, vLLM).",
    },
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] sm:w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-background border border-border rounded-xl shadow-xl">
        <DialogHeader>
          <div className="flex items-center space-x-2">
            <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold">AI Provider Settings (BYOK)</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Configure your personal AI key for deep match insights.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Privacy Notice */}
          <div className="p-3 bg-muted/40 rounded-xl border border-border flex items-start space-x-2.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-foreground">Zero Markup & Privacy Preserved</span>
              <p className="mt-0.5">
                Your API key is used strictly to process your match evaluations. AI usage is billed directly by your AI provider.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>AI Provider</Label>
            <Select
              value={provider}
              onValueChange={(val: AiProvider) => {
                setProvider(val);
                setTestResult(null);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="groq">Groq (Recommended - Llama 3.3 70B, Free Tier)</SelectItem>
                <SelectItem value="gemini">Google Gemini (Gemini 1.5 Flash / Pro, Free Tier)</SelectItem>
                <SelectItem value="openai">OpenAI (GPT-4o / GPT-4o-mini)</SelectItem>
                <SelectItem value="claude">Anthropic Claude (Claude 3.5 Sonnet / Haiku)</SelectItem>
                <SelectItem value="deepseek">DeepSeek (DeepSeek V3 / R1)</SelectItem>
                <SelectItem value="custom">Custom Endpoint (OpenRouter / Ollama / Local)</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex justify-between items-center text-[11px] text-muted-foreground pt-1">
              <span>{providerLinks[provider].note}</span>
              <a
                href={providerLinks[provider].url}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 hover:underline flex items-center"
              >
                Get Key <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </div>
          </div>

          {provider === "custom" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <Label className="text-xs">Base URL</Label>
                <Input
                  placeholder="https://openrouter.ai/api/v1"
                  value={customBaseUrl}
                  onChange={(e) => setCustomBaseUrl(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Model Name (Optional)</Label>
                <Input
                  placeholder="e.g. meta-llama/llama-3.3-70b-instruct"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>API Key</Label>
            <Input
              type="password"
              placeholder={
                provider === "groq"
                  ? "gsk_..."
                  : provider === "gemini"
                  ? "AIza..."
                  : provider === "claude"
                  ? "sk-ant-..."
                  : provider === "deepseek"
                  ? "sk-..."
                  : provider === "custom"
                  ? "sk-or-... or token"
                  : "sk-..."
              }
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setTestResult(null);
              }}
              className="font-mono text-xs"
            />
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-lg text-xs flex items-center space-x-2 ${
                testResult.valid
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border border-emerald-300"
                  : "bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300 border border-red-300"
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border">
          {config.apiKey ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:bg-destructive/10"
              onClick={() => {
                onDelete();
                setApiKey("");
                setTestResult(null);
                toast({ title: "API Key Deleted", description: "Reverted to free rule matching engine." });
                onOpenChange(false);
              }}
            >
              <Trash2 className="h-4 w-4 mr-1.5" /> Remove Key
            </Button>
          ) : (
            <div />
          )}

          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTest}
              disabled={isTesting || !apiKey.trim()}
            >
              {isTesting && <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />}
              Test Connection
            </Button>
            <Button
              type="button"
              size="sm"
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              onClick={handleSave}
            >
              Save Configuration
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
