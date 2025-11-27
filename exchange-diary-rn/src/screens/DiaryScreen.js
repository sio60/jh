// src/screens/DiaryScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from "react-native";
import { apiDiaryToday, apiDiaryCreate } from "../api";

export default function DiaryScreen({ user, navigation }) {
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState(null); // {couple, today, yesterday}
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const s = await apiDiaryToday(user.id);
        console.log("apiDiaryToday:", s);
        setState(s);
      } catch (e) {
        console.error(e);
        Alert.alert("오류", "일기 정보를 불러오지 못했어요.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.id]);

  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert("알림", "오늘 있었던 일을 적어주세요.");
      return;
    }
    if (!state?.couple) {
      Alert.alert("알림", "아직 상대와 연결되지 않았어요.");
      return;
    }
    if (!state.today?.canWrite) {
      Alert.alert(
        "알림",
        "오늘 일기는 이미 작성되었어요. 내일 00:00 이후에 서로의 일기를 볼 수 있어요."
      );
      return;
    }

    try {
      setSending(true);
      // 이미지 기능 제거 → 텍스트만 전송
      await apiDiaryCreate({ userId: user.id, content });

      Alert.alert("완료", "일기가 저장되었어요.", [
        {
          text: "확인",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e) {
      console.error(e);
      Alert.alert("오류", e.message || "일기 저장에 실패했어요.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>불러오는 중...</Text>
      </View>
    );
  }

  if (!state?.couple) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>아직 연결된 상대가 없어요.</Text>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && { opacity: 0.8 },
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.primaryButtonText}>상대 찾으러 가기</Text>
        </Pressable>
      </View>
    );
  }

  const yesterdayDiary = state.yesterday?.diary;
  const todayDiary = state.today?.diary;
  const canWriteToday = state.today?.canWrite;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollInner}
    >
      <Text style={styles.title}>오늘의 일기</Text>
      <Text style={styles.subtitle}>
        {user.nickname}님의 하루를 기록해 주세요.
      </Text>

      {/* 어제 일기 (자정 이후 전달되는 내용) */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          어제 ({state.yesterday?.date}) 교환일기
        </Text>
        {yesterdayDiary ? (
          <>
            <Text style={styles.diaryMeta}>
              {yesterdayDiary.isMine ? "내가 쓴 일기" : "상대가 쓴 일기"}
            </Text>
            <Text style={styles.diaryContent}>{yesterdayDiary.content}</Text>
          </>
        ) : (
          <Text style={styles.emptyText}>
            어제 일기는 작성되지 않았어요.
          </Text>
        )}
      </View>

      {/* 오늘 내 일기 */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          오늘 ({state.today?.date}) 내 일기
        </Text>

        {todayDiary ? (
          // 1) 내가 오늘 이미 쓴 경우 → 내용 보이게
          <>
            <Text style={styles.diaryMeta}>오늘 일기를 이미 작성했어요.</Text>
            <Text style={styles.diaryContent}>{todayDiary.content}</Text>
          </>
        ) : !canWriteToday ? (
          // 2) 상대가 오늘 쓴 경우 → 오늘은 내용 안 보이고 안내만
          <Text style={styles.emptyText}>
            상대가 오늘 일기를 작성했어요.
            {"\n"}
            내일 00:00 이후에 어제 일기에서 서로의 내용을 확인할 수 있어요.
          </Text>
        ) : (
          // 3) 아직 아무도 안 쓴 경우 → 텍스트만 작성
          <>
            <TextInput
              style={styles.textArea}
              value={content}
              onChangeText={setContent}
              placeholder="오늘 있었던 일, 느낀 점을 적어주세요."
              placeholderTextColor="#c499b2"
              multiline
              textAlignVertical="top"
            />

            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && { opacity: 0.8 },
              ]}
              onPress={handleSubmit}
              disabled={sending}
            >
              <Text style={styles.primaryButtonText}>
                {sending ? "전송 중..." : "전송하기"}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const PINK_MAIN = "#ff8fb8";
const PINK_BG = "#fff7fb";

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: PINK_BG,
  },
  scrollInner: {
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 40,
  },
  container: {
    flex: 1,
    backgroundColor: PINK_BG,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#222",
  },
  subtitle: {
    fontSize: 13,
    color: "#777",
    marginTop: 4,
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 16,
    shadowColor: PINK_MAIN,
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    color: "#222",
  },
  diaryMeta: {
    fontSize: 12,
    color: "#999",
    marginTop: 8,
    marginBottom: 4,
  },
  diaryContent: {
    fontSize: 14,
    color: "#333",
  },
  emptyText: {
    fontSize: 13,
    color: "#999",
  },
  textArea: {
    minHeight: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ffd1e4",
    padding: 10,
    backgroundColor: "#fff9fc",
    color: "#222",
    fontSize: 14,
    marginBottom: 12,
  },
  primaryButton: {
    backgroundColor: PINK_MAIN,
    borderRadius: 999,
    paddingVertical: 10,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});
