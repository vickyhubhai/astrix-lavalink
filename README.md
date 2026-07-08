<div align="center">
  <br />
  <h1>🚀 Astrix Lavalink</h1>
  <br />
  <p>The most advanced, production-grade, and resilient Lavalink Manager for Node.js.</p>
</div>

## ✨ Features

- **Built for Scale:** Supports thousands of concurrent players and multiple Lavalink nodes.
- **Auto Failover:** If a node crashes, all active players are seamlessly transferred to the healthiest available node without interrupting the music.
- **Intelligent Load Balancing:** Ships with `LowestPing`, `LeastPlayers`, and `RoundRobin` strategies. You can also write your own custom strategies.
- **Queue Recovery:** Automatically restores queues and playback state if the Lavalink node restarts.
- **Health Monitoring:** Actively monitors node CPU, memory, and frame deficits to automatically isolate unhealthy nodes.
- **100% TypeScript:** Built with strict typings for a flawless developer experience.
- **Zero Dependencies:** (Almost) — keeping the library incredibly fast and lightweight.

## 📦 Installation

```bash
npm install astrix-lavalink
```

> **Note:** Requires Node.js 18.x or higher.

## 🚀 Quick Start

Here is a basic example of setting up the manager and connecting a node:

```typescript
import { LavalinkManager, LowestPingStrategy } from 'astrix-lavalink';

// 1. Initialize the Manager
const manager = new LavalinkManager({
  clientId: 'YOUR_BOT_CLIENT_ID', // Replace with your Discord Bot ID
  nodes: [
    {
      identifier: 'Node-1',
      host: 'localhost',
      port: 2333,
      password: 'youshallnotpass',
      secure: false, // Set to true if using wss/https
      reconnect: true,
      retryAmount: 5,
      retryDelay: 3000
    }
  ]
});

// 2. Listen to events
manager.on('nodeConnect', (node) => {
  console.log(`Node ${node.options.identifier} is ready!`);
});

manager.on('nodeDisconnect', (node, code, reason) => {
  console.log(`Node ${node.options.identifier} disconnected.`);
});

manager.on('playerMove', (player, oldNode, newNode) => {
  console.log(`Player for guild ${player.guildId} moved from ${oldNode.options.identifier} to ${newNode.options.identifier}`);
});

// 3. Connect the Nodes
manager.connect();

// 4. Create a Player (Uses LowestPingStrategy by default)
const player = manager.createPlayer({
  guildId: '123456789012345678',
  voiceChannelId: '987654321098765432',
  textChannelId: '112233445566778899',
  volume: 100
});
```

## 🛠 Advanced Features

### Health Monitor & Auto Failover
The `HealthMonitor` actively checks node health every 30 seconds. If a node starts suffering from heavy frame deficit or drops offline, `LavalinkManager` will automatically execute a failover:
- It finds the next best healthy node.
- It reconnects the voice channel to the new node.
- It resumes the exact track and position from the queue.

To start the Health Monitor:
```typescript
import { HealthMonitor } from 'astrix-lavalink';

const monitor = new HealthMonitor(manager, {
  interval: 30000, // Check every 30 seconds
  maxDeficit: 1000 // Flag node as unhealthy if frame deficit exceeds this limit
});

monitor.start();
```

### Custom Load Balancing Strategies
You can write your own node selection logic by implementing the `NodeSelectionStrategy` interface:

```typescript
import { NodeSelectionStrategy, LavalinkManager, LavalinkNode } from 'astrix-lavalink';

export class CustomStrategy implements NodeSelectionStrategy {
  public selectNode(manager: LavalinkManager): LavalinkNode | null {
    // Write your custom logic here
    const nodes = Array.from(manager.nodes.values()).filter(n => n.connected);
    return nodes[0] || null;
  }
}

// Assign it to the manager
manager.strategy = new CustomStrategy();
```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!
Feel free to check out the issues page.

## 📝 License

This project is licensed under the **ISC License**.
