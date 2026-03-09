# Gradient Background Generator

A powerful Next.js application for creating stunning SVG gradient backgrounds with real-time preview and customizable color palettes.

## Features

- **Real-time Preview**: See your gradient backgrounds update instantly as you modify colors
- **Interactive Color Wheel**: Visual color picker with hue, saturation, and lightness control
- **Dual Selection Modes**:
  - **Free Selection Mode**: Use the color wheel to freely choose any colors
  - **Recommendation Mode**: Select a base color and get AI-powered color harmony recommendations
- **Color Harmony Algorithms**: Based on color theory (complementary, analogous, triadic, split-complementary, tetradic, monochromatic, square)
- **Preset Templates**: Choose from professionally designed color combinations
- **API Integration**: Generate gradients programmatically via REST API
- **SVG Export**: Download your creations as high-quality SVG files
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Color Selection Modes

### Free Selection Mode
In this mode, you can:
- Use the interactive color wheel to select colors
- Click on the outer ring to select hue
- Click on the inner square to adjust saturation and lightness
- Add up to 8 colors to your palette
- Remove or modify existing colors
- Generate random colors with one click

### Recommendation Mode
This intelligent mode helps you create harmonious color schemes:
1. Select a base color using the color wheel
2. The system automatically recommends the best color harmony based on color theory
3. Choose from 7 different harmony types:
   - **Complementary**: High contrast, opposite colors on the wheel
   - **Analogous**: Adjacent colors for harmonious feel
   - **Triadic**: Three evenly spaced colors for vibrant combinations
   - **Split Complementary**: A variation of complementary with less tension
   - **Tetradic**: Four colors in rectangular formation
   - **Monochromatic**: Variations of a single hue
   - **Square**: Four evenly spaced colors

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Available Scripts

```bash
# Development
npm run dev          # Start development server with Turbopack

# Building
npm run build        # Build the application for production

# Testing
npm run test         # Run all tests
npm run test:watch   # Run tests in watch mode

# Linting
npm run lint         # Run ESLint

# Deployment (Cloudflare)
npm run preview      # Preview locally on Cloudflare runtime
npm run deploy       # Deploy to Cloudflare
npm run upload       # Upload to Cloudflare without deploying
```

## Testing

The project includes comprehensive tests for the color utility functions:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Coverage

The test suite covers:
- **Color Conversion**: HEX to HSL and vice versa
- **Color Harmonies**: Complementary, analogous, triadic, split-complementary, tetradic, monochromatic, square
- **Color Theory Algorithms**: Hue calculations, contrast ratios
- **Utility Functions**: Color distance, luminance calculations

## API Usage

Generate gradients programmatically using the REST API:

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### Parameters:
- `colors`: Hex colors with `hex_` prefix (e.g., `hex_FF0000` for red)
- `width`: Image width in pixels (100-2000)
- `height`: Image height in pixels (100-2000)

### Example Response:
Returns an SVG image with the specified gradient.

## Color Theory Implementation

The application implements professional color theory algorithms:

### Color Harmonies

| Harmony Type | Description | Use Case |
|-------------|-------------|----------|
| Complementary | Colors opposite on the color wheel | High contrast, eye-catching designs |
| Analogous | Colors adjacent on the color wheel | Harmonious, nature-inspired designs |
| Triadic | Three evenly spaced colors | Vibrant, balanced designs |
| Split Complementary | Base color + two adjacent to its complement | Strong visual contrast, less tension |
| Tetradic | Four colors in rectangular formation | Rich, complex color schemes |
| Monochromatic | Variations of a single hue | Clean, elegant designs |
| Square | Four evenly spaced colors | Bold, diverse palettes |

### Smart Recommendations

The recommendation engine analyzes the base color's:
- **Saturation**: High saturation → Complementary/Split Complementary
- **Lightness**: Mid-range lightness → Triadic/Analogous
- **Overall tone**: Low saturation → Monochromatic

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── ui/               # UI components (Button, Card, Input)
│   ├── ColorWheel.tsx    # Interactive color wheel
│   └── ColorPicker.tsx   # Color picker with dual modes
├── hooks/                # Custom React hooks
│   └── useGradientGenerator.tsx
├── lib/                  # Utility functions
│   ├── services/         # Business logic
│   ├── __tests__/        # Test files
│   ├── colorUtils.ts     # Color theory algorithms
│   ├── constants.ts      # Constants and presets
│   └── utils.ts          # General utilities
```

## Custom Domain

The deployed application is available at:

**gbg.nuclearrockstone.xyz**

Configure your DNS and Cloudflare settings accordingly (add the appropriate CNAME/A records and route the domain to your Cloudflare deployment).

## Technologies Used

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI
- **Icons**: Lucide React
- **Testing**: Jest + ts-jest
- **Deployment**: Cloudflare Pages

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Color Theory Basics](https://en.wikipedia.org/wiki/Color_theory) - understand the science behind color harmonies
- [HSL Color Space](https://en.wikipedia.org/wiki/HSL_and_HSV) - learn about the color model used

## License

This project is open source and available under the MIT License.
