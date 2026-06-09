(function () {
    var SIMULATION_MODE = true;
    var SIMULATION_INTERVAL = 3000;

    function initFullscreen() {
        var btn = document.getElementById('fullscreenBtn');

        function toggleFullscreen() {
            if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.mozFullScreenElement) {
                var el = document.documentElement;
                var rfs = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
                if (rfs) rfs.call(el);
            } else {
                var cfs = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
                if (cfs) cfs.call(document);
            }
        }

        if (btn) {
            btn.addEventListener('click', toggleFullscreen);
        }

        document.addEventListener('keydown', function (e) {
            if (e.key === 'F11') {
                e.preventDefault();
                toggleFullscreen();
            }
        });

        document.addEventListener('fullscreenchange', onFullscreenChange);
        document.addEventListener('webkitfullscreenchange', onFullscreenChange);

        function onFullscreenChange() {
            if (btn) {
                var isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
                btn.innerHTML = isFs
                    ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/></svg>'
                    : '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 3h6v2H5v4H3V3zm12 0h6v6h-2V5h-4V3zM3 15h2v4h4v2H3v-6zm14 4v2h-4v-2h4zm4-4h2v6h-6v-2h4v-4z"/></svg>';
            }
            setTimeout(function () {
                ChartManager.resizeAll();
            }, 200);
        }
    }

    function initClock() {
        function update() {
            var now = new Date();
            var str = now.getFullYear() + '-' +
                String(now.getMonth() + 1).padStart(2, '0') + '-' +
                String(now.getDate()).padStart(2, '0') + ' ' +
                String(now.getHours()).padStart(2, '0') + ':' +
                String(now.getMinutes()).padStart(2, '0') + ':' +
                String(now.getSeconds()).padStart(2, '0');
            var el = document.getElementById('currentTime');
            if (el) el.textContent = str;
        }
        update();
        setInterval(update, 1000);
    }

    function initResize() {
        var resizeTimer = null;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                ChartManager.resizeAll();
            }, 200);
        });
    }

    function setupWebSocket() {
        WSManager.on('message', function (data) {
            if (!data || !data.type) return;
            handleDataUpdate(data.type, data.payload);
        });

        WSManager.on('open', function () {
            WSManager.send({ type: 'subscribe', channels: ['sales', 'users', 'orders', 'map', 'realtime'] });
        });

        WSManager.on('error', function () {});

        WSManager.on('maxReconnect', function () {
            startSimulation();
        });

        WSManager.connect();
    }

    function handleDataUpdate(type, payload) {
        switch (type) {
            case 'sales':
                ChartManager.initSalesBar(payload);
                if (payload && payload.totalSales) {
                    ChartManager.animateNumber('totalSales', payload.totalSales, 800);
                }
                break;
            case 'users':
                ChartManager.initUserGrowth(payload);
                if (payload && payload.totalUsers) {
                    ChartManager.animateNumber('totalUsers', payload.totalUsers, 800);
                }
                break;
            case 'map':
                ChartManager.initChinaMap(payload);
                break;
            case 'category':
                ChartManager.initCategoryPie(payload);
                break;
            case 'realtime':
                if (payload && payload.value !== undefined) {
                    ChartManager.updateRealtimeLine(payload.value);
                }
                break;
            case 'stats':
                if (payload) {
                    if (payload.totalOrders) ChartManager.animateNumber('totalOrders', payload.totalOrders, 800);
                    if (payload.conversionRate) ChartManager.updateStatValue('conversionRate', payload.conversionRate);
                    if (payload.salesTrend) ChartManager.updateStatValue('salesTrend', payload.salesTrend);
                    if (payload.usersTrend) ChartManager.updateStatValue('usersTrend', payload.usersTrend);
                    if (payload.ordersTrend) ChartManager.updateStatValue('ordersTrend', payload.ordersTrend);
                }
                break;
        }
    }

    function startSimulation() {
        ChartManager.initSalesBar();
        ChartManager.initUserGrowth();
        ChartManager.initChinaMap();
        ChartManager.initCategoryPie();
        ChartManager.initRealtimeLine();

        ChartManager.animateNumber('totalSales', 28650, 1500);
        ChartManager.animateNumber('totalUsers', 158300, 1500);
        ChartManager.animateNumber('totalOrders', 4726, 1500);
        ChartManager.updateStatValue('conversionRate', '3.8%');

        setInterval(function () {
            var newBarValues = [];
            for (var i = 0; i < 12; i++) {
                newBarValues.push(Math.round(300 + Math.random() * 450));
            }
            ChartManager.initSalesBar({ values: newBarValues });

            var realtimeVal = Math.round(800 + Math.random() * 600);
            ChartManager.updateRealtimeLine(realtimeVal);

            ChartManager.animateNumber('totalOrders', 4726 + Math.round(Math.random() * 20), 500);

            var rate = (3.5 + Math.random() * 1.5).toFixed(1);
            ChartManager.updateStatValue('conversionRate', rate + '%');
        }, SIMULATION_INTERVAL);

        setInterval(function () {
            var newUsers = [];
            var activeUsers = [];
            for (var i = 0; i < 7; i++) {
                newUsers.push(Math.round(1000 + Math.random() * 1500));
                activeUsers.push(Math.round(5000 + Math.random() * 4000));
            }
            ChartManager.initUserGrowth({ newUsers: newUsers, activeUsers: activeUsers });
        }, 5000);

        setInterval(function () {
            var mapData = [
                { name: '北京', value: Math.round(1200 + Math.random() * 800) },
                { name: '上海', value: Math.round(1000 + Math.random() * 800) },
                { name: '广东', value: Math.round(1800 + Math.random() * 1000) },
                { name: '浙江', value: Math.round(900 + Math.random() * 700) },
                { name: '江苏', value: Math.round(800 + Math.random() * 600) },
                { name: '四川', value: Math.round(600 + Math.random() * 500) },
                { name: '湖北', value: Math.round(500 + Math.random() * 400) },
                { name: '山东', value: Math.round(700 + Math.random() * 500) }
            ];
            ChartManager.initChinaMap(mapData);
        }, 6000);

        setInterval(function () {
            var pieData = [
                { value: Math.round(3000 + Math.random() * 1000), name: '电子产品' },
                { value: Math.round(2000 + Math.random() * 800), name: '服装配饰' },
                { value: Math.round(1500 + Math.random() * 600), name: '食品饮料' },
                { value: Math.round(1200 + Math.random() * 500), name: '家居用品' },
                { value: Math.round(900 + Math.random() * 400), name: '美妆个护' },
                { value: Math.round(600 + Math.random() * 300), name: '其他品类' }
            ];
            ChartManager.initCategoryPie(pieData);
        }, 7000);
    }

    function initErrorMonitor() {
        window.addEventListener('error', function (event) {
            if (event.message && event.message.indexOf('echarts') !== -1) {
                var target = event.target || event.srcElement;
                if (target && target.id) {
                    ChartManager.showFallback(target.id);
                }
            }
        }, true);

        window.addEventListener('unhandledrejection', function (event) {
            console.warn('[数据大屏] 未处理的Promise异常:', event.reason);
        });
    }

    function init() {
        initClock();
        initFullscreen();
        initResize();
        initErrorMonitor();

        if (SIMULATION_MODE) {
            startSimulation();
        } else {
            setupWebSocket();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
