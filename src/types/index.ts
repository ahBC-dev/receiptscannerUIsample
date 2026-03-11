export type Category =
    | 'Food'
    | 'Transport'
    | 'Shopping'
    | 'Bills'
    | 'Entertainment'
    | 'Health'
    | 'Other';

export interface ExpenseItem {
    name: string;
    price: number;
}

export interface Expense {
    id: string;
    merchant: string;
    date: string; // ISO string
    total: number;
    category: Category;
    items: ExpenseItem[];
    insights: string;
    isDuplicate?: boolean;
    ocrText?: string; // raw OCR output for debugging / display
    ocrEngine?: 'mlkit' | 'simulation'; // which engine was used
}
