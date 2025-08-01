'use client';

import { createTheme } from '@mantine/core';
import { Roboto } from 'next/font/google';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  display: 'swap'
});

export const mantineTheme = createTheme({
  fontFamily: roboto.style.fontFamily,
  headings: {
    fontFamily: roboto.style.fontFamily,
    fontWeight: '700',
    sizes: {
      h1: { fontSize: '2.25rem', lineHeight: '2.5rem' },
      h2: { fontSize: '1.875rem', lineHeight: '2.25rem' },
      h3: { fontSize: '1.5rem', lineHeight: '2rem' },
      h4: { fontSize: '1.25rem', lineHeight: '1.75rem' },
      h5: { fontSize: '1.125rem', lineHeight: '1.5rem' },
      h6: { fontSize: '1rem', lineHeight: '1.25rem' }
    }
  },
  primaryColor: 'brand',
  primaryShade: 5,
  defaultRadius: 'sm',
  colors: {
    brand: [
      '#e6f2fb', // 0
      '#cce6f7', // 1
      '#99ccf0', // 2
      '#66b2e8', // 3
      '#3399e1', // 4
      '#1a83cb', // 5 ← primary share
      '#166fb0', // 6
      '#125b95', // 7
      '#0e487a', // 8
      '#0a3460' // 9
    ],

    // Custom secondary color
    grey: [
      '#f9fafb', // 0 - lightest (gray-50)
      '#f3f4f6', // 1 (gray-100)
      '#e5e7eb', // 2 (gray-200)
      '#d1d5db', // 3 (gray-300)
      '#9ca3af', // 4 (gray-400)
      '#6b7280', // 5 (gray-500)
      '#4b5563', // 6 (gray-600)
      '#374151', // 7 (gray-700)
      '#1f2937', // 8 (gray-800)
      '#222222' // 9 - darkest (gray-900)
    ],

    // Custom info color
    info: [
      '#e0f2fe',
      '#bae6fd',
      '#7dd3fc',
      '#38bdf8',
      '#0ea5e9',
      '#0284c7',
      '#0369a1',
      '#075985',
      '#0c4a6e',
      '#083344'
    ],

    // Custom success color
    success: [
      '#f0fdf4',
      '#dcfce7',
      '#bbf7d0',
      '#86efac',
      '#4ade80',
      '#22c55e',
      '#16a34a',
      '#15803d',
      '#166534',
      '#14532d'
    ],

    // Custom warning color
    warning: [
      '#fefce8',
      '#fef9c3',
      '#fef08a',
      '#fde047',
      '#facc15',
      '#eab308',
      '#ca8a04',
      '#a16207',
      '#854d0e',
      '#713f12'
    ],

    // Custom error color
    error: [
      '#fef2f2',
      '#fee2e2',
      '#fecaca',
      '#fca5a5',
      '#f87171',
      '#ef4444',
      '#dc2626',
      '#b91c1c',
      '#991b1b',
      '#7f1d1d'
    ]
  },
  components: {
    Text: {
      defaultProps: {
        c: 'grey.9' // or use `color: 'gray.7'` if needed
      }
    }
  }
});
