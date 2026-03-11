import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, Category } from '../types';
import dayjs from 'dayjs';

interface ExpenseState {
    expenses: Expense[];
    addExpense: (expense: Expense) => void;
    removeExpense: (id: string) => void;
    getMonthlyTotal: () => number;
    getCategoryBreakdown: () => Record<Category, number>;
    getInsights: () => string;
}

/** Savage, data-driven insight generator */
function buildSavageInsight(expenses: Expense[]): string {
    if (expenses.length === 0) {
        return "No expenses yet. Either you live rent-free or you haven't scanned anything.";
    }

    const now = dayjs();
    const thisMonth = expenses.filter((e) =>
        dayjs(e.date).isSame(now, 'month')
    );

    const total = thisMonth.reduce((sum, e) => sum + e.total, 0);

    if (total === 0) {
        return "Nothing scanned this month yet. Either you're saving hard or you forgot to scan.";
    }

    // Category analysis
    const byCategory: Record<string, number> = {};
    for (const e of thisMonth) {
        byCategory[e.category] = (byCategory[e.category] || 0) + e.total;
    }

    const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const [topCat, topAmount] = sorted[0];

    const pct = Math.round((topAmount / total) * 100);

    // Personalised category comments
    const quips: Record<string, string> = {
        Food: `You dropped $${topAmount.toFixed(2)} on Food this month (${pct}% of all spending). Your kitchen misses you.`,
        Transport: `$${topAmount.toFixed(2)} on Transport (${pct}% of spend). You're basically funding the mobility economy.`,
        Shopping: `$${topAmount.toFixed(2)} shopping this month (${pct}%). One word: returns.`,
        Bills: `$${topAmount.toFixed(2)} in bills (${pct}%). Adulting is expensive. You're killing it.`,
        Entertainment: `$${topAmount.toFixed(2)} on fun (${pct}%). Hey, you can't take it with you.`,
        Health: `$${topAmount.toFixed(2)} on health (${pct}%). Investment in yourself — respect.`,
        Other: `$${topAmount.toFixed(2)} on miscellaneous (${pct}%). What even was that?`,
    };

    let insight = quips[topCat] || `Top category: ${topCat} at $${topAmount.toFixed(2)}.`;

    // Add total context
    if (total > 2000) {
        insight += ` Total: $${total.toFixed(2)}. You're running a small economy.`;
    } else if (total > 1000) {
        insight += ` $${total.toFixed(2)} total this month. Steady pace.`;
    } else if (total > 500) {
        insight += ` $${total.toFixed(2)} total — decent month.`;
    }

    // Duplicate warning
    const dupes = thisMonth.filter((e) => e.isDuplicate).length;
    if (dupes > 0) {
        insight += ` Also — ${dupes} possible duplicate scan${dupes > 1 ? 's' : ''} detected!`;
    }

    return insight;
}

export const useExpenseStore = create<ExpenseState>()(
    persist(
        (set, get) => ({
            expenses: [],

            addExpense: (expense) => {
                set((state) => {
                    // Duplicate detection: same merchant + same total + same day
                    const isDuplicate = state.expenses.some(
                        (e) =>
                            e.merchant.toLowerCase() === expense.merchant.toLowerCase() &&
                            Math.abs(e.total - expense.total) < 0.01 &&
                            dayjs(e.date).isSame(dayjs(expense.date), 'day')
                    );

                    return {
                        expenses: [
                            ...state.expenses,
                            { ...expense, isDuplicate },
                        ],
                    };
                });
            },

            removeExpense: (id) =>
                set((state) => ({
                    expenses: state.expenses.filter((e) => e.id !== id),
                })),

            getMonthlyTotal: () => {
                const { expenses } = get();
                const now = dayjs();
                return expenses
                    .filter((e) => dayjs(e.date).isSame(now, 'month'))
                    .reduce((sum, e) => sum + e.total, 0);
            },

            getCategoryBreakdown: () => {
                const { expenses } = get();
                const breakdown: Record<string, number> = {};
                for (const e of expenses) {
                    breakdown[e.category] = (breakdown[e.category] || 0) + e.total;
                }
                return breakdown as Record<Category, number>;
            },

            getInsights: () => buildSavageInsight(get().expenses),
        }),
        {
            name: 'expense-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
