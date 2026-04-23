import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HTTP_PORT = 3000;
const WS_PORT = 3001;

const app = express();
app.use(cors());

app.use(express.static(path.join(__dirname, '../client-dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client-dist/index.html'));
});

const server = app.listen(HTTP_PORT, () => {
  console.log(`[HTTP] Server running on http://localhost:${HTTP_PORT}`);
});

const wss = new WebSocketServer({ port: WS_PORT });

let strokeHistory = [];

wss.on('connection', (ws) => {
  console.log(`[WS] Client connected. Total: ${wss.clients.size}`);
  
  ws.send(JSON.stringify({ type: 'replay', data: { strokes: strokeHistory } }));
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log(`[WS] Received from MCP: ${data.type}`);

      if (data.type === 'draw_stroke') {
        strokeHistory.push(data.data);
      } else if (data.type === 'clear_canvas') {
        strokeHistory = [];
      } else if (data.type === 'undo_last') {
        strokeHistory.pop();
      }

      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
          console.log(`[WS] Broadcasting ${data.type} to ${wss.clients.size} clients`);
          client.send(JSON.stringify(data));
        }
      });
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  });
  
  ws.on('close', () => {
    console.log(`[WS] Client disconnected. Total: ${wss.clients.size}`);
  });
});

console.log(`[WS] WebSocket server running on ws://localhost:${WS_PORT}`);

export { wss, strokeHistory };