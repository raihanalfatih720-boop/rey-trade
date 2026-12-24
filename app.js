const latestPrice = {
  BTCUSDT: 0,
  PAXGUSDT: 0
};

const prevPrice = {
  BTCUSDT: 0,
  PAXGUSDT: 0
};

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

// 1. Tangkap harga live secepat mungkin
const wsUrl = 'wss://stream.binance.com:9443/stream?streams=btcusdt@trade/paxgusdt@trade';
const ws = new WebSocket(wsUrl);

ws.onopen = () => {
  const statusEl = document.getElementById('ws-status');
  if (statusEl) statusEl.textContent = 'LIVE (Binance WS - Fast)';
  addLog('Terhubung ke feed transaksi real-time BTCUSDT & PAXGUSDT.');
};

ws.onmessage = (event) => {
  const payload = JSON.parse(event.data);
  const data = payload.data;
  if (!data || !data.p) return;

  const symbol = data.s;
  latestPrice[symbol] = parseFloat(data.p);
};

ws.onerror = () => {
  const statusEl = document.getElementById('ws-status');
  if (statusEl) statusEl.textContent = 'DISCONNECTED';
  addLog('Koneksi WebSocket terputus. Coba refresh halaman.');
};

// 2. Evaluasi & eksekusi sinyal otomatis SETIAP 1 DETIK (1000 ms)
setInterval(() => {
  ['BTCUSDT', 'PAXGUSDT'].forEach((symbol) => {
    const current = latestPrice[symbol];
    const prev = prevPrice[symbol];

    if (current === 0) return;

    if (prev !== 0) {
      let signal = 'HOLD';
      if (current > prev) signal = 'BUY';
      else if (current < prev) signal = 'SELL';

      updateUI(symbol, current, signal);

      if (signal !== 'HOLD') {
        addLog(`${symbol} -> ${signal} @ $${current.toFixed(2)}`);
      }
    }

    prevPrice[symbol] = current;
  });
}, 1000);
