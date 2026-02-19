// API Configuration - Using Alpha Vantage (Free tier: 25 requests/day)
const API_KEY = 'demo'; // Replace with your Alpha Vantage API key from https://www.alphavantage.co/support/#api-key
const API_BASE = 'https://www.alphavantage.co/query';

// State Management
let currentStock = 'IBM';
let currentRange = '1M';
let autoRefreshInterval = null;
let charts = {};
let stockData = {};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

async function initializeApp() {
    setupEventListeners();
    loadWatchlist();
    await fetchStockData(currentStock);
    
    // Load theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeIcon();
    }
}

// Event Listeners
function setupEventListeners() {
    // Search
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('stockSearch').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            switchPage(item.dataset.page);
        });
    });

    // Time Range
    document.querySelectorAll('.range-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentRange = btn.dataset.range;
            updateCharts();
        });
    });

    // Theme Toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Auto Refresh
    document.getElementById('autoRefreshBtn').addEventListener('click', toggleAutoRefresh);

    // Export CSV
    document.getElementById('exportBtn').addEventListener('click', exportToCSV);

    // Watchlist
    document.getElementById('clearWatchlistBtn').addEventListener('click', clearWatchlist);

    // Compare
    document.getElementById('compareBtn').addEventListener('click', handleCompare);
}

// API Functions
async function fetchStockData(symbol) {
    showLoading(true);
    
    try {
        // Fetch Quote
        const quoteData = await fetchQuote(symbol);
        
        // Fetch Time Series
        const timeSeriesData = await fetchTimeSeries(symbol);
        
        // Store data
        stockData = {
            symbol: symbol.toUpperCase(),
            quote: quoteData,
            timeSeries: timeSeriesData
        };
        
        // Update UI
        updateDashboard();
        updateCharts();
        
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError(error.message);
    }
}

async function fetchQuote(symbol) {
    const url = `${API_BASE}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data['Error Message']) {
        throw new Error('Invalid stock symbol. Please try again.');
    }
    
    if (data['Note']) {
        throw new Error('API rate limit reached. Please try again later or use your own API key.');
    }
    
    const quote = data['Global Quote'];
    if (!quote || Object.keys(quote).length === 0) {
        throw new Error('No data available for this symbol.');
    }
    
    return {
        symbol: quote['01. symbol'],
        price: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']),
        changePercent: quote['10. change percent'],
        volume: parseInt(quote['06. volume']),
        open: parseFloat(quote['02. open']),
        high: parseFloat(quote['03. high']),
        low: parseFloat(quote['04. low']),
        previousClose: parseFloat(quote['08. previous close']),
        latestTradingDay: quote['07. latest trading day']
    };
}

async function fetchTimeSeries(symbol) {
    const url = `${API_BASE}?function=TIME_SERIES_DAILY&symbol=${symbol}&outputsize=full&apikey=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    
    if (data['Error Message'] || data['Note']) {
        return [];
    }
    
    const timeSeries = data['Time Series (Daily)'];
    if (!timeSeries) return [];
    
    const result = [];
    for (const [date, values] of Object.entries(timeSeries)) {
        result.push({
            date: date,
            open: parseFloat(values['1. open']),
            high: parseFloat(values['2. high']),
            low: parseFloat(values['3. low']),
            close: parseFloat(values['4. close']),
            volume: parseInt(values['5. volume'])
        });
    }
    
    return result.sort((a, b) => new Date(a.date) - new Date(b.date));
}

// Update Dashboard
function updateDashboard() {
    const { quote } = stockData;
    
    // Current Price
    document.getElementById('currentPrice').textContent = `$${quote.price.toFixed(2)}`;
    
    // Price Change
    const changeEl = document.getElementById('priceChange');
    const isPositive = quote.change >= 0;
    changeEl.textContent = `${isPositive ? '▲' : '▼'} $${Math.abs(quote.change).toFixed(2)} (${quote.changePercent})`;
    changeEl.className = `card-change ${isPositive ? 'positive' : 'negative'}`;
    
    // Market Cap (simulated)
    const marketCap = (quote.price * quote.volume * 100).toFixed(0);
    document.getElementById('marketCap').textContent = formatLargeNumber(marketCap);
    
    // Market Status
    const now = new Date();
    const isWeekday = now.getDay() >= 1 && now.getDay() <= 5;
    const hour = now.getHours();
    const isMarketHours = hour >= 9 && hour < 16;
    document.getElementById('marketStatus').textContent = (isWeekday && isMarketHours) ? 'Market Open' : 'Market Closed';
    
    // Day Range
    document.getElementById('dayRange').textContent = `$${quote.low.toFixed(2)} - $${quote.high.toFixed(2)}`;
    
    // Volume
    document.getElementById('volume').textContent = `Volume: ${formatLargeNumber(quote.volume)}`;
    
    // Last Updated
    const updateTime = new Date().toLocaleTimeString();
    document.getElementById('lastUpdated').textContent = updateTime;
    
    // Company Name
    document.getElementById('companyName').textContent = stockData.symbol;
    
    // Details Table
    updateDetailsTable();
}

function updateDetailsTable() {
    const { quote } = stockData;
    const detailsHTML = `
        <div class="detail-item">
            <span class="detail-label">Open</span>
            <span class="detail-value">$${quote.open.toFixed(2)}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">High</span>
            <span class="detail-value">$${quote.high.toFixed(2)}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Low</span>
            <span class="detail-value">$${quote.low.toFixed(2)}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Close</span>
            <span class="detail-value">$${quote.price.toFixed(2)}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Previous Close</span>
            <span class="detail-value">$${quote.previousClose.toFixed(2)}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">Volume</span>
            <span class="detail-value">${formatLargeNumber(quote.volume)}</span>
        </div>
    `;
    document.getElementById('detailsTable').innerHTML = detailsHTML;
}

// Charts
function updateCharts() {
    const filteredData = filterDataByRange(stockData.timeSeries, currentRange);
    
    createPriceChart(filteredData);
    createCandlestickChart(filteredData);
    createVolumeChart(filteredData);
    createMAChart(filteredData);
}

function filterDataByRange(data, range) {
    if (!data || data.length === 0) return [];
    
    const days = {
        '1D': 1,
        '1W': 7,
        '1M': 30,
        '6M': 180,
        '1Y': 365
    };
    
    const limit = days[range] || 30;
    return data.slice(-limit);
}

function createPriceChart(data) {
    const ctx = document.getElementById('priceChart');
    
    if (charts.priceChart) {
        charts.priceChart.destroy();
    }
    
    charts.priceChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.date),
            datasets: [{
                label: 'Close Price',
                data: data.map(d => d.close),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: (context) => `$${context.parsed.y.toFixed(2)}`
                    }
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: { display: false }
                },
                y: {
                    display: true,
                    grid: { color: 'rgba(0, 0, 0, 0.05)' },
                    ticks: {
                        callback: (value) => `$${value.toFixed(2)}`
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });
}

function createCandlestickChart(data) {
    const ctx = document.getElementById('candlestickChart');
    
    if (charts.candlestickChart) {
        charts.candlestickChart.destroy();
    }
    
    // Simulate candlestick with bar chart
    const colors = data.map(d => d.close >= d.open ? '#10b981' : '#ef4444');
    
    charts.candlestickChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.date),
            datasets: [{
                label: 'High',
                data: data.map(d => d.high),
                backgroundColor: colors,
                borderColor: colors,
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: (items) => data[items[0].dataIndex].date,
                        label: (context) => {
                            const d = data[context.dataIndex];
                            return [
                                `Open: $${d.open.toFixed(2)}`,
                                `High: $${d.high.toFixed(2)}`,
                                `Low: $${d.low.toFixed(2)}`,
                                `Close: $${d.close.toFixed(2)}`
                            ];
                        }
                    }
                }
            },
            scales: {
                x: { display: true, grid: { display: false } },
                y: {
                    display: true,
                    grid: { color: 'rgba(0, 0, 0, 0.05)' },
                    ticks: { callback: (value) => `$${value.toFixed(2)}` }
                }
            }
        }
    });
}

function createVolumeChart(data) {
    const ctx = document.getElementById('volumeChart');
    
    if (charts.volumeChart) {
        charts.volumeChart.destroy();
    }
    
    charts.volumeChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(d => d.date),
            datasets: [{
                label: 'Volume',
                data: data.map(d => d.volume),
                backgroundColor: '#3b82f6',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (context) => `Volume: ${formatLargeNumber(context.parsed.y)}`
                    }
                }
            },
            scales: {
                x: { display: true, grid: { display: false } },
                y: {
                    display: true,
                    grid: { color: 'rgba(0, 0, 0, 0.05)' },
                    ticks: { callback: (value) => formatLargeNumber(value) }
                }
            }
        }
    });
}

function createMAChart(data) {
    const ctx = document.getElementById('maChart');
    
    if (charts.maChart) {
        charts.maChart.destroy();
    }
    
    // Calculate Moving Averages
    const ma20 = calculateMA(data, 20);
    const ma50 = calculateMA(data, 50);
    
    charts.maChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map(d => d.date),
            datasets: [
                {
                    label: 'Price',
                    data: data.map(d => d.close),
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    pointRadius: 0,
                    tension: 0.4
                },
                {
                    label: 'MA 20',
                    data: ma20,
                    borderColor: '#10b981',
                    borderWidth: 2,
                    pointRadius: 0,
                    borderDash: [5, 5],
                    tension: 0.4
                },
                {
                    label: 'MA 50',
                    data: ma50,
                    borderColor: '#ef4444',
                    borderWidth: 2,
                    pointRadius: 0,
                    borderDash: [5, 5],
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: (context) => `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`
                    }
                }
            },
            scales: {
                x: { display: true, grid: { display: false } },
                y: {
                    display: true,
                    grid: { color: 'rgba(0, 0, 0, 0.05)' },
                    ticks: { callback: (value) => `$${value.toFixed(2)}` }
                }
            }
        }
    });
}

function calculateMA(data, period) {
    const result = [];
    for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
            result.push(null);
        } else {
            const sum = data.slice(i - period + 1, i + 1).reduce((acc, d) => acc + d.close, 0);
            result.push(sum / period);
        }
    }
    return result;
}

// Compare Stocks
async function handleCompare() {
    const input = document.getElementById('compareInput').value.trim();
    if (!input) return;
    
    const symbols = input.split(',').map(s => s.trim().toUpperCase()).filter(s => s);
    if (symbols.length === 0) return;
    
    showLoading(true);
    
    try {
        const datasets = [];
        const colors = ['#3b82f6', '#10b981', '#ef4444', '#f59e0b', '#8b5cf6'];
        
        for (let i = 0; i < Math.min(symbols.length, 5); i++) {
            const data = await fetchTimeSeries(symbols[i]);
            const filtered = filterDataByRange(data, currentRange);
            
            datasets.push({
                label: symbols[i],
                data: filtered.map(d => d.close),
                borderColor: colors[i],
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.4
            });
        }
        
        const ctx = document.getElementById('compareChart');
        if (charts.compareChart) {
            charts.compareChart.destroy();
        }
        
        charts.compareChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: datasets[0].data.map((_, i) => i),
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: true, position: 'top' },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: (context) => `${context.dataset.label}: $${context.parsed.y.toFixed(2)}`
                        }
                    }
                },
                scales: {
                    x: { display: true, grid: { display: false } },
                    y: {
                        display: true,
                        grid: { color: 'rgba(0, 0, 0, 0.05)' },
                        ticks: { callback: (value) => `$${value.toFixed(2)}` }
                    }
                }
            }
        });
        
        showLoading(false);
    } catch (error) {
        showLoading(false);
        showError('Error comparing stocks: ' + error.message);
    }
}

// Watchlist
function loadWatchlist() {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    renderWatchlist(watchlist);
}

function addToWatchlist(symbol) {
    const watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    if (!watchlist.includes(symbol)) {
        watchlist.push(symbol);
        localStorage.setItem('watchlist', JSON.stringify(watchlist));
        loadWatchlist();
    }
}

function removeFromWatchlist(symbol) {
    let watchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    watchlist = watchlist.filter(s => s !== symbol);
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    loadWatchlist();
}

function clearWatchlist() {
    localStorage.setItem('watchlist', '[]');
    loadWatchlist();
}

async function renderWatchlist(watchlist) {
    const container = document.getElementById('watchlistGrid');
    
    if (watchlist.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">⭐</span>
                <p>No stocks in watchlist</p>
                <small>Search and add stocks to track them here</small>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '<div class="loading-spinner"><div class="spinner"></div></div>';
    
    const items = [];
    for (const symbol of watchlist) {
        try {
            const quote = await fetchQuote(symbol);
            const isPositive = quote.change >= 0;
            
            items.push(`
                <div class="watchlist-item" onclick="loadStock('${symbol}')">
                    <div class="watchlist-header">
                        <span class="watchlist-symbol">${symbol}</span>
                        <button class="remove-btn" onclick="event.stopPropagation(); removeFromWatchlist('${symbol}')">✕</button>
                    </div>
                    <div class="watchlist-price">$${quote.price.toFixed(2)}</div>
                    <div class="card-change ${isPositive ? 'positive' : 'negative'}">
                        ${isPositive ? '▲' : '▼'} ${quote.changePercent}
                    </div>
                </div>
            `);
        } catch (error) {
            console.error(`Error loading ${symbol}:`, error);
        }
    }
    
    container.innerHTML = items.join('');
}

function loadStock(symbol) {
    currentStock = symbol;
    fetchStockData(symbol);
    switchPage('dashboard');
}

// UI Functions
function handleSearch() {
    const symbol = document.getElementById('stockSearch').value.trim().toUpperCase();
    if (symbol) {
        currentStock = symbol;
        fetchStockData(symbol);
        addToWatchlist(symbol);
    }
}

function switchPage(page) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === page);
    });
    
    document.querySelectorAll('.page').forEach(p => {
        p.classList.toggle('active', p.id === `${page}Page`);
    });
    
    if (page === 'watchlist') {
        loadWatchlist();
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcon();
}

function updateThemeIcon() {
    const icon = document.querySelector('.theme-icon');
    const text = document.querySelector('.theme-toggle span:last-child');
    const isDark = document.body.classList.contains('dark-mode');
    icon.textContent = isDark ? '☀️' : '🌙';
    if (text) text.textContent = isDark ? 'Light Mode' : 'Dark Mode';
}

function toggleAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
        document.getElementById('refreshText').textContent = 'Auto-refresh: OFF';
    } else {
        autoRefreshInterval = setInterval(() => {
            fetchStockData(currentStock);
        }, 60000); // Refresh every 60 seconds
        document.getElementById('refreshText').textContent = 'Auto-refresh: ON';
    }
}

function exportToCSV() {
    if (!stockData.timeSeries || stockData.timeSeries.length === 0) {
        alert('No data to export');
        return;
    }
    
    const csv = [
        ['Date', 'Open', 'High', 'Low', 'Close', 'Volume'],
        ...stockData.timeSeries.map(d => [d.date, d.open, d.high, d.low, d.close, d.volume])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${stockData.symbol}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

function showLoading(show) {
    const spinner = document.getElementById('loadingSpinner');
    if (spinner) {
        spinner.style.display = show ? 'flex' : 'none';
    }
}

function showError(message) {
    alert(message);
}

function formatLargeNumber(num) {
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toString();
}
