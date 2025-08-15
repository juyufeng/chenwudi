<script lang="ts">
  import { fade } from "svelte/transition";
  import { onMount } from "svelte";
	import UniqueDocumentProfile from "$lib/components/stats/UniqueDocumentProfile.svelte";
  import { Card } from "$lib/components/ui/card/index.js";
  import { Badge } from "$lib/components/ui/badge/index.js";
  import * as echarts from 'echarts';

  // 提示词统计数据
  let promptStats = {
    total: 156,
    templates: 89,
    examples: 67,
    favorites: 23,
    themes: {
      '编程': 45,
      '写作': 32,
      '设计': 28,
      '营销': 25,
      '教育': 15,
      '产品管理': 11
    },
    mediums: {
      '纯文本': 78,
      'Markdown': 45,
      '代码': 23,
      'JSON': 10
    },
    monthlyCreated: [12, 18, 25, 32, 28, 35, 42, 38, 45, 52, 48, 56]
  };

  let themeChart: echarts.ECharts;
  let mediumChart: echarts.ECharts;
  let trendChart: echarts.ECharts;

  onMount(() => {
    // 初始化主题分布图表
    const themeChartDom = document.getElementById('theme-chart');
    if (themeChartDom) {
      themeChart = echarts.init(themeChartDom);
      const themeOption = {
        title: {
          text: '主题分布',
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'item',
          formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        series: [{
          name: '提示词主题',
          type: 'pie',
          radius: '60%',
          data: Object.entries(promptStats.themes).map(([name, value]) => ({ name, value })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)'
            }
          }
        }]
      };
      themeChart.setOption(themeOption);
    }

    // 初始化媒介分布图表
    const mediumChartDom = document.getElementById('medium-chart');
    if (mediumChartDom) {
      mediumChart = echarts.init(mediumChartDom);
      const mediumOption = {
        title: {
          text: '媒介分布',
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'shadow'
          }
        },
        xAxis: {
          type: 'category',
          data: Object.keys(promptStats.mediums),
          axisLabel: {
            rotate: 45
          }
        },
        yAxis: {
          type: 'value'
        },
        series: [{
          name: '数量',
          data: Object.values(promptStats.mediums),
          type: 'bar',
          itemStyle: {
            color: '#3b82f6'
          }
        }]
      };
      mediumChart.setOption(mediumOption);
    }

    // 初始化趋势图表
    const trendChartDom = document.getElementById('trend-chart');
    if (trendChartDom) {
      trendChart = echarts.init(trendChartDom);
      const trendOption = {
        title: {
          text: '月度创建趋势',
          left: 'center',
          textStyle: {
            fontSize: 14,
            fontWeight: 'normal'
          }
        },
        tooltip: {
          trigger: 'axis'
        },
        xAxis: {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
        },
        yAxis: {
          type: 'value'
        },
        series: [{
          name: '创建数量',
          data: promptStats.monthlyCreated,
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#10b981'
          },
          areaStyle: {
            color: 'rgba(16, 185, 129, 0.1)'
          }
        }]
      };
      trendChart.setOption(trendOption);
    }

    // 响应式处理
    const handleResize = () => {
      themeChart?.resize();
      mediumChart?.resize();
      trendChart?.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      themeChart?.dispose();
      mediumChart?.dispose();
      trendChart?.dispose();
    };
  });
</script>

<svelte:head>
	<title>统计 - PromptBee</title>
</svelte:head>

<div class="container mx-auto p-6 space-y-6" in:fade={{ delay: 0, duration: 500 }}>
  <!-- 页面标题 -->
  <div class="flex flex-col">
    <h1 class="text-3xl font-bold">统计概览</h1>
    <p class="text-muted-foreground mt-1">查看您的文档和提示词使用情况</p>
  </div>

  <!-- 提示词统计概览 -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <Card class="p-4">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-muted-foreground">总提示词</p>
          <p class="text-2xl font-bold">{promptStats.total}</p>
        </div>
        <Badge variant="secondary">全部</Badge>
      </div>
    </Card>
    
    <Card class="p-4">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-muted-foreground">模板数量</p>
          <p class="text-2xl font-bold">{promptStats.templates}</p>
        </div>
        <Badge variant="outline">模板</Badge>
      </div>
    </Card>
    
    <Card class="p-4">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-muted-foreground">范例数量</p>
          <p class="text-2xl font-bold">{promptStats.examples}</p>
        </div>
        <Badge variant="outline">范例</Badge>
      </div>
    </Card>
    
    <Card class="p-4">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-muted-foreground">收藏数量</p>
          <p class="text-2xl font-bold">{promptStats.favorites}</p>
        </div>
        <Badge variant="destructive">收藏</Badge>
      </div>
    </Card>
  </div>

  <!-- 图表区域 -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- 主题分布饼图 -->
    <Card class="p-4">
      <div id="theme-chart" class="w-full h-80"></div>
    </Card>
    
    <!-- 媒介分布柱状图 -->
    <Card class="p-4">
      <div id="medium-chart" class="w-full h-80"></div>
    </Card>
  </div>

  <!-- 趋势图 -->
  <Card class="p-4">
    <div id="trend-chart" class="w-full h-80"></div>
  </Card>

  <!-- 文档统计 -->
  <div class="space-y-4">
    <div class="flex flex-col">
      <h2 class="text-xl font-semibold">文档统计</h2>
      <p class="text-sm text-muted-foreground">看起来您是个数据爱好者呢？</p>
    </div>
    <div class="flex flex-1 flex-col w-full items-center justify-center rounded-lg border border-dashed shadow-sm">
      <UniqueDocumentProfile />
    </div>
  </div>
</div>