/** Floating tab bar metrics used across App + screens. */
export const TAB_BAR_HEIGHT = 64;
export const TAB_BAR_GAP = 12;
export const TAB_CONTENT_GAP = 24;

/** Distance from the physical bottom edge to the bottom of the tab bar. */
export function tabBarBottom(insetsBottom: number) {
  return Math.max(insetsBottom, 0) + TAB_BAR_GAP;
}

/** Scroll/content padding so lists clear the floating tab bar + system nav. */
export function tabScreenBottomPadding(insetsBottom: number) {
  return tabBarBottom(insetsBottom) + TAB_BAR_HEIGHT + TAB_CONTENT_GAP;
}

/** Bottom padding for stack screens without the tab bar. */
export function stackScreenBottomPadding(insetsBottom: number) {
  return Math.max(insetsBottom, 0) + 24;
}
