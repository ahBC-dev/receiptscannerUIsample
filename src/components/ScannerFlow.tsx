import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Animated,
    StyleSheet,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { analyzeReceipt, mlKitAvailable } from '../utils/aiBrain';
import { useExpenseStore } from '../store/useExpenseStore';
import { Camera, Image as ImageIcon, X, Scan, Cpu, Wifi, WifiOff } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
    onDone: () => void;
}

const STEPS = [
    mlKitAvailable ? 'Running ML Kit OCR...' : 'Simulating OCR output...',
    'Detecting prices & totals...',
    'Classifying category...',
    'Generating AI insight...',
];

export function ScannerFlow({ onDone }: Props) {
    const [loading, setLoading] = useState(false);
    const [stepIndex, setStepIndex] = useState(0);
    const addExpense = useExpenseStore((s) => s.addExpense);
    const insets = useSafeAreaInsets();

    const pulseAnim = useRef(new Animated.Value(1)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const stepTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    useEffect(() => {
        if (loading) {
            // Pulse animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.12, duration: 700, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
                ])
            ).start();

            // Rotate animation
            Animated.loop(
                Animated.timing(rotateAnim, { toValue: 1, duration: 1800, useNativeDriver: true })
            ).start();

            // Step through processing labels
            setStepIndex(0);
            stepTimerRef.current = setInterval(() => {
                setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
            }, 600);
        } else {
            if (stepTimerRef.current) clearInterval(stepTimerRef.current);
        }

        return () => {
            if (stepTimerRef.current) clearInterval(stepTimerRef.current);
        };
    }, [loading]);

    const startScan = async (source: 'camera' | 'gallery') => {
        let result;
        if (source === 'camera') {
            const p = await ImagePicker.requestCameraPermissionsAsync();
            if (!p.granted) return;
            result = await ImagePicker.launchCameraAsync({ quality: 0.9 });
        } else {
            const p = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!p.granted) return;
            result = await ImagePicker.launchImageLibraryAsync({ quality: 0.9 });
        }

        if (!result.canceled && result.assets[0].uri) {
            setLoading(true);
            try {
                const data = await analyzeReceipt(result.assets[0].uri);
                addExpense({
                    id: Math.random().toString(36).substring(2, 9),
                    ...data,
                    ocrEngine: mlKitAvailable ? 'mlkit' : 'simulation',
                });
            } catch (err) {
                console.error('[ScannerFlow] Analysis failed:', err);
            } finally {
                setLoading(false);
                onDone();
            }
        }
    };

    const spin = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    if (loading) {
        return (
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <View style={styles.loadingContent}>
                    {/* Spinning icon */}
                    <Animated.View style={[styles.loadingOrb, { transform: [{ scale: pulseAnim }] }]}>
                        <LinearGradient
                            colors={['rgba(139, 92, 246, 0.25)', 'rgba(217, 70, 239, 0.18)']}
                            style={styles.loadingGradient}
                        >
                            <Animated.View style={{ transform: [{ rotate: spin }] }}>
                                <Cpu color="#c084fc" size={44} />
                            </Animated.View>
                        </LinearGradient>
                    </Animated.View>

                    <Text style={styles.loadingTitle}>Analyzing Receipt</Text>
                    <Text style={styles.loadingEngine}>
                        {mlKitAvailable ? '🟢 Google ML Kit · On-Device' : '🟡 Simulation Mode · No Dev Build'}
                    </Text>

                    {/* Step indicators */}
                    <View style={styles.steps}>
                        {STEPS.map((step, i) => (
                            <View key={i} style={styles.stepRow}>
                                <View
                                    style={[
                                        styles.stepDot,
                                        i <= stepIndex && { backgroundColor: '#a78bfa' },
                                        i === stepIndex && styles.stepDotActive,
                                    ]}
                                />
                                <Text
                                    style={[
                                        styles.stepText,
                                        i <= stepIndex && { color: i === stepIndex ? '#e4e4e7' : '#71717a' },
                                    ]}
                                >
                                    {step}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Close */}
            <TouchableOpacity onPress={onDone} style={styles.closeBtn}>
                <X color="#a1a1aa" size={20} />
            </TouchableOpacity>

            <View style={styles.content}>
                {/* Hero icon */}
                <View style={styles.heroIcon}>
                    <LinearGradient
                        colors={['rgba(139, 92, 246, 0.18)', 'rgba(217, 70, 239, 0.12)']}
                        style={styles.heroGradient}
                    >
                        <Scan color="#c084fc" size={40} />
                    </LinearGradient>
                </View>

                <Text style={styles.title}>Scan Receipt</Text>
                <Text style={styles.subtitle}>
                    Instant on-device extraction.{'\n'}No internet required.
                </Text>

                {/* Engine badge */}
                <View style={[styles.engineBadge, !mlKitAvailable && styles.engineBadgeSim]}>
                    {mlKitAvailable ? (
                        <Wifi color="#4ade80" size={14} />
                    ) : (
                        <WifiOff color="#facc15" size={14} />
                    )}
                    <Text style={[styles.engineText, !mlKitAvailable && { color: '#facc15' }]}>
                        {mlKitAvailable
                            ? 'Google ML Kit OCR — Real On-Device'
                            : 'Simulation Mode (needs dev build for real OCR)'}
                    </Text>
                </View>

                {/* Camera CTA */}
                <TouchableOpacity onPress={() => startScan('camera')} activeOpacity={0.85} style={{ width: '100%' }}>
                    <LinearGradient
                        colors={['#7c3aed', '#c026d3']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.primaryBtn}
                    >
                        <Camera color="#fff" size={24} />
                        <Text style={styles.primaryBtnText}>Open Camera</Text>
                    </LinearGradient>
                </TouchableOpacity>

                {/* Gallery CTA */}
                <TouchableOpacity
                    onPress={() => startScan('gallery')}
                    activeOpacity={0.7}
                    style={styles.secondaryBtn}
                >
                    <ImageIcon color="#a1a1aa" size={22} />
                    <Text style={styles.secondaryBtnText}>Choose from Gallery</Text>
                </TouchableOpacity>

                {/* Privacy note */}
                <View style={styles.privacyRow}>
                    <Cpu color="#52525b" size={14} />
                    <Text style={styles.privacyText}>
                        All OCR runs on your device. Zero cloud, zero API cost.
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#09090b',
    },
    closeBtn: {
        position: 'absolute',
        top: 60,
        right: 24,
        width: 40,
        height: 40,
        borderRadius: 14,
        backgroundColor: '#18181b',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#27272a',
        zIndex: 10,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    heroIcon: {
        width: 96,
        height: 96,
        borderRadius: 32,
        overflow: 'hidden',
        marginBottom: 28,
        borderWidth: 1,
        borderColor: 'rgba(168, 85, 247, 0.2)',
    },
    heroGradient: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        color: '#fff',
        fontSize: 32,
        fontWeight: '800',
        letterSpacing: -0.5,
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        color: '#71717a',
        fontSize: 16,
        fontWeight: '500',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 20,
    },
    engineBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(74, 222, 128, 0.08)',
        borderWidth: 1,
        borderColor: 'rgba(74, 222, 128, 0.2)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginBottom: 32,
    },
    engineBadgeSim: {
        backgroundColor: 'rgba(250, 204, 21, 0.08)',
        borderColor: 'rgba(250, 204, 21, 0.2)',
    },
    engineText: {
        color: '#4ade80',
        fontSize: 12,
        fontWeight: '700',
    },
    primaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
        borderRadius: 20,
        gap: 12,
        width: '100%',
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    secondaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
        borderRadius: 20,
        gap: 12,
        width: '100%',
        backgroundColor: '#18181b',
        borderWidth: 1,
        borderColor: '#27272a',
        marginTop: 12,
    },
    secondaryBtnText: {
        color: '#a1a1aa',
        fontSize: 18,
        fontWeight: '600',
    },
    privacyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 32,
    },
    privacyText: {
        color: '#52525b',
        fontSize: 13,
        fontWeight: '500',
    },
    // Loading state
    loadingContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    loadingOrb: {
        width: 128,
        height: 128,
        borderRadius: 44,
        overflow: 'hidden',
        marginBottom: 36,
    },
    loadingGradient: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(168, 85, 247, 0.25)',
    },
    loadingTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: '800',
        marginBottom: 6,
    },
    loadingEngine: {
        color: '#71717a',
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 36,
    },
    steps: {
        gap: 14,
        alignSelf: 'stretch',
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
    },
    stepDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#3f3f46',
    },
    stepDotActive: {
        backgroundColor: '#a78bfa',
        shadowColor: '#a78bfa',
        shadowRadius: 6,
        shadowOpacity: 0.8,
    },
    stepText: {
        color: '#3f3f46',
        fontSize: 14,
        fontWeight: '600',
    },
});
