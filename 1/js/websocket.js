var WSManager = (function () {
    var instance = null;
    var listeners = {};
    var ws = null;
    var reconnectTimer = null;
    var reconnectAttempts = 0;
    var MAX_RECONNECT = 10;
    var RECONNECT_DELAY = 3000;
    var wsUrl = 'ws://localhost:8080/dashboard';
    var statusEl = document.getElementById('wsStatus');
    var dotEl = statusEl ? statusEl.querySelector('.ws-dot') : null;
    var textEl = statusEl ? statusEl.querySelector('.ws-text') : null;

    function updateStatus(state) {
        if (!dotEl || !textEl) return;
        dotEl.className = 'ws-dot ' + state;
        var labels = {
            connected: '已连接',
            disconnected: '未连接',
            connecting: '连接中...'
        };
        textEl.textContent = labels[state] || state;
    }

    function connect() {
        if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
            return;
        }

        try {
            updateStatus('connecting');
            ws = new WebSocket(wsUrl);

            ws.onopen = function () {
                reconnectAttempts = 0;
                updateStatus('connected');
                emit('open');
            };

            ws.onmessage = function (event) {
                try {
                    var data = JSON.parse(event.data);
                    emit('message', data);
                    if (data.type && data.payload) {
                        emit(data.type, data.payload);
                    }
                } catch (e) {
                    emit('error', { message: '数据解析失败' });
                }
            };

            ws.onclose = function () {
                updateStatus('disconnected');
                emit('close');
                scheduleReconnect();
            };

            ws.onerror = function () {
                updateStatus('disconnected');
                emit('error', { message: 'WebSocket连接错误' });
            };
        } catch (e) {
            updateStatus('disconnected');
            scheduleReconnect();
        }
    }

    function scheduleReconnect() {
        if (reconnectAttempts >= MAX_RECONNECT) {
            emit('maxReconnect');
            return;
        }
        reconnectAttempts++;
        var delay = Math.min(RECONNECT_DELAY * Math.pow(1.5, reconnectAttempts - 1), 30000);
        reconnectTimer = setTimeout(function () {
            connect();
        }, delay);
    }

    function emit(event, data) {
        if (listeners[event]) {
            listeners[event].forEach(function (fn) {
                try {
                    fn(data);
                } catch (e) {}
                });
        }
    }

    function send(data) {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(typeof data === 'string' ? data : JSON.stringify(data));
        }
    }

    function destroy() {
        if (reconnectTimer) {
            clearTimeout(reconnectTimer);
        }
        if (ws) {
            ws.onopen = null;
            ws.onmessage = null;
            ws.onclose = null;
            ws.onerror = null;
            ws.close();
            ws = null;
        }
        listeners = {};
        updateStatus('disconnected');
    }

    function on(event, fn) {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(fn);
    }

    function off(event, fn) {
        if (!listeners[event]) return;
        if (fn) {
            listeners[event] = listeners[event].filter(function (f) { return f !== fn; });
        } else {
            delete listeners[event];
        }
    }

    function setUrl(url) {
        wsUrl = url;
    }

    instance = {
        connect: connect,
        disconnect: function () {
            reconnectAttempts = MAX_RECONNECT;
            if (reconnectTimer) clearTimeout(reconnectTimer);
            if (ws) ws.close();
        },
        on: on,
        off: off,
        send: send,
        setUrl: setUrl,
        destroy: destroy,
        getStatus: function () {
            if (!ws) return 'disconnected';
            return ['connecting', 'open', 'closing', 'closed'][ws.readyState] || 'unknown';
        }
    };

    return instance;
})();
