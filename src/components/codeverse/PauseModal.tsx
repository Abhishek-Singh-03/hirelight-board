import { Play, RotateCcw, Volume2, VolumeX, Map as MapIcon } from "lucide-react";

interface PauseModalProps {
  open: boolean;
  soundEnabled: boolean;
  onResume: () => void;
  onRestart?: () => void;
  onToggleSound: () => void;
  onReturnToMap: () => void;
}

export function PauseModal({
  open,
  soundEnabled,
  onResume,
  onRestart,
  onToggleSound,
  onReturnToMap,
}: PauseModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
      <div className="cv-parchment-panel w-full max-w-sm p-5 space-y-3 text-center">
        <h2 className="text-lg font-extrabold text-[#1b2e22]">Game Paused</h2>
        <p className="text-xs text-[#5f6f64]">Your progress is safely saved.</p>

        <div className="space-y-2 pt-2">
          <button type="button" onClick={onResume} className="cv-btn-primary w-full py-2.5 text-sm flex items-center justify-center gap-2">
            <Play className="h-4 w-4" /> Resume Adventure
          </button>

          {onRestart && (
            <button type="button" onClick={onRestart} className="cv-btn-secondary w-full py-2.5 text-xs flex items-center justify-center gap-2">
              <RotateCcw className="h-4 w-4" /> Restart Mission
            </button>
          )}

          <button type="button" onClick={onToggleSound} className="cv-btn-secondary w-full py-2.5 text-xs flex items-center justify-center gap-2">
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>Sound: {soundEnabled ? "On" : "Muted"}</span>
          </button>

          <button type="button" onClick={onReturnToMap} className="cv-btn-forest w-full py-2.5 text-xs flex items-center justify-center gap-2">
            <MapIcon className="h-4 w-4" /> Return to World Map
          </button>
        </div>
      </div>
    </div>
  );
}
