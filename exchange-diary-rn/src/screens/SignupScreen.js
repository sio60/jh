// src/screens/SignupScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { apiSignup } from "../api";

export default function SignupScreen({ navigation }) {
  const [nickname, setNickname] = useState("");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [passwordCheck, setPasswordCheck] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async () => {
    if (!nickname || !loginId || !password || !passwordCheck) {
      Alert.alert("알림", "모든 항목을 입력해 주세요.");
      return;
    }
    if (password !== passwordCheck) {
      Alert.alert("알림", "비밀번호가 일치하지 않습니다.");
      return;
    }

    try {
      setSubmitting(true);

      await apiSignup({ nickname, loginId, password });

      Alert.alert("완료", "회원가입이 완료되었습니다.", [
        { text: "확인", onPress: () => navigation.replace("Login") },
      ]);
    } catch (e) {
      console.error(e);
      Alert.alert(
        "회원가입 실패",
        e.message || "이미 사용 중인 별명 또는 아이디일 수 있어요."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>회원가입</Text>

      <View style={styles.card}>
        <Text style={styles.label}>별명</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={setNickname}
          placeholder="앱에서 보일 이름"
          placeholderTextColor="#c499b2"
        />

        <Text style={styles.label}>아이디</Text>
        <TextInput
          style={styles.input}
          value={loginId}
          onChangeText={setLoginId}
          autoCapitalize="none"
          placeholder="로그인용 아이디"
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

        <Text style={styles.label}>비밀번호 확인</Text>
        <TextInput
          style={styles.input}
          value={passwordCheck}
          onChangeText={setPasswordCheck}
          secureTextEntry
          placeholder="비밀번호 확인"
          placeholderTextColor="#c499b2"
        />

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && { opacity: 0.8 },
          ]}
          onPress={handleSignup}
          disabled={submitting}
        >
          <Text style={styles.primaryButtonText}>
            {submitting ? "가입 중..." : "회원가입"}
          </Text>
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
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 24,
    color: "#222",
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
});
