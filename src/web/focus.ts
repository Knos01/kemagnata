/** Move keyboard and screen-reader users to the view that just opened. */
export function focusHeading(heading: HTMLElement) {
  heading.focus({ preventScroll: true });
}
