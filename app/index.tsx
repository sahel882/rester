import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface SplashScreenProps {
    onAnimationComplete?: () => void;
}

export default function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
    const strokeAnim = useRef(new Animated.Value(0)).current;
    const eraseAnim = useRef(new Animated.Value(0)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const containerOpacity = useRef(new Animated.Value(1)).current;
    const textOpacity = useRef(new Animated.Value(0)).current;
    const textTranslateY = useRef(new Animated.Value(10)).current;

    useEffect(() => {
        Animated.sequence([
            // 1. R draws itself
            Animated.parallel([
                Animated.timing(logoOpacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(strokeAnim, {
                    toValue: 1,
                    duration: 2400,
                    easing: Easing.bezier(0.65, 0, 0.35, 1),
                    useNativeDriver: false,
                }),
            ]),

            // 2. "Rester" fades in
            Animated.parallel([
                Animated.timing(textOpacity, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.timing(textTranslateY, {
                    toValue: 0,
                    duration: 600,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
            ]),

            // 3. Hold so user sees it fully
            Animated.delay(800),

            // 4. R un-draws itself + text fades out at the same time
            Animated.parallel([
                Animated.timing(eraseAnim, {
                    toValue: 1,
                    duration: 2000,
                    easing: Easing.bezier(0.65, 0, 0.35, 1),
                    useNativeDriver: false,
                }),
                Animated.timing(textOpacity, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ]),

            // 5. Fade out the whole container
            Animated.timing(containerOpacity, {
                toValue: 0,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start(() => {
            onAnimationComplete?.();
        });
    }, []);

    const stemBowlLength = 520;
    const legLength = 160;

    // Draw in
    const stemDashoffset = strokeAnim.interpolate({
        inputRange: [0, 0.75, 1],
        outputRange: [stemBowlLength, 0, 0],
    });
    const legDashoffset = strokeAnim.interpolate({
        inputRange: [0, 0.6, 1],
        outputRange: [legLength, legLength, 0],
    });

    // Erase out — strokeDasharray shrinks from front using dashoffset + gap trick
    const stemEraseOffset = eraseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0, stemBowlLength],
    });
    const legEraseOffset = eraseAnim.interpolate({
        inputRange: [0, 0.4, 1],
        outputRange: [0, 0, legLength],
    });

    // Combine draw + erase: we switch which anim controls after hold
    const stemFinalOffset = Animated.add(stemDashoffset, stemEraseOffset);
    const legFinalOffset = Animated.add(legDashoffset, legEraseOffset);

    return (
        <Animated.View style={[styles.container, { opacity: containerOpacity }]}>
            <Animated.View style={[styles.logoContainer, { opacity: logoOpacity }]}>
                <Svg width={150} height={190} viewBox="0 0 150 190">
                    <AnimatedPath
                        d="
                            M 38 170
                            L 38 52
                            Q 38 28 62 28
                            L 88 28
                            Q 126 28 126 66
                            Q 126 104 88 104
                            L 38 104
                        "
                        stroke="white"
                        strokeWidth={7}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray={stemBowlLength}
                        strokeDashoffset={stemFinalOffset}
                    />
                    <AnimatedPath
                        d="
                            M 50 108
                            L 108 168
                        "
                        stroke="white"
                        strokeWidth={7}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={legLength}
                        strokeDashoffset={legFinalOffset}
                    />
                </Svg>

                <Animated.Text
                    style={[
                        styles.text,
                        {
                            opacity: textOpacity,
                            transform: [{ translateY: textTranslateY }],
                        },
                    ]}
                >
                    Rester
                </Animated.Text>
            </Animated.View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "#0f0f0f",
        alignItems: "center",
        justifyContent: "center",
    },
    logoContainer: {
        alignItems: "center",
        justifyContent: "center",
    },
    text: {
        marginTop: 32,
        fontSize: 18,
        color: "white",
        letterSpacing: 6,
        fontWeight: "300",
    },
});