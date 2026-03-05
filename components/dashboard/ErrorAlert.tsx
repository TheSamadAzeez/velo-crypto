import { AlertTriangle, X } from "lucide-react";

interface ErrorAlertProps {
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div className="flex items-start gap-3 rounded-sm border border-tv-red/30 bg-tv-red/10 px-4 py-3 text-[12px] font-mono text-tv-red">
      <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button onClick={onDismiss} className="text-tv-red/60 hover:text-tv-red transition-colors">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
