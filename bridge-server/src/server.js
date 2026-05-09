import express from 'express';
import { WebSocketServer } from 'ws';
import net from 'net';
import http from 'http';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config(); // Load the API key from the .env file

const app = express();
app.use(cors());
app.use(express.json()); // Allow server to read JSON bodies

const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const CPP_ENGINE_PORT = 8080;

// Initialize the AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const aiModel = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

// --- THE NEW AI ENDPOINT ---
app.post('/api/explain', async (req, res) => {
    try {
        const { code, memoryState } = req.body;
        
        const prompt = `
        You are ArchTutor, an AI designed to teach beginners C++ systems programming. 
        A student just wrote this code:
        \n\n${code}\n\n
        This resulted in the following simulated system memory state:
        \n\n${JSON.stringify(memoryState)}\n\n
        Explain exactly what happened in memory. If there are pointers, explain how they map to the addresses. 
        Keep it highly educational, encouraging, and under 4 sentences.
        `;

        const result = await aiModel.generateContent(prompt);
        const explanation = result.response.text();
        
        res.json({ explanation });
    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ error: "AI Tutor is currently thinking..." });
    }
});

// --- EXISTING WEBSOCKET LOGIC ---
wss.on('connection', (ws) => {
    console.log('[Bridge] Frontend connected.');

    ws.on('message', (message) => {
        const codePayload = message.toString();
        const client = new net.Socket();
        
        client.connect(CPP_ENGINE_PORT, '127.0.0.1', () => {
            client.write(codePayload);
        });

        client.on('data', (data) => {
            ws.send(data.toString());
            client.destroy(); 
        });

        client.on('error', (err) => {
            ws.send(JSON.stringify({ error: "C++ Engine offline" }));
        });
    });
});

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`[Bridge Server] Running on port ${PORT}`);
});