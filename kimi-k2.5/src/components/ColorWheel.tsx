'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { hexToHsl, hslToHex, HSLColor } from '@/lib/colorUtils';

interface ColorWheelProps {
  size?: number;
  value: string;
  onChange: (color: string) => void;
  className?: string;
}

/**
 * 色轮组件 - 可视化色彩选择器
 * 支持在色轮上选择色相，并通过内圈调节饱和度和亮度
 */
export function ColorWheel({ size = 200, value, onChange, className }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hsl, setHsl] = useState<HSLColor>(hexToHsl(value));

  // 当外部value变化时更新内部hsl状态
  useEffect(() => {
    setHsl(hexToHsl(value));
  }, [value]);

  // 绘制色轮
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const outerRadius = size / 2 - 10;
    const innerRadius = outerRadius * 0.6;

    // 清空画布
    ctx.clearRect(0, 0, size, size);

    // 绘制外圈色轮（色相环）
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = ((angle - 1) * Math.PI) / 180;
      const endAngle = (angle * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.closePath();

      const hue = angle;
      ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
      ctx.fill();
    }

    // 绘制内圈（饱和度和亮度）
    const gradientSize = innerRadius * 2;
    const gradientX = centerX - innerRadius;
    const gradientY = centerY - innerRadius;

    // 创建饱和度/亮度渐变
    const gradientCanvas = document.createElement('canvas');
    gradientCanvas.width = gradientSize;
    gradientCanvas.height = gradientSize;
    const gradientCtx = gradientCanvas.getContext('2d');

    if (gradientCtx) {
      // 水平渐变：白色到当前色相
      const horizontalGradient = gradientCtx.createLinearGradient(0, 0, gradientSize, 0);
      horizontalGradient.addColorStop(0, '#FFFFFF');
      horizontalGradient.addColorStop(1, `hsl(${hsl.h}, 100%, 50%)`);
      gradientCtx.fillStyle = horizontalGradient;
      gradientCtx.fillRect(0, 0, gradientSize, gradientSize);

      // 垂直渐变：透明到黑色
      const verticalGradient = gradientCtx.createLinearGradient(0, 0, 0, gradientSize);
      verticalGradient.addColorStop(0, 'rgba(0,0,0,0)');
      verticalGradient.addColorStop(1, '#000000');
      gradientCtx.fillStyle = verticalGradient;
      gradientCtx.fillRect(0, 0, gradientSize, gradientSize);

      // 将渐变绘制到主画布
      ctx.drawImage(gradientCanvas, gradientX, gradientY);
    }

    // 绘制选择指示器 - 外圈（色相）
    const hueAngle = (hsl.h * Math.PI) / 180;
    const hueIndicatorX = centerX + Math.cos(hueAngle) * (outerRadius - 10);
    const hueIndicatorY = centerY + Math.sin(hueAngle) * (outerRadius - 10);

    ctx.beginPath();
    ctx.arc(hueIndicatorX, hueIndicatorY, 8, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${hsl.h}, 100%, 50%)`;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 绘制选择指示器 - 内圈（饱和度/亮度）
    const satX = gradientX + (hsl.s / 100) * gradientSize;
    const lightY = gradientY + ((100 - hsl.l) / 100) * gradientSize;

    ctx.beginPath();
    ctx.arc(satX, lightY, 6, 0, Math.PI * 2);
    ctx.fillStyle = value;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 绘制分隔圆环
    ctx.beginPath();
    ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

  }, [hsl, size, value]);

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  // 处理鼠标/触摸事件
  const handleInteraction = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const centerX = size / 2;
    const centerY = size / 2;
    const outerRadius = size / 2 - 10;
    const innerRadius = outerRadius * 0.6;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    let newHsl = { ...hsl };

    if (distance >= innerRadius && distance <= outerRadius) {
      // 在外圈色轮上 - 调整色相
      let angle = Math.atan2(dy, dx) * (180 / Math.PI);
      if (angle < 0) angle += 360;
      newHsl.h = Math.round(angle);
    } else if (distance < innerRadius) {
      // 在内圈 - 调整饱和度和亮度
      const gradientSize = innerRadius * 2;
      const gradientX = centerX - innerRadius;
      const gradientY = centerY - innerRadius;

      const relativeX = Math.max(0, Math.min(1, (x - gradientX) / gradientSize));
      const relativeY = Math.max(0, Math.min(1, (y - gradientY) / gradientSize));

      newHsl.s = Math.round(relativeX * 100);
      newHsl.l = Math.round((1 - relativeY) * 100);
    }

    setHsl(newHsl);
    onChange(hslToHex(newHsl));
  }, [hsl, size, onChange]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleInteraction(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleInteraction(e.clientX, e.clientY);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    handleInteraction(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      handleInteraction(touch.clientX, touch.clientY);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // 添加全局鼠标事件监听
  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        handleInteraction(e.clientX, e.clientY);
      }
    };

    if (isDragging) {
      window.addEventListener('mouseup', handleGlobalMouseUp);
      window.addEventListener('mousemove', handleGlobalMouseMove);
    }

    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
    };
  }, [isDragging, handleInteraction]);

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className={cn(
          'cursor-crosshair rounded-full touch-none select-none',
          isDragging && 'cursor-grabbing'
        )}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
      <div className="flex items-center gap-3 text-sm">
        <div
          className="w-8 h-8 rounded-full border-2 border-border shadow-sm"
          style={{ backgroundColor: value }}
        />
        <span className="font-mono text-muted-foreground">{value.toUpperCase()}</span>
      </div>
    </div>
  );
}
