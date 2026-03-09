"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.testSVGGeneration = exports.testColorRecommendation = void 0;
const gradientGenerator_1 = require("./gradientGenerator");
// 测试色彩推荐算法
const testColorRecommendation = () => {
    // 模拟色彩推荐算法的核心逻辑
    const rgbToHsl = (r, g, b) => {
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
        return { h: h * 360, s, l };
    };
    const hslToRgb = (h, s, l) => {
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (0 <= h && h < 60) {
            r = c;
            g = x;
            b = 0;
        }
        else if (60 <= h && h < 120) {
            r = x;
            g = c;
            b = 0;
        }
        else if (120 <= h && h < 180) {
            r = 0;
            g = c;
            b = x;
        }
        else if (180 <= h && h < 240) {
            r = 0;
            g = x;
            b = c;
        }
        else if (240 <= h && h < 300) {
            r = x;
            g = 0;
            b = c;
        }
        else if (300 <= h && h < 360) {
            r = c;
            g = 0;
            b = x;
        }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        return { r, g, b };
    };
    const rgbToHex = (r, g, b) => {
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
    };
    const getRecommendedColor = (baseColor) => {
        // 转换为RGB
        const r = parseInt(baseColor.slice(1, 3), 16);
        const g = parseInt(baseColor.slice(3, 5), 16);
        const b = parseInt(baseColor.slice(5, 7), 16);
        // 转换为HSL
        const hsl = rgbToHsl(r, g, b);
        // 生成多种色彩调和方案
        const colorSchemes = {
            complementary: (h) => (h + 180) % 360,
            analogous1: (h) => (h + 30) % 360,
            analogous2: (h) => (h - 30 + 360) % 360,
            triadic1: (h) => (h + 120) % 360,
            triadic2: (h) => (h + 240) % 360,
            splitComplementary1: (h) => (h + 150) % 360,
            splitComplementary2: (h) => (h + 210) % 360
        };
        // 选择最佳色彩方案
        const scheme = colorSchemes.complementary;
        const recommendedHue = scheme(hsl.h);
        // 调整推荐颜色的饱和度和明度
        let recommendedS = hsl.s;
        let recommendedL = hsl.l;
        // 如果基础颜色太亮或太暗，调整推荐颜色的明度
        if (hsl.l > 0.7) {
            recommendedL = Math.max(0.3, hsl.l - 0.2);
        }
        else if (hsl.l < 0.3) {
            recommendedL = Math.min(0.7, hsl.l + 0.2);
        }
        const recommendedHsl = { h: recommendedHue, s: recommendedS, l: recommendedL };
        // 转换回RGB
        const rgb = hslToRgb(recommendedHsl.h, recommendedHsl.s, recommendedHsl.l);
        return rgbToHex(rgb.r, rgb.g, rgb.b);
    };
    // 测试用例
    const testCases = [
        '#FF0000',
        '#00FF00',
        '#0000FF',
        '#FFFF00',
        '#FF00FF',
        '#00FFFF',
        '#808080',
        '#FFA500',
        '#800080',
        '#008000' // 深绿色
    ];
    console.log('Testing color recommendation algorithm...');
    console.log('========================================');
    testCases.forEach((baseColor) => {
        const recommendedColor = getRecommendedColor(baseColor);
        console.log(`Base color: ${baseColor} -> Recommended color: ${recommendedColor}`);
    });
    console.log('========================================');
    console.log('Color recommendation test completed!');
};
exports.testColorRecommendation = testColorRecommendation;
// 测试SVG生成功能
const testSVGGeneration = () => {
    console.log('Testing SVG generation...');
    console.log('========================');
    const testColors = ['#FF0000', '#00FF00'];
    const svg = (0, gradientGenerator_1.generateRandomSVG)({ colors: testColors, width: 400, height: 300 });
    console.log('Generated SVG preview:');
    console.log(svg.substring(0, 200) + '...'); // 只显示前200个字符
    console.log('========================');
    console.log('SVG generation test completed!');
};
exports.testSVGGeneration = testSVGGeneration;
// 运行测试
if (require.main === module) {
    testColorRecommendation();
    console.log('\n');
    testSVGGeneration();
}
