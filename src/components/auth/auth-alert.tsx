import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "cn";

interface AuthAlertProps {
  variant: "error" | "success";
  message: string;
}

export function AuthAlert({ variant, message }: AuthAlertProps) {
  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm",
        isError
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-accent-growth/30 bg-accent-growth/10 text-accent-growth"
      )}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
      )}
      <p className="leading-snug">{message}</p>
    </div>
  );
}
