import { ROW } from "@/constants/rtl";
import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Animated,
  Vibration,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeatherIcon from "@/components/FeatherIcon";
import * as Haptics from "expo-haptics";

const COLORS = {
  bg: "#070f1e",
  surface: "#0f1c2e",
  card: "#131f33",
  border: "#1e3050",
  text: "#f1f5f9",
  textSub: "#94a3b8",
  textDim: "#475569",
  blue: "#3b82f6",
  success: "#10b981",
  danger: "#f43f5e",
  cyan: "#22d3ee",
};

const USERS: Record<string, { role: "admin" | "engineer"; route: "/admin" | "/engineer" }> = {
  "1234": { role: "admin", route: "/admin" },
  "5678": { role: "engineer", route: "/engineer" },
};

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const dotScale = useRef([...Array(4)].map(() => new Animated.Value(1))).current;

  const shake = () => {
    setError(true);
    Vibration.vibrate(300);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start(() => {
      setTimeout(() => {
        setPin("");
        setError(false);
      }, 600);
    });
  };

  const animateDot = (index: number) => {
    Animated.sequence([
      Animated.timing(dotScale[index], { toValue: 1.4, duration: 80, useNativeDriver: true }),
      Animated.timing(dotScale[index], { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
  };

  const handlePress = (digit: string) => {
    if (pin.length >= 4) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newPin = pin + digit;
    animateDot(newPin.length - 1);
    setPin(newPin);
    setError(false);

    if (newPin.length === 4) {
      setTimeout(() => {
        const user = USERS[newPin];
        if (user) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.replace(user.route);
        } else {
          shake();
        }
      }, 200);
    }
  };

  const handleDelete = () => {
    if (pin.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPin((p) => p.slice(0, -1));
    setError(false);
  };

  const KEYS = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["", "0", "del"],
  ];

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: COLORS.bg }]}>
      <View style={[styles.header, { paddingTop: topPad + 20 }]}>
        <View style={styles.logoWrap}>
          <View style={[styles.logoCircle, { backgroundColor: COLORS.blue + "22", borderColor: COLORS.blue + "44" }]}>
            <FeatherIcon name="wifi" size={36} color={COLORS.blue} />
          </View>
        </View>
        <Text style={[styles.appTitle, { color: COLORS.text }]}>إدارة الشبكة</Text>
        <Text style={[styles.appSub, { color: COLORS.textSub }]}>أدخل رمز الدخول</Text>
      </View>

      <Animated.View style={[styles.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
        {[0, 1, 2, 3].map((i) => (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              {
                transform: [{ scale: dotScale[i] }],
                backgroundColor:
                  i < pin.length
                    ? error
                      ? COLORS.danger
                      : COLORS.blue
                    : COLORS.card,
                borderColor: error ? COLORS.danger + "88" : i < pin.length ? COLORS.blue + "88" : COLORS.border,
              },
            ]}
          />
        ))}
      </Animated.View>

      {error ? (
        <Text style={[styles.errorText, { color: COLORS.danger }]}>رمز الدخول غير صحيح</Text>
      ) : (
        <View style={{ height: 22 }} />
      )}

      <View style={[styles.keypad, { backgroundColor: COLORS.surface, borderColor: COLORS.border }]}>
        {KEYS.map((row, ri) => (
          <View key={ri} style={styles.keyRow}>
            {row.map((key, ki) => {
              if (key === "") return <View key={ki} style={styles.keyEmpty} />;
              if (key === "del") {
                return (
                  <TouchableOpacity
                    key={ki}
                    onPress={handleDelete}
                    activeOpacity={0.6}
                    style={[styles.key, { backgroundColor: COLORS.card, borderColor: COLORS.border }]}
                  >
                    <FeatherIcon name="delete" size={22} color={COLORS.textSub} />
                  </TouchableOpacity>
                );
              }
              return (
                <TouchableOpacity
                  key={ki}
                  onPress={() => handlePress(key)}
                  activeOpacity={0.6}
                  style={[styles.key, { backgroundColor: COLORS.card, borderColor: COLORS.border }]}
                >
                  <Text style={[styles.keyText, { color: COLORS.text }]}>{key}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      <View style={[styles.hintBox, { backgroundColor: COLORS.card + "aa", borderColor: COLORS.border }]}>
        <FeatherIcon name="info" size={13} color={COLORS.textDim} style={{ marginLeft: 6 }} />
        <Text style={[styles.hintText, { color: COLORS.textDim }]}>
          المشرف: <Text style={{ fontFamily: "Inter_700Bold" }}>1234</Text>
          {"   "}
          المهندس: <Text style={{ fontFamily: "Inter_700Bold" }}>5678</Text>
        </Text>
      </View>

      <View style={{ height: Platform.OS === "web" ? 34 : insets.bottom + 10 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 32,
  },
  header: {
    alignItems: "center",
    width: "100%",
  },
  logoWrap: {
    marginBottom: 20,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  appTitle: {
    fontFamily: "Cairo_700Bold",
    fontSize: 28,
    textAlign: "center",
    marginBottom: 6,
  },
  appSub: {
    fontFamily: "Cairo_400Regular",
    fontSize: 15,
    textAlign: "center",
  },
  dotsRow: {
    flexDirection: ROW,
    gap: 18,
    marginVertical: 8,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
  },
  errorText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 14,
    textAlign: "center",
    height: 22,
  },
  keypad: {
    width: "100%",
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  keyRow: {
    flexDirection: ROW,
    gap: 10,
  },
  key: {
    flex: 1,
    height: 68,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  keyEmpty: {
    flex: 1,
  },
  keyText: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
  },
  hintBox: {
    flexDirection: ROW,
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    width: "100%",
  },
  hintText: {
    fontFamily: "Cairo_400Regular",
    fontSize: 13,
    textAlign: "right",
    flex: 1,
  },
});
