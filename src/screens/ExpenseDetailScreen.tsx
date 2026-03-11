import React from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { useExpenseStore } from '../store/useExpenseStore';
import { useNavigation, useRoute } from '@react-navigation/native';
import { ArrowLeft, Sparkles, AlertTriangle, Package, Tag, Cpu } from 'lucide-react-native';
import dayjs from 'dayjs';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CATEGORY_EMOJI: Record<string, string> = {
    Food: '🍔',
    Transport: '🚗',
    Shopping: '🛍️',
    Bills: '📄',
    Entertainment: '🎬',
    Health: '💊',
    Other: '📦',
};

export function ExpenseDetailScreen() {
    const { expenses, removeExpense } = useExpenseStore();
    const navigation = useNavigation();
    const route = useRoute();
    const insets = useSafeAreaInsets();

    const id = (route.params as any)?.id;
    const expense = expenses.find((e) => e.id === id);

    if (!expense) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: '#fff', fontSize: 18 }}>Expense not found.</Text>
            </View>
        );
    }

    const handleDelete = () => {
        removeExpense(id);
        navigation.goBack();
    };

    return (
        <ScrollView
            style={[styles.container]}
            contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
        >
            {/* Top bar */}
            <View style={styles.topBar}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <ArrowLeft color="#fff" size={20} />
                </TouchableOpacity>
                <Text style={styles.topTitle}>Receipt Details</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Hero amount */}
            <View style={styles.heroSection}>
                <View style={styles.heroEmoji}>
                    <Text style={{ fontSize: 40 }}>{CATEGORY_EMOJI[expense.category] || '📦'}</Text>
                </View>
                <Text style={styles.heroAmount}>${expense.total.toFixed(2)}</Text>
                <Text style={styles.heroMerchant}>{expense.merchant}</Text>
                <Text style={styles.heroDate}>
                    {dayjs(expense.date).format('dddd, MMMM D, YYYY · h:mm A')}
                </Text>
            </View>

            {/* Duplicate warning */}
            {expense.isDuplicate && (
                <View style={styles.duplicateCard}>
                    <AlertTriangle color="#fbbf24" size={20} />
                    <Text style={styles.duplicateText}>
                        Heads up — this looks like a duplicate scan. Double-check your expenses!
                    </Text>
                </View>
            )}

            {/* AI Insights */}
            <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
                <LinearGradient
                    colors={['rgba(139, 92, 246, 0.08)', 'rgba(217, 70, 239, 0.06)']}
                    style={styles.insightCard}
                >
                    <View style={styles.insightHeader}>
                        <View style={styles.insightIconWrap}>
                            <Sparkles color="#c084fc" size={18} />
                        </View>
                        <Text style={styles.insightTitle}>AI Insights</Text>
                    </View>
                    <Text style={styles.insightBody}>{expense.insights}</Text>
                </LinearGradient>
            </View>

            {/* Items */}
            <View style={{ paddingHorizontal: 24, marginTop: 28 }}>
                <View style={styles.sectionHeader}>
                    <Package color="#71717a" size={16} />
                    <Text style={styles.sectionTitle}>Extracted Items</Text>
                </View>
                <View style={styles.card}>
                    {expense.items.map((item, index) => (
                        <View
                            key={index}
                            style={[
                                styles.itemRow,
                                index < expense.items.length - 1 && styles.itemBorder,
                            ]}
                        >
                            <Text style={styles.itemName}>{item.name}</Text>
                            <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                        </View>
                    ))}
                    <View style={[styles.itemRow, { borderTopWidth: 1, borderTopColor: '#3f3f46', paddingTop: 14 }]}>
                        <Text style={[styles.itemName, { color: '#fff', fontWeight: '800' }]}>Total</Text>
                        <Text style={[styles.itemPrice, { fontWeight: '900', fontSize: 18 }]}>${expense.total.toFixed(2)}</Text>
                    </View>
                </View>
            </View>

            {/* Meta */}
            <View style={{ paddingHorizontal: 24, marginTop: 28 }}>
                <View style={styles.sectionHeader}>
                    <Tag color="#71717a" size={16} />
                    <Text style={styles.sectionTitle}>Details</Text>
                </View>
                <View style={styles.card}>
                    <View style={[styles.metaRow, styles.itemBorder]}>
                        <Text style={styles.metaLabel}>Category</Text>
                        <View style={styles.metaValueWrap}>
                            <Text style={{ fontSize: 16 }}>{CATEGORY_EMOJI[expense.category]}</Text>
                            <Text style={styles.metaValue}>{expense.category}</Text>
                        </View>
                    </View>
                    <View style={styles.metaRow}>
                        <Text style={styles.metaLabel}>Engine</Text>
                        <View style={styles.metaValueWrap}>
                            <Cpu color={expense.ocrEngine === 'mlkit' ? '#4ade80' : '#facc15'} size={14} />
                            <Text style={[styles.metaValue, { color: expense.ocrEngine === 'mlkit' ? '#4ade80' : '#facc15' }]}>
                                {expense.ocrEngine === 'mlkit' ? 'Google ML Kit OCR' : 'Simulation Mode'}
                            </Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Delete */}
            <View style={{ paddingHorizontal: 24, marginTop: 32 }}>
                <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn} activeOpacity={0.7}>
                    <Text style={styles.deleteText}>Delete Expense</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#09090b',
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 8,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 14,
        backgroundColor: '#18181b',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#27272a',
    },
    topTitle: {
        color: '#a1a1aa',
        fontSize: 16,
        fontWeight: '600',
    },
    heroSection: {
        alignItems: 'center',
        paddingVertical: 28,
    },
    heroEmoji: {
        width: 72,
        height: 72,
        borderRadius: 24,
        backgroundColor: '#18181b',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#27272a',
    },
    heroAmount: {
        color: '#fff',
        fontSize: 48,
        fontWeight: '900',
        letterSpacing: -2,
    },
    heroMerchant: {
        color: '#a1a1aa',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 4,
    },
    heroDate: {
        color: '#52525b',
        fontSize: 14,
        marginTop: 4,
        fontWeight: '500',
    },
    duplicateCard: {
        marginHorizontal: 24,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(251, 191, 36, 0.08)',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(251, 191, 36, 0.2)',
        gap: 12,
    },
    duplicateText: {
        color: '#fbbf24',
        fontSize: 14,
        fontWeight: '600',
        flex: 1,
        lineHeight: 20,
    },
    insightCard: {
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: 'rgba(168, 85, 247, 0.15)',
    },
    insightHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 10,
    },
    insightIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: 'rgba(168, 85, 247, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    insightTitle: {
        color: '#c084fc',
        fontSize: 16,
        fontWeight: '700',
    },
    insightBody: {
        color: '#d4d4d8',
        fontSize: 15,
        lineHeight: 22,
        fontWeight: '500',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 14,
    },
    sectionTitle: {
        color: '#a1a1aa',
        fontSize: 14,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    card: {
        backgroundColor: '#18181b',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: '#27272a',
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
    },
    itemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#27272a',
    },
    itemName: {
        color: '#a1a1aa',
        fontSize: 15,
        fontWeight: '500',
    },
    itemPrice: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    metaLabel: {
        color: '#71717a',
        fontSize: 15,
        fontWeight: '500',
    },
    metaValueWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    metaValue: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
    },
    deleteBtn: {
        backgroundColor: 'rgba(239, 68, 68, 0.08)',
        padding: 18,
        borderRadius: 18,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.15)',
    },
    deleteText: {
        color: '#f87171',
        fontSize: 16,
        fontWeight: '700',
    },
});
