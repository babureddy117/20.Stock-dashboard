# Stock Market Dashboard

A professional, real-time stock market analytics dashboard built with HTML, CSS, and JavaScript featuring interactive charts, watchlist management, and comprehensive stock analysis tools.

## Features

### Core Features
- 🔍 **Stock Search** - Search any stock by symbol (AAPL, TSLA, MSFT, etc.)
- 📊 **Real-time Data** - Current price, daily change, OHLC, volume
- 📈 **Interactive Charts** - Line charts, candlestick charts, volume analysis
- ⏱️ **Time Range Selection** - 1D, 1W, 1M, 6M, 1Y views
- ⭐ **Watchlist** - Save and track your favorite stocks (Local Storage)
- 🔄 **Auto-refresh** - Optional automatic data updates
- 📥 **Export CSV** - Download historical stock data

### Advanced Features
- 📉 **Stock Comparison** - Compare multiple stocks side-by-side
- 📊 **Moving Average (MA)** - MA 20 and MA 50 indicators
- 🌓 **Dark/Light Mode** - Toggle between themes
- 📱 **Fully Responsive** - Works on mobile, tablet, and desktop
- 🎨 **Professional UI** - Clean, modern financial dashboard design

## Setup Instructions

### 1. Get Your Free API Key

This dashboard uses **Alpha Vantage API** for stock market data.

1. Visit: https://www.alphavantage.co/support/#api-key
2. Enter your email to get a free API key
3. Copy your API key

### 2. Configure the API Key

Open `script.js` and replace the demo API key:

```javascript
const API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your actual API key
```

### 3. Run the Application

Simply open `index.html` in your web browser. No server required!

## API Limitations

**Free Tier (Alpha Vantage):**
- 25 API requests per day
- 5 API requests per minute

**Alternative Free APIs:**
- Finnhub: https://finnhub.io/ (60 calls/minute)
- Twelve Data: https://twelvedata.com/ (800 calls/day)
- IEX Cloud: https://iexcloud.io/ (50,000 calls/month)

## Usage Guide

### Search for Stocks
1. Enter a stock symbol (e.g., AAPL, GOOGL, TSLA) in the search bar
2. Click "Search" or press Enter
3. View real-time data and interactive charts

### Manage Watchlist
1. Search for a stock to automatically add it to your watchlist
2. Navigate to "Watchlist" page to view all tracked stocks
3. Click on any stock to view detailed analysis
4. Remove stocks by clicking the "✕" button

### Compare Stocks
1. Navigate to "Analytics" page
2. Enter multiple stock symbols separated by commas (e.g., AAPL,MSFT,GOOGL)
3. Click "Compare" to view comparative analysis

### Export Data
1. Search for a stock
2. Click "Export CSV" button in the header
3. Download historical price data as CSV file

### Time Range Selection
- Click time range buttons (1D, 1W, 1M, 6M, 1Y) to adjust chart timeframes
- Charts update automatically with smooth animations

### Auto-refresh
- Click "Auto-refresh" button to enable/disable
- When enabled, data refreshes every 60 seconds

## Technology Stack

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS Grid and Flexbox
- **JavaScript (ES6+)** - Vanilla JS with async/await
- **Chart.js** - Interactive chart library
- **Alpha Vantage API** - Stock market data provider
- **Local Storage** - Watchlist persistence

## File Structure

```
stock-dashboard/
│
├── index.html          # Main HTML structure
├── style.css           # Styling and responsive design
├── script.js           # JavaScript logic and API integration
└── README.md           # Documentation
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Opera

## Features Breakdown

### Dashboard Page
- Summary cards with key metrics
- Price history line chart
- OHLC candlestick chart
- Volume bar chart
- Detailed stock information table

### Watchlist Page
- Grid view of saved stocks
- Real-time price updates
- Quick access to stock details
- Easy removal of stocks

### Analytics Page
- Multi-stock comparison chart
- Moving average indicators (MA 20, MA 50)
- Technical analysis tools

## Customization

### Change Theme Colors
Edit CSS variables in `style.css`:

```css
:root {
    --accent-color: #3b82f6;  /* Primary blue */
    --success-color: #10b981; /* Green for gains */
    --danger-color: #ef4444;  /* Red for losses */
}
```

### Adjust Auto-refresh Interval
Edit in `script.js`:

```javascript
autoRefreshInterval = setInterval(() => {
    fetchStockData(currentStock);
}, 60000); // Change 60000 (60 seconds) to your preferred interval
```

## Troubleshooting

### "API rate limit reached" Error
- You've exceeded the free tier limit (25 requests/day)
- Wait 24 hours or upgrade to a paid plan
- Use your own API key instead of 'demo'

### "Invalid stock symbol" Error
- Check that the symbol is correct (e.g., AAPL not Apple)
- Some stocks may not be available in the API
- Try a different stock symbol

### Charts Not Displaying
- Ensure Chart.js CDN is loading properly
- Check browser console for errors
- Verify internet connection

## Future Enhancements

- [ ] Real-time WebSocket data streaming
- [ ] More technical indicators (RSI, MACD, Bollinger Bands)
- [ ] News integration
- [ ] Portfolio tracking
- [ ] Price alerts
- [ ] Historical performance comparison
- [ ] Sector analysis

## License

MIT License - Free to use and modify

## Credits

- Data provided by Alpha Vantage
- Charts powered by Chart.js
- Icons: Unicode emoji
- Fonts: Google Fonts (Inter)

---

**Note:** This is a demo application for educational purposes. For production use, implement proper error handling, rate limiting, and consider using a paid API tier for reliable data access.
