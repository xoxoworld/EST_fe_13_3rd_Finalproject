import React, { useState, useEffect, useRef } from "react";
import {
  VolumeUp,
  VolumeOff,
  PlayArrow,
  Pause,
  Replay,
  Close,
  NavigateBefore,
  NavigateNext,
  LightbulbOutlined,
  CheckCircle,
} from "@mui/icons-material";
import styles from "./SmartCookingModal.module.css";

// 타이머 완료 시 부드러운 차임벨 사운드 재생 (Web Audio API)
function playCompletionChime() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const playTone = (freq, startTime, duration) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = ctx.currentTime;
    playTone(523.25, now, 0.4);       // C5
    playTone(659.25, now + 0.15, 0.4); // E5
    playTone(783.99, now + 0.3, 0.6);  // G5
  } catch (err) {
    console.warn("Audio chime play error:", err);
  }
}

export default function SmartCookingModal({ open, onClose, recipe }) {
  const steps = Array.isArray(recipe?.steps) ? recipe.steps : [];
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Wake Lock 상태
  const [isWakeLocked, setIsWakeLocked] = useState(false);
  const wakeLockRef = useRef(null);

  // TTS 상태
  const [isSpeaking, setIsSpeaking] = useState(false);

  // 타이머 상태
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [initialTimerSeconds, setInitialTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const currentStep = steps[currentStepIndex] || {};

  // 1. Screen Wake Lock API 적용
  useEffect(() => {
    if (!open) return;

    let isMounted = true;

    async function requestWakeLock() {
      try {
        if ("wakeLock" in navigator) {
          wakeLockRef.current = await navigator.wakeLock.request("screen");
          if (isMounted) setIsWakeLocked(true);

          wakeLockRef.current.addEventListener("release", () => {
            if (isMounted) setIsWakeLocked(false);
          });
        }
      } catch (err) {
        console.warn("Screen Wake Lock 활성화 실패:", err);
      }
    }

    requestWakeLock();

    return () => {
      isMounted = false;
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [open]);

  // 2. 단계 변경 시 텍스트 파싱하여 기본 타이머 추천 설정
  useEffect(() => {
    if (!currentStep) return;

    // 조리 시간 텍스트에서 분 단위 숫자 파싱 (예: "5분", "10분", "30초")
    const textToSearch = `${currentStep.title || ""} ${currentStep.description || ""} ${currentStep.time || ""}`;
    const minuteMatch = textToSearch.match(/(\d+)\s*분/);
    const secondMatch = textToSearch.match(/(\d+)\s*초/);

    let detectedSeconds = 0;
    if (minuteMatch) {
      detectedSeconds = parseInt(minuteMatch[1], 10) * 60;
    } else if (secondMatch) {
      detectedSeconds = parseInt(secondMatch[1], 10);
    }

    if (detectedSeconds > 0) {
      setTimerSeconds(detectedSeconds);
      setInitialTimerSeconds(detectedSeconds);
    } else {
      setTimerSeconds(180); // 기본 3분
      setInitialTimerSeconds(180);
    }
    setIsTimerRunning(false);

    // 이전 TTS 중단
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [currentStepIndex, currentStep]);

  // 3. 타이머 카운트다운 인터벌
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            playCompletionChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  // TTS 음성 안내 제어
  const toggleSpeech = () => {
    if (!("speechSynthesis" in window)) {
      alert("현재 브라우저에서는 음성 안내(TTS)가 지원되지 않습니다.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = `${currentStepIndex + 1}단계. ${currentStep.title || ""}. ${currentStep.description || ""}. ${
      currentStep.tip ? `조리 팁: ${currentStep.tip}` : ""
    }`;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "ko-KR";
    utterance.rate = 0.95; // 약간 차분하고 또렷한 속도

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // 타이머 시간 포맷 (MM:SS)
  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (!open || steps.length === 0) return null;

  const progressPercent = ((currentStepIndex + 1) / steps.length) * 100;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true">
      <div className={styles.modalCard}>
        {/* 상단 헤더 바 */}
        <header className={styles.headerBar}>
          <div className={styles.headerLeft}>
            <span className={styles.badge}>🍳 스마트 조리 모드</span>
            {isWakeLocked && (
              <span className={styles.wakeLockBadge}>
                💡 화면 켜짐 유지 중
              </span>
            )}
            <span className={styles.recipeTitle}>{recipe.title}</span>
          </div>

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="조리 모드 닫기"
          >
            <Close />
          </button>
        </header>

        {/* 진행률 프로그레스 바 */}
        <div className={styles.progressBarTrack}>
          <div
            className={styles.progressBarFill}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* 메인 단계별 조리 내용 */}
        <div className={styles.contentBody}>
          <div className={styles.stepIndicator}>
            <span className={styles.stepNumber}>
              Step {currentStepIndex + 1} / {steps.length}
            </span>

            <div className={styles.stepControls}>
              <button
                type="button"
                className={`${styles.ttsBtn} ${isSpeaking ? styles.speaking : ""}`}
                onClick={toggleSpeech}
                title="음성으로 읽어주기"
              >
                {isSpeaking ? <VolumeOff fontSize="small" /> : <VolumeUp fontSize="small" />}
                {isSpeaking ? "음성 중지" : "음성 가이드"}
              </button>
            </div>
          </div>

          <h2 className={styles.stepTitle}>
            {currentStep.title || `${currentStepIndex + 1}단계 조리`}
          </h2>

          {/* 조리 단계 사진이 있는 경우 */}
          {currentStep.image && (
            <div className={styles.stepImageWrap}>
              <img
                src={currentStep.image}
                alt={`${currentStepIndex + 1}단계 조리 사진`}
                className={styles.stepImage}
              />
            </div>
          )}

          {/* 조리 설명 */}
          <p className={styles.stepDescription}>
            {currentStep.description}
          </p>

          {/* 조리 꿀팁 */}
          {currentStep.tip && (
            <div className={styles.tipBox}>
              <LightbulbOutlined fontSize="small" style={{ color: "#f57c00" }} />
              <span>{currentStep.tip}</span>
            </div>
          )}

          {/* 스마트 내장 타이머 */}
          <div className={styles.timerCard}>
            <div className={styles.timerDisplay}>
              <span className={styles.timerDigits}>{formatTimer(timerSeconds)}</span>
              <span className={styles.timerLabel}>
                {timerSeconds === 0 ? "🔔 타이머 완료!" : "남은 시간"}
              </span>
            </div>

            <div className={styles.timerActions}>
              <button
                type="button"
                className={styles.timerBtn}
                onClick={() => setIsTimerRunning((prev) => !prev)}
              >
                {isTimerRunning ? <Pause fontSize="small" /> : <PlayArrow fontSize="small" />}
                {isTimerRunning ? "일시정지" : "시작"}
              </button>

              <button
                type="button"
                className={styles.timerBtn}
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSeconds(initialTimerSeconds);
                }}
                title="타이머 리셋"
              >
                <Replay fontSize="small" />
              </button>

              {/* 퀵 타이머 버튼 */}
              <div className={styles.timerQuickBtns}>
                <button
                  type="button"
                  className={styles.quickBtn}
                  onClick={() => {
                    setTimerSeconds(60);
                    setInitialTimerSeconds(60);
                  }}
                >
                  +1분
                </button>
                <button
                  type="button"
                  className={styles.quickBtn}
                  onClick={() => {
                    setTimerSeconds(180);
                    setInitialTimerSeconds(180);
                  }}
                >
                  +3분
                </button>
                <button
                  type="button"
                  className={styles.quickBtn}
                  onClick={() => {
                    setTimerSeconds(300);
                    setInitialTimerSeconds(300);
                  }}
                >
                  +5분
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 하단 네비게이션 액션 바 */}
        <footer className={styles.bottomNav}>
          <button
            type="button"
            className={`${styles.navButton} ${styles.prevButton}`}
            onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentStepIndex === 0}
          >
            <NavigateBefore /> 이전 단계
          </button>

          {currentStepIndex < steps.length - 1 ? (
            <button
              type="button"
              className={`${styles.navButton} ${styles.nextButton}`}
              onClick={() => setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1))}
            >
              다음 단계 <NavigateNext />
            </button>
          ) : (
            <button
              type="button"
              className={`${styles.navButton} ${styles.nextButton}`}
              onClick={onClose}
            >
              <CheckCircle /> 요리 완성!
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
