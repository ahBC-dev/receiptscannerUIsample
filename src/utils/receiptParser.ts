/**
 * ReceiptParser — Smart on-device receipt parsing engine.
 *
 * Takes raw OCR text from Google ML Kit and extracts structured data using:
 * - Multi-pass price detection with confidence scoring
 * - Context-aware total detection (keyword proximity)
 * - Merchant name extraction (header heuristics)
 * - Date parsing (multi-format regex)
 * - Semantic line-item grouping
 * - Keyword-based category classification
 */

import { Category } from '../types';

export interface ParsedReceipt {
    merchant: string;
    date: string; // ISO string
    total: number;
    category: Category;
    items: { name: string; price: number }[];
    insights: string;
    rawText: string;
}

// ─── Category Classification ─────────────────────────────────────────────────

const CATEGORY_RULES: { category: Category; keywords: string[] }[] = [
    {
        category: 'Food',
        keywords: [
            'restaurant', 'cafe', 'coffee', 'pizza', 'burger', 'sushi', 'grill', 'bistro',
            'bakery', 'deli', 'taco', 'mcdonald', 'starbucks', 'subway', 'chipotle',
            'donut', 'thai', 'chinese', 'indian', 'kfc', 'popeye', 'domino', 'whole foods',
            'grocery', 'supermarket', 'market', 'trader joe', 'safeway', 'kroger',
            'food', 'kitchen', 'dining', 'boba', 'smoothie', 'juice', 'noodle',
        ],
    },
    {
        category: 'Transport',
        keywords: [
            'uber', 'lyft', 'taxi', 'cab', 'gas', 'fuel', 'shell', 'chevron', 'bp',
            'exxon', 'mobil', 'citgo', 'petrol', 'airline', 'flight', 'train', 'metro',
            'transit', 'parking', 'toll', 'mta', 'amtrak', 'delta', 'southwest',
            'united', 'spirit', 'jetblue', 'enterprise', 'hertz', 'avis', 'rental',
        ],
    },
    {
        category: 'Shopping',
        keywords: [
            'amazon', 'target', 'walmart', 'costco', 'bestbuy', 'best buy', 'apple',
            'nike', 'adidas', 'zara', 'h&m', 'hm', 'gap', 'old navy', 'uniqlo',
            'nordstrom', 'macy', 'sephora', 'ulta', 'home depot', 'ikea', 'bloomingdale',
            'shopping', 'store', 'boutique', 'outlet', 'retail', 'clothes', 'fashion',
        ],
    },
    {
        category: 'Bills',
        keywords: [
            'electric', 'gas company', 'water', 'internet', 'phone', 'cable', 'utility',
            'insurance', 'rent', 'mortgage', 'at&t', 'verizon', 't-mobile', 'comcast',
            'spectrum', 'bill', 'invoice', 'subscription', 'netflix', 'spotify',
            'icloud', 'google one', 'dropbox', 'service fee',
        ],
    },
    {
        category: 'Entertainment',
        keywords: [
            'cinema', 'movie', 'theater', 'amc', 'regal', 'concert', 'museum', 'zoo',
            'park', 'event', 'ticket', 'bar', 'club', 'lounge', 'arcade', 'bowling',
            'gym', 'fitness', 'spa', 'salon', 'golf', 'sports', 'entertainment',
        ],
    },
    {
        category: 'Health',
        keywords: [
            'pharmacy', 'cvs', 'walgreen', 'rite aid', 'hospital', 'clinic', 'doctor',
            'dental', 'vision', 'optometrist', 'medical', 'health', 'prescription',
            'vitamin', 'supplement', 'drug', 'medicine',
        ],
    },
];

export function classifyCategory(merchant: string, rawText: string): Category {
    const combined = (merchant + ' ' + rawText).toLowerCase();

    for (const rule of CATEGORY_RULES) {
        for (const keyword of rule.keywords) {
            if (combined.includes(keyword)) {
                return rule.category;
            }
        }
    }
    return 'Other';
}

// ─── Merchant Extraction ──────────────────────────────────────────────────────

/**
 * Merchant name is usually one of the first 1-4 meaningful lines
 * (not a tiny digits/symbols-only token)
 */
export function extractMerchant(lines: string[]): string {
    const skip = /^[\d\s\W]{0,3}$|^\s*$/;
    const isAddress = /\b(st|ave|blvd|rd|dr|ln|way|suite|floor)\b/i;
    const isPhone = /\(?\d{3}\)?[\s\-]\d{3}[\s\-]\d{4}/;
    const isUrl = /www\.|\.com|\.net|\.org/i;
    const isDate = /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/;

    for (const line of lines.slice(0, 8)) {
        const trimmed = line.trim();
        if (
            trimmed.length > 2 &&
            !skip.test(trimmed) &&
            !isAddress.test(trimmed) &&
            !isPhone.test(trimmed) &&
            !isUrl.test(trimmed) &&
            !isDate.test(trimmed)
        ) {
            // Capitalise nicely
            return trimmed
                .toLowerCase()
                .replace(/\b\w/g, (c) => c.toUpperCase())
                .slice(0, 40);
        }
    }
    return 'Unknown Merchant';
}

// ─── Date Extraction ──────────────────────────────────────────────────────────

const DATE_PATTERNS: RegExp[] = [
    // 12/25/2024, 12-25-2024
    /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/,
    // 2024/12/25, 2024-12-25
    /\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/,
    // 25 Dec 2024, Dec 25 2024, December 25 2024
    /\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{4})\b/i,
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+(\d{1,2}),?\s*(\d{4})\b/i,
    // 12/25 (no year — use current)
    /\b(\d{1,2})[\/\-](\d{1,2})\b/,
];

export function extractDate(text: string): string {
    for (const pattern of DATE_PATTERNS) {
        const match = text.match(pattern);
        if (match) {
            try {
                const raw = match[0];
                const parsed = new Date(raw);
                if (!isNaN(parsed.getTime())) {
                    return parsed.toISOString();
                }
            } catch (_) {
                // continue
            }
        }
    }
    return new Date().toISOString();
}

// ─── Total & Price Extraction ─────────────────────────────────────────────────

interface PriceCandidate {
    value: number;
    confidence: number;
    lineText: string;
}

const TOTAL_KEYWORDS = [
    'total', 'grand total', 'amount due', 'balance due', 'amount paid',
    'subtotal', 'sale total', 'order total', 'due', 'charged', 'payment',
];

const NOISE_KEYWORDS = [
    'tax', 'vat', 'gst', 'hst', 'tip', 'gratuity', 'discount', 'coupon',
    'saving', 'promo', 'change', 'cash', 'tender',
];

/** Extract a dollar amount from a line of text */
function parsePriceFromLine(line: string): number | null {
    // Match $12.34, 12.34, 12,34
    const match = line.match(/\$?\s*(\d{1,5}[.,]\d{2})\b/);
    if (!match) return null;

    const raw = match[1].replace(',', '.');
    const val = parseFloat(raw);
    return isNaN(val) || val <= 0 ? null : val;
}

export function extractTotal(lines: string[]): number {
    const candidates: PriceCandidate[] = [];

    for (const line of lines) {
        const lower = line.toLowerCase();
        const value = parsePriceFromLine(line);
        if (value == null) continue;

        // Skip clearly non-total lines
        const isNoise = NOISE_KEYWORDS.some((kw) => lower.includes(kw));
        if (isNoise) continue;

        let confidence = 0.1;

        // Strong signals that this is the total
        const isTotalLine = TOTAL_KEYWORDS.some((kw) => lower.includes(kw));
        if (isTotalLine) confidence += 0.7;

        // Extra boost for "grand total" or "amount due"
        if (lower.includes('grand total') || lower.includes('amount due')) confidence += 0.2;

        // Large amounts are more likely to be totals
        if (value > 10) confidence += 0.1;
        if (value > 50) confidence += 0.1;

        candidates.push({ value, confidence, lineText: line });
    }

    if (candidates.length === 0) {
        // Fallback: pick the largest price on the receipt
        const allPrices: number[] = [];
        for (const line of lines) {
            const price = parsePriceFromLine(line);
            if (price != null) allPrices.push(price);
        }
        if (allPrices.length > 0) return Math.max(...allPrices);
        return 0;
    }

    // Pick the highest-confidence candidate; tie-break on value
    candidates.sort((a, b) =>
        b.confidence !== a.confidence ? b.confidence - a.confidence : b.value - a.value
    );

    return candidates[0].value;
}

// ─── Line Item Extraction ─────────────────────────────────────────────────────

export function extractItems(
    lines: string[],
    total: number
): { name: string; price: number }[] {
    const items: { name: string; price: number }[] = [];
    const skipWords = [
        ...TOTAL_KEYWORDS,
        ...NOISE_KEYWORDS,
        'receipt', 'thank', 'welcome', 'cashier', 'register', 'store',
        'customer', 'approved', 'change', 'tel', 'fax', 'www', 'card',
        'visa', 'mastercard', 'amex', 'discover'
    ];

    for (const line of lines) {
        const lower = line.toLowerCase();
        const price = parsePriceFromLine(line);
        if (!price) continue;
        if (price >= total) continue; // skip the total line
        if (skipWords.some((kw) => lower.includes(kw))) continue;

        // Extract item name: everything before the price
        const nameRaw = line.replace(/\$?\s*\d{1,5}[.,]\d{2}.*/, '').trim();
        const name = nameRaw.length > 2 ? nameRaw : null;

        if (name) {
            items.push({ name: name.slice(0, 40), price });
        }
    }

    // De-duplicate by name
    const seen = new Set<string>();
    return items.filter((item) => {
        if (seen.has(item.name)) return false;
        seen.add(item.name);
        return true;
    });
}

// ─── Savage Insights Generator ────────────────────────────────────────────────

export function generateInsight(
    merchant: string,
    category: Category,
    total: number
): string {
    const templates: Record<Category, string[]> = {
        Food: [
            `$${total.toFixed(2)} at ${merchant}? Your stomach is winning, your wallet is losing.`,
            `Another food receipt? $${total.toFixed(2)} gone. At least you ate well.`,
            `${merchant} just got $${total.toFixed(2)} richer. You could've cooked.`,
        ],
        Transport: [
            `$${total.toFixed(2)} to move around? You're basically funding someone else's car payment.`,
            `${merchant} charged you $${total.toFixed(2)}. Walking is free, just saying.`,
            `$${total.toFixed(2)} on transport. Hope the ride was worth the receipt.`,
        ],
        Shopping: [
            `$${total.toFixed(2)} at ${merchant}. Did you need it or just want it? Be honest.`,
            `Another ${merchant} run — $${total.toFixed(2)} lighter in the wallet.`,
            `$${total.toFixed(2)} dropped at ${merchant}. Retail therapy is real expensive therapy.`,
        ],
        Bills: [
            `$${total.toFixed(2)} for bills. The lights stay on. Barely.`,
            `${merchant} took $${total.toFixed(2)}. The most boring but necessary spend.`,
            `$${total.toFixed(2)} in bills. At least you're responsible.`,
        ],
        Entertainment: [
            `$${total.toFixed(2)} on fun. Worth it — as long as it actually was fun.`,
            `${merchant} got you for $${total.toFixed(2)}. Hope the vibes were immaculate.`,
            `Entertainment: $${total.toFixed(2)}.  No regrets. Probably.`,
        ],
        Health: [
            `$${total.toFixed(2)} on health. Your future self says thank you.`,
            `${merchant}: $${total.toFixed(2)}. The most justified spend you'll make.`,
            `Invest in your health → $${total.toFixed(2)} at ${merchant}. Smart move.`,
        ],
        Other: [
            `$${total.toFixed(2)} at ${merchant}. That's a receipt for something.`,
            `Uncategorized $${total.toFixed(2)} spend. AI is confused, but it's logged.`,
            `${merchant}: $${total.toFixed(2)}. Logged and saved.`,
        ],
    };

    const pool = templates[category] || templates['Other'];
    return pool[Math.floor(Math.random() * pool.length)];
}

// ─── Master Parse Function ────────────────────────────────────────────────────

export function parseReceiptText(rawText: string): ParsedReceipt {
    const lines = rawText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

    const merchant = extractMerchant(lines);
    const date = extractDate(rawText);
    const total = extractTotal(lines);
    const items = extractItems(lines, total);
    const category = classifyCategory(merchant, rawText);
    const insights = generateInsight(merchant, category, total);

    return {
        merchant,
        date,
        total,
        category,
        items: items.length > 0 ? items : [{ name: 'Scanned Item', price: total }],
        insights,
        rawText,
    };
}
