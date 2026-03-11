import React from 'react';
import {
    View,
    Text,
    ScrollView,
    Dimensions,
    StyleSheet,
} from 'react-native';
import { useExpenseStore } from '../store/useExpenseStore';
import { PieChart, LineChart } from 'react-native-chart-kit';
import { BrainCircuit, Flame, TrendingUp, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import dayjs from 'dayjs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORY_EMOJI: Record<string, string> = {
    Food: '🍔',
    Transport: '🚗',
    Shopping: '🛍️',
    Bills: '📄',
    Entertainment: '🎬',
    Health: '💊',
    Other: '📦',
};

export function InsightsScreen() {
    const { expenses, getInsights } = useExpenseStore();
    const insets = useSafeAreaInsets();

    const totalSpent = expenses.reduce((sum, e) => sum + e.total, 0);

    const categoryTotals = expenses.reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.total;
        return acc;
    }, {} as Record<string, number>);

    const chartData = Object.keys(categoryTotals).map((key, index) => {
        const colors = ['#8b5cf6', '#d946ef', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6b7280'];
        return {
            name: key,
            population: categoryTotals[key],
            color: colors[index % colors.length],
            legendFontColor: '#a1a1aa',
            legendFontSize: 13,
        };
    });

    const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

    const last5 = expenses.slice(-5).reverse();
    const lineData = {
        labels: last5.slice(0, 5).map((e) => dayjs(e.date).format('DD')),
        datasets: [
            {
                data: last5.length > 0 ? last5.slice(0, 5).map((e) => e.total) : [0],
            },
        ],
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={{
                paddingTop: insets.top + 12,
                paddingBottom: 120,
            }}
            showsVerticalScrollIndicator={false}
        >
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>AI Brain</Text>
                <View style={styles.aiBadge}>
                    <Zap color="#c084fc" size={14} />
                    <Text style={styles.aiBadgeText}>On-Device</Text>
                </View>
            </View>

            {/* Savage Insights Card */}
            <View style={{ paddingHorizontal: 24 }}>
                <LinearGradient
                    colors={['rgba(139, 92, 246, 0.1)', 'rgba(217, 70, 239, 0.06)']}
                    style={styles.insightCard}
                >
                    <View style={styles.insightIcon}>
                        <BrainCircuit color="#c084fc" size={24} />
                    </View>
                    <Text style={styles.insightLabel}>Savage Insight</Text>
                    <Text style={styles.insightBody}>{getInsights()}</Text>
                </LinearGradient>
            </View>

            {/* Quick Stats */}
            {expenses.length > 0 && (
                <View style={styles.quickStats}>
                    <View style={styles.quickStatCard}>
                        <Text style={styles.quickStatValue}>{expenses.length}</Text>
                        <Text style={styles.quickStatLabel}>Receipts</Text>
                    </View>
                    <View style={[styles.quickStatCard, { borderColor: 'rgba(139, 92, 246, 0.3)' }]}>
                        <Text style={[styles.quickStatValue, { color: '#a78bfa' }]}>
                            ${totalSpent > 0 ? (totalSpent / expenses.length).toFixed(0) : '0'}
                        </Text>
                        <Text style={styles.quickStatLabel}>Avg/Receipt</Text>
                    </View>
                    <View style={[styles.quickStatCard, { borderColor: 'rgba(217, 70, 239, 0.3)' }]}>
                        <Text style={[styles.quickStatValue, { color: '#e879f9' }]}>
                            {Object.keys(categoryTotals).length}
                        </Text>
                        <Text style={styles.quickStatLabel}>Categories</Text>
                    </View>
                </View>
            )}

            {/* Category Breakdown */}
            {expenses.length > 0 ? (
                <View style={{ paddingHorizontal: 24, marginTop: 28 }}>
                    <Text style={styles.sectionTitle}>Spending Breakdown</Text>
                    <View style={styles.chartCard}>
                        <PieChart
                            data={chartData}
                            width={SCREEN_WIDTH - 96}
                            height={180}
                            chartConfig={{
                                color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                            }}
                            accessor={'population'}
                            backgroundColor={'transparent'}
                            paddingLeft={'15'}
                            center={[0, 0]}
                            absolute
                        />
                    </View>

                    {/* Category bars */}
                    <View style={{ marginTop: 16 }}>
                        {sortedCategories.map(([cat, amount], idx) => {
                            const pct = totalSpent > 0 ? ((amount as number) / totalSpent) * 100 : 0;
                            const colors = ['#8b5cf6', '#d946ef', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
                            const barColor = colors[idx % colors.length];
                            return (
                                <View key={cat} style={styles.barRow}>
                                    <View style={styles.barLabel}>
                                        <Text style={{ fontSize: 18 }}>{CATEGORY_EMOJI[cat] || '📦'}</Text>
                                        <Text style={styles.barCat}>{cat}</Text>
                                    </View>
                                    <View style={styles.barTrack}>
                                        <View
                                            style={[
                                                styles.barFill,
                                                { width: `${Math.max(pct, 5)}%`, backgroundColor: barColor },
                                            ]}
                                        />
                                    </View>
                                    <Text style={styles.barAmount}>${(amount as number).toFixed(0)}</Text>
                                </View>
                            );
                        })}
                    </View>
                </View>
            ) : (
                <View style={styles.emptyCard}>
                    <Flame color="#3f3f46" size={48} />
                    <Text style={styles.emptyTitle}>Nothing to analyze yet</Text>
                    <Text style={styles.emptySub}>
                        Scan receipts and I&apos;ll crunch the numbers for you.
                    </Text>
                </View>
            )}

            {/* Trend Line */}
            {expenses.length > 1 && (
                <View style={{ paddingHorizontal: 24, marginTop: 28 }}>
                    <View style={styles.trendHeader}>
                        <TrendingUp color="#a78bfa" size={18} />
                        <Text style={styles.sectionTitle}>Spending Trend</Text>
                    </View>
                    <View style={styles.chartCard}>
                        <LineChart
                            data={lineData}
                            width={SCREEN_WIDTH - 96}
                            height={200}
                            chartConfig={{
                                backgroundColor: '#18181b',
                                backgroundGradientFrom: '#18181b',
                                backgroundGradientTo: '#18181b',
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(139, 92, 246, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(113, 113, 122, ${opacity})`,
                                style: { borderRadius: 16 },
                                propsForDots: {
                                    r: '5',
                                    strokeWidth: '2',
                                    stroke: '#c084fc',
                                },
                            }}
                            bezier
                            style={{ borderRadius: 16 }}
                        />
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#09090b',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 24,
    },
    title: {
        color: '#fff',
        fontSize: 32,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    aiBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
        borderWidth: 1,
        borderColor: 'rgba(168, 85, 247, 0.2)',
    },
    aiBadgeText: {
        color: '#c084fc',
        fontSize: 13,
        fontWeight: '700',
    },
    insightCard: {
        borderRadius: 28,
        padding: 28,
        borderWidth: 1,
        borderColor: 'rgba(168, 85, 247, 0.15)',
    },
    insightIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: 'rgba(168, 85, 247, 0.12)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    insightLabel: {
        color: '#a78bfa',
        fontSize: 14,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 8,
    },
    insightBody: {
        color: '#e4e4e7',
        fontSize: 17,
        lineHeight: 26,
        fontWeight: '600',
    },
    quickStats: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        marginTop: 24,
        gap: 10,
    },
    quickStatCard: {
        flex: 1,
        backgroundColor: '#18181b',
        borderRadius: 18,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#27272a',
    },
    quickStatValue: {
        color: '#fff',
        fontSize: 24,
        fontWeight: '900',
    },
    quickStatLabel: {
        color: '#71717a',
        fontSize: 11,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 4,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: -0.3,
        marginBottom: 16,
    },
    chartCard: {
        backgroundColor: '#18181b',
        borderRadius: 24,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#27272a',
    },
    barRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 14,
    },
    barLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 100,
        gap: 8,
    },
    barCat: {
        color: '#a1a1aa',
        fontSize: 13,
        fontWeight: '600',
    },
    barTrack: {
        flex: 1,
        height: 8,
        backgroundColor: '#27272a',
        borderRadius: 4,
        marginHorizontal: 12,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: 4,
    },
    barAmount: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
        width: 50,
        textAlign: 'right',
    },
    emptyCard: {
        marginHorizontal: 24,
        marginTop: 24,
        alignItems: 'center',
        paddingVertical: 48,
        backgroundColor: '#18181b',
        borderRadius: 28,
        borderWidth: 1,
        borderColor: '#27272a',
    },
    emptyTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginTop: 16,
    },
    emptySub: {
        color: '#52525b',
        fontSize: 14,
        marginTop: 4,
        fontWeight: '500',
        textAlign: 'center',
        paddingHorizontal: 40,
    },
    trendHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 0,
    },
});
