import { SymbolView } from 'expo-symbols';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

/**
 * Design B icons: SF Symbols on iOS, Material Symbols (what the Stitch designs use)
 * on Android and web. Keys are the Material Symbol names.
 */
const SF: Record<string, SFSymbol> = {
  account_circle: 'person.crop.circle',
  add: 'plus',
  add_a_photo: 'camera.fill',
  add_circle: 'plus.circle.fill',
  arrow_back: 'arrow.left',
  arrow_back_ios_new: 'chevron.left',
  arrow_forward: 'arrow.right',
  arrow_upward: 'arrow.up',
  auto_fix_high: 'wand.and.stars',
  bakery_dining: 'takeoutbag.and.cup.and.straw.fill',
  bedtime: 'moon.fill',
  bolt: 'bolt.fill',
  bookmark: 'bookmark.fill',
  bookmark_border: 'bookmark',
  call: 'phone.fill',
  campaign: 'megaphone.fill',
  cancel: 'xmark.circle.fill',
  celebration: 'party.popper.fill',
  chat_bubble: 'bubble.left.fill',
  check: 'checkmark',
  check_box: 'checkmark.square.fill',
  check_box_outline_blank: 'square',
  check_circle: 'checkmark.circle.fill',
  chevron_right: 'chevron.right',
  close: 'xmark',
  content_copy: 'doc.on.doc',
  delete: 'trash',
  diamond: 'diamond.fill',
  directions: 'arrow.triangle.turn.up.right.diamond.fill',
  eco: 'leaf.fill',
  edit: 'pencil',
  edit_note: 'square.and.pencil',
  expand_more: 'chevron.down',
  explore: 'safari.fill',
  face: 'faceid',
  favorite: 'heart.fill',
  folder: 'folder.fill',
  format_list_bulleted: 'list.bullet',
  grid_view: 'square.grid.2x2',
  group: 'person.2.fill',
  how_to_vote: 'hand.raised.fill',
  insights: 'chart.line.uptrend.xyaxis',
  ios_share: 'square.and.arrow.up',
  language: 'globe',
  library_books: 'books.vertical',
  lightbulb: 'lightbulb.fill',
  local_fire_department: 'flame.fill',
  location_on: 'mappin',
  lock: 'lock',
  logout: 'rectangle.portrait.and.arrow.right',
  mail: 'envelope',
  map: 'map',
  mic: 'mic.fill',
  military_tech: 'medal.fill',
  more_horiz: 'ellipsis',
  near_me: 'location.fill',
  nights_stay: 'moon.stars.fill',
  panorama: 'photo.fill',
  person: 'person.fill',
  photo_camera: 'camera.fill',
  playlist_add: 'plus.circle',
  push_pin: 'pin.fill',
  qr_code: 'qrcode',
  qr_code_scanner: 'qrcode.viewfinder',
  receipt_long: 'doc.text',
  remove_circle: 'minus.circle',
  restart_alt: 'arrow.counterclockwise',
  restaurant: 'fork.knife',
  restaurant_menu: 'fork.knife.circle.fill',
  schedule: 'clock',
  search: 'magnifyingglass',
  sentiment_very_satisfied: 'face.smiling',
  share: 'square.and.arrow.up',
  shuffle: 'shuffle',
  star: 'star.fill',
  stars: 'sparkles',
  storefront: 'storefront',
  swap_vert: 'arrow.up.arrow.down',
  thumb_down: 'hand.thumbsdown',
  thumb_up: 'hand.thumbsup.fill',
  trending_up: 'chart.line.uptrend.xyaxis',
  verified: 'checkmark.seal.fill',
  verified_user: 'checkmark.shield.fill',
  view_list: 'list.bullet',
  visibility: 'eye',
  visibility_off: 'eye.slash',
};

export type IconName = keyof typeof SF;

type Props = {
  name: IconName;
  size?: number;
  color?: ColorValue;
  style?: StyleProp<ViewStyle>;
};

export function Icon({ name, size = 20, color, style }: Props) {
  return (
    <SymbolView
      name={{ ios: SF[name], android: name as never, web: name as never }}
      size={size}
      tintColor={color}
      style={[{ width: size, height: size }, style]}
    />
  );
}
