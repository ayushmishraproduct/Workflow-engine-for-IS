/**
 * A small, hand-drawn icon set for this product's brand surfaces (sidebar,
 * landing page, section headers, workflow node types). Deliberately NOT the
 * stock lucide-react glyphs used everywhere else in AI-scaffolded apps --
 * each shape is composed to literally represent the concept it labels
 * (e.g. the workflow icon is an actual small node graph, the prompt icon is
 * a script line with a variable chip).
 *
 * All icons share the same 24x24 viewBox / stroke contract as lucide so
 * they drop into the same `size-*` utility classes.
 */
import type { SVGProps } from "react";

export type BrandIconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: BrandIconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

/** Brand mark: a nudge/notification bubble with a small ping. */
export function NudgeMarkIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <path d="M4 8.5A3.5 3.5 0 0 1 7.5 5h6A3.5 3.5 0 0 1 17 8.5v3A3.5 3.5 0 0 1 13.5 15H10l-3.5 3v-3A3.5 3.5 0 0 1 4 11.5v-3Z" />
      <circle cx="19" cy="6" r="1.3" fill="currentColor" stroke="none" />
      <path d="M20.8 4.4a3 3 0 0 1 0 4.2" opacity={0.55} />
    </Base>
  );
}

/** Prompt Builder: a script line with a tagged variable chip. */
export function PromptScriptIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <rect x="3.5" y="4" width="17" height="16" rx="3.5" />
      <path d="M7 8.75h10" />
      <path d="M7 12h5.5" />
      <rect x="7" y="14.75" width="5.5" height="2.75" rx="1.375" />
    </Base>
  );
}

/** Workflow Designer: an actual little node graph (two sources into one). */
export function FlowGraphIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <circle cx="5" cy="6" r="2.1" />
      <circle cx="5" cy="18" r="2.1" />
      <circle cx="16.5" cy="12" r="2.3" />
      <path d="M6.8 7 14.5 11" />
      <path d="M6.8 17 14.5 13" />
      <path d="M18.8 12H21" />
    </Base>
  );
}

/** Campaign Control: a target being reached, i.e. outbound execution. */
export function TargetReachIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <circle cx="11" cy="13" r="7.25" />
      <circle cx="11" cy="13" r="3.75" />
      <circle cx="11" cy="13" r="0.6" fill="currentColor" stroke="none" />
      <path d="M16 8 20.5 3.5" />
      <path d="M20.5 6.7V3.5h-3.2" />
    </Base>
  );
}

/** Voice Call node/action: a signal waveform. */
export function VoiceWaveIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <rect x="3.75" y="10" width="2.1" height="4" rx="1.05" />
      <rect x="8.25" y="6.5" width="2.1" height="11" rx="1.05" />
      <rect x="12.75" y="3.5" width="2.1" height="17" rx="1.05" />
      <rect x="17.25" y="7.5" width="2.1" height="9" rx="1.05" />
    </Base>
  );
}

/** WhatsApp Message node: a chat bubble with a delivered check. */
export function ChatCheckIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <path d="M4 8A4 4 0 0 1 8 4h8a4 4 0 0 1 4 4v4.5a4 4 0 0 1-4 4h-6l-4 3v-3.35A4 4 0 0 1 4 12.5V8Z" />
      <path d="m8.5 10 1.9 1.9 3.9-3.9" />
    </Base>
  );
}

/** Filter node: dots being funneled down to one. */
export function FunnelDotsIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <path d="M5 5.5h14" />
      <path d="M6.5 5.5 11 12.2v6.3" />
      <path d="M17.5 5.5 13 12.2v3.3" />
      <circle cx="8.5" cy="3" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="3" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="11" cy="20.5" r="0.9" fill="currentColor" stroke="none" />
    </Base>
  );
}

/** Trigger node: a milestone flag (fires when a stage is reached). */
export function MilestoneFlagIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <path d="M6 21V4" />
      <path d="M6 5h10.5l-2.5 3.25L16.5 11.5H6" />
    </Base>
  );
}

/** Delay node: an hourglass. */
export function HourglassIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <path d="M6.5 4h11M6.5 20h11" />
      <path d="M7.5 4c0 3.4 2 5.6 4.5 6.4C9.5 11.2 7.5 13.4 7.5 16.8" />
      <path d="M16.5 4c0 3.4-2 5.6-4.5 6.4 2.5.8 4.5 3 4.5 6.4" />
    </Base>
  );
}

/** AND Gate node: two branches that must both join. */
export function GateAndIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <path d="M6 4v5a3.5 3.5 0 0 0 3.5 3.5" />
      <path d="M18 4v5a3.5 3.5 0 0 1-3.5 3.5" />
      <rect
        x="10.15"
        y="10.65"
        width="3.7"
        height="3.7"
        rx="1"
        transform="rotate(45 12 12.5)"
      />
      <path d="M12 14.3V20" />
    </Base>
  );
}

/** OR Gate node: either branch alone can pass through. */
export function GateOrIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <path d="M6 4v5a3.5 3.5 0 0 0 3.5 3.5" />
      <path d="M18 4v5a3.5 3.5 0 0 1-3.5 3.5" />
      <circle cx="12" cy="12.5" r="1.85" strokeDasharray="1.2 2.1" />
      <path d="M12 14.35V20" />
    </Base>
  );
}

/** Assign to Agent: hand off a lead to a human counsellor. */
export function AgentHandoffIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <circle cx="9" cy="8" r="2.4" />
      <path d="M4.5 18.5c.4-3 2.4-4.6 4.5-4.6s4.1 1.6 4.5 4.6" />
      <path d="M15.5 10.5h4.5" />
      <path d="M17.75 8.25v4.5" />
    </Base>
  );
}

/** SMS node: a phone with a short message pulse. */
export function SmsBubbleIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
      <path d="M10 5.5h4" />
      <path d="M9.5 10h5" />
      <path d="M9.5 13h3.5" />
      <circle cx="12" cy="18.5" r="0.85" fill="currentColor" stroke="none" />
    </Base>
  );
}

/** Email node: an envelope. */
export function MailEnvelopeIcon(props: BrandIconProps) {
  return (
    <Base {...props}>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="m4.5 7.5 7.5 5.5 7.5-5.5" />
    </Base>
  );
}
