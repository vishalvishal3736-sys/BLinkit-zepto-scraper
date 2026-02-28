"""
Real-time web scraping API for the PriceTrack mobile app.
GET /api/search?query=...&pincode=... returns aggregated product data from
Amazon, Zepto, and Blinkit. Zepto and Blinkit use real Playwright scraping;
Amazon is a mock.
"""
import asyncio
import sys
import re
import random
from typing import Any

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from playwright.async_api import async_playwright

app = FastAPI(
    title="PriceTrack Scraping API",
    description="Search products across Amazon, Zepto, Blinkit by query and pincode",
    version="0.1.0",
)

# CORS: allow React Native (Expo) and local dev origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",   # Expo web
        "http://localhost:19006",   # Expo web alternate
        "http://127.0.0.1:8081",
        "http://127.0.0.1:19006",
        "exp://127.0.0.1:8081",    # Expo Go
        "*",                        # dev: allow all; tighten in production
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Stealth helpers
# ---------------------------------------------------------------------------

STEALTH_JS = """
Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
window.chrome = { runtime: {} };
Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3, 4, 5] });
Object.defineProperty(navigator, 'languages', { get: () => ['en-US', 'en'] });
"""


async def _create_stealth_page(browser):
    """Create a browser context + page with stealth anti-detection measures."""
    context = await browser.new_context(
        user_agent=(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/131.0.0.0 Safari/537.36"
        ),
        viewport={"width": 1366, "height": 768},
    )
    await context.add_init_script(STEALTH_JS)
    page = await context.new_page()
    return page


# ---------------------------------------------------------------------------
# Platform fetchers
# ---------------------------------------------------------------------------


async def fetch_amazon(query: str, pincode: str) -> dict[str, Any]:
    """
    Fetch product data from Amazon (mock).
    """
    await asyncio.sleep(random.uniform(0.1, 0.4))
    return {
        "platform": "amazon",
        "query": query,
        "pincode": pincode,
        "results": [
            {
                "title": f"{query} (Amazon) - Option {i+1}",
                "price": round(random.uniform(20.0, 120.0), 2),
                "original_price": round(random.uniform(25.0, 150.0), 2),
                "in_stock": random.choice([True, True, False]),
                "delivery": "Tomorrow, 9pm" if random.random() > 0.3 else "2-3 days",
                "url": None,
            }
            for i in range(random.randint(1, 4))
        ],
    }


def _parse_price(text: str | None) -> float | None:
    """Parse price string like '₹28', 'Rs. 28', '28.50' to float."""
    if not text:
        return None
    match = re.search(r"[\d,]+(?:\.\d+)?", text.replace(",", ""))
    if match:
        try:
            return float(match.group(0))
        except ValueError:
            pass
    return None


async def fetch_zepto(query: str, pincode: str) -> dict[str, Any]:
    """
    Fetch product data from Zepto using Playwright.
    Flow (matches real user interaction):
      1. Open zepto.com homepage
      2. Click "Select Location" button
      3. Type pincode into location search input
      4. Select first suggestion from dropdown
      5. Click search bar, type query, submit
      6. Extract product cards from results
    """
    base: dict[str, Any] = {
        "platform": "zepto",
        "query": query,
        "pincode": pincode,
        "results": [],
    }
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=False)
            try:
                page = await _create_stealth_page(browser)

                # --- STEP 1: Open homepage ---
                print("\n🤖 [ZEPTO] Opening homepage...")
                await page.goto("https://www.zepto.com/", wait_until="domcontentloaded")
                await page.wait_for_timeout(3000)

                # --- STEP 2: Set location ---
                print("🤖 [ZEPTO] Setting location...")
                try:
                    # Click location button (aria-label or text)
                    loc_btn = page.locator(
                        'button[aria-label="Select Location"], '
                        'button:has-text("Select Location")'
                    ).first
                    await loc_btn.wait_for(state="visible", timeout=8000)
                    await loc_btn.click()
                    await page.wait_for_timeout(1500)

                    # Type pincode into location search input
                    loc_input = page.locator(
                        'input[placeholder*="Search a new address"], '
                        'input[placeholder*="new address"], '
                        'input[placeholder*="search"]'
                    ).first
                    await loc_input.wait_for(state="visible", timeout=5000)
                    await loc_input.fill(pincode)
                    await page.wait_for_timeout(3000)  # Wait for suggestions

                    # Click first suggestion from dropdown
                    print("🤖 [ZEPTO] Selecting first location suggestion...")
                    first_suggestion = page.get_by_text(re.compile(f".*{pincode}.*", re.IGNORECASE)).first
                    await first_suggestion.wait_for(state="visible", timeout=8000)
                    await first_suggestion.click()

                    print(f"✅ [ZEPTO] Location set!")
                    await page.wait_for_timeout(4000)
                except Exception as e:
                    print(f"⚠️ [ZEPTO] Location issue: {e}. Continuing...")

                # --- STEP 3: Click search bar and type query ---
                print(f"🤖 [ZEPTO] Searching for '{query}'...")
                try:
                    # Click the search link/bar in header
                    search_bar = page.locator(
                        'a[aria-label*="Search"], '
                        'a[href*="/search"], '
                        '[data-testid*="search"]'
                    ).first
                    await search_bar.wait_for(state="visible", timeout=10000)
                    await search_bar.click()
                    await page.wait_for_timeout(2000)

                    # Type into the search input (combobox on /search page)
                    search_input = page.locator(
                        'input[role="combobox"], '
                        'input[placeholder*="Search for"], '
                        'input[type="search"], '
                        'input[placeholder*="Search"]'
                    ).first
                    await search_input.wait_for(state="visible", timeout=10000)
                    await search_input.fill(query)
                    await page.keyboard.press("Enter")
                    print("✅ [ZEPTO] Search submitted!")
                except Exception as e:
                    # Fallback: navigate directly to search URL
                    print(f"⚠️ [ZEPTO] Search bar issue: {e}. Using direct URL...")
                    await page.goto(
                        f"https://www.zepto.com/search?query={query}",
                        wait_until="domcontentloaded",
                    )

                # --- STEP 4: Wait for product results ---
                print("🤖 [ZEPTO] Waiting for products...")
                try:
                    await page.locator("text=₹").first.wait_for(
                        state="attached", timeout=20000
                    )
                except Exception:
                    print("⚠️ [ZEPTO] Timed out waiting for ₹ products.")
                await page.wait_for_timeout(3000)

                # --- STEP 5: Extract product cards ---
                print("🤖 [ZEPTO] Extracting product data...")

                # Zepto product cards are <a> tags with href containing /pn/
                product_cards = page.locator('a[href*="/pn/"]')
                card_count = await product_cards.count()
                print(f"🤖 [ZEPTO] Found {card_count} product card links.")

                if card_count == 0:
                    # Fallback: any <a> tag containing ₹
                    product_cards = page.locator("a").filter(has_text="₹")
                    card_count = await product_cards.count()
                    print(f"🤖 [ZEPTO] Fallback: found {card_count} ₹ links.")

                results = []
                for i in range(min(card_count, 5)):  # Up to 5 products
                    try:
                        card = product_cards.nth(i)
                        card_text = await card.inner_text()
                        card_href = await card.get_attribute("href") or ""

                        if card_href and not card_href.startswith("http"):
                            card_href = "https://www.zepto.com" + card_href

                        lines = [l.strip() for l in card_text.split('\n') if l.strip()]

                        # Find title (longest line or one containing query)
                        title = f"{query} (Zepto)"
                        for line in lines:
                            if query.lower() in line.lower() and len(line) > 10:
                                title = line
                                break
                        if title == f"{query} (Zepto)" and lines:
                            # Use the longest line as title
                            title = max(lines, key=len)

                        # Extract prices
                        prices = []
                        for line in lines:
                            if "₹" in line:
                                nums = re.findall(r"[\d,]+(?:\.\d+)?", line.replace(",", ""))
                                for n in nums:
                                    try:
                                        prices.append(float(n))
                                    except ValueError:
                                        pass

                        price_val = prices[0] if prices else 0.0
                        original_price = prices[1] if len(prices) > 1 else price_val

                        # Extract delivery time
                        delivery = "8 mins"
                        for line in lines:
                            if "min" in line.lower():
                                delivery = line.strip()
                                break

                        results.append({
                            "title": title,
                            "price": price_val,
                            "original_price": original_price,
                            "in_stock": True,
                            "delivery": delivery,
                            "url": card_href,
                        })
                        print(f"  ✅ Product {i+1}: {title} — ₹{price_val}")
                    except Exception as e:
                        print(f"  ⚠️ Failed to parse card {i}: {e}")

                base["results"] = results
                print(f"✅ [ZEPTO] Extracted {len(results)} products total.")

            finally:
                await browser.close()
    except Exception as e:
        print(f"\n--- ZEPTO ERROR ---\n{e}\n-------------------\n")
        base["results"] = []

    return base


async def fetch_blinkit(query: str, pincode: str) -> dict[str, Any]:
    """
    Fetch product data from Blinkit using Playwright.
    Flow (matches real user interaction):
      1. Open blinkit.com homepage
      2. Type pincode into the location search input (auto-modal)
      3. Select first suggestion from dropdown
      4. Click search bar in header, type query
      5. Extract product cards from results (div[role="button"][id])
    """
    base: dict[str, Any] = {"platform": "blinkit", "query": query, "pincode": pincode, "results": []}
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=False)
            try:
                page = await _create_stealth_page(browser)

                # --- STEP 1: Open homepage ---
                print("\n🤖 [BLINKIT] Opening homepage...")
                await page.goto("https://blinkit.com/", wait_until="domcontentloaded")
                await page.wait_for_timeout(3000)

                # --- STEP 2: Enter pincode in location modal ---
                print("🤖 [BLINKIT] Entering pincode in location modal...")
                try:
                    loc_input = page.locator(
                        'input[placeholder*="delivery location"], '
                        'input[placeholder*="search delivery"]'
                    ).first
                    await loc_input.wait_for(state="visible", timeout=8000)
                    await loc_input.fill(pincode)
                    await page.wait_for_timeout(3000)  # Wait for suggestions

                    # --- STEP 3: Click first suggestion ---
                    print("🤖 [BLINKIT] Selecting first location suggestion...")
                    # Suggestions appear as divs with text like 'New Delhi\nDelhi 110016, India'
                    # Use the first text match containing the pincode
                    first_suggestion = page.get_by_text(re.compile(f".*{pincode}.*", re.IGNORECASE)).first
                    await first_suggestion.wait_for(state="visible", timeout=8000)
                    await first_suggestion.click()

                    print(f"✅ [BLINKIT] Location set!")
                    await page.wait_for_timeout(4000)
                except Exception as e:
                    print(f"⚠️ [BLINKIT] Location issue: {e}. Continuing...")

                # --- STEP 4: Click search bar and type query ---
                print(f"🤖 [BLINKIT] Searching for '{query}'...")
                try:
                    # Blinkit search bar is a link <a> with href="/s/"
                    search_bar = page.locator(
                        'a[href*="/s/"], '
                        '[class*="SearchBar"], '
                        '[aria-label*="Search"]'
                    ).first
                    await search_bar.wait_for(state="visible", timeout=10000)
                    await search_bar.click()
                    await page.wait_for_timeout(2000)

                    # Type into the search input
                    search_input = page.locator(
                        'input[placeholder*="Search"], '
                        'input[placeholder*="search"], '
                        'input[type="search"], '
                        'input[type="text"]'
                    ).first
                    await search_input.wait_for(state="visible", timeout=10000)
                    await search_input.fill(query)
                    await page.keyboard.press("Enter")
                    print("✅ [BLINKIT] Search submitted!")
                except Exception as e:
                    # Fallback: navigate directly
                    print(f"⚠️ [BLINKIT] Search bar issue: {e}. Using direct URL...")
                    await page.goto(
                        f"https://blinkit.com/s/?q={query}",
                        wait_until="domcontentloaded",
                    )

                # --- STEP 5: Wait for product results ---
                print("🤖 [BLINKIT] Waiting for products...")
                try:
                    await page.locator("text=₹").first.wait_for(
                        state="attached", timeout=20000
                    )
                except Exception:
                    print("⚠️ [BLINKIT] Timed out waiting for ₹ products.")
                await page.wait_for_timeout(3000)

                # --- STEP 6: Extract product cards ---
                print("🤖 [BLINKIT] Extracting product data...")

                # Blinkit products are div[role="button"][id] cards
                product_cards = page.locator('div[role="button"][id]')
                card_count = await product_cards.count()
                print(f"🤖 [BLINKIT] Found {card_count} product cards.")

                if card_count == 0:
                    # Fallback: any element containing ₹ and ADD
                    product_cards = page.locator("div").filter(has_text="₹").filter(has_text="ADD")
                    card_count = await product_cards.count()
                    print(f"🤖 [BLINKIT] Fallback: found {card_count} ₹+ADD divs.")

                results = []
                for i in range(min(card_count, 5)):  # Up to 5 products
                    try:
                        card = product_cards.nth(i)
                        card_text = await card.inner_text()

                        lines = [l.strip() for l in card_text.split('\n') if l.strip()]

                        # Find title
                        title = query
                        for line in lines:
                            if len(line) > 10 and not line.startswith("₹") and "ADD" not in line and "min" not in line.lower():
                                title = line
                                break

                        # Extract prices
                        prices = []
                        for l in lines:
                            if "₹" in l:
                                nums = re.findall(r"[\d,]+(?:\.\d+)?", l.replace(",", ""))
                                for n in nums:
                                    try:
                                        prices.append(float(n))
                                    except ValueError:
                                        pass

                        price_val = prices[0] if prices else 0.0
                        original_price = prices[1] if len(prices) > 1 else price_val

                        # Extract delivery time
                        delivery = "10-15 mins"
                        for line in lines:
                            if "min" in line.lower():
                                delivery = line.strip()
                                break

                        # Get product URL from inner <a> if present
                        card_url = None
                        try:
                            inner_link = card.locator('a[href]').first
                            if await inner_link.count() > 0:
                                card_url = await inner_link.get_attribute("href")
                                if card_url and not card_url.startswith("http"):
                                    card_url = f"https://blinkit.com{card_url}"
                        except Exception:
                            pass

                        results.append({
                            "title": title,
                            "price": price_val,
                            "original_price": original_price,
                            "in_stock": "add" in card_text.lower(),
                            "delivery": delivery,
                            "url": card_url,
                        })
                        print(f"  ✅ Product {i+1}: {title} — ₹{price_val}")
                    except Exception as e:
                        print(f"  ⚠️ Failed to parse card {i}: {e}")

                base["results"] = results
                print(f"✅ [BLINKIT] Extracted {len(results)} products total.")

            finally:
                await browser.close()
    except Exception as e:
        print(f"❌ [BLINKIT ERROR]: {e}")
    return base


# ---------------------------------------------------------------------------
# API
# ---------------------------------------------------------------------------


@app.get("/api/search")
async def search(
    query: str = Query(..., min_length=1, description="Product search query"),
    pincode: str = Query(..., min_length=5, description="Delivery pincode"),
) -> dict[str, Any]:
    """
    Search products across Amazon, Zepto, and Blinkit concurrently.
    """
    # Run Amazon mock in parallel, but run Zepto and Blinkit sequentially
    # (two headful Playwright browsers concurrently cause resource conflicts)
    amazon_res = await fetch_amazon(query, pincode)

    print("\n" + "=" * 60)
    print("Starting Blinkit scraper...")
    print("=" * 60)
    blinkit_res = await fetch_blinkit(query, pincode)

    print("\n" + "=" * 60)
    print("Starting Zepto scraper...")
    print("=" * 60)
    zepto_res = await fetch_zepto(query, pincode)

    return {
        "query": query,
        "pincode": pincode,
        "platforms": {
            "amazon": amazon_res,
            "zepto": zepto_res,
            "blinkit": blinkit_res,
        },
        "aggregated_count": (
            len(amazon_res["results"])
            + len(zepto_res["results"])
            + len(blinkit_res["results"])
        ),
    }


@app.get("/health")
async def health() -> dict[str, str]:
    """Liveness check for load balancers and local dev."""
    return {"status": "ok"}