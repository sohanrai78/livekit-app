
import { useState } from "react";
import {
  LiveKitRoom,
  VideoConference,
} from "@livekit/components-react";

import "@livekit/components-styles";

const LIVEKIT_URL = "ws://localhost:7880";
const BACKEND_URL = "http://localhost:5000";

export default function App() {
  const [name, setName] = useState("");
  const [roomName, setRoomName] = useState("class-1");
  const [role, setRole] = useState("student");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleJoin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/get-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roomName: roomName.trim(),
          participantName: name.trim(),
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not get token");
      }

      setToken(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (token) {
    return (
      <div style={{ height: "100vh", width: "100vw" }}>
        <LiveKitRoom
          serverUrl={LIVEKIT_URL}
          token={token}
          connect={true}
          video={true}
          audio={true}
          data-lk-theme="default"
          style={{ height: "100%" }}
          onDisconnected={() => setToken("")}
        >
          <VideoConference />
        </LiveKitRoom>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleJoin} style={styles.card}>
        <h2>LiveKit Classroom</h2>

        <label>Your Name</label>
        <input
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          style={styles.input}
        />

        <label>Room Name</label>
        <input
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          required
          style={styles.input}
        />

        <label>Join As</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={styles.input}
        >
          <option value="host">Host (Teacher)</option>
          <option value="student">Student</option>
        </select>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Joining..." : "Join Room"}
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#111827",
    fontFamily: "Arial",
  },
  card: {
    background: "#1f2937",
    color: "white",
    padding: "30px",
    borderRadius: "12px",
    width: "320px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  input: {
    padding: "12px",
    borderRadius: "6px",
    border: "1px solid #374151",
  },
  button: {
    padding: "12px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};
