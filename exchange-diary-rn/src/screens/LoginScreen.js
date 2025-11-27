// src/screens/LoginScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { apiLogin } from "../api";

export default function LoginScreen({ navigation, onLoginSuccess }) {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!loginId || !password) {
      Alert.alert("알림", "아이디와 비밀번호를 입력해 주세요.");
      return;
    }

    try {
      setSubmitting(true);
      const user = await apiLogin({ loginId, password });
      // user: { id, nickname, loginId }
      onLoginSuccess(user);
    } catch (e) {
      console.error(e);
      Alert.alert(
        "로그인 실패",
        e.message || "아이디 또는 비밀번호를 확인해 주세요."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.appTitle}>교환일기</Text>

      <View style={styles.card}>
        <Text style={styles.label}>아이디</Text>
        <TextInput
          style={styles.input}
          value={loginId}
          onChangeText={setLoginId}
          autoCapitalize="none"
          placeholder="아이디"
          placeholderTextColor="#c499b2"
        />

        <Text style={styles.label}>비밀번호</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="비밀번호"
          placeholderTextColor="#c499b2"
        />

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && { opacity: 0.8 },
          ]}
          onPress={handleLogin}
          disabled={submitting}
        >
          <Text style={styles.primaryButtonText}>
            {submitting ? "로그인 중..." : "로그인"}
          </Text>
        </Pressable>

        <Pressable onPress={() => navigation.navigate("Signup")}>
          <Text style={styles.linkText}>회원가입 하러가기</Text>
        </Pressable>
      </View>
    </View>
  );
}

const PINK_MAIN = "#ff8fb8";
const PINK_BG = "#fff7fb";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PINK_BG,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 24,
    color: "#222222",
  },
  card: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 20,
    shadowColor: PINK_MAIN,
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
    color: "#777777",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ffd1e4",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 12,
    backgroundColor: "#fff9fc",
    color: "#222",
  },
  primaryButton: {
    backgroundColor: PINK_MAIN,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 4,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  linkText: {
    marginTop: 12,
    textAlign: "center",
    color: "#f06c9b",
  },
});
