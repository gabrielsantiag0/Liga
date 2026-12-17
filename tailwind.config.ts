import type { Config } from 'tailwindcss';

// Desabilitar cores LAB para compatibilidade com html2canvas
const withoutLab = (colors: any) => {
  const result: any = {};
  for (const [key, value] of Object.entries(colors)) {
    if (typeof value === 'object' && !Array.isArray(value)) {
      result[key] = withoutLab(value as any);
    } else if (typeof value === 'string' && !value.includes('lab(')) {
      result[key] = value;
    }
  }
  return result;
};

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  corePlugins: {
    colorOpacity: false,
  } as any,
  theme: {
    extend: {
      fontFamily: {
        poppins: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
      },
      colors: {
        slate: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        liga: {
          50: '#fff9f0',
          100: '#ffe8cc',
          200: '#ffd699',
          300: '#ffc466',
          400: '#ffb233',
          500: '#ffaa00',
          600: '#e69900',
          700: '#cc8800',
          800: '#b37700',
          900: '#8a5a00',
        },
      },
    },
  },
  plugins: [],
};

export default config;
