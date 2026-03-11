import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Modal,
    Animated,
    StyleSheet,
} from 'react-native';
import { useExpenseStore } from '../store/useExpenseStore';
import { LinearGradient } from 'expo-linear-gradient';
import { Plus, ChevronRight, Zap, TrendingDown, Sparkles } from 'lucide-react-native';
import { ScannerFlow } from '../components/ScannerFlow';
import { useNavigation } from '@react-navigation/native';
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

export function HomeScreen() {
    const { expenses } = useExpenseStore();
    const [showScanner, setShowScanner] = useState(false);
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();

    // Animate header elements on mount
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;
    const cardScale = useRef(new Animated.Value(0.92)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 600,
                useNativeDriver: true,
            }),
            Animated.spring(slideAnim, {
                toValue: 0,
                tension: 50,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.spring(cardScale, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const totalThisMonth = expenses.reduce((acc, curr) => acc + curr.total, 0);
    const expenseCount = expenses.length;

    // Category breakdown for quick stats
    const categoryTotals = expenses.reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.total;
        return acc;
    }, {} as Record<string, number>);

    const topCategories = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);

    return (
        <View style={{ flex: 1, backgroundColor: '#09090b' }}>
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 120 }}
                showsVerticalScrollIndicator={false}
            >
                {/* HEADER */}
                <Animated.View
                    style={{
                        opacity: fadeAnim,
                        transform: [{ translateY: slideAnim }],
                        paddingHorizontal: 24,
                    }}
                >
                    <View style={styles.headerRow}>
                        <View>
                            <Text style={styles.greeting}>Receipt Brain</Text>
                            <Text style={styles.subGreeting}>Your spending, decoded.</Text>
                        </View>
                        <TouchableOpacity style={styles.avatarBtn}>
                            <LinearGradient
                                colors={['#8b5cf6', '#d946ef']}
                                style={styles.avatarGradient}
                            >
                                <Zap color="#fff" size={18} />
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </Animated.View>

                {/* TOTAL SPENT CARD */}
                <Animated.View
                    style={{
                        transform: [{ scale: cardScale }],
                        paddingHorizontal: 24,
                        marginTop: 24,
                    }}
                >
                    <LinearGradient
                        colors={['#1a1025', '#150d20']}
                        style={styles.totalCard}
                    >
                        {/* Decorative glow */}
                        <View style={styles.glowCircle} />
                        <View style={styles.glowCircle2} />

                        <Text style={styles.totalLabel}>Total Spent</Text>
                        <Text style={styles.totalAmount}>
                            ${totalThisMonth.toFixed(2)}
                        </Text>

                        <View style={styles.statsRow}>
                            <View style={styles.statChip}>
                                <TrendingDown color="#a78bfa" size={14} />
                                <Text style={styles.statText}>{expenseCount} receipts</Text>
                            </View>
                            <View style={[styles.statChip, { backgroundColor: 'rgba(217, 70, 239, 0.12)' }]}>
                                <Sparkles color="#e879f9" size={14} />
                                <Text style={[styles.statText, { color: '#e879f9' }]}>100% offline</Text>
                            </View>
                        </View>
                    </LinearGradient>
                </Animated.View>

                {/* SCAN BUTTON (Disconnected from routes for now as requested) */}
                {/* 
                <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={() => setShowScanner(true)}
                    >
                        <LinearGradient
                            colors={['#7c3aed', '#c026d3']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.scanBtn}
                        >
                            <View style={styles.scanIcon}>
                                <Plus color="#fff" size={28} strokeWidth={3} />
                            </View>
                            <View style={{ marginLeft: 16, flex: 1 }}>
                                <Text style={styles.scanTitle}>Scan Receipt</Text>
                                <Text style={styles.scanSub}>Camera or gallery · Instant AI extraction</Text>
                            </View>
                            <ChevronRight color="rgba(255,255,255,0.5)" size={24} />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
                */}

                {/* TOP CATEGORIES */}
                {topCategories.length > 0 && (
                    <View style={{ paddingHorizontal: 24, marginTop: 32 }}>
                        <Text style={styles.sectionTitle}>Top Categories</Text>
                        <View style={styles.categoryRow}>
                            {topCategories.map(([cat, amount]) => (
                                <View key={cat} style={styles.categoryCard}>
                                    <Text style={{ fontSize: 28 }}>{CATEGORY_EMOJI[cat] || '📦'}</Text>
                                    <Text style={styles.catName}>{cat}</Text>
                                    <Text style={styles.catAmount}>${(amount as number).toFixed(0)}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* RECENT EXPENSES */}
                <View style={{ paddingHorizontal: 24, marginTop: 32 }}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent</Text>
                        <TouchableOpacity onPress={() => (navigation as any).navigate('Expenses')}>
                            <Text style={styles.seeAll}>See All</Text>
                        </TouchableOpacity>
                    </View>

                    {expenses
                        .slice(-5)
                        .reverse()
                        .map((e, index) => (
                            <TouchableOpacity
                                key={e.id + index}
                                activeOpacity={0.7}
                                onPress={() => (navigation as any).navigate('ExpenseDetail', { id: e.id })}
                                style={styles.expenseRow}
                            >
                                <View style={styles.expenseIcon}>
                                    <Text style={{ fontSize: 22 }}>
                                        {CATEGORY_EMOJI[e.category] || '📦'}
                                    </Text>
                                </View>
                                <View style={{ flex: 1, marginLeft: 14 }}>
                                    <Text style={styles.merchantName}>{e.merchant}</Text>
                                    <Text style={styles.merchantDate}>
                                        {dayjs(e.date).format('MMM D')} · {e.category}
                                    </Text>
                                </View>
                                <Text style={styles.expenseAmount}>
                                    -${e.total.toFixed(2)}
                                </Text>
                            </TouchableOpacity>
                        ))}

                    {expenses.length === 0 && (
                        <View style={styles.emptyState}>
                            <Text style={{ fontSize: 48, marginBottom: 12 }}>🧾</Text>
                            <Text style={styles.emptyTitle}>No expenses yet</Text>
                            <Text style={styles.emptySubtitle}>
                                Scan your first receipt to get started
                            </Text>
                        </View>
                    )}
                </View>
            </ScrollView>

            <Modal visible={showScanner} animationType="slide" presentationStyle="fullScreen">
                <ScannerFlow onDone={() => setShowScanner(false)} />
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    greeting: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    subGreeting: {
        color: '#71717a',
        fontSize: 15,
        marginTop: 2,
        fontWeight: '500',
    },
    avatarBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        overflow: 'hidden',
    },
    avatarGradient: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    totalCard: {
        borderRadius: 28,
        padding: 28,
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.2)',
        overflow: 'hidden',
        position: 'relative',
    },
    glowCircle: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(139, 92, 246, 0.08)',
        top: -60,
        right: -40,
    },
    glowCircle2: {
        position: 'absolute',
        width: 140,
        height: 140,
        borderRadius: 70,
        backgroundColor: 'rgba(217, 70, 239, 0.06)',
        bottom: -30,
        left: -20,
    },
    totalLabel: {
        color: '#a1a1aa',
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    totalAmount: {
        color: '#fff',
        fontSize: 48,
        fontWeight: '900',
        letterSpacing: -2,
        marginTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        marginTop: 20,
        gap: 10,
    },
    statChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(139, 92, 246, 0.12)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    statText: {
        color: '#a78bfa',
        fontSize: 13,
        fontWeight: '600',
    },
    scanBtn: {
        borderRadius: 24,
        paddingVertical: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    scanIcon: {
        width: 52,
        height: 52,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    scanTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: -0.3,
    },
    scanSub: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 13,
        marginTop: 2,
        fontWeight: '500',
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: -0.3,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    seeAll: {
        color: '#a78bfa',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 14,
    },
    categoryCard: {
        flex: 1,
        backgroundColor: '#18181b',
        borderRadius: 20,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#27272a',
    },
    catName: {
        color: '#a1a1aa',
        fontSize: 12,
        fontWeight: '600',
        marginTop: 8,
    },
    catAmount: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
        marginTop: 4,
    },
    expenseRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#18181b',
        padding: 16,
        borderRadius: 20,
        marginBottom: 10,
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
    merchantDate: {
        color: '#71717a',
        fontSize: 13,
        marginTop: 2,
        fontWeight: '500',
    },
    expenseAmount: {
        color: '#f87171',
        fontSize: 17,
        fontWeight: '800',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 48,
        backgroundColor: '#18181b',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: '#27272a',
    },
    emptyTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    emptySubtitle: {
        color: '#52525b',
        fontSize: 14,
        marginTop: 4,
        fontWeight: '500',
    },
});
