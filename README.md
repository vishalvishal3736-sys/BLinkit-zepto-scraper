# PriceTrack - Multi-Platform Price Comparison App

A React Native (Expo) mobile application that compares product prices across multiple e-commerce platforms (Amazon, Zepto, Blinkit) in real-time.

## 🚀 Features

### Core Features
- **Real-time Price Comparison**: Search products and compare prices across Amazon, Zepto, and Blinkit
- **Location-Based Results**: Set delivery pincode for accurate pricing and availability
- **Smart Filtering**: Filter by delivery type (Quick vs Standard), price range, and platform
- **Price History Tracking**: View historical price trends and get buy/wait recommendations
- **Search History**: Quick access to recent searches with autocomplete suggestions
- **Dark/Light Mode**: Automatic theme switching based on system preferences
- **Cross-Platform**: Works on iOS, Android, and Web

### New Enhanced Features
- **API Retry Logic**: Automatic retries with exponential backoff for failed requests
- **Request Timeout Management**: Configurable timeouts to prevent hanging requests
- **Product Comparison Engine**: Smart algorithms to find cheapest, fastest, and best value options
- **Price Trend Analysis**: Visual indicators showing if prices are trending up or down
- **Buy Recommendations**: AI-powered suggestions on whether to buy now or wait
- **Search Autocomplete**: Fast search suggestions from history

## 📁 Project Structure

```
/workspace
├── app/                      # React Native Expo frontend
│   ├── app/                  # App screens (file-based routing)
│   │   ├── (tabs)/           # Tab navigation screens
│   │   │   ├── index.tsx     # Home screen with product listings
│   │   │   └── explore.tsx   # Explore/features screen
│   │   ├── _layout.tsx       # Root layout with navigation
│   │   ├── location-modal.tsx    # Location selection modal
│   │   └── redirect-modal.tsx    # Redirect/loading modal
│   ├── components/           # Reusable UI components
│   ├── constants/            # App constants and theme
│   ├── hooks/                # Custom React hooks
│   ├── utils/                # Utility functions (NEW!)
│   │   ├── api.ts            # API client with retry logic
│   │   ├── priceHistory.ts   # Price tracking & analytics
│   │   ├── searchHistory.ts  # Search history management
│   │   └── comparison.ts     # Product comparison utilities
│   └── package.json
│
├── backend/                  # Python FastAPI backend
│   ├── main.py               # Main API server with web scrapers
│   └── requirements.txt      # Python dependencies
│
└── README.md                 # This file
```

## 🛠️ Tech Stack

### Frontend
- **React Native** with Expo SDK 54
- **TypeScript** for type safety
- **Expo Router** for file-based navigation
- **React Navigation** for tab navigation
- **expo-image** for optimized image loading
- **react-native-reanimated** for smooth animations

### Backend
- **FastAPI** for high-performance API
- **Playwright** for web scraping (Zepto, Blinkit)
- **AsyncIO** for concurrent requests
- **CORS** enabled for cross-origin requests

## 🔧 Setup & Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- Expo CLI (`npm install -g expo-cli`)

### Frontend Setup

```bash
cd app

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npx expo start
```

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Install Playwright browsers
playwright install chromium

# Start the server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 📡 API Endpoints

### `GET /api/search`
Search for products across all platforms.

**Parameters:**
- `query` (required): Product search query
- `pincode` (required): Delivery pincode

**Example:**
```
GET /api/search?query=Maggi%20400g&pincode=110001
```

**Response:**
```json
{
  "query": "Maggi 400g",
  "pincode": "110001",
  "platforms": {
    "amazon": { "results": [...] },
    "zepto": { "results": [...] },
    "blinkit": { "results": [...] }
  },
  "aggregated_count": 15
}
```

### `GET /health`
Health check endpoint.

## 🎨 Configuration

### Environment Variables

Create a `.env` file in the `app/` directory:

```env
# API Configuration
EXPO_PUBLIC_API_URL=http://localhost:8000
EXPO_PUBLIC_API_TIMEOUT=30000

# App Configuration
EXPO_PUBLIC_DEFAULT_PINCODE=110001
EXPO_PUBLIC_ITEMS_PER_PAGE=20

# Feature Flags
EXPO_PUBLIC_ENABLE_PRICE_ALERTS=true
EXPO_PUBLIC_ENABLE_SEARCH_HISTORY=true
```

## 🚦 Running the App

1. **Start the backend server:**
   ```bash
   cd backend
   uvicorn main:app --reload
   ```

2. **Start the Expo development server:**
   ```bash
   cd app
   npx expo start
   ```

3. **Run on your device:**
   - Scan the QR code with Expo Go app (iOS/Android)
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Press `w` for web browser

## 🧪 Testing

### Backend Testing
```bash
cd backend
curl "http://localhost:8000/api/search?query=Maggi&pincode=110001"
```

### Frontend Testing
The app includes error handling and loading states. Test scenarios:
- Network failures (retry logic)
- Empty search results
- Invalid pincodes
- Slow API responses (timeout handling)

## 📱 Screenshots

The app features:
- Clean, modern UI with platform badges
- Real-time price updates
- Delivery time estimates
- Stock availability indicators
- One-tap redirect to native apps

## 🔮 Future Enhancements

- [ ] Price alerts and notifications
- [ ] User accounts and saved items
- [ ] Historical price charts
- [ ] More platforms (Flipkart, BigBasket)
- [ ] Barcode scanning for quick search
- [ ] Offline mode with cached results
- [ ] Push notifications for price drops

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with [Expo](https://expo.dev/)
- API powered by [FastAPI](https://fastapi.tiangolo.com/)
- Web scraping with [Playwright](https://playwright.dev/)
