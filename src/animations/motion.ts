/**
 * Intentionally no additional motion layer.
 * The approved opening choreography and the Figma-matched circle transition live
 * in opening.ts and circleReveal.ts. Text nodes are left untouched so their
 * original nested typography spans, font sizes and weights remain intact.
 */
export function setupMotion(_root: HTMLElement, _mobile: boolean): () => void {
  return () => {};
}
