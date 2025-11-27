// src/screens/HomeScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
} from "react-native";
import { apiPairStatus, apiPairConnect } from "../api";

export default function HomeScreen({ navigation, user, onLogout }) {
  const [partnerNicknameInput, setPartnerNicknameInput] = useState("");
  const [couple, setCouple] = useState(null); // {id, partner:{id,nickname}} 또는 null
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const c = await apiPairStatus(user.id);
        setCouple(c);
      } catch (e) {
        console.log(e);
      } finally {
        setLoading(false);
      }
    };
    loadStatus();
  }, [user.id]);

  const handleSearchPartner = async () => {
    if (!partnerNicknameInput.trim()) {
      Alert.alert("알림", "상대 별명을 입력해 주세요.");
      return;
    }
    try {
      setConnecting(true);
      const c = await apiPairConnect({
        myUserId: user.id,
        partnerNickname: partnerNicknameInput.trim(),
      });
      setCouple(c);
      Alert.alert("연결 완료", `${c.partner.nickname} 님과 연결되었어요.`);
    } catch (e) {
      console.error(e);
      const raw = e.raw || {};
      let msg = e.message || "연결에 실패했어요.";

      if (raw.error === "partner_not_found") {
        msg = "해당 별명을 가진 사용자를 찾을 수 없어요.";
      } else if (raw.error === "already_in_couple_me") {
        msg = "이미 다른 사람과 연결되어 있어요.";
      } else if (raw.error === "partner_already_in_couple") {
        msg = "상대가 이미 다른 사람과 연결 중이에요.";
      } else if (raw.error === "self_pair_not_allowed") {
        msg = "자기 자신과는 연결할 수 없어요.";
      }

      Alert.alert("연결 실패", msg);
    } finally {
      setConnecting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>{user.nickname}님</Text>
      <Text style={styles.subtitle}>오늘의 교환일기를 준비해 볼까요?</Text>

      <View style={styles.card}>
        {loading ? (
          <Text style={styles.sectionTitle}>상태 불러오는 중...</Text>
        ) : couple && couple.partner ? (
          <>
            <Text style={styles.sectionTitle}>연결된 상대</Text>
            <Text style={styles.partnerText}>
              {couple.partner.nickname} 님과 연결되어 있어요.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => navigation.navigate("Diary")}
            >
              <Text style={styles.primaryButtonText}>일기 쓰러 가기</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.sectionTitle}>상대 찾기</Text>
            <Text style={styles.label}>상대 별명</Text>
            <TextInput
              style={styles.input}
              value={partnerNicknameInput}
              onChangeText={setPartnerNicknameInput}
              placeholder="상대방이 정한 별명"
              placeholderTextColor="#c499b2"
            />

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && { opacity: 0.8 },
              ]}
              onPress={handleSearchPartner}
              disabled={connecting}
            >
              <Text style={styles.primaryButtonText}>
                {connecting ? "연결 중..." : "상대 찾기 & 연결"}
              </Text>
            </Pressable>
          </>
        )}
      </View>

      <Pressable onPress={onLogout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>로그아웃</Text>
      </Pressable>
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
  greeting: {
    fontSize: 22,
    fontWeight: "700",
    color: "#222",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: "#777",
    marginBottom: 16,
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
    color: "#222",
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
    marginBottom: 8,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  partnerText: {
    marginBottom: 16,
    fontSize: 14,
    color: "#444",
  },
  logoutButton: {
    marginTop: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  logoutText: {
    color: "#999",
    fontSize: 12,
  },
});
