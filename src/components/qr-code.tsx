import { create } from 'qrcode';
import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

type Props = { value: string; size?: number; color?: string; background?: string };

/** Renders a QR code as a single SVG path (pure JS encoder + react-native-svg, works in Expo Go). */
export function QRCode({ value, size = 180, color = '#1A1B1F', background = '#FFFFFF' }: Props) {
  const { path, cells } = useMemo(() => {
    const { modules } = create(value, { errorCorrectionLevel: 'M' });
    const quiet = 2;
    let d = '';
    for (let y = 0; y < modules.size; y++) {
      for (let x = 0; x < modules.size; x++) {
        if (modules.data[y * modules.size + x]) d += `M${x + quiet} ${y + quiet}h1v1h-1z`;
      }
    }
    return { path: d, cells: modules.size + quiet * 2 };
  }, [value]);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${cells} ${cells}`} accessibilityLabel="QR code">
      <Rect x={0} y={0} width={cells} height={cells} fill={background} />
      <Path d={path} fill={color} />
    </Svg>
  );
}
