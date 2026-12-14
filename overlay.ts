import { signal } from "nsh";
import { Window } from "nsh/desktop";

/** The overlay window is created on the first reminder and hidden after it;
 * it stays open so the next reminder is only a show. */
export const overlayCreated = signal(false);
/** Bumped for every reminder: the overlay restarts its shake on it. */
export const shakeToken = signal(0);
/** Whether the current reminder waits for the user to dismiss it. */
export const manualMode = signal(false);

export function hideOverlay() {
  Window.get("overlay")?.hide();
}
