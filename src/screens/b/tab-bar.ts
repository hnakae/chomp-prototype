import type { TextStyle, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Bottom tab bar sizes for Designs B and C, in points. They match Spotify's iPhone tab bar,
 * measured from a screenshot: icon tops 43 points above the home-indicator area, letter
 * tops 12 above it, label baselines 4 above it, so the home-indicator area stays clear.
 */
export const TAB_BAR = {
  /** Space above the icons. With the rest, the bar is iOS's standard 49 points plus the inset. */
  paddingTop: 6,
  iconSize: 22,
  /** Space between the icon and the label's text line (about 10 points to the letter tops). */
  labelGap: 6,
  labelSize: 11.5,
  labelLineHeight: 14,
  /** Space between the label's text line and the home-indicator area (baseline about 4 above it). */
  paddingBottom: 1,
  /** Smallest space under the labels when the device has no bottom inset (web, iPhones with a Home button). */
  minInset: 4,
};

/** Screen options that style the Design B and C bottom tab bars. */
export function useTabBarStyles() {
  const insets = useSafeAreaInsets();
  const paddingBottom = Math.max(insets.bottom, TAB_BAR.minInset) + TAB_BAR.paddingBottom;
  const contentHeight = TAB_BAR.paddingTop + TAB_BAR.iconSize + TAB_BAR.labelGap + TAB_BAR.labelLineHeight;

  const tabBarStyle: ViewStyle = {
    height: contentHeight + paddingBottom,
    paddingTop: TAB_BAR.paddingTop,
    paddingBottom,
    backgroundColor: 'rgba(250,249,254,0.92)',
    borderTopWidth: 0,
    boxShadow: '0 -1px 12px rgba(0,0,0,0.03)',
  };
  const tabBarItemStyle: ViewStyle = { padding: 0 };
  // The default icon box is 28 points tall; match the icon so the gap below it is exact.
  const tabBarIconStyle: ViewStyle = { height: TAB_BAR.iconSize };
  const tabBarLabelStyle: TextStyle = {
    fontSize: TAB_BAR.labelSize,
    lineHeight: TAB_BAR.labelLineHeight,
    fontWeight: '500',
    marginTop: TAB_BAR.labelGap,
  };

  return { tabBarStyle, tabBarItemStyle, tabBarIconStyle, tabBarLabelStyle };
}
