/**
 * Oula ECharts Theme · 欧拉金色主题
 * ─────────────────────────────────────────────────────────────────────
 * 直接消费 theme-variables.css / theme-variables-ext.css 中的图表色板（不引入新颜色）：
 *   - 线性色板 chart-linear-1~10
 *   - 涨跌色 color-rise / color-fall
 *   - 中性图表色 chart-title / chart-label / chart-axis / chart-grid
 *
 * 使用：
 *   <script src="../vendor/echarts.min.js"></script>
 *   <script src="../vendor/oula-echarts-theme.js"></script>
 *   echarts.init(dom, 'oula').setOption(option);
 *
 * 涉及涨跌的写法（不要硬编码 #f54940/#00b99a）：
 *   const css = getComputedStyle(document.documentElement);
 *   const rise = css.getPropertyValue('--color-rise').trim();
 *   const fall = css.getPropertyValue('--color-fall').trim();
 * ─────────────────────────────────────────────────────────────────────
 */
(function (global) {
  'use strict';

  // ─── 调色盘 · 与 theme-variables.css 的 --color-chart-linear-1~10 同步 ───
  var palette = [
    '#2080e0', // chart-linear-1  主蓝
    '#e45555', // chart-linear-2  主红
    '#ffb92e', // chart-linear-3  金黄
    '#2a548b', // chart-linear-4  深蓝
    '#13c2c2', // chart-linear-5  青
    '#ff8d29', // chart-linear-6  橙
    '#4752e6', // chart-linear-7  靛
    '#ff8fc7', // chart-linear-8  粉
    '#a04be5', // chart-linear-9  紫
    '#879ebb'  // chart-linear-10 灰蓝
  ];

  // ─── 中性色 · 与 theme-variables.css 的 chart-* / neutral-* 对齐 ───
  var TITLE_COLOR = '#262626';            // --color-chart-title
  var LABEL_COLOR = '#595959';            // --color-chart-label
  var AXIS_COLOR  = 'rgba(0, 0, 0, 0.45)'; // --color-chart-axis
  var GRID_COLOR  = 'rgba(0, 0, 0, 0.15)'; // --color-chart-grid
  var BORDER_LIGHT = '#e5e5e5';            // --neutral-border-light
  var BG_CARD = '#ffffff';
  var BG_HOVER = 'rgba(214, 142, 16, 0.08)'; // 金色 6% 悬浮高亮

  // ─── 字体栈 · 与 global.css 系统栈一致 ───
  var FONT_FAMILY =
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", ' +
    '"Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif';

  // ─── 共用文字样式 ───
  var textStyle = {
    fontFamily: FONT_FAMILY,
    color: LABEL_COLOR,
    fontSize: 12
  };

  // ─── 共用坐标轴样式 ───
  var commonAxis = {
    axisLine: {
      show: true,
      lineStyle: { color: AXIS_COLOR, width: 1 }
    },
    axisTick: {
      show: false
    },
    axisLabel: {
      color: LABEL_COLOR,
      fontFamily: FONT_FAMILY,
      fontSize: 12
    },
    splitLine: {
      show: true,
      lineStyle: { color: GRID_COLOR, type: 'dashed', width: 1 }
    },
    splitArea: { show: false },
    nameTextStyle: {
      color: LABEL_COLOR,
      fontFamily: FONT_FAMILY,
      fontSize: 12
    }
  };

  // ─── 主题对象 ───
  var theme = {
    color: palette,
    backgroundColor: 'transparent', // 继承卡片底色，禁止铺白底

    textStyle: {
      fontFamily: FONT_FAMILY,
      color: TITLE_COLOR
    },

    // 标题
    title: {
      textStyle: {
        color: TITLE_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 14,
        fontWeight: 600
      },
      subtextStyle: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12
      },
      left: 'left',
      top: 8
    },

    // 折线图
    line: {
      itemStyle: { borderWidth: 2 },
      lineStyle: { width: 2 },
      symbolSize: 6,
      symbol: 'circle',
      smooth: true
    },

    // 柱状图
    bar: {
      itemStyle: {
        barBorderRadius: [4, 4, 0, 0],
        borderWidth: 0
      }
    },

    // 饼图（默认 donut）
    pie: {
      itemStyle: {
        borderWidth: 2,
        borderColor: BG_CARD,
        borderRadius: 4
      },
      label: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12
      },
      labelLine: {
        lineStyle: { color: AXIS_COLOR }
      }
    },

    // 散点
    scatter: {
      itemStyle: { borderWidth: 0, opacity: 0.85 }
    },

    // 雷达
    radar: {
      itemStyle: { borderWidth: 1 },
      lineStyle: { width: 2 },
      symbolSize: 4,
      symbol: 'circle',
      smooth: false
    },

    // K 线 / 蜡烛图（涨跌色由用户在 option 中通过 token 动态注入，
    // 这里给一个安全默认：rise=红 fall=绿，与 A 股惯例和 design-tokens 一致）
    candlestick: {
      itemStyle: {
        color: '#f54940',          // --color-rise (color-error-6)
        color0: '#00b99a',         // --color-fall (color-success-6)
        borderColor: '#f54940',
        borderColor0: '#00b99a',
        borderWidth: 1
      }
    },

    // 漏斗
    funnel: {
      label: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12
      },
      itemStyle: { borderWidth: 0 }
    },

    // 仪表盘
    gauge: {
      title: {
        color: TITLE_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 14
      },
      detail: {
        color: TITLE_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 20,
        fontWeight: 600
      }
    },

    // 类目轴 / 数值轴 / 时间轴 / 对数轴
    categoryAxis: commonAxis,
    valueAxis: Object.assign({}, commonAxis, {
      axisLine: { show: false, lineStyle: { color: AXIS_COLOR } },
      splitLine: {
        show: true,
        lineStyle: { color: GRID_COLOR, type: 'dashed', width: 1 }
      }
    }),
    logAxis: commonAxis,
    timeAxis: commonAxis,

    // tooltip · 白底 + 浅金边 + 卡片阴影，与欧拉 Card 一致
    tooltip: {
      backgroundColor: BG_CARD,
      borderColor: BORDER_LIGHT,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: {
        color: TITLE_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12,
        fontWeight: 400
      },
      extraCssText:
        'border-radius: 8px; ' +
        'box-shadow: 0 8px 24px rgba(0,0,0,.05), 0 2px 8px rgba(0,0,0,.04);',
      axisPointer: {
        type: 'line',
        lineStyle: { color: AXIS_COLOR, type: 'dashed', width: 1 },
        crossStyle: { color: AXIS_COLOR, type: 'dashed', width: 1 },
        shadowStyle: { color: BG_HOVER }
      }
    },

    // legend · 圆点 + 中性灰文字
    legend: {
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 16,
      textStyle: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12
      },
      pageTextStyle: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12
      },
      pageIconColor: AXIS_COLOR,
      pageIconInactiveColor: GRID_COLOR
    },

    // dataZoom · 滑块走金色边框，与主题主色呼应（不抢戏）
    dataZoom: {
      backgroundColor: 'transparent',
      dataBackgroundColor: GRID_COLOR,
      fillerColor: 'rgba(214, 142, 16, 0.12)', // 金色 12% 透明
      handleColor: '#d68e10',                   // --color-primary-6
      handleSize: '100%',
      textStyle: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY
      }
    },

    // visualMap
    visualMap: {
      color: [palette[2], palette[0]], // 金 → 蓝
      textStyle: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12
      }
    },

    // 时间轴
    timeline: {
      lineStyle: { color: AXIS_COLOR, width: 1 },
      itemStyle: { color: '#d68e10', borderWidth: 1 },
      controlStyle: {
        color: '#d68e10',
        borderColor: '#d68e10'
      },
      checkpointStyle: {
        color: '#d68e10',
        borderColor: 'rgba(214,142,16,0.3)'
      },
      label: {
        color: LABEL_COLOR,
        fontFamily: FONT_FAMILY,
        fontSize: 12
      }
    },

    // 地图
    geo: {
      itemStyle: {
        areaColor: '#fafafa',
        borderColor: BORDER_LIGHT,
        borderWidth: 1
      },
      emphasis: {
        itemStyle: { areaColor: 'rgba(214, 142, 16, 0.15)' },
        label: { color: TITLE_COLOR }
      }
    },

    // 工具箱
    toolbox: {
      iconStyle: {
        borderColor: AXIS_COLOR
      },
      emphasis: {
        iconStyle: { borderColor: '#d68e10' }
      }
    },

    // markPoint / markLine
    markPoint: {
      label: { color: '#ffffff', fontFamily: FONT_FAMILY, fontSize: 12 },
      emphasis: {
        label: { color: '#ffffff', fontFamily: FONT_FAMILY }
      }
    }
  };

  // ─── 注册主题 ───
  function register(echartsLib) {
    if (!echartsLib || typeof echartsLib.registerTheme !== 'function') {
      // eslint-disable-next-line no-console
      console.warn('[oula-echarts-theme] echarts is not loaded; theme not registered.');
      return;
    }
    echartsLib.registerTheme('oula', theme);
  }

  // 浏览器全局 echarts
  if (typeof global.echarts !== 'undefined') {
    register(global.echarts);
  }

  // CommonJS / 暴露原始对象供调试
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { theme: theme, register: register };
  } else {
    global.OulaEChartsTheme = { theme: theme, register: register };
  }
})(typeof window !== 'undefined' ? window : this);
