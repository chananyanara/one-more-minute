
import { useEffect, useMemo, useRef, useState } from "react";

type Screen = "cover" | "work" | "reminder" | "select" | "break" | "summary";
type Activity = "eyes" | "stretch" | "water";
type TimePeriod = "morning" | "daytime" | "evening" | "night";

const activities: Record<
  Activity,
  { name: string; english: string; description: string; icon: string }
> = {
  eyes: {
    name: "พักสายตา",
    english: "Eye Rest",
    description: "ละสายตาจากหน้าจอ แล้วลองมองออกไปไกล ๆ",
    icon: "◉",
  },
  stretch: {
    name: "ยืดเส้นยืดสาย",
    english: "Stretching",
    description: "ลุกขึ้นขยับร่างกาย ยืดแขนและไหล่ให้ผ่อนคลาย",
    icon: "↟",
  },
  water: {
    name: "ดื่มน้ำและหายใจ",
    english: "Hydrate & Breathe",
    description: "จิบน้ำสักหน่อย พร้อมหายใจเข้าลึก ๆ",
    icon: "≈",
  },
};

const clamp = (value: number) => Math.min(100, Math.max(0, value));

const formatTime = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  return hours > 0
    ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const getTimePeriod = (date: Date): TimePeriod => {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 16) return "daytime";
  if (hour >= 16 && hour < 19) return "evening";
  return "night";
};

const timeLabels: Record<TimePeriod, string> = {
  morning: "ตอนเช้า",
  daytime: "ตอนกลางวัน",
  evening: "ช่วงเย็น",
  night: "กลางคืน",
};

function Cat({
  mood = "happy",
  large = false,
}: {
  mood?: "happy" | "concerned";
  large?: boolean;
}) {
  return (
    <div
      className={`cat ${large ? "cat-large" : ""} ${mood}`}
      aria-label="แมวผู้ช่วย AI"
    >
      <div className="cat-tail" />
      <div className="cat-body" />
      <div className="cat-head">
        <i className="ear left" />
        <i className="ear right" />
        <span className="cat-eye left" />
        <span className="cat-eye right" />
        <span className="cat-nose" />
        <span className="cat-mouth">⌣</span>
      </div>
      <div className="cat-scarf" />
    </div>
  );
}

let audioContext: AudioContext | null = null;

function playCuteChime(type: "break" | "work") {
  const AudioContextClass =
    window.AudioContext ||
    (window as any).webkitAudioContext;

  if (!AudioContextClass) return;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  const ctx = audioContext;

  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  const notes =
    type === "break"
      ? [880, 1174, 1046]
      : [784, 988, 1174];

  notes.forEach((frequency, index) => {
    const start = ctx.currentTime + index * 0.18;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(start);
    oscillator.stop(start + 0.36);
  });
}

function playSoftClick() {
  const AudioContextClass =
    window.AudioContext ||
    (window as any).webkitAudioContext;

  if (!AudioContextClass) return;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  const ctx = audioContext;

  const play = () => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(650, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      420,
      ctx.currentTime + 0.08
    );

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.12,
      ctx.currentTime + 0.01
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + 0.12
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.13);
  };

  if (ctx.state === "suspended") {
    void ctx.resume().then(play);
  } else {
    play();
  }
}

function playSigh(level: 1 | 2 | 3) {
  const AudioContextClass =
    window.AudioContext ||
    (window as any).webkitAudioContext;

  if (!AudioContextClass) return;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  const ctx = audioContext;

  const play = () => {
    const duration = level === 1 ? 0.7 : level === 2 ? 1.1 : 1.5;

    const buffer = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * duration),
      ctx.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.value = 750;

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(
      level === 1 ? 0.025 : level === 2 ? 0.04 : 0.055,
      ctx.currentTime + 0.2
    );
    gain.gain.linearRampToValueAtTime(
      0.001,
      ctx.currentTime + duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start();
    source.stop(ctx.currentTime + duration);
  };

  if (ctx.state === "suspended") {
    void ctx.resume().then(play);
  } else {
    play();
  }
}

function Worker({
  fatigue,
  activity,
}: {
  fatigue: number;
  activity?: Activity;
}) {
  const state =
    fatigue >= 70 ? "exhausted" : fatigue >= 40 ? "tired" : "fresh";

  const characterImages: Record<Activity, string> = {
    eyes: "/assets/character_eye_rest.png",
    stretch: "/assets/character_stretching.png",
    water: "/assets/character_drinking.png",
  };

  const image = activity
    ? characterImages[activity]
    : fatigue >= 40
      ? "/assets/character_tired.png"
      : "/assets/character_idle.png";

  return (
    <div
      className={`worker ${state} ${activity ? `doing-${activity}` : ""}`}
      aria-label="ตัวละครผู้ใช้งาน"
    >
      <img
        className="character-sprite"
        src={image}
        alt={
          activity
            ? activities[activity].name
            : state === "exhausted"
              ? "ตัวละครเหนื่อยมาก"
              : state === "tired"
                ? "ตัวละครเริ่มเหนื่อย"
                : "ตัวละครสดใส"
        }
        draggable={false}
      />
    </div>
  );
}

function TimeIndicator({
  date,
  period,
}: {
  date: Date;
  period: TimePeriod;
}) {
  const localTime = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")} น.`;

  return (
    <div className="local-time" aria-label={`เวลาท้องถิ่น ${localTime} ${timeLabels[period]}`}>
      <span className={`time-icon ${period}`}>
        <i />
      </span>
      <span>
        <b>{localTime}</b>
        <small>{timeLabels[period]}</small>
      </span>
    </div>
  );
}

function Icon({
  name,
}: {
  name: "settings" | "sound" | "play" | "stop" | "clock";
}) {
  const paths = {
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 8.96 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3v-4h.08A1.7 1.7 0 0 0 4.6 8.96a1.7 1.7 0 0 0-.34-1.88l-.06-.06L7.03 4.2l.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 10 3.04V3h4v.08a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.56 1.03H21v4h-.08A1.7 1.7 0 0 0 19.4 15Z" />
      </>
    ),
    sound: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" />
      </>
    ),
    play: <path d="m8 5 11 7-11 7V5Z" />,
    stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function StatusBar({
  label,
  value,
  type,
}: {
  label: string;
  value: number;
  type: "energy" | "fatigue";
}) {
  return (
    <div className={`status-bar ${type}`}>
      <div>
        <span>{type === "energy" ? "ϟ" : "◒"} {label}</span>
        <b>{Math.round(value)}%</b>
      </div>
      <div className="bar-track">
        <i style={{ width: `${value}%` }} />
      </div>
      <small>
        {type === "energy"
          ? value > 65
            ? "สดใส พร้อมลุย"
            : value > 35
              ? "กำลังลดลง"
              : "ควรเติมพลัง"
          : value < 40
            ? "สบาย ๆ"
            : value < 70
              ? "เริ่มล้าเล็กน้อย"
              : "ควรพักแล้วนะ"}
      </small>
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState<Screen>("cover");
  // คำนวณขนาดฉากเกม 16:9 ให้พอดีกับหน้าจอ
const [stageScale, setStageScale] = useState(1);

useEffect(() => {
  const updateStageScale = () => {
    const scaleX = window.innerWidth / 1920;
    const scaleY = window.innerHeight / 1080;

    setStageScale(Math.min(scaleX, scaleY));
  };

  updateStageScale();

  window.addEventListener("resize", updateStageScale);

  return () => {
    window.removeEventListener("resize", updateStageScale);
  };
}, []);
  const [tutorial, setTutorial] = useState(false);
  const [settings, setSettings] = useState(false);
  const [sound, setSound] = useState(true);
  const [demo, setDemo] = useState(true);

  const [workTime, setWorkTime] = useState(0);
  const [restTime, setRestTime] = useState(0);
  const [breakRemaining, setBreakRemaining] = useState(300);
  const [energy, setEnergy] = useState(100);
  const [fatigue, setFatigue] = useState(0);
  const lastSighLevel = useRef(0);
  const [breaks, setBreaks] = useState(0);
  const [skips, setSkips] = useState(0);
  const [nextReminder, setNextReminder] = useState(1200);
  const [selected, setSelected] = useState<Activity>("eyes");
  const [history, setHistory] = useState<Activity[]>([]);
  const [breakDone, setBreakDone] = useState(false);
  const [localDate, setLocalDate] = useState(() => new Date());

  const [aiMessage, setAiMessage] = useState(
    "จังหวะกำลังดีเลย! นั่งสบาย ๆ และกะพริบตาบ่อย ๆ นะ"
  );
  const [aiLoading, setAiLoading] = useState(false);
  const aiRequestId = useRef(0);

  // เชื่อมต่อ AI มินต์ผ่าน Supabase Edge Function
  const askMint = async (
    event: string,
    activity?: Activity
  ) => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error("ไม่พบ Supabase Environment Variables");
      return;
    }

    const requestId = ++aiRequestId.current;
    setAiLoading(true);

    try {
      const response = await fetch(
        `${supabaseUrl}/functions/v1/super-service`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": supabaseKey,
            "Authorization": `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify({
            workMinutes: Math.floor(workTime / 60),
            energy: Math.round(energy),
            fatigue: Math.round(fatigue),
            event,
            breakActivity: activity
              ? activities[activity].name
              : "ยังไม่ได้เลือก",
            skippedBreaks: skips,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`AI request failed: ${response.status}`);
      }

      const data = await response.json();

      if (requestId === aiRequestId.current && data.message) {
        setAiMessage(data.message);
      }
    } catch (error) {
      console.error("Mint AI Error:", error);
    } finally {
      if (requestId === aiRequestId.current) {
        setAiLoading(false);
      }
    }
  };

  const lastTick = useRef(Date.now());

  // โหมดเดโม 120 เท่า
  const speed = demo ? 120 : 1;
  const isWorking = screen === "work";
  const timePeriod = getTimePeriod(localDate);

  useEffect(() => {
    const updateClock = window.setInterval(() => {
      setLocalDate(new Date());
    }, 1000);

    return () => window.clearInterval(updateClock);
  }, []);

  useEffect(() => {
    lastTick.current = Date.now();

    const timer = window.setInterval(() => {
      const now = Date.now();
      const delta = Math.max(0, (now - lastTick.current) / 1000) * speed;

      lastTick.current = now;

      if (isWorking) {
        setWorkTime((value) => value + delta);
        setEnergy((value) => clamp(value - (delta / 60) * 0.28));
        setFatigue((value) => clamp(value + (delta / 60) * 0.32));
      } else if (screen === "break" && !breakDone) {
        setRestTime((value) => value + delta);
        setBreakRemaining((value) => Math.max(0, value - delta));
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [isWorking, screen, speed, breakDone]);

  
useEffect(() => {
  if (screen === "work" && workTime >= nextReminder) {
    if (sound) playCuteChime("break");
    void askMint("break_reminder");
    setScreen("reminder");
  }
}, [workTime, nextReminder, screen, sound]);


  useEffect(() => {
    if (screen === "break" && breakRemaining <= 0 && !breakDone) {
      if (sound) playCuteChime("work");
      setBreakDone(true);
    }
  }, [breakRemaining, screen, breakDone, sound]);

  // ระบบถอนหายใจตามระดับความเหนื่อย
  const sighLevel =
    fatigue >= 90 ? 3 :
    fatigue >= 70 ? 2 :
    fatigue >= 40 ? 1 : 0;

  useEffect(() => {
    if (screen !== "work") return;

    if (sighLevel === 0) {
      lastSighLevel.current = 0;
      return;
    }

    if (sighLevel > lastSighLevel.current) {
      if (sound) {
        playSigh(sighLevel as 1 | 2 | 3);
      }

      lastSighLevel.current = sighLevel;
    }
  }, [sighLevel, screen, sound]);

  const resetSession = (destination: Screen = "work") => {
    setWorkTime(0);
    setRestTime(0);
    setBreakRemaining(300);
    setEnergy(100);
    setFatigue(0);
    setBreaks(0);
    setSkips(0);
    setNextReminder(1200);
    setHistory([]);
    setBreakDone(false);
    lastSighLevel.current = 0;
    lastTick.current = Date.now();
    setScreen(destination);
  };

  const skipBreak = () => {
    void askMint("break_skipped");
    setSkips((value) => value + 1);
    setEnergy((value) => clamp(value - 8));
    setFatigue((value) => clamp(value + 14));
    setNextReminder((value) => value + 1200);

    lastTick.current = Date.now();
    setScreen("work");
  };

  const startBreak = (activity: Activity) => {void askMint("break_activity_selected", activity);
    setSelected(activity);
    setBreakRemaining(300);
    setBreakDone(false);
    lastTick.current = Date.now();
    setScreen("break");
  };

  const finishBreak = () => {void askMint("break_completed", selected);
    setBreaks((value) => value + 1);
    setHistory((value) => [...value, selected]);
    setEnergy((value) => clamp(value + 20));
    setFatigue((value) => clamp(value - 20));
    setNextReminder((value) => value + 1200);
    lastTick.current = Date.now();
    setScreen("work");
  };

  const recommendation: Activity =
    fatigue >= 55 ? "stretch" : workTime >= 2400 ? "eyes" : "water";

  const recommendationText =
    recommendation === "stretch"
      ? "ตอนนี้คุณดูเหนื่อยขึ้นนิดหน่อย ลองยืดเส้นให้ร่างกายผ่อนคลายกันนะ"
      : recommendation === "eyes"
        ? "จ้องหน้าจอมานานแล้วนะ ลองมองไกล ๆ ให้ดวงตาได้พักกันเถอะ"
        : "ทำงานได้ดีเลย วันนี้จิบน้ำบ้างหรือยัง? เติมความสดชื่นกันหน่อยนะ";

  const mostActivity = useMemo(() => {
    if (!history.length) return "ยังไม่มีข้อมูล";

    const counts = history.reduce<Record<Activity, number>>(
      (acc, item) => ({ ...acc, [item]: acc[item] + 1 }),
      { eyes: 0, stretch: 0, water: 0 },
    );

    return activities[
      (Object.keys(counts) as Activity[]).sort(
        (a, b) => counts[b] - counts[a],
      )[0]
    ].name;
  }, [history]);

  const summaryText =
    skips > breaks
      ? "วันนี้คุณตั้งใจมากเลย ครั้งหน้าลองให้ช่วงพักเป็นส่วนหนึ่งของความสำเร็จด้วยนะ"
      : history.includes("eyes") && !history.includes("stretch")
        ? "คุณพักสายตาได้ดีแล้ว ครั้งหน้าลองเพิ่มการยืดเส้นระหว่างทำงานด้วยนะ"
        : breaks > 0
          ? `เยี่ยมเลย คุณแบ่งเวลาพักได้ ${breaks} ครั้ง ร่างกายและสมาธิของคุณขอบคุณอยู่นะ`
          : "ทุกนาทีที่ตั้งใจมีความหมาย และอย่าลืมแบ่งเวลาเล็ก ๆ ให้ตัวเองด้วยนะ";

  return (
  <main
    className="app-shell"
    onClickCapture={(event) => {
      const target = event.target;

      if (target instanceof Element && target.closest("button")) {
        playSoftClick();
      }
    }}
  >
     <div
      className="game-stage"
      style={{
        transform: `translate(-50%, -50%) scale(${stageScale})`,
      }}
    >
    <div
      className={`scene scene-${screen} time-${timePeriod} ${
        screen === "break" ? `activity-${selected}` : ""
      }`}
    >
        <div className="room-lighting" aria-hidden="true" />
        <div className="ambient" />

        {screen === "cover" && (
          <section className="cover screen-enter">
            <div className="cover-badge">
              <span /> AI WELLNESS COMPANION
            </div>

            <div className="cover-title">
              <p>เพื่อนร่วมงานตัวจิ๋ว ที่ใส่ใจทุกนาทีของคุณ</p>
              <h1>
                ONE MORE
                <br />
                <em>MINUTE</em>
              </h1>
              <div className="title-line" />
              <h2>ทำงานเต็มที่ แต่อย่าลืมดูแลตัวเอง</h2>

              <div className="cover-actions">
                <button className="primary big" onClick={() => resetSession("work")}>
                  <Icon name="play" /> เริ่มต้นทำงาน
                </button>
                <button className="ghost big" onClick={() => setTutorial(true)}>
                  วิธีเล่น
                </button>
                <button
                  className="icon-button"
                  aria-label="ตั้งค่า"
                  onClick={() => setSettings(true)}
                >
                  <Icon name="settings" />
                </button>
              </div>
            </div>

            <div className="cover-characters">
              <div className="desk-prop">
                <div className="monitor">FOCUS</div>
                <div className="desk-top" />
              </div>
              <Worker fatigue={0} />
              <Cat large />
              <div className="cat-bubble">พร้อมเริ่มงานหรือยัง?</div>
            </div>

            <footer>ดูแลสมาธิ · ดูแลร่างกาย · เติบโตไปด้วยกัน</footer>
          </section>
        )}

        {(screen === "work" || screen === "reminder") && (
          <section className="workspace screen-enter">
            <header className="topbar glass">
              <div className="brand-mini">
                <span className="mini-cat">⌃</span>
                <div>
                  <b>ONE MORE MINUTE</b>
                  <small>เพื่อนดูแลสุขภาพระหว่างทำงาน</small>
                </div>
              </div>

              <div className="session-time">
                <span className="live-dot" />
                <small>กำลังทำงาน · รอบที่ {breaks + skips + 1}</small>
                <strong>{formatTime(workTime)}</strong>
                <em>เวลาทำงานสะสม</em>
              </div>

              <div className="top-actions">
                <TimeIndicator date={localDate} period={timePeriod} />
                <button
                  className="icon-button"
                  aria-label="เสียง"
                  onClick={() => setSound(!sound)}
                >
                  <Icon name="sound" />
                </button>
                <button className="end-button" onClick={() => setScreen("summary")}>
                  <Icon name="stop" /> จบงาน
                </button>
              </div>
            </header>

            <div className="work-area">
              <div className="room-caption glass">
                <span className="focus-icon">◎</span>
                <div>
                  <small>โหมดโฟกัส</small>
                  <b>ค่อย ๆ ทำไปทีละอย่างนะ</b>
                </div>
              </div>

              <div className="work-characters">
                <Worker fatigue={fatigue} />
              </div>

              <div className="plant pixel">♣</div>
            </div>

            <aside className="status-panel glass">
              <div className="companion-title">
                <div className="online-dot" />
                <div>
                  <small>AI COMPANION</small>
                  <b>มินต์</b>
                </div>
                <span>ออนไลน์</span>
              </div>

              <div className="cat-stage">
                <Cat mood={fatigue >= 60 ? "concerned" : "happy"} large />
              </div>

<div className="ai-quip">
  <span>คำแนะนำจากมินต์</span>
  <p>
    {aiLoading
      ? "มินต์กำลังคิดคำแนะนำให้คุณ..."
      : aiMessage}
  </p>
</div>


              <StatusBar label="พลังงาน" value={energy} type="energy" />
              <StatusBar label="ความล้า" value={fatigue} type="fatigue" />

              <div className="next-break">
                <Icon name="clock" />
                <div>
                  <span>พักครั้งถัดไป</span>
                  <b>อีก {formatTime(Math.max(0, nextReminder - workTime))}</b>
                </div>
              </div>
            </aside>

            <footer className="controlbar glass">
              <div className="motivation">
                <span>✦</span>
                <div>
                  <small>ข้อความระหว่างวัน</small>
                  <p>“ไม่ต้องรีบที่สุด แค่ไปต่อในจังหวะที่ดีต่อใจ”</p>
                </div>
              </div>

              <div className="demo-control">
                <div>
                  <small>DEMO SPEED</small>
                  <b>{demo ? "120 ×" : "1×"} ความเร็ว</b>
                </div>
                <button
                  className={`switch ${demo ? "on" : ""}`}
                  onClick={() => setDemo(!demo)}
                  aria-label="สลับความเร็วเดโม"
                >
                  <i />
                </button>
              </div>

              <button
                className="icon-button"
                aria-label="ตั้งค่า"
                onClick={() => setSettings(true)}
              >
                <Icon name="settings" />
              </button>
            </footer>
          </section>
        )}

        {screen === "reminder" && (
          <div className="modal-backdrop">
            <div className="reminder-card glass screen-enter">
              <div className="reminder-glow">
                <Cat mood={skips > 0 ? "concerned" : "happy"} large />
              </div>
              <span className="eyebrow">
                {skips > 0 ? "มินต์เป็นห่วงนิดหน่อย" : "ถึงเวลาพักแล้ว"}
              </span>
              <h2>{skips > 0 ? "พักให้ตัวเองสักนิดดีไหม?" : "เหมียว! ทำงานมาสักพักแล้วนะ"}</h2>
              <p>
                {skips > 0
                  ? "คุณทำงานต่อเนื่องมานานแล้วนะ ร่างกายอาจต้องการพักบ้างก็ได้นะ"
                  : "พักสายตาและขยับร่างกายสัก 5 นาที แล้วค่อยกลับมาลุยต่อกันนะ"}
              </p>

              <div className="reminder-stats">
                <span>
                  <small>เวลาทำงาน</small>
                  <b>{formatTime(workTime)}</b>
                </span>
                <span>
                  <small>พลังงาน</small>
                  <b>{Math.round(energy)}%</b>
                </span>
                <span>
                  <small>ความล้า</small>
                  <b>{Math.round(fatigue)}%</b>
                </span>
              </div>

              <div className="modal-actions">
                <button className="primary" onClick={() => setScreen("select")}>
                  ขอพักก่อน
                </button>

                <button className="ghost" onClick={skipBreak}>
                  ทำต่ออีกหน่อย
                </button>

                <button className="ghost" onClick={() => setScreen("summary")}>
                  จบงาน
                </button>
              </div>

              <small className="gentle-note">
                ไม่เป็นไร ไม่ว่าคุณจะเลือกแบบไหน มินต์อยู่ข้าง ๆ เสมอ
              </small>
            </div>
          </div>
        )}

        {screen === "select" && (
          <section className="selection screen-enter">
            <header className="simple-header">
              <button className="back-button" onClick={() => setScreen("reminder")}>
                ← กลับ
              </button>
              <div className="brand-mini">
                <span className="mini-cat">⌃</span>
                <b>ONE MORE MINUTE</b>
              </div>
              <div className="header-meta">
                <TimeIndicator date={localDate} period={timePeriod} />
                <span className="step-pill">ช่วงพัก · 5 นาที</span>
              </div>
            </header>

            <div className="selection-heading">
              <span className="eyebrow">เติมพลังให้ตัวเอง</span>
              <h1>เลือกวิธีพักที่เหมาะกับคุณ</h1>
              <p>มาพักเติมพลังกันสัก 5 นาทีนะ</p>
            </div>

            <div className="recommend glass">
              <Cat />
              <p>
                <b>มินต์แนะนำ</b>
                {recommendationText}
              </p>
            </div>

            <div className="activity-grid">
              {(Object.keys(activities) as Activity[]).map((key) => {
                const item = activities[key];

                return (
                  <button
                    key={key}
                    className={`activity-card ${key} ${recommendation === key ? "recommended" : ""}`}
                    onClick={() => startBreak(key)}
                  >
                    {recommendation === key && (
                      <span className="recommend-badge">มินต์แนะนำ</span>
                    )}

                    <div className="activity-art">
                      <span>{item.icon}</span>
                      <Worker fatigue={fatigue} activity={key} />
                    </div>

                    <div className="activity-copy">
                      <span className="activity-icon">{item.icon}</span>
                      <h2>{item.name}</h2>
                      <small>{item.english}</small>
                      <p>{item.description}</p>
                      <i>เลือกกิจกรรมนี้ →</i>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="selection-note">
              ทุกกิจกรรมช่วยให้คุณกลับมาสดชื่นขึ้น เลือกแบบที่รู้สึกสบายที่สุดได้เลย
            </p>
          </section>
        )}

        {screen === "break" && (
          <section className="break-screen screen-enter">
            <header className="simple-header transparent">
              <div className="brand-mini">
                <span className="mini-cat">⌃</span>
                <b>ONE MORE MINUTE</b>
              </div>
              <div className="header-meta">
                <TimeIndicator date={localDate} period={timePeriod} />
                <span className="step-pill">กำลังพัก · {demo ? "120×" : "1×"}</span>
              </div>
            </header>

            <div className="break-character">
              <Worker fatigue={Math.max(10, fatigue - 15)} activity={selected} />
            </div>

            <div className="break-panel glass">
              <span className="eyebrow">
                {breakDone ? "พักครบแล้ว" : activities[selected].english}
              </span>
              <h1>{breakDone ? "พร้อมกลับไปลุยต่อไหม?" : activities[selected].name}</h1>
              <p>
                {breakDone
                  ? "คุณให้เวลากับตัวเองได้ดีมาก พลังงานกำลังกลับมาแล้วนะ"
                  : selected === "eyes"
                    ? "มองออกไปไกล ๆ ปล่อยสายตาให้สบาย ไม่ต้องเพ่งนะ"
                    : selected === "stretch"
                      ? "ค่อย ๆ ยืดแขนและหัวไหล่ หายใจตามสบาย ไม่ต้องฝืน"
                      : "จิบน้ำช้า ๆ แล้วหายใจเข้าลึก ๆ ให้ท้องขยาย"}
              </p>

              <div className="countdown">{formatTime(breakRemaining)}</div>
              <div className="progress">
                <i style={{ width: `${((300 - breakRemaining) / 300) * 100}%` }} />
              </div>
              <div className="break-meta">
                <span>เริ่มพัก</span>
                <b>{breakDone ? "ครบเวลาแล้ว" : `เหลืออีก ${formatTime(breakRemaining)}`}</b>
              </div>

              <div className="break-cat">
                <Cat />
                <span>
                  “{breakDone ? "เก่งมาก! กลับไปอย่างสดใสกัน" : "ดีมากเลย ค่อย ๆ พักนะ ไม่ต้องรีบ"}”
                </span>
              </div>

              {breakDone ? (
                <button className="primary wide" onClick={finishBreak}>
                  ลุยต่อ →
                </button>
              ) : (
                <button className="text-button" onClick={() => setBreakRemaining(0)}>
                  ข้ามเวลาพัก
                </button>
              )}
            </div>
          </section>
        )}

        {screen === "summary" && (
          <section className="summary screen-enter">
            <header className="simple-header">
              <div className="brand-mini">
                <span className="mini-cat">⌃</span>
                <b>ONE MORE MINUTE</b>
              </div>
              <div className="header-meta">
                <TimeIndicator date={localDate} period={timePeriod} />
                <span className="step-pill">สรุปรอบการทำงาน</span>
              </div>
            </header>

            <div className="summary-wrap">
              <div className="summary-heading">
                <span className="eyebrow">SESSION COMPLETE</span>
                <h1>วันนี้คุณทำได้ดีมาก!</h1>
                <p>ทุกนาทีที่ตั้งใจ และทุกช่วงพัก ล้วนเป็นส่วนหนึ่งของวันที่ดี</p>
              </div>

              <div className="summary-grid">
                <div className="summary-main glass">
                  <div className="hero-stat">
                    <small>เวลาทั้งหมดในรอบนี้</small>
                    <strong>{formatTime(workTime + restTime)}</strong>
                    <span>ทำงาน {formatTime(workTime)} · พัก {formatTime(restTime)}</span>
                  </div>

                  <div className="timeline">
                    <div
                      className="work-segment"
                      style={{
                        width: `${Math.max(12, (workTime / Math.max(1, workTime + restTime)) * 100)}%`,
                      }}
                    />
                    <div className="rest-segment" />
                  </div>

                  <div className="stat-cards">
                    <div>
                      <span className="stat-icon purple">✓</span>
                      <small>พักสำเร็จ</small>
                      <b>{breaks} ครั้ง</b>
                    </div>
                    <div>
                      <span className="stat-icon coral">↗</span>
                      <small>ข้ามช่วงพัก</small>
                      <b>{skips} ครั้ง</b>
                    </div>
                    <div>
                      <span className="stat-icon pink">◉</span>
                      <small>กิจกรรมที่เลือกบ่อย</small>
                      <b>{mostActivity}</b>
                    </div>
                  </div>

                  <div className="final-bars">
                    <StatusBar label="พลังงานเมื่อจบรอบ" value={energy} type="energy" />
                    <StatusBar label="ความล้าเมื่อจบรอบ" value={fatigue} type="fatigue" />
                  </div>
                </div>

                <aside className="summary-ai glass">
                  <div className="summary-cat">
                    <Cat large />
                  </div>
                  <span className="eyebrow">ข้อความจากมินต์</span>
                  <blockquote>“{summaryText}”</blockquote>
                  <div className="tiny-tip">
                    <span>✦</span>
                    <p>
                      <b>สำหรับรอบหน้า</b>
                      {skips > 0
                        ? "ลองพักทันทีเมื่อมินต์เตือนสักหนึ่งครั้ง"
                        : "รักษาจังหวะทำงานและพักแบบนี้ต่อไปนะ"}
                    </p>
                  </div>
                </aside>
              </div>

              <div className="summary-actions">
                <button className="primary big" onClick={() => resetSession("work")}>
                  <Icon name="play" /> เริ่มรอบใหม่
                </button>
                <button className="ghost big" onClick={() => resetSession("cover")}>
                  กลับหน้าหลัก
                </button>
              </div>
            </div>
          </section>
        )}

        {(tutorial || settings) && (
          <div
            className="modal-backdrop topmost"
            onMouseDown={() => {
              setTutorial(false);
              setSettings(false);
            }}
          >
            <div
              className="info-modal glass"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <button
                className="close"
                onClick={() => {
                  setTutorial(false);
                  setSettings(false);
                }}
              >
                ×
              </button>

              {tutorial ? (
                <>
                  <span className="eyebrow">วิธีเล่น</span>
                  <h2>ทำงานไปพร้อมกับมินต์</h2>
                  <ol>
                    <li>
                      <b>เริ่มโฟกัส</b>
                      <span>นาฬิกาจะนับเวลาทำงานสะสมโดยไม่รีเซ็ต</span>
                    </li>
                    <li>
                      <b>ฟังเสียงร่างกาย</b>
                      <span>มินต์จะชวนพักทุก 20 นาที</span>
                    </li>
                    <li>
                      <b>เติมพลัง 5 นาที</b>
                      <span>เลือกพักสายตา ยืดเส้น หรือดื่มน้ำ</span>
                    </li>
                  </ol>
                  <p className="tip">
                    โหมดเดโม 120× เพื่อทดลองระบบได้รวดเร็ว
                  </p>
                  <button className="primary wide" onClick={() => setTutorial(false)}>
                    เข้าใจแล้ว
                  </button>
                </>
              ) : (
                <>
                  <span className="eyebrow">ตั้งค่า</span>
                  <h2>ปรับประสบการณ์ของคุณ</h2>
                  <div className="setting-row">
                    <div>
                      <b>เสียงบรรยากาศ</b>
                      <small>เสียงห้องทำงานแสนสบาย</small>
                    </div>
                    <button
                      className={`switch ${sound ? "on" : ""}`}
                      onClick={() => setSound(!sound)}
                    >
                      <i />
                    </button>
                  </div>
                  <div className="setting-row">
                    <div>
                      <b>ความเร็วเดโม</b>
                      <small>1 วินาที เท่ากับ 2 นาทีในเกม</small>
                    </div>
                    <button
                      className={`switch ${demo ? "on" : ""}`}
                      onClick={() => setDemo(!demo)}
                    >
                      <i />
                    </button>
                  </div>
                  <button className="primary wide" onClick={() => setSettings(false)}>
                    บันทึกการตั้งค่า
                  </button>
                </>
              )}
            </div>
          </div>
        )}
    </div>
    </div>
    </main>
  );
}

export default App;
