import React, { useEffect, useRef, useState } from "react";
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getDatabase, ref, set, update, onValue } from "firebase/database";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

// ---------------- FIREBASE CONFIG ----------------
const firebaseConfig = {
  apiKey: "AIzaSyAU7oW1V1_DTHO_sSRGPTRVyi8VwMjxU50",
  authDomain: "esp8266led-fabdc.firebaseapp.com",
  databaseURL: "https://esp8266led-fabdc-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "esp8266led-fabdc",
  storageBucket: "esp8266led-fabdc.firebasestorage.app",
  messagingSenderId: "606563626891",
  appId: "1:606563626891:web:c11e89330018ad149cc98e",
  measurementId: "G-XBBT8F3KRN"
};

// Put your Firebase Auth login here on your own system
const USER_EMAIL = "mxtanveer939@gmail.com";
const USER_PASSWORD = "Arhan2004@";

// ---------------- INIT ----------------
const app = initializeApp(firebaseConfig);
isSupported().then((yes) => {
  if (yes) getAnalytics(app);
}).catch(() => {});

const db = getDatabase(app);
const auth = getAuth(app);

function App() {
  const [direction, setDirection] = useState("-");
  const [pumpMode, setPumpModeState] = useState("-");
  const [pumpStatus, setPumpStatus] = useState("-");
  const [soilValue, setSoilValue] = useState("-");
  const [soilCondition, setSoilCondition] = useState("-");
  const [greenPercent, setGreenPercent] = useState("-");
  const [yellowPercent, setYellowPercent] = useState("-");
  const [health, setHealth] = useState("-");
  const [lastVoice, setLastVoice] = useState("-");
  const [timeValue, setTimeValue] = useState("-");
  const [firebaseMsg, setFirebaseMsg] = useState("Connecting to Firebase...");
  const [voiceText, setVoiceText] = useState("-");
  const [voiceAction, setVoiceAction] = useState("-");
  const [isListening, setIsListening] = useState(false);
  const [servoAngle, setServoAngle] = useState("-");

  const recognitionRef = useRef(null);

  async function loginFirebase() {
    try {
      await signInWithEmailAndPassword(auth, USER_EMAIL, USER_PASSWORD);
      setFirebaseMsg("Firebase login successful");
    } catch (error) {
      console.error("Firebase login error:", error);
      setFirebaseMsg("Firebase login failed");
    }
  }

  async function writeBotControl(data) {
    try {
      await update(ref(db, "bot_control"), {
        ...data,
        updated_at: new Date().toLocaleString()
      });
      setFirebaseMsg("Command sent successfully");
    } catch (error) {
      console.error(error);
      setFirebaseMsg("Failed to update Firebase");
    }
  }

  async function saveVoiceCommand(text, action) {
    try {
      await update(ref(db, "voice"), {
        last_command: text,
        last_action: action,
        updated_at: new Date().toLocaleString()
      });
    } catch (error) {
      console.error("Voice save error:", error);
    }
  }

  function normalizeText(text) {
    return text.toLowerCase().trim();
  }

  async function sendDirection(directionValue) {
    await writeBotControl({ direction: directionValue });
  }

  async function setPumpManual(mode) {
    await writeBotControl({ pump_manual: mode });
  }

  async function setServo(angle) {
    await writeBotControl({ servo_angle: angle });
  }

  async function processHindiCommand(command) {
    const text = normalizeText(command);
    setVoiceText(text);

    let action = "No matching command";

    if (
      text.includes("aage") ||
      text.includes("à¤†à¤—à¥‡") ||
      text.includes("seedha") ||
      text.includes("à¤¸à¥€à¤§à¤¾") ||
      text.includes("forward")
    ) {
      await writeBotControl({ direction: "forward" });
      action = "Forward";
    } else if (
      text.includes("peeche") ||
      text.includes("à¤ªà¥€à¤›à¥‡") ||
      text.includes("piche") ||
      text.includes("back")
    ) {
      await writeBotControl({ direction: "back" });
      action = "Back";
    } else if (
      text.includes("baaye") ||
      text.includes("baye") ||
      text.includes("à¤¬à¤¾à¤à¤‚") ||
      text.includes("à¤¬à¤¾à¤¯à¥‡à¤‚") ||
      text.includes("left")
    ) {
      await writeBotControl({ direction: "left" });
      action = "Left";
    } else if (
      text.includes("daaye") ||
      text.includes("daye") ||
      text.includes("à¤¦à¤¾à¤à¤‚") ||
      text.includes("à¤¦à¤¾à¤¯à¥‡à¤‚") ||
      text.includes("right")
    ) {
      await writeBotControl({ direction: "right" });
      action = "Right";
    } else if (
      text.includes("ruk") ||
      text.includes("ruko") ||
      text.includes("à¤°à¥à¤•") ||
      text.includes("à¤°à¥à¤•à¥‹") ||
      text.includes("stop")
    ) {
      await writeBotControl({ direction: "stop" });
      action = "Stop";
    } else if (
      text.includes("paani chalu") ||
      text.includes("pani chalu") ||
      text.includes("à¤ªà¤¾à¤¨à¥€ à¤šà¤¾à¤²à¥‚") ||
      text.includes("pump on")
    ) {
      await writeBotControl({ pump_manual: "on" });
      action = "Pump ON";
    } else if (
      text.includes("paani band") ||
      text.includes("pani band") ||
      text.includes("à¤ªà¤¾à¤¨à¥€ à¤¬à¤‚à¤¦") ||
      text.includes("pump off")
    ) {
      await writeBotControl({ pump_manual: "off" });
      action = "Pump OFF";
    } else if (
      text.includes("auto mode") ||
      text.includes("auto") ||
      text.includes("à¤‘à¤Ÿà¥‹") ||
      text.includes("à¤‘à¤Ÿà¥‹ à¤®à¥‹à¤¡")
    ) {
      await writeBotControl({ pump_manual: "auto" });
      action = "Pump AUTO";
    } else if (
      text.includes("servo left") ||
      text.includes("camera left")
    ) {
      await writeBotControl({ servo_angle: 0 });
      action = "Servo Left";
    } else if (
      text.includes("servo center") ||
      text.includes("servo centre") ||
      text.includes("camera center") ||
      text.includes("camera centre")
    ) {
      await writeBotControl({ servo_angle: 90 });
      action = "Servo Center";
    } else if (
      text.includes("servo right") ||
      text.includes("camera right")
    ) {
      await writeBotControl({ servo_angle: 180 });
      action = "Servo Right";
    }

    setVoiceAction(action);
    await saveVoiceCommand(text, action);
  }

  function startHindiVoice() {
    if (!recognitionRef.current) {
      alert("Use Google Chrome for voice recognition.");
      return;
    }

    if (isListening) return;

    try {
      recognitionRef.current.start();
    } catch (error) {
      console.error("Start voice error:", error);
    }
  }

  function stopHindiVoice() {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error("Stop voice error:", error);
      }
    }
  }

  useEffect(() => {
    async function initApp() {
      await loginFirebase();

      try {
        await set(ref(db, "bot_control"), {
          direction: "stop",
          pump_manual: "auto",
          servo_angle: 90,
          updated_at: new Date().toLocaleString()
        });
      } catch (error) {
        console.error("Default set error:", error);
      }

      onValue(
        ref(db, "/"),
        (snapshot) => {
          const data = snapshot.val() || {};
          const botControl = data.bot_control || {};
          const sensors = data.sensor_data || {};
          const plantHealth = data.plant_health || {};
          const voice = data.voice || {};

          setDirection(botControl.direction || "-");
          setPumpModeState(botControl.pump_manual || "-");
          setPumpStatus(sensors.pump_status || "-");
          setSoilValue(sensors.soil_moisture ?? "-");
          setSoilCondition(sensors.soil_condition || "-");
          setGreenPercent(plantHealth.green_percent ?? "-");
          setYellowPercent(plantHealth.yellow_percent ?? "-");
          setHealth(plantHealth.status || "-");
          setTimeValue(botControl.updated_at || "-");
          setLastVoice(voice.last_command || "-");
          setServoAngle(botControl.servo_angle ?? "-");

          if (auth.currentUser) {
            setFirebaseMsg("Connected to Firebase");
          }
        },
        (error) => {
          console.error(error);
          setFirebaseMsg("Firebase connection error");
        }
      );
    }

    initApp();

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = "hi-IN";
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.maxAlternatives = 3;

      recognition.onstart = () => {
        setIsListening(true);
        setFirebaseMsg("Hindi voice listening started");
      };

      recognition.onresult = async (event) => {
        const result = event.results[event.results.length - 1][0].transcript;
        await processHindiCommand(result);
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setFirebaseMsg(`Voice error: ${event.error}`);
      };

      recognition.onend = () => {
        setIsListening(false);
        setFirebaseMsg("Voice listening stopped");
      };

      recognitionRef.current = recognition;
    } else {
      setFirebaseMsg("Speech recognition not supported in this browser");
    }
  }, []);

  const cardStyle = {
    background: "white",
    borderRadius: "18px",
    padding: "20px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.12)"
  };

  const buttonStyle = {
    border: "none",
    borderRadius: "12px",
    color: "white",
    fontSize: "18px",
    fontWeight: "bold",
    cursor: "pointer",
    minWidth: "120px",
    height: "56px",
    padding: "0 18px"
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #d8f3dc, #b7e4c7)",
        padding: "20px",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "0 auto" }}>
        <h1 style={{ color: "#1b5e20", textAlign: "center", marginBottom: "8px" }}>
          AGRI BOT CONTROL
        </h1>
        <p style={{ textAlign: "center", color: "#444", marginBottom: "20px" }}>
          Smart agriculture dashboard with movement, pump, servo and Hindi voice
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: "20px",
            alignItems: "start"
          }}
        >
          <div style={{ display: "grid", gap: "20px" }}>
            <div style={cardStyle}>
              <h3 style={{ textAlign: "center", color: "#1b5e20", marginBottom: "16px" }}>
                Movement
              </h3>

              <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
                <button
                  style={{ ...buttonStyle, background: "#2e7d32" }}
                  onClick={() => sendDirection("forward")}
                >
                  Forward
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "center", gap: "14px", marginBottom: "14px" }}>
                <button
                  style={{ ...buttonStyle, background: "#1565c0" }}
                  onClick={() => sendDirection("left")}
                >
                  Left
                </button>
                <button
                  style={{ ...buttonStyle, background: "#c62828" }}
                  onClick={() => sendDirection("stop")}
                >
                  Stop
                </button>
                <button
                  style={{ ...buttonStyle, background: "#1565c0" }}
                  onClick={() => sendDirection("right")}
                >
                  Right
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "center" }}>
                <button
                  style={{ ...buttonStyle, background: "#2e7d32" }}
                  onClick={() => sendDirection("back")}
                >
                  Back
                </button>
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ textAlign: "center", color: "#1b5e20", marginBottom: "16px" }}>
                Pump
              </h3>
              <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
                <button
                  style={{ ...buttonStyle, background: "#00897b" }}
                  onClick={() => setPumpManual("on")}
                >
                  Pump ON
                </button>
                <button
                  style={{ ...buttonStyle, background: "#ef6c00" }}
                  onClick={() => setPumpManual("off")}
                >
                  Pump OFF
                </button>
                <button
                  style={{ ...buttonStyle, background: "#6a1b9a" }}
                  onClick={() => setPumpManual("auto")}
                >
                  Auto
                </button>
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ textAlign: "center", color: "#1b5e20", marginBottom: "16px" }}>
                Servo Control
              </h3>
              <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
                <button
                  style={{ ...buttonStyle, background: "#5e35b1" }}
                  onClick={() => setServo(0)}
                >
                  Servo Left
                </button>
                <button
                  style={{ ...buttonStyle, background: "#7b1fa2" }}
                  onClick={() => setServo(90)}
                >
                  Servo Center
                </button>
                <button
                  style={{ ...buttonStyle, background: "#4527a0" }}
                  onClick={() => setServo(180)}
                >
                  Servo Right
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: "20px" }}>
            <div style={cardStyle}>
              <h3 style={{ textAlign: "center", color: "#1b5e20", marginBottom: "16px" }}>
                Hindi Voice
              </h3>

              <div
                style={{
                  background: "#f7f7f7",
                  padding: "12px",
                  borderRadius: "12px",
                  marginBottom: "14px",
                  textAlign: "left"
                }}
              >
                <p style={{ margin: "8px 0" }}><strong>Recognized:</strong> {voiceText}</p>
                <p style={{ margin: "8px 0" }}><strong>Action:</strong> {voiceAction}</p>
                <p style={{ margin: "8px 0" }}><strong>Status:</strong> {isListening ? "Listening..." : "Stopped"}</p>
              </div>

              <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
                <button
                  style={{ ...buttonStyle, background: "#7b1fa2" }}
                  onClick={startHindiVoice}
                  disabled={isListening}
                >
                  ðŸŽ¤ Start Voice
                </button>
                <button
                  style={{ ...buttonStyle, background: "#5d4037" }}
                  onClick={stopHindiVoice}
                  disabled={!isListening}
                >
                  Stop Voice
                </button>
              </div>
            </div>

            <div style={{ ...cardStyle, textAlign: "left" }}>
              <h3 style={{ textAlign: "center", color: "#1b5e20", marginBottom: "16px" }}>
                Live Status
              </h3>
              <p style={{ margin: "8px 0" }}><strong>Direction:</strong> {direction}</p>
              <p style={{ margin: "8px 0" }}><strong>Pump Mode:</strong> {pumpMode}</p>
              <p style={{ margin: "8px 0" }}><strong>Pump Status:</strong> {pumpStatus}</p>
              <p style={{ margin: "8px 0" }}><strong>Soil Moisture:</strong> {soilValue}</p>
              <p style={{ margin: "8px 0" }}><strong>Soil Condition:</strong> {soilCondition}</p>
              <p style={{ margin: "8px 0" }}><strong>Green %:</strong> {greenPercent}</p>
              <p style={{ margin: "8px 0" }}><strong>Yellow %:</strong> {yellowPercent}</p>
              <p style={{ margin: "8px 0" }}><strong>Plant Health:</strong> {health}</p>
              <p style={{ margin: "8px 0" }}><strong>Servo Angle:</strong> {servoAngle}</p>
              <p style={{ margin: "8px 0" }}><strong>Last Voice Command:</strong> {lastVoice}</p>
              <p style={{ margin: "8px 0" }}><strong>Last Update:</strong> {timeValue}</p>
              <p style={{ margin: "12px 0 0 0", color: "#555", fontWeight: "bold" }}>
                {firebaseMsg}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;