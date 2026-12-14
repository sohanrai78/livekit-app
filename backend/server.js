
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { AccessToken } = require("livekit-server-sdk");

const app = express();
const PORT = process.env.PORT || 5000;

// LiveKit credentials from environment variables
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;

if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
  throw new Error("LiveKit credentials missing in .env file");
}

app.use(cors());
app.use(express.json());

// Serve React frontend
const publicFolder = path.join(__dirname, "public");
app.use(express.static(publicFolder));

// Test backend
app.get("/api/health", (req, res) => {
  res.json({
    status: "LiveKit token server is running!"
  });
});

// Generate access token
app.post("/get-token", async (req, res) => {
  try {
    const { roomName, participantName, role } = req.body;

    if (!roomName || !participantName) {
      return res.status(400).json({
        error: "roomName and participantName are required"
      });
    }

    const userRole = role === "host" ? "host" : "student";

    const token = new AccessToken(
      LIVEKIT_API_KEY,
      LIVEKIT_API_SECRET,
      {
        identity: participantName,
        name: `${participantName} (${userRole})`,
        metadata: JSON.stringify({ role: userRole })
      }
    );

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      roomAdmin: userRole === "host"
    });

    const jwt = await token.toJwt();

    res.json({ token });

  } catch (error) {
    console.error("Token error:", error);

    res.status(500).json({
      error: "Failed to generate token"
    });
  }
});

// React fallback
app.use((req, res) => {
  res.sendFile(path.join(publicFolder, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
