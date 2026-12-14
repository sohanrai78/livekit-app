const express = require('express');
const cors = require('cors');
const path = require('path');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
const PORT = 5000;

// Yeh dono keys livekit.yaml se match honi chahiye
const LIVEKIT_API_KEY = 'devkey';
const LIVEKIT_API_SECRET = 'my_super_secret_livekit_key_12345678';

app.use(cors());
app.use(express.json());

// 1. Backend ke "public" folder se React website dikhao
const publicFolder = path.join(__dirname, 'public');
app.use(express.static(publicFolder));

// 2. Token banane wala API (same as before)
app.post('/get-token', async (req, res) => {
  try {
    const { roomName, participantName, role } = req.body;

    if (!roomName || !participantName) {
      return res.status(400).json({ error: 'roomName and participantName are required' });
    }

    const userRole = role === 'host' ? 'host' : 'student';

    const token = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
      identity: participantName,
      name: `${participantName} (${userRole})`,
      metadata: JSON.stringify({ role: userRole }),
    });

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      roomAdmin: userRole === 'host',
    });

    const jwt = await token.toJwt();
    res.json({ token: jwt });
  } catch (error) {
    console.error('Error creating token:', error);
    res.status(500).json({ error: 'Failed to generate token' });
  }
});

// 3. Kisi bhi page par React ki index.html dikhao
app.use((req, res) => {
  res.sendFile(path.join(publicFolder, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});