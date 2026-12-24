const historyPrices = {
  BTCUSDT: [],
  PAXGUSDT: []
};

const MAX_TICKS = 5;

function addLog(message) {
  const logEl = document.getElementById('log-container');
  if (!logEl) return;
  const time = new Date().toLocaleTimeString('id-ID');
  const item = document.createElement('div');
  item.textContent = `[${time}] ${message}`;
  logEl.prepend(item);
}

function updateUI(symbol, price, signal) {
  const priceEl = document.getElementById(`price-${symbol}`);
  const signalEl = document.getElementById(`signal-${symbol}`);

  if (priceEl) {
    priceEl.textContent = `$${price.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  if (signalEl && signal) {
    signalEl.textContent = `Sinyal: ${signal}`;
    signalEl.className = `signal-box ${signal === 'BUY' ? 'buy' : 'sell'}`;
  }
}

function evaluateSignal(symbol, price) {
  const list = historyPrices[symbol];
  list.push(price);
  if (list.length > MAX_TICKS) list.shift();

  if (list.length === MAX_TICKS) {
    const avg = list.reduce((a, b) => a + b, 0) / list.length;
    if (price > avg * 1.0002) return 'BUY';
    if (price < avg * 0.9998) return 'SELL';
  }
  return null;
}

// Koneksi WebSocket Binance (BTCUSDT & PAXGUSDT sebagai proxy XAUUSD)
const wsUrl = 'wss://stream.binance.com:9443/stream?streams=btcusdt@ticker/paxgusdt@ticker';
const ws = new WebSocket(wsUrl);

ws.onopen = () => {
  const statusEl = document.getElementById('ws-status');
  if (statusEl) statusEl.textContent = 'LIVE (Binance WS)';
  addLog('Terhubung ke feed pasar real-time BTCUSDT & PAXGUSDT.');
};

ws.onmessage = (event) => {
  const payload = JSON.parse(event.data);
  const data = payload.data;
  if (!data) return;

  const symbol = data.s;
  const price = parseFloat(data.c);
  const signal = evaluateSignal(symbol, price);

  updateUI(symbol, price, signal);

  if (signal) {
    addLog(`${symbol} -> ${signal} @ $${price.toFixed(2)}`);
  }
};

ws.onerror = () => {
  const statusEl = document.getElementById('ws-status');
  if (statusEl) statusEl.textContent = 'DISCONNECTED';
  addLog('Koneksi WebSocket terputus. Coba refresh halaman.');
};
