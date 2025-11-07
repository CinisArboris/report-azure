// Colores de la paleta de la empresa
export const CHART_COLORS = {
  SUCCESS: '#30c52b',      // Success 500
  FAILED: '#fe3535',       // Error 500
  CANCELED: '#dbaa17',     // Warning 500
  IN_PROGRESS: '#5c82d5',  // Blue 500
  PARTIALLY_SUCCEEDED: '#ff950a' // Orange 500
} as const;

export const CHART_BACKGROUND_COLORS = {
  SUCCESS: 'rgba(48, 197, 43, 0.8)',      // Success 500 con opacidad
  FAILED: 'rgba(254, 53, 53, 0.8)',       // Error 500 con opacidad
  CANCELED: 'rgba(219, 170, 23, 0.8)',    // Warning 500 con opacidad
  IN_PROGRESS: 'rgba(92, 130, 213, 0.8)', // Blue 500 con opacidad
  PARTIALLY_SUCCEEDED: 'rgba(255, 149, 10, 0.8)' // Orange 500 con opacidad
} as const;

export const CHART_BORDER_COLORS = {
  SUCCESS: '#30c52b',      // Success 500
  FAILED: '#fe3535',       // Error 500
  CANCELED: '#dbaa17',     // Warning 500
  IN_PROGRESS: '#5c82d5',  // Blue 500
  PARTIALLY_SUCCEEDED: '#ff950a' // Orange 500
} as const;

// Colores de la paleta para uso general
export const COMPANY_COLORS = {
  PRIMARY: {
    50: '#f4f0ff',
    100: '#ece4ff',
    200: '#daccff',
    300: '#bfa4ff',
    400: '#a370ff',
    500: '#8937ff',
    600: '#7100ff',
    700: '#7300ff',
    800: '#6000da',
    900: '#46009b',
    950: '#2f007a'
  },
  SECONDARY: {
    ORANGE: {
      500: '#ff950a',
      600: '#f17d00'
    },
    BLUE: {
      500: '#5c82d5',
      600: '#4867c8',
      700: '#3a50ac'
    }
  },
  NEUTRAL: {
    50: '#fafafa',
    100: '#efefef',
    200: '#dcdcdc',
    300: '#bdbdbd',
    400: '#989898',
    500: '#7c7c7c',
    600: '#656565',
    700: '#525252',
    800: '#464646',
    900: '#3d3d3d',
    950: '#292929'
  },
  SUCCESS: {
    500: '#30c52b',
    600: '#209d1c'
  },
  ERROR: {
    500: '#fe3535',
    600: '#ec1616'
  },
  WARNING: {
    500: '#dbaa17',
    600: '#c08611'
  }
} as const;

export const DEFAULT_CHART_OPTIONS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'top' as const,
      labels: {
        usePointStyle: true,
        padding: 15,
        font: {
          size: 12,
          family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        }
      }
    },
    tooltip: {
      enabled: true,
      backgroundColor: 'rgba(61, 61, 61, 0.9)',
      padding: 12,
      titleFont: {
        size: 13,
        weight: 'bold' as const
      },
      bodyFont: {
        size: 12
      },
      cornerRadius: 6
    }
  }
} as const;

export const PIE_CHART_OPTIONS = {
  ...DEFAULT_CHART_OPTIONS,
  plugins: {
    ...DEFAULT_CHART_OPTIONS.plugins,
    legend: {
      display: true,
      position: 'right' as const,
      labels: {
        usePointStyle: true,
        padding: 12,
        font: {
          size: 11,
          family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        },
        color: '#3d3d3d'
      }
    },
    datalabels: {
      display: true,
      color: '#ffffff',
      font: {
        size: 11,
        weight: 'bold' as const,
        family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      },
      formatter: (value: any, ctx: any) => {
        const total = ctx.dataset.data.reduce((a: number, b: number) => a + b, 0);
        const percentage = ((value / total) * 100).toFixed(1);
        return percentage + '%';
      }
    }
  },
  aspectRatio: 1.2
} as const;

export const BAR_CHART_OPTIONS = {
  ...DEFAULT_CHART_OPTIONS,
  aspectRatio: 1.8, // Gráfico más compacto
  plugins: {
    ...DEFAULT_CHART_OPTIONS.plugins,
    legend: {
      display: false
    },
    datalabels: {
      display: true,
      color: '#3d3d3d',
      anchor: 'end' as const,
      align: 'top' as const,
      font: {
        size: 10,
        weight: 'bold' as const,
        family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      },
      formatter: (value: any) => {
        return value > 0 ? value : '';
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        stepSize: 1,
        font: {
          size: 11,
          family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        },
        color: '#525252'
      },
      grid: {
        color: 'rgba(220, 220, 220, 0.3)',
        drawBorder: false
      }
    },
    x: {
      ticks: {
        font: {
          size: 11,
          family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        },
        color: '#525252'
      },
      grid: {
        display: false,
        drawBorder: false
      }
    }
  }
} as const;

export const LINE_CHART_OPTIONS = {
  ...DEFAULT_CHART_OPTIONS,
  aspectRatio: 4, // Gráfico de línea más largo
  plugins: {
    ...DEFAULT_CHART_OPTIONS.plugins,
    datalabels: {
      display: true,
      color: '#3d3d3d',
      anchor: 'end' as const,
      align: 'top' as const,
      font: {
        size: 11,
        weight: 'bold' as const,
        family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
      },
      formatter: (value: any) => {
        return value + '%';
      },
      padding: {
        top: 4
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
      ticks: {
        callback: function(value: any) {
          return value + '%';
        },
        font: {
          size: 11,
          family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        },
        color: '#525252'
      },
      grid: {
        color: 'rgba(220, 220, 220, 0.3)',
        drawBorder: false
      }
    },
    x: {
      ticks: {
        font: {
          size: 11,
          family: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        },
        color: '#525252'
      },
      grid: {
        display: false,
        drawBorder: false
      }
    }
  }
} as const;

