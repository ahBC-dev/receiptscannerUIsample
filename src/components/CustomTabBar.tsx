import React, { useEffect, useRef } from 'react';
import {
    View,
    TouchableOpacity,
    Animated,
    Dimensions,
    StyleSheet,
    LayoutAnimation,
    UIManager,
    Platform,
} from 'react-native';
import { Home, Receipt, BarChart3 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_BAR_HEIGHT = 76; // Slightly taller for more room
const MARGIN_BOTTOM = 22; // Lifted off the bottom

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface CustomTabBarProps {
    state: any;
    descriptors: any;
    navigation: any;
}

export function CustomTabBar({ state, descriptors, navigation }: CustomTabBarProps) {
    const insets = useSafeAreaInsets();
    // Space calculation
    const totalBarWidth = SCREEN_WIDTH - 40; // 20px padding on each side
    const tabCount = state.routes.length;
    const tabWidth = totalBarWidth / tabCount;

    const indicatorX = useRef(new Animated.Value(state.index * tabWidth)).current;

    const icons = [
        (color: string, size: number) => <Home color={color} size={size} strokeWidth={isFocused(0) ? 2.5 : 2} />,
        (color: string, size: number) => <Receipt color={color} size={size} strokeWidth={isFocused(1) ? 2.5 : 2} />,
        (color: string, size: number) => <BarChart3 color={color} size={size} strokeWidth={isFocused(2) ? 2.5 : 2} />,
    ];

    function isFocused(index: number) {
        return state.index === index;
    }

    // Animate the active tab indicator
    useEffect(() => {
        Animated.spring(indicatorX, {
            toValue: state.index * tabWidth,
            useNativeDriver: true,
            tension: 60,
            friction: 10,
        }).start();

        // Smoothly animate icons too
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }, [state.index]);

    return (
        <View
            style={[
                styles.container,
                {
                    bottom: Math.max(insets.bottom, MARGIN_BOTTOM),
                    width: totalBarWidth,
                },
            ]}
        >
            {/* Premium Glass-Blur style background */}
            <View style={styles.glassBackground}>
                <LinearGradient
                    colors={['rgba(24, 24, 27, 0.98)', 'rgba(12, 12, 16, 1)']}
                    style={StyleSheet.absoluteFillObject}
                />
            </View>

            {/* Dynamic indicator pill */}
            <Animated.View
                style={[
                    styles.activeIndicator,
                    {
                        width: tabWidth - 12,
                        transform: [{ translateX: Animated.add(indicatorX, new Animated.Value(6)) }],
                    },
                ]}
            >
                <LinearGradient
                    colors={['rgba(168, 85, 247, 0.25)', 'rgba(217, 70, 239, 0.2)']}
                    style={[StyleSheet.absoluteFillObject, { borderRadius: 20 }]}
                />
                {/* Glowing top line */}
                <View style={styles.glowTop} />
            </Animated.View>

            <View style={styles.tabRow}>
                {state.routes.map((route: any, index: number) => {
                    const focused = isFocused(index);
                    const color = focused ? '#d946ef' : '#71717a';

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });
                        if (!focused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    return (
                        <TouchableOpacity
                            key={route.key}
                            onPress={onPress}
                            activeOpacity={0.8}
                            style={[styles.tab, { width: tabWidth }]}
                        >
                            <View style={[styles.iconWrap, focused && styles.focusedWrap]}>
                                {icons[index](color, focused ? 24 : 22)}
                                {focused && (
                                    <Animated.View
                                        style={styles.activeDot}
                                    />
                                )}
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        alignSelf: 'center',
        height: TAB_BAR_HEIGHT,
        borderRadius: 30, // Extra rounded
        overflow: 'hidden',
        borderWidth: 1.5,
        borderColor: 'rgba(63, 63, 70, 0.65)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 15,
        elevation: 10,
    },
    glassBackground: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 30,
    },
    tabRow: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
    },
    tab: {
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
    },
    iconWrap: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 44, // Perfect box size for icon centering
        width: 44,
    },
    focusedWrap: {
        transform: [{ scale: 1.1 }],
    },
    activeIndicator: {
        position: 'absolute',
        top: 8,
        bottom: 8,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: 'rgba(192, 132, 252, 0.3)',
        overflow: 'hidden',
    },
    glowTop: {
        position: 'absolute',
        top: 0,
        left: '20%',
        right: '20%',
        height: 1.5,
        backgroundColor: '#d946ef',
        shadowColor: '#d946ef',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 10,
    },
    activeDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#d946ef',
        marginTop: 4,
        shadowColor: '#d946ef',
        shadowRadius: 4,
        shadowOpacity: 0.8,
    },
});
