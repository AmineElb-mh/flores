import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

/** Meldingen in FLORES.-stijl (altijd licht thema; geen next-themes nodig). */
const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    theme="light"
    className="toaster group"
    icons={{
      success: <CircleCheckIcon className="size-4 text-rose-700" />,
      info: <InfoIcon className="size-4" />,
      warning: <TriangleAlertIcon className="size-4" />,
      error: <OctagonXIcon className="size-4" />,
      loading: <Loader2Icon className="size-4 animate-spin" />,
    }}
    style={
      {
        "--normal-bg": "var(--white)",
        "--normal-text": "var(--ink)",
        "--normal-border": "var(--line)",
        "--border-radius": "var(--radius-panel)",
      } as React.CSSProperties
    }
    toastOptions={{ classNames: { toast: "font-sans shadow-panel" } }}
    {...props}
  />
)

export { Toaster }
