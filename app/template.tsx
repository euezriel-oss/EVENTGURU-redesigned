/**
 * Route-change motion. A template remounts on navigation, so the enter
 * animation replays per page without the experimental ViewTransition flag.
 * Reduced-motion users get an instantly settled page (see globals.css).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route-enter">{children}</div>
}
