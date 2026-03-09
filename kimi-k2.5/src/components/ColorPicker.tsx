'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  generateColorHarmonies,
  recommendBestHarmony,
  ColorHarmony,
  hexToHsl,
  HSLColor
} from '@/lib/colorUtils';
import {
  Palette,
  Sparkles,
  Plus,
  Trash2,
  Check,
  RefreshCw,
  Info,
  Wand2
} from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

interface ColorPickerProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
  className?: string;
}

/**
 * 色彩选择器组件
 * 提供两种模式：
 * 1. 自由选择模式：使用色轮自由选择颜色
 * 2. 推荐选择模式：选择一个基础颜色，系统推荐配色方案
 */
export function ColorPicker({
  colors,
  onColorsChange,
  maxColors = 8,
  className
}: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [selectedColor, setSelectedColor] = useState<string>(colors[0] || '#5135FF');
  const [harmonies, setHarmonies] = useState<ColorHarmony[]>([]);
  const [recommended, setRecommended] = useState<ColorHarmony | null>(null);
  const [selectedHarmony, setSelectedHarmony] = useState<string | null>(null);
  const [showHarmonyInfo, setShowHarmonyInfo] = useState<string | null>(null);

  // 当基础颜色变化时更新配色方案
  useEffect(() => {
    const newHarmonies = generateColorHarmonies(selectedColor);
    setHarmonies(newHarmonies);
    const newRecommended = recommendBestHarmony(selectedColor);
    setRecommended(newRecommended);
  }, [selectedColor]);

  // 添加颜色
  const addColor = useCallback(() => {
    if (colors.length < maxColors) {
      onColorsChange([...colors, selectedColor]);
    }
  }, [colors, maxColors, onColorsChange, selectedColor]);

  // 移除颜色
  const removeColor = useCallback((index: number) => {
    if (colors.length > 1) {
      const newColors = colors.filter((_, i) => i !== index);
      onColorsChange(newColors);
    }
  }, [colors, onColorsChange]);

  // 更新特定位置的颜色
  const updateColor = useCallback((index: number, color: string) => {
    const newColors = [...colors];
    newColors[index] = color;
    onColorsChange(newColors);
  }, [colors, onColorsChange]);

  // 应用配色方案
  const applyHarmony = useCallback((harmony: ColorHarmony) => {
    onColorsChange(harmony.colors.slice(0, maxColors));
    setSelectedHarmony(harmony.name);
  }, [maxColors, onColorsChange]);

  // 应用推荐方案
  const applyRecommended = useCallback(() => {
    if (recommended) {
      applyHarmony(recommended);
    }
  }, [recommended, applyHarmony]);

  // 随机生成颜色
  const randomizeColor = useCallback(() => {
    const randomHue = Math.floor(Math.random() * 360);
    const randomSat = Math.floor(Math.random() * 40) + 60; // 60-100%
    const randomLight = Math.floor(Math.random() * 40) + 30; // 30-70%
    const hsl: HSLColor = { h: randomHue, s: randomSat, l: randomLight };

    // 转换为 hex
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

    const newColor = `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
    setSelectedColor(newColor);
  }, []);

  return (
    <div className={cn('space-y-6', className)}>
      {/* 模式切换 */}
      <div className="flex items-center gap-2 p-1 bg-muted rounded-lg">
        <button
          onClick={() => setMode('free')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
            mode === 'free'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Palette className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => setMode('recommend')}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all',
            mode === 'recommend'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Sparkles className="w-4 h-4" />
          推荐选择
        </button>
      </div>

      {mode === 'free' ? (
        /* 自由选择模式 */
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <ColorWheel
              value={selectedColor}
              onChange={setSelectedColor}
              size={220}
            />
          </div>

          {/* 已选颜色列表 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                已选颜色 ({colors.length}/{maxColors})
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={randomizeColor}
                  className="h-8 px-2"
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  随机
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={addColor}
                  disabled={colors.length >= maxColors}
                  className="h-8 px-2"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  添加
                </Button>
              </div>
            </div>

            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
              {colors.map((color, index) => (
                <div
                  key={index}
                  className={cn(
                    'flex items-center gap-3 p-2 rounded-lg border transition-all',
                    color === selectedColor
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-muted-foreground/30'
                  )}
                >
                  <button
                    onClick={() => setSelectedColor(color)}
                    className="w-10 h-10 rounded-lg border-2 border-border shadow-sm flex-shrink-0 transition-transform hover:scale-105"
                    style={{ backgroundColor: color }}
                  />
                  <Input
                    type="text"
                    value={color.toUpperCase()}
                    onChange={(e) => updateColor(index, e.target.value)}
                    className="flex-1 h-9 font-mono text-sm"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeColor(index)}
                    disabled={colors.length <= 1}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* 推荐选择模式 */
        <div className="space-y-4">
          {/* 基础颜色选择 */}
          <div className="flex flex-col items-center p-4 bg-muted/50 rounded-xl">
            <span className="text-sm font-medium text-muted-foreground mb-3">
              选择基础颜色
            </span>
            <ColorWheel
              value={selectedColor}
              onChange={setSelectedColor}
              size={180}
            />
          </div>

          {/* 推荐方案 */}
          {recommended && (
            <div className="p-4 bg-gradient-to-r from-primary/10 to-chart-2/10 rounded-xl border border-primary/20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-primary" />
                  <span className="font-semibold">推荐方案</span>
                  <span className="text-sm text-muted-foreground">
                    {recommended.name}
                  </span>
                </div>
                <Button
                  size="sm"
                  onClick={applyRecommended}
                  className="h-8"
                >
                  <Check className="w-4 h-4 mr-1" />
                  应用
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {recommended.description}
              </p>
              <div className="flex gap-2">
                {recommended.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="flex-1 h-12 rounded-lg shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* 所有配色方案 */}
          <div className="space-y-3">
            <span className="text-sm font-medium text-muted-foreground">
              更多配色方案
            </span>
            <div className="grid grid-cols-1 gap-3 max-h-[300px] overflow-y-auto pr-1">
              {harmonies.map((harmony) => (
                <div
                  key={harmony.name}
                  className={cn(
                    'p-3 rounded-xl border transition-all cursor-pointer',
                    selectedHarmony === harmony.name
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-muted-foreground/30 hover:bg-muted/30'
                  )}
                  onClick={() => applyHarmony(harmony)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{harmony.name}</span>
                      {selectedHarmony === harmony.name && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowHarmonyInfo(showHarmonyInfo === harmony.name ? null : harmony.name);
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                  {showHarmonyInfo === harmony.name && (
                    <p className="text-xs text-muted-foreground mb-2">
                      {harmony.description}
                    </p>
                  )}
                  <div className="flex gap-1">
                    {harmony.colors.map((color, idx) => (
                      <div
                        key={idx}
                        className="flex-1 h-8 rounded-md"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 当前颜色列表 */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">
                当前配色 ({colors.length}色)
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onColorsChange([selectedColor])}
                className="h-8"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                重置
              </Button>
            </div>
            <div className="flex gap-2 flex-wrap">
              {colors.map((color, index) => (
                <div
                  key={index}
                  className="group relative"
                >
                  <div
                    className="w-12 h-12 rounded-lg border-2 border-border shadow-sm cursor-pointer transition-transform hover:scale-105"
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedColor(color)}
                  />
                  <button
                    onClick={() => removeColor(index)}
                    disabled={colors.length <= 1}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
