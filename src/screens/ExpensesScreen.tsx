import React, { useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    TextInput,
    StyleSheet,
} from 'react-native';
import { useExpenseStore } from '../store/useExpenseStore';
import { useNavigation } from '@react-navigation/native';
import { Search, X, SlidersHorizontal } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs from 'dayjs';

const CATEGORY_EMOJI: Record<string, string> = {
    Food: '🍔',
    Transport: '🚗',
    Shopping: '🛍️',
    Bills: '📄',
    Entertainment: '🎬',
    Health: '💊',
    Other: '📦',
};

export function ExpensesScreen() {
    const { expenses } = useExpenseStore();
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredExpenses = [...expenses].reverse().filter((e) =>
        e.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Group expenses by date
    const grouped = filteredExpenses.reduce((acc, item) => {
        const dateKey = dayjs(item.date).format('MMM D, YYYY');
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(item);
        return acc;
    }, {} as Record<string, typeof filteredExpenses>);

    const sections = Object.entries(grouped);

    return (
        <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Expenses</Text>
                <TouchableOpacity style={styles.filterBtn}>
                    <SlidersHorizontal color="#a1a1aa" size={20} />
                </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchWrap}>
                <Search color="#52525b" size={18} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search merchants, categories..."
                    placeholderTextColor="#52525b"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <X color="#71717a" size={18} />
                    </TouchableOpacity>
                )}
            </View>

            {/* List */}
            <FlatList
                data={sections}
                keyExtractor={([date]) => date}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 120 }}
                renderItem={({ item: [date, items] }) => (
                    <View style={{ marginBottom: 8 }}>
                        <Text style={styles.dateLabel}>{date}</Text>
                        {items.map((expense, idx) => (
                            <TouchableOpacity
                                key={expense.id + idx}
                                activeOpacity={0.7}
                                onPress={() => (navigation as any).navigate('ExpenseDetail', { id: expense.id })}
                                style={styles.expenseRow}
                            >
                                <View style={styles.expenseIcon}>
                                    <Text style={{ fontSize: 22 }}>
                                        {CATEGORY_EMOJI[expense.category] || '📦'}
                                    </Text>
                                </View>
                                <View style={{ flex: 1, marginLeft: 14 }}>
                                    <Text style={styles.merchantName}>{expense.merchant}</Text>
                                    <Text style={styles.category}>{expense.category}</Text>
                                </View>
                                <View style={{ alignItems: 'flex-end' }}>
                                    <Text style={styles.amount}>-${expense.total.toFixed(2)}</Text>
                                    {expense.isDuplicate && (
                                        <View style={styles.dupBadge}>
                                            <Text style={styles.dupText}>Duplicate?</Text>
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={{ fontSize: 40, marginBottom: 12 }}>🔍</Text>
                        <Text style={styles.emptyTitle}>
                            {searchQuery ? 'No results found' : 'No expenses yet'}
                        </Text>
                        <Text style={styles.emptySub}>
                            {searchQuery ? 'Try a different search term' : 'Scan a receipt to get started'}
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#09090b',
        paddingHorizontal: 24,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        color: '#fff',
        fontSize: 32,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    filterBtn: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: '#18181b',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#27272a',
    },
    searchWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#18181b',
        borderRadius: 16,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#27272a',
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: 15,
        marginLeft: 12,
        fontWeight: '500',
    },
    dateLabel: {
        color: '#71717a',
        fontSize: 13,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
        marginTop: 8,
        marginLeft: 4,
    },
    expenseRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#18181b',
        padding: 16,
        borderRadius: 20,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#27272a',
    },
    expenseIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: '#27272a',
        alignItems: 'center',
        justifyContent: 'center',
    },
    merchantName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    category: {
        color: '#71717a',
        fontSize: 13,
        marginTop: 2,
        fontWeight: '500',
    },
    amount: {
        color: '#f87171',
        fontSize: 17,
        fontWeight: '800',
    },
    dupBadge: {
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        marginTop: 4,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    dupText: {
        color: '#f87171',
        fontSize: 11,
        fontWeight: '700',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    emptySub: {
        color: '#52525b',
        fontSize: 14,
        marginTop: 4,
        fontWeight: '500',
    },
});
