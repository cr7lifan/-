import { generateRandomSVG } from '@/lib/services/gradientGenerator';
import { paramToColor } from '@/lib/utils';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const colorsParam = req.query.colors as string[] || [];
    const widthParam = req.query.width as string;
    const heightParam = req.query.height as string;

    const colors = colorsParam.length > 0
      ? colorsParam.map(paramToColor)
      : ["#5135FF", "#FF5828", "#F69CFF", "#FFA50F"];
    const width = widthParam ? parseInt(widthParam) : 600;
    const height = heightParam ? parseInt(heightParam) : 400;

    const svgString = generateRandomSVG({ colors, width, height });
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.send(svgString);
  } else {
    res.status(405).end(); // Method Not Allowed
  }
}
