import { ChartOptions, CoreInteractionOptions } from 'chart.js';
import { ChartDrawContext, ChartTheme } from '../types';

/**
 * What every chart shares: it fills its box, animates only at the full motion
 * level, sets its text in the theme's font, keeps the canvas legend off — the
 * kit draws its own, in text — and styles its tooltip from the theme.
 * `interaction` is how the tooltip finds the marks it names.
 */
export function buildBaseOptions(
  theme: ChartTheme,
  context: ChartDrawContext,
  interaction: Partial<CoreInteractionOptions>,
): ChartOptions {
  const font = { family: theme.fontFamily, size: theme.fontSize };

  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: context.animates ? {} : false,
    color: theme.ticks,
    interaction,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBackground,
        titleColor: theme.tooltipColor,
        bodyColor: theme.tooltipSecondaryColor,
        borderWidth: 0,
        cornerRadius: theme.tooltipRadius,
        padding: 8,
        boxPadding: 4,
        usePointStyle: true,
        titleFont: { ...font, weight: 600 },
        bodyFont: font,
        rtl: context.rightToLeft,
        textDirection: context.rightToLeft ? 'rtl' : 'ltr',
      },
    },
  };
}
