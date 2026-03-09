/**
 * 色彩工具库测试
 * 测试色彩转换和色彩理论算法的正确性
 */

import {
  hexToHsl,
  hslToHex,
  getComplementaryColor,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  getSquareColors,
  generateColorHarmonies,
  recommendBestHarmony,
  getContrastRatio,
  isDarkColor,
  getColorFromWheel,
  HSLColor
} from '../colorUtils';

describe('Color Utils', () => {
  describe('hexToHsl', () => {
    it('should convert pure red to HSL', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert pure green to HSL', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert pure blue to HSL', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    it('should convert white to HSL', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.h).toBe(0);
      expect(result.s).toBe(0);
      expect(result.l).toBe(100);
    });

    it('should convert black to HSL', () => {
      const result = hexToHsl('#000000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(0);
      expect(result.l).toBe(0);
    });
  });

  describe('hslToHex', () => {
    it('should convert HSL to pure red', () => {
      const result = hslToHex({ h: 0, s: 100, l: 50 });
      expect(result).toBe('#FF0000');
    });

    it('should convert HSL to pure green', () => {
      const result = hslToHex({ h: 120, s: 100, l: 50 });
      expect(result).toBe('#00FF00');
    });

    it('should convert HSL to pure blue', () => {
      const result = hslToHex({ h: 240, s: 100, l: 50 });
      expect(result).toBe('#0000FF');
    });

    it('should convert HSL to white', () => {
      const result = hslToHex({ h: 0, s: 0, l: 100 });
      expect(result).toBe('#FFFFFF');
    });

    it('should convert HSL to black', () => {
      const result = hslToHex({ h: 0, s: 0, l: 0 });
      expect(result).toBe('#000000');
    });
  });

  describe('round-trip conversion', () => {
    it('should maintain color after hex -> hsl -> hex conversion', () => {
      const testColors = ['#FF5733', '#33FF57', '#3357FF', '#FF33F5', '#F5FF33'];
      testColors.forEach(color => {
        const hsl = hexToHsl(color);
        const backToHex = hslToHex(hsl);
        // Allow small rounding differences
        expect(backToHex).toBe(color);
      });
    });
  });

  describe('getComplementaryColor', () => {
    it('should return correct complementary color for red', () => {
      const result = getComplementaryColor('#FF0000');
      const hsl = hexToHsl(result);
      expect(hsl.h).toBe(180); // Cyan
    });

    it('should return correct complementary color for green', () => {
      const result = getComplementaryColor('#00FF00');
      const hsl = hexToHsl(result);
      expect(hsl.h).toBe(300); // Magenta
    });

    it('should return correct complementary color for blue', () => {
      const result = getComplementaryColor('#0000FF');
      const hsl = hexToHsl(result);
      expect(hsl.h).toBe(60); // Yellow
    });
  });

  describe('getAnalogousColors', () => {
    it('should return 3 analogous colors', () => {
      const result = getAnalogousColors('#FF0000');
      expect(result).toHaveLength(3);
      expect(result[1]).toBe('#FF0000'); // Middle color should be the input
    });

    it('should have correct hue differences', () => {
      const baseColor = '#FF0000';
      const result = getAnalogousColors(baseColor);
      const baseHsl = hexToHsl(baseColor);
      const leftHsl = hexToHsl(result[0]);
      const rightHsl = hexToHsl(result[2]);

      // Check hue differences (approximately 30 degrees)
      const leftDiff = (baseHsl.h - leftHsl.h + 360) % 360;
      const rightDiff = (rightHsl.h - baseHsl.h + 360) % 360;
      expect(leftDiff).toBe(30);
      expect(rightDiff).toBe(30);
    });
  });

  describe('getTriadicColors', () => {
    it('should return 3 triadic colors', () => {
      const result = getTriadicColors('#FF0000');
      expect(result).toHaveLength(3);
    });

    it('should have 120 degree hue separation', () => {
      const baseColor = '#FF0000';
      const result = getTriadicColors(baseColor);
      const hsls = result.map(hexToHsl);

      const diff1 = (hsls[1].h - hsls[0].h + 360) % 360;
      const diff2 = (hsls[2].h - hsls[1].h + 360) % 360;

      expect(diff1).toBe(120);
      expect(diff2).toBe(120);
    });
  });

  describe('getSplitComplementaryColors', () => {
    it('should return 3 split complementary colors', () => {
      const result = getSplitComplementaryColors('#FF0000');
      expect(result).toHaveLength(3);
      expect(result[0]).toBe('#FF0000');
    });
  });

  describe('getTetradicColors', () => {
    it('should return 4 tetradic colors', () => {
      const result = getTetradicColors('#FF0000');
      expect(result).toHaveLength(4);
    });

    it('should have 90 degree hue separation', () => {
      const baseColor = '#FF0000';
      const result = getTetradicColors(baseColor);
      const hsls = result.map(hexToHsl);

      for (let i = 1; i < hsls.length; i++) {
        const diff = (hsls[i].h - hsls[i - 1].h + 360) % 360;
        expect(diff).toBe(90);
      }
    });
  });

  describe('getMonochromaticColors', () => {
    it('should return 5 monochromatic colors', () => {
      const result = getMonochromaticColors('#FF0000');
      expect(result).toHaveLength(5);
    });

    it('should have same hue for all colors', () => {
      const baseColor = '#FF0000';
      const result = getMonochromaticColors(baseColor);
      const baseHsl = hexToHsl(baseColor);

      result.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBe(baseHsl.h);
      });
    });

    it('should have varying lightness', () => {
      const baseColor = '#FF0000';
      const result = getMonochromaticColors(baseColor);
      const lightnesses = result.map(color => hexToHsl(color).l);

      // Check that lightness values are different
      const uniqueLightnesses = new Set(lightnesses);
      expect(uniqueLightnesses.size).toBeGreaterThan(1);
    });
  });

  describe('getSquareColors', () => {
    it('should return 4 square colors', () => {
      const result = getSquareColors('#FF0000');
      expect(result).toHaveLength(4);
    });

    it('should have 90 degree hue separation', () => {
      const baseColor = '#FF0000';
      const result = getSquareColors(baseColor);
      const hsls = result.map(hexToHsl);

      for (let i = 1; i < hsls.length; i++) {
        const diff = (hsls[i].h - hsls[i - 1].h + 360) % 360;
        expect(diff).toBe(90);
      }
    });
  });

  describe('generateColorHarmonies', () => {
    it('should return all harmony types', () => {
      const result = generateColorHarmonies('#FF0000');
      expect(result).toHaveLength(7);

      const names = result.map(h => h.name);
      expect(names).toContain('Complementary');
      expect(names).toContain('Analogous');
      expect(names).toContain('Triadic');
      expect(names).toContain('Split Complementary');
      expect(names).toContain('Tetradic');
      expect(names).toContain('Monochromatic');
      expect(names).toContain('Square');
    });

    it('should include descriptions for all harmonies', () => {
      const result = generateColorHarmonies('#FF0000');
      result.forEach(harmony => {
        expect(harmony.description).toBeTruthy();
        expect(harmony.description.length).toBeGreaterThan(0);
      });
    });
  });

  describe('recommendBestHarmony', () => {
    it('should return a valid harmony', () => {
      const result = recommendBestHarmony('#FF0000');
      expect(result).toBeDefined();
      expect(result.name).toBeTruthy();
      expect(result.colors).toBeDefined();
      expect(result.colors.length).toBeGreaterThan(0);
    });

    it('should recommend complementary for high saturation', () => {
      const result = recommendBestHarmony('#FF0000'); // High saturation red
      expect(result.name).toBe('Complementary');
    });

    it('should recommend monochromatic for low saturation', () => {
      const result = recommendBestHarmony('#808080'); // Gray (low saturation)
      expect(result.name).toBe('Monochromatic');
    });
  });

  describe('getContrastRatio', () => {
    it('should return high contrast for black and white', () => {
      const result = getContrastRatio('#000000', '#FFFFFF');
      expect(result).toBeGreaterThan(20);
    });

    it('should return low contrast for similar colors', () => {
      const result = getContrastRatio('#808080', '#858585');
      expect(result).toBeLessThan(2);
    });

    it('should be symmetric', () => {
      const result1 = getContrastRatio('#FF0000', '#0000FF');
      const result2 = getContrastRatio('#0000FF', '#FF0000');
      expect(result1).toBe(result2);
    });
  });

  describe('isDarkColor', () => {
    it('should return true for black', () => {
      expect(isDarkColor('#000000')).toBe(true);
    });

    it('should return false for white', () => {
      expect(isDarkColor('#FFFFFF')).toBe(false);
    });

    it('should return true for dark colors', () => {
      expect(isDarkColor('#1A1A1A')).toBe(true);
      expect(isDarkColor('#330000')).toBe(true);
    });

    it('should return false for light colors', () => {
      expect(isDarkColor('#E5E5E5')).toBe(false);
      expect(isDarkColor('#FFCCCC')).toBe(false);
    });
  });

  describe('getColorFromWheel', () => {
    it('should return correct color for angle 0 (red)', () => {
      const result = getColorFromWheel(0, 100, 50);
      const hsl = hexToHsl(result);
      expect(hsl.h).toBe(0);
    });

    it('should return correct color for angle 120 (green)', () => {
      const result = getColorFromWheel(120, 100, 50);
      const hsl = hexToHsl(result);
      expect(hsl.h).toBe(120);
    });

    it('should return correct color for angle 240 (blue)', () => {
      const result = getColorFromWheel(240, 100, 50);
      const hsl = hexToHsl(result);
      expect(hsl.h).toBe(240);
    });

    it('should handle angle wrapping', () => {
      const result1 = getColorFromWheel(360, 100, 50);
      const result2 = getColorFromWheel(0, 100, 50);
      expect(result1).toBe(result2);
    });
  });
});
