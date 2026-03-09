import { useState, useEffect } from 'react';
import { HexColorPicker } from 'react-colorful';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
}

export function ColorWheel({ colors, onColorsChange }: ColorWheelProps) {
  const [mode, setMode] = useState<'free' | 'recommended'>('free');
  const [primaryColor, setPrimaryColor] = useState(colors[0] || '#5135FF');
  const [secondaryColor, setSecondaryColor] = useState(colors[1] || '#FF5828');
  const [activeColor, setActiveColor] = useState<'primary' | 'secondary'>('primary');

  // 色彩推荐算法
  const getRecommendedColor = (baseColor: string): string => {
    // 转换为RGB
    const r = parseInt(baseColor.slice(1, 3), 16);
    const g = parseInt(baseColor.slice(3, 5), 16);
    const b = parseInt(baseColor.slice(5, 7), 16);

    // 转换为HSL
    const hsl = rgbToHsl(r, g, b);

    // 生成多种色彩调和方案
    const colorSchemes = {
      complementary: (h: number) => (h + 180) % 360,
      analogous1: (h: number) => (h + 30) % 360,
      analogous2: (h: number) => (h - 30 + 360) % 360,
      triadic1: (h: number) => (h + 120) % 360,
      triadic2: (h: number) => (h + 240) % 360,
      splitComplementary1: (h: number) => (h + 150) % 360,
      splitComplementary2: (h: number) => (h + 210) % 360
    };

    // 选择最佳色彩方案（这里选择互补色作为默认方案）
    // 实际应用中可以根据颜色的明度和饱和度选择更适合的方案
    const scheme = colorSchemes.complementary;
    const recommendedHue = scheme(hsl.h);

    // 调整推荐颜色的饱和度和明度，确保与基础颜色协调
    let recommendedS = hsl.s;
    let recommendedL = hsl.l;

    // 如果基础颜色太亮或太暗，调整推荐颜色的明度
    if (hsl.l > 0.7) {
      recommendedL = Math.max(0.3, hsl.l - 0.2);
    } else if (hsl.l < 0.3) {
      recommendedL = Math.min(0.7, hsl.l + 0.2);
    }

    const recommendedHsl = { h: recommendedHue, s: recommendedS, l: recommendedL };

    // 转换回RGB
    const rgb = hslToRgb(recommendedHsl.h, recommendedHsl.s, recommendedHsl.l);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  };

  // RGB转HSL
  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return { h: h * 360, s, l };
  };

  // HSL转RGB
  const hslToRgb = (h: number, s: number, l: number) => {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;

    if (0 <= h && h < 60) { r = c; g = x; b = 0; }
    else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
    else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
    else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
    else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
    else if (300 <= h && h < 360) { r = c; g = 0; b = x; }

    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);

    return { r, g, b };
  };

  // RGB转Hex
  const rgbToHex = (r: number, g: number, b: number) => {
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
  };

  // 当主颜色变化时，在推荐模式下更新次颜色
  useEffect(() => {
    if (mode === 'recommended') {
      const recommended = getRecommendedColor(primaryColor);
      setSecondaryColor(recommended);
    }
  }, [primaryColor, mode]);

  // 当颜色变化时，更新父组件
  useEffect(() => {
    onColorsChange([primaryColor, secondaryColor]);
  }, [primaryColor, secondaryColor, onColorsChange]);

  // 处理颜色选择
  const handleColorChange = (color: string) => {
    if (activeColor === 'primary') {
      setPrimaryColor(color);
    } else {
      setSecondaryColor(color);
    }
  };

  return (
    <div className="space-y-6">
      {/* 模式选择 */}
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm text-muted-foreground">Color Selection Mode</h3>
        <div className="flex gap-2">
          <Button
            variant={mode === 'free' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('free')}
          >
            Free
          </Button>
          <Button
            variant={mode === 'recommended' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setMode('recommended')}
          >
            Recommended
          </Button>
        </div>
      </div>

      {/* 色轮 */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex flex-col items-center space-y-6">
          {/* 颜色选择器 */}
          <div className="relative">
            <div className="w-64 h-64">
              <HexColorPicker
                color={activeColor === 'primary' ? primaryColor : secondaryColor}
                onChange={handleColorChange}
              />
            </div>

            {/* 颜色指示器 */}
            <div className="absolute top-4 left-4 right-4 flex justify-between">
              <button
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all",
                  activeColor === 'primary'
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary"
                )}
                onClick={() => setActiveColor('primary')}
                disabled={mode === 'recommended'}
              >
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: primaryColor }} />
                <span className="text-sm font-medium">Primary</span>
              </button>
              <button
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all",
                  activeColor === 'secondary'
                    ? "border-secondary bg-secondary/10"
                    : "border-border hover:border-secondary"
                )}
                onClick={() => setActiveColor('secondary')}
                disabled={mode === 'recommended'}
              >
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: secondaryColor }} />
                <span className="text-sm font-medium">
                  {mode === 'recommended' ? 'Recommended' : 'Secondary'}
                </span>
              </button>
            </div>
          </div>

          {/* 颜色信息 */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-md">
            <div className="flex flex-col items-center space-y-2">
              <span className="text-sm font-medium text-muted-foreground">Primary Color</span>
              <div className="w-16 h-16 rounded-full border-2 border-primary shadow-md" style={{ backgroundColor: primaryColor }} />
              <span className="text-xs font-mono">{primaryColor}</span>
            </div>
            <div className="flex flex-col items-center space-y-2">
              <span className="text-sm font-medium text-muted-foreground">
                {mode === 'recommended' ? 'Recommended Color' : 'Secondary Color'}
              </span>
              <div className="w-16 h-16 rounded-full border-2 border-secondary shadow-md" style={{ backgroundColor: secondaryColor }} />
              <span className="text-xs font-mono">{secondaryColor}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 颜色预览 */}
      <div className="h-24 rounded-xl border border-border overflow-hidden">
        <div
          className="w-full h-full"
          style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`
          }}
        />
      </div>
    </div>
  );
}
