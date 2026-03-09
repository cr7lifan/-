/**
 * 色彩工具库 - 提供色彩转换和色彩理论算法
 * 基于 HSL 色彩空间和色轮理论
 */

export interface HSLColor {
  h: number; // 色相: 0-360
  s: number; // 饱和度: 0-100
  l: number; // 亮度: 0-100
}

export interface ColorHarmony {
  name: string;
  colors: string[];
  description: string;
}

/**
 * 将 HEX 颜色转换为 HSL
 */
export function hexToHsl(hex: string): HSLColor {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将 HSL 颜色转换为 HEX
 */
export function hslToHex(hsl: HSLColor): string {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number): number => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (c: number): string => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 将 HSL 转换为 RGB 对象
 */
export function hslToRgb(hsl: HSLColor): { r: number; g: number; b: number } {
  const hex = hslToHex(hsl);
  return {
    r: parseInt(hex.substring(1, 3), 16),
    g: parseInt(hex.substring(3, 5), 16),
    b: parseInt(hex.substring(5, 7), 16)
  };
}

/**
 * 计算两个颜色之间的色差（基于 HSL 空间）
 */
export function colorDistance(hsl1: HSLColor, hsl2: HSLColor): number {
  // 计算色相差异（考虑色环的循环性）
  let hDiff = Math.abs(hsl1.h - hsl2.h);
  if (hDiff > 180) hDiff = 360 - hDiff;

  // 加权计算总差异
  const sDiff = Math.abs(hsl1.s - hsl2.s);
  const lDiff = Math.abs(hsl1.l - hsl2.l);

  return Math.sqrt(hDiff * hDiff * 0.5 + sDiff * sDiff * 0.3 + lDiff * lDiff * 0.2);
}

/**
 * 生成互补色（色轮上相对的颜色）
 */
export function getComplementaryColor(hex: string): string {
  const hsl = hexToHsl(hex);
  return hslToHex({
    h: (hsl.h + 180) % 360,
    s: hsl.s,
    l: hsl.l
  });
}

/**
 * 生成类似色（色轮上相邻的颜色）
 */
export function getAnalogousColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ h: (hsl.h - 30 + 360) % 360, s: hsl.s, l: hsl.l }),
    hex,
    hslToHex({ h: (hsl.h + 30) % 360, s: hsl.s, l: hsl.l })
  ];
}

/**
 * 生成三角色（色轮上等距的三种颜色）
 */
export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ h: (hsl.h + 120) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 240) % 360, s: hsl.s, l: hsl.l })
  ];
}

/**
 * 生成分裂互补色
 */
export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ h: (hsl.h + 150) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 210) % 360, s: hsl.s, l: hsl.l })
  ];
}

/**
 * 生成四角色（矩形配色）
 */
export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ h: (hsl.h + 90) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 180) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 270) % 360, s: hsl.s, l: hsl.l })
  ];
}

/**
 * 生成单色系配色
 */
export function getMonochromaticColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hslToHex({ h: hsl.h, s: hsl.s, l: Math.max(20, hsl.l - 30) }),
    hslToHex({ h: hsl.h, s: hsl.s, l: Math.max(10, hsl.l - 15) }),
    hex,
    hslToHex({ h: hsl.h, s: hsl.s, l: Math.min(90, hsl.l + 15) }),
    hslToHex({ h: hsl.h, s: hsl.s, l: Math.min(95, hsl.l + 30) })
  ];
}

/**
 * 生成方形配色
 */
export function getSquareColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  return [
    hex,
    hslToHex({ h: (hsl.h + 90) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 180) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 270) % 360, s: hsl.s, l: hsl.l })
  ];
}

/**
 * 根据基础颜色生成所有色彩和谐方案
 */
export function generateColorHarmonies(baseColor: string): ColorHarmony[] {
  return [
    {
      name: 'Complementary',
      colors: [baseColor, getComplementaryColor(baseColor)],
      description: '高对比度的互补色搭配，视觉冲击力强'
    },
    {
      name: 'Analogous',
      colors: getAnalogousColors(baseColor),
      description: '类似色搭配，和谐统一，适合柔和设计'
    },
    {
      name: 'Triadic',
      colors: getTriadicColors(baseColor),
      description: '三角色搭配，色彩丰富且平衡'
    },
    {
      name: 'Split Complementary',
      colors: getSplitComplementaryColors(baseColor),
      description: '分裂互补色，对比强烈但更加柔和'
    },
    {
      name: 'Tetradic',
      colors: getTetradicColors(baseColor),
      description: '四角色搭配，色彩丰富多样'
    },
    {
      name: 'Monochromatic',
      colors: getMonochromaticColors(baseColor),
      description: '单色系搭配，简洁优雅'
    },
    {
      name: 'Square',
      colors: getSquareColors(baseColor),
      description: '方形配色，四种颜色均衡分布'
    }
  ];
}

/**
 * 根据基础颜色推荐最佳配色方案
 * 考虑色彩的对比度、和谐度和视觉效果
 */
export function recommendBestHarmony(baseColor: string): ColorHarmony {
  const hsl = hexToHsl(baseColor);
  const harmonies = generateColorHarmonies(baseColor);

  // 根据基础颜色的特性推荐最佳方案
  let recommended: ColorHarmony;

  // 高饱和度颜色适合互补色或分裂互补色
  if (hsl.s > 70) {
    if (hsl.l > 50) {
      recommended = harmonies.find(h => h.name === 'Split Complementary') || harmonies[3];
    } else {
      recommended = harmonies.find(h => h.name === 'Complementary') || harmonies[0];
    }
  }
  // 低饱和度颜色适合类似色或单色系
  else if (hsl.s < 30) {
    recommended = harmonies.find(h => h.name === 'Monochromatic') || harmonies[5];
  }
  // 中等饱和度适合三角色或四角色
  else {
    if (hsl.l > 40 && hsl.l < 60) {
      recommended = harmonies.find(h => h.name === 'Triadic') || harmonies[2];
    } else {
      recommended = harmonies.find(h => h.name === 'Analogous') || harmonies[1];
    }
  }

  return recommended;
}

/**
 * 计算两个颜色的对比度（WCAG标准）
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const lum1 = getLuminance(hex1);
  const lum2 = getLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

/**
 * 计算颜色的相对亮度
 */
function getLuminance(hex: string): number {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const toLinear = (c: number): number => {
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * 判断颜色是否为深色
 */
export function isDarkColor(hex: string): boolean {
  return getLuminance(hex) < 0.5;
}

/**
 * 根据背景色获取推荐的文字颜色
 */
export function getTextColor(backgroundColor: string): string {
  return isDarkColor(backgroundColor) ? '#FFFFFF' : '#000000';
}

/**
 * 从色轮位置获取颜色
 * @param angle 角度（0-360）
 * @param saturation 饱和度（0-100）
 * @param lightness 亮度（0-100）
 */
export function getColorFromWheel(angle: number, saturation: number = 80, lightness: number = 50): string {
  return hslToHex({
    h: Math.round(angle % 360),
    s: Math.round(saturation),
    l: Math.round(lightness)
  });
}

/**
 * 生成色轮上的颜色数组
 */
export function generateWheelColors(count: number = 12, saturation: number = 80, lightness: number = 50): string[] {
  const colors: string[] = [];
  const step = 360 / count;
  for (let i = 0; i < count; i++) {
    colors.push(getColorFromWheel(i * step, saturation, lightness));
  }
  return colors;
}
