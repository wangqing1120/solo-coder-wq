var ChartManager = (function () {
    var charts = {};
    var fallbackShown = {};

    var COLORS = {
        blue: '#00b4ff',
        cyan: '#00e5ff',
        green: '#00ff99',
        purple: '#a855f7',
        orange: '#ff8c00',
        pink: '#ff4da6',
        yellow: '#ffd600',
        red: '#ff4757'
    };

    var GRADIENT = {
        blueDown: function (ctx) {
            return ctx.createLinearGradient(0, 0, 0, 1);
        }
    };

    function initChart(id, option) {
        var el = document.getElementById(id);
        if (!el) return null;

        try {
            var chart = echarts.init(el, null, { renderer: 'canvas' });
            chart.setOption(option);
            charts[id] = chart;
            hideFallback(id);
            return chart;
        } catch (e) {
            showFallback(id);
            return null;
        }
    }

    function showFallback(id) {
        var chartId = id.replace('Chart', '');
        var fb = document.getElementById(chartId + 'Fallback');
        if (fb) fb.classList.add('active');
        fallbackShown[id] = true;
    }

    function hideFallback(id) {
        var chartId = id.replace('Chart', '');
        var fb = document.getElementById(chartId + 'Fallback');
        if (fb) fb.classList.remove('active');
        fallbackShown[id] = false;
    }

    function updateChart(id, option, merge) {
        var chart = charts[id];
        if (!chart) {
            try {
                return initChart(id, option);
            } catch (e) {
                showFallback(id);
                return null;
            }
        }

        try {
            chart.setOption(option, merge !== false);
            hideFallback(id);
            return chart;
        } catch (e) {
            showFallback(id);
            return null;
        }
    }

    function resizeAll() {
        Object.keys(charts).forEach(function (id) {
            if (charts[id]) {
                try {
                    charts[id].resize();
                } catch (e) {}
            }
        });
    }

    function initSalesBar(data) {
        var categories = data ? data.categories : ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        var values = data ? data.values : [320, 280, 350, 410, 390, 520, 480, 560, 610, 580, 650, 720];
        var targets = data ? data.targets : [300, 300, 350, 380, 400, 450, 500, 530, 560, 600, 630, 700];

        var option = {
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(5, 15, 45, 0.9)',
                borderColor: 'rgba(0, 150, 255, 0.3)',
                textStyle: { color: '#c0d0ff', fontSize: 12 }
            },
            legend: {
                data: ['实际销售', '目标'],
                textStyle: { color: 'rgba(180, 200, 230, 0.7)', fontSize: 11 },
                top: 5,
                right: 10
            },
            grid: { left: 40, right: 15, top: 35, bottom: 25 },
            xAxis: {
                type: 'category',
                data: categories,
                axisLine: { lineStyle: { color: 'rgba(0, 100, 255, 0.2)' } },
                axisLabel: { color: 'rgba(150, 170, 200, 0.7)', fontSize: 10 },
                axisTick: { show: false }
            },
            yAxis: {
                type: 'value',
                splitLine: { lineStyle: { color: 'rgba(0, 100, 255, 0.08)' } },
                axisLine: { show: false },
                axisLabel: { color: 'rgba(150, 170, 200, 0.5)', fontSize: 10 }
            },
            animationDuration: 1500,
            animationEasing: 'cubicOut',
            series: [
                {
                    name: '实际销售',
                    type: 'bar',
                    data: values,
                    barWidth: '35%',
                    itemStyle: {
                        borderRadius: [2, 2, 0, 0],
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#00c8ff' },
                            { offset: 1, color: 'rgba(0, 100, 255, 0.2)' }
                        ])
                    },
                    emphasis: {
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#00e5ff' },
                                { offset: 1, color: 'rgba(0, 150, 255, 0.5)' }
                            ])
                        }
                    }
                },
                {
                    name: '目标',
                    type: 'line',
                    data: targets,
                    smooth: true,
                    symbol: 'none',
                    lineStyle: { color: 'rgba(255, 200, 0, 0.6)', width: 2, type: 'dashed' },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: 'rgba(255, 200, 0, 0.05)' },
                            { offset: 1, color: 'transparent' }
                        ])
                    }
                }
            ]
        };

        return updateChart('salesBarChart', option);
    }

    function initUserGrowth(data) {
        var dates = data ? data.dates : ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        var newUsers = data ? data.newUsers : [1200, 1350, 1100, 1580, 1420, 2100, 1800];
        var activeUsers = data ? data.activeUsers : [5800, 6200, 5900, 6800, 7200, 8500, 7900];

        var option = {
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(5, 15, 45, 0.9)',
                borderColor: 'rgba(0, 150, 255, 0.3)',
                textStyle: { color: '#c0d0ff', fontSize: 12 }
            },
            legend: {
                data: ['新增用户', '活跃用户'],
                textStyle: { color: 'rgba(180, 200, 230, 0.7)', fontSize: 11 },
                top: 5,
                right: 10
            },
            grid: { left: 45, right: 15, top: 35, bottom: 25 },
            xAxis: {
                type: 'category',
                data: dates,
                boundaryGap: false,
                axisLine: { lineStyle: { color: 'rgba(0, 100, 255, 0.2)' } },
                axisLabel: { color: 'rgba(150, 170, 200, 0.7)', fontSize: 10 },
                axisTick: { show: false }
            },
            yAxis: {
                type: 'value',
                splitLine: { lineStyle: { color: 'rgba(0, 100, 255, 0.08)' } },
                axisLine: { show: false },
                axisLabel: { color: 'rgba(150, 170, 200, 0.5)', fontSize: 10 }
            },
            animationDuration: 2000,
            animationEasing: 'cubicInOut',
            series: [
                {
                    name: '活跃用户',
                    type: 'line',
                    data: activeUsers,
                    smooth: true,
                    symbol: 'none',
                    lineStyle: { color: COLORS.purple, width: 2 },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: 'rgba(168, 85, 247, 0.3)' },
                            { offset: 1, color: 'transparent' }
                        ])
                    }
                },
                {
                    name: '新增用户',
                    type: 'line',
                    data: newUsers,
                    smooth: true,
                    symbol: 'none',
                    lineStyle: { color: COLORS.green, width: 2 },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: 'rgba(0, 255, 153, 0.3)' },
                            { offset: 1, color: 'transparent' }
                        ])
                    }
                }
            ]
        };

        return updateChart('userGrowthChart', option);
    }

    function initChinaMap(data) {
        var mapData = data || [
            { name: '北京', value: 1580 },
            { name: '上海', value: 1420 },
            { name: '广东', value: 2350 },
            { name: '浙江', value: 1260 },
            { name: '江苏', value: 1180 },
            { name: '四川', value: 890 },
            { name: '湖北', value: 760 },
            { name: '山东', value: 950 },
            { name: '河南', value: 680 },
            { name: '福建', value: 720 },
            { name: '湖南', value: 610 },
            { name: '安徽', value: 530 },
            { name: '辽宁', value: 470 },
            { name: '陕西', value: 420 },
            { name: '重庆', value: 560 },
            { name: '天津', value: 390 },
            { name: '云南', value: 350 },
            { name: '广西', value: 320 },
            { name: '河北', value: 450 },
            { name: '黑龙江', value: 310 }
        ];

        var option = {
            tooltip: {
                trigger: 'item',
                backgroundColor: 'rgba(5, 15, 45, 0.9)',
                borderColor: 'rgba(0, 150, 255, 0.3)',
                textStyle: { color: '#c0d0ff', fontSize: 12 },
                formatter: function (params) {
                    return params.name + '<br/>业务量：' + (params.value || 0);
                }
            },
            visualMap: {
                min: 0,
                max: 2500,
                left: 10,
                bottom: 10,
                text: ['高', '低'],
                textStyle: { color: 'rgba(150, 170, 200, 0.7)', fontSize: 10 },
                inRange: {
                    color: ['#0a1a4a', '#0c3a8a', '#1060c0', '#00b4ff', '#00e5ff']
                },
                calculable: true,
                itemWidth: 10,
                itemHeight: 80
            },
            geo: {
                map: 'china',
                roam: true,
                zoom: 1.2,
                center: [104, 36],
                label: { show: false },
                itemStyle: {
                    areaColor: '#0a1a4a',
                    borderColor: 'rgba(0, 100, 255, 0.35)',
                    borderWidth: 1
                },
                emphasis: {
                    label: { show: true, color: '#fff', fontSize: 12 },
                    itemStyle: {
                        areaColor: '#0c4aaa',
                        borderColor: '#00e5ff',
                        borderWidth: 2
                    }
                }
            },
            animationDuration: 1500,
            animationEasing: 'cubicOut',
            series: [
                {
                    name: '业务分布',
                    type: 'map',
                    map: 'china',
                    geoIndex: 0,
                    data: mapData
                },
                {
                    name: '热点',
                    type: 'effectScatter',
                    coordinateSystem: 'geo',
                    data: [
                        { name: '北京', value: [116.46, 39.92, 1580] },
                        { name: '上海', value: [121.48, 31.22, 1420] },
                        { name: '广州', value: [113.23, 23.16, 2350] },
                        { name: '成都', value: [104.06, 30.67, 890] },
                        { name: '武汉', value: [114.31, 30.52, 760] }
                    ],
                    symbolSize: function (val) {
                        return Math.max(6, val[2] / 150);
                    },
                    showEffectOn: 'render',
                    rippleEffect: { brushType: 'stroke', scale: 4, period: 4 },
                    label: { show: false },
                    itemStyle: {
                        color: COLORS.cyan,
                        shadowBlur: 15,
                        shadowColor: 'rgba(0, 200, 255, 0.5)'
                    }
                }
            ]
        };

        return updateChart('chinaMapChart', option);
    }

    function initCategoryPie(data) {
        var pieData = data || [
            { value: 3580, name: '电子产品' },
            { value: 2450, name: '服装配饰' },
            { value: 1890, name: '食品饮料' },
            { value: 1560, name: '家居用品' },
            { value: 1200, name: '美妆个护' },
            { value: 890, name: '其他品类' }
        ];

        var colorList = [COLORS.blue, COLORS.purple, COLORS.green, COLORS.orange, COLORS.pink, COLORS.yellow];

        var option = {
            tooltip: {
                trigger: 'item',
                backgroundColor: 'rgba(5, 15, 45, 0.9)',
                borderColor: 'rgba(0, 150, 255, 0.3)',
                textStyle: { color: '#c0d0ff', fontSize: 12 },
                formatter: '{b}: {c} ({d}%)'
            },
            legend: {
                orient: 'vertical',
                right: 5,
                top: 'center',
                textStyle: { color: 'rgba(180, 200, 230, 0.7)', fontSize: 10 },
                itemWidth: 10,
                itemHeight: 10,
                itemGap: 8
            },
            animationDuration: 1500,
            animationEasing: 'cubicOut',
            series: [
                {
                    name: '品类占比',
                    type: 'pie',
                    radius: ['40%', '70%'],
                    center: ['38%', '50%'],
                    avoidLabelOverlap: true,
                    itemStyle: {
                        borderColor: 'rgba(10, 20, 50, 0.8)',
                        borderWidth: 2,
                        borderRadius: 4
                    },
                    label: {
                        show: false
                    },
                    emphasis: {
                        label: {
                            show: true,
                            fontSize: 13,
                            fontWeight: 'bold',
                            color: '#fff'
                        },
                        itemStyle: {
                            shadowBlur: 20,
                            shadowColor: 'rgba(0, 150, 255, 0.5)'
                        }
                    },
                    color: colorList,
                    data: pieData
                }
            ]
        };

        return updateChart('categoryPieChart', option);
    }

    function initRealtimeLine(data) {
        var now = new Date();
        var timeData = [];
        var valueData = [];
        for (var i = 30; i >= 0; i--) {
            var t = new Date(now.getTime() - i * 2000);
            timeData.push(t.getHours() + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0'));
            valueData.push(data ? data[i] : Math.round(800 + Math.random() * 600));
        }

        var option = {
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(5, 15, 45, 0.9)',
                borderColor: 'rgba(0, 150, 255, 0.3)',
                textStyle: { color: '#c0d0ff', fontSize: 12 }
            },
            grid: { left: 40, right: 15, top: 15, bottom: 25 },
            xAxis: {
                type: 'category',
                data: timeData,
                boundaryGap: false,
                axisLine: { lineStyle: { color: 'rgba(0, 100, 255, 0.2)' } },
                axisLabel: {
                    color: 'rgba(150, 170, 200, 0.5)',
                    fontSize: 9,
                    interval: 5
                },
                axisTick: { show: false }
            },
            yAxis: {
                type: 'value',
                splitLine: { lineStyle: { color: 'rgba(0, 100, 255, 0.08)' } },
                axisLine: { show: false },
                axisLabel: { color: 'rgba(150, 170, 200, 0.5)', fontSize: 10 }
            },
            animationDuration: 300,
            animationEasing: 'linear',
            series: [
                {
                    name: '交易量',
                    type: 'line',
                    data: valueData,
                    smooth: true,
                    symbol: 'none',
                    lineStyle: {
                        color: COLORS.orange,
                        width: 2,
                        shadowBlur: 8,
                        shadowColor: 'rgba(255, 140, 0, 0.4)'
                    },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: 'rgba(255, 140, 0, 0.35)' },
                            { offset: 1, color: 'transparent' }
                        ])
                    },
                    markLine: {
                        silent: true,
                        symbol: 'none',
                        lineStyle: { color: 'rgba(255, 80, 80, 0.5)', type: 'dashed' },
                        data: [{ yAxis: 1200, label: { formatter: '预警线', color: 'rgba(255, 80, 80, 0.7)', fontSize: 10 } }]
                    }
                }
            ]
        };

        return updateChart('realtimeLineChart', option);
    }

    function updateRealtimeLine(newValue) {
        var chart = charts['realtimeLineChart'];
        if (!chart) return;

        var now = new Date();
        var timeStr = now.getHours() + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0');

        try {
            var option = chart.getOption();
            var xData = option.xAxis[0].data;
            var yData = option.series[0].data;

            xData.push(timeStr);
            yData.push(newValue);

            if (xData.length > 30) {
                xData.shift();
                yData.shift();
            }

            chart.setOption({
                xAxis: { data: xData },
                series: [{ data: yData }]
            });
        } catch (e) {
            showFallback('realtimeLineChart');
        }
    }

    function updateStatValue(elementId, value) {
        var el = document.getElementById(elementId);
        if (!el) return;

        var oldValue = el.textContent;
        var newValue = String(value);

        if (oldValue !== newValue) {
            el.textContent = newValue;
            el.setAttribute('data-updating', '');
            setTimeout(function () {
                el.removeAttribute('data-updating');
            }, 600);
        }
    }

    function animateNumber(elementId, target, duration) {
        var el = document.getElementById(elementId);
        if (!el) return;

        var current = parseInt(el.textContent.replace(/,/g, '')) || 0;
        var diff = target - current;
        if (diff === 0) return;

        var startTime = null;
        var step = function (timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            var val = Math.round(current + diff * eased);
            el.textContent = val.toLocaleString();
            if (progress < 1) {
                requestAnimationFrame(step);
            }
        };
        requestAnimationFrame(step);
    }

    return {
        initSalesBar: initSalesBar,
        initUserGrowth: initUserGrowth,
        initChinaMap: initChinaMap,
        initCategoryPie: initCategoryPie,
        initRealtimeLine: initRealtimeLine,
        updateRealtimeLine: updateRealtimeLine,
        updateChart: updateChart,
        resizeAll: resizeAll,
        animateNumber: animateNumber,
        updateStatValue: updateStatValue,
        showFallback: showFallback,
        hideFallback: hideFallback,
        COLORS: COLORS
    };
})();
