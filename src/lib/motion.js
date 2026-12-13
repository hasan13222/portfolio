import { flushSync } from "react-dom";

// Runs a React state update inside a View Transition, so the browser morphs the old layout into
// the new one (the theme crossfading, project cards gliding to their new places). Where View
// Transitions aren't supported the update simply happens. Reduced motion is handled in
// globals.css, which keeps the crossfade but drops the movement.
//
// `scope` is a class put on <html> for the length of the transition. Project cards only take a
// view-transition-name under `vt-cards` (see globals.css): named all the time, they would be
// lifted above the root snapshot in every transition, hiding the sticky navbar during a theme switch.
export function withViewTransition(update, scope) {
  if (typeof document === "undefined" || typeof document.startViewTransition !== "function") {
    update();
    return;
  }
  const root = document.documentElement;
  if (scope) root.classList.add(scope);
  // flushSync commits the update (and its effects) inside the callback, so the browser's
  // "after" snapshot shows the new state.
  const transition = document.startViewTransition(() => flushSync(update));
  if (scope) {
    const done = () => root.classList.remove(scope);
    Promise.resolve(transition?.finished).then(done, done);
  }
}

// The class that names project cards for a transition.
export const CARDS_SCOPE = "vt-cards";

// A valid view-transition-name for a project: backend ids can start with a digit.
export function projectTransitionName(id) {
  return `project-${String(id).replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
