import { Loader2 } from "lucide-react";

/**
 * A button's label that swaps to a spinner and a progress phrase while its
 * action runs. Put it inside a button that also sets disabled and aria-busy.
 */
export default function BusyLabel({
  busy,
  busyText,
  children,
}: {
  busy: boolean;
  busyText: string;
  children: React.ReactNode;
}) {
  if (!busy) return <>{children}</>;
  return (
    <>
      <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
      <span role="status">{busyText}</span>
    </>
  );
}
