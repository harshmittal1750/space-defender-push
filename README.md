# 🚀 Space Defender 🚀

**Relive the golden age of arcade shooters, rebuilt for the blockchain\!** Space Defender is a high-octane, nostalgic 2D space shooter where classic gameplay meets a modern Play-to-Earn economy. Blast through endless alien hordes, defeat epic bosses, and etch your high score onto the blockchain forever.

**[🎮 PLAY THE GAME NOW\!](http://push.spacedefender.xyz/)** | **[View Smart Contract](https://donut.push.network/address/0x064c3e0a900743D9Ac87c778d2f6d3d5819D4f23)**

---

## 💥 Two Modes, Endless Action

We offer two distinct gameplay experiences to satisfy both casual players and hardcore veterans.

### 🌌 Classic Campaign

Battle through 10 progressively challenging levels. Each stage introduces new enemy types, faster waves, and unique cosmic backdrops. Can you conquer the final, insane-difficulty level and defeat the alien commander?

### ♾️ Infinite Gauntlet (NEW\!)

The true test of a defender\! Face off against **endless, procedurally generated waves of aliens**. The difficulty ramps up infinitely, spawning multiple enemy types and **epic bosses** at random intervals. Survive as long as you can, rack up an astronomical score, and prove you are the ultimate pilot in the galaxy.

## ✨ Core Features

| Gameplay Features 🕹️            | Web3 & P2E Features 💰      | Technical Excellence 🛠️         |
| :------------------------------ | :-------------------------- | :------------------------------ |
| **Dual Game Modes**             | **Play-to-Earn Economy**    | **Silky-Smooth 60 FPS**         |
| **9+ Unique Alien Types**       | **On-Chain Leaderboards**   | **Responsive Mobile & Desktop** |
| **Epic Boss Battles**           | **$SD Token Rewards**       | **Advanced Particle & VFX**     |
| **6 Advanced Weapon Systems**   | **In-Game Power-Up Shop**   | **Optimized Collision Engine**  |
| **Cinematic Level Transitions** | **NFT Achievements (Soon)** | **Vanilla JS - No Bloat**       |
| **Dynamic Achievement System**  | **Built-in Faucet Access**  | **Secure Backend & Anti-Cheat** |

---

## 💰 The $SD Token Economy

**Your skill is your asset.** In Space Defender, every alien you destroy and every achievement you unlock has real value.

### How to Earn $SD Tokens

- **Kill Rewards**: Earn **0.01 $SD** for every alien ship you vaporize.
- **Social Bonus**: Verify your Twitter account for a **50 $SD** bonus drop.
- **Achievement Hunter**: Complete in-game milestones for bonus $SD rewards.

### In-Game Power-Up Shop

Spend your earned $SD to gain a tactical advantage on the battlefield.

| Power-Up                   | Duration               | Cost       |
| :------------------------- | :--------------------- | :--------- |
| 🚀 **2x Score Multiplier** | 30 minutes             | **15 $SD** |
| ⚡ **Rapid Fire Mode**     | 1 hour                 | **10 $SD** |
| 🛡️ **Energy Shield**       | 45 minutes             | **12 $SD** |
| 🔫 **Multi-Shot Cannon**   | 30 minutes             | **8 $SD**  |
| ❤️ **Extra Life**          | Permanent (until used) | **25 $SD** |

---

## 🎯 How to Play

The mission is simple, but survival is not guaranteed.

### Controls

| Control      | Desktop                             | Mobile / Touch                 |
| :----------- | :---------------------------------- | :----------------------------- |
| **Movement** | `WASD` or `Arrow Keys`              | Virtual Joystick (bottom-left) |
| **Shoot**    | `SPACE` or `J` (Hold for auto-fire) | Fire Button (bottom-right)     |
| **Pause**    | `ESC` or Pause Button               | Pause Button (top-right)       |

### Objectives

1.  **SURVIVE**: You have one life. One hit and it's game over. Avoid all enemy ships and projectiles.
2.  **DESTROY**: Annihilate aliens to earn points and $SD tokens.
3.  **POWER-UP**: Collect weapon drops to unleash devastating special attacks.
4.  **CLIMB**: Get the highest score possible and dominate the on-chain leaderboard.

---

## 🚀 Quick Start & Setup

Get into the action in under 60 seconds.

1.  **Visit the game URL**: `http://push.spacedefender.xyz/`
2.  **Connect Wallet**: Click "Connect" and approve the connection in MetaMask.
3.  **Switch Network**: The game will automatically prompt you to switch to the **Push Testnet**.
4.  **Get Tokens (Optional)**: Use the in-game **"🚰 Get Test Tokens"** button for easy access to the faucet.
5.  **PLAY\!**

\<details\>
\<summary\>\<strong\>Manual Push Testnet Configuration\</strong\>\</summary\>

- **Network Name**: Push Testnet
- **RPC URL**: `https://evm.rpc-testnet-donut-node1.push.org`
- **Chain ID**: `42101`
- **Currency Symbol**: PC
- **Block Explorer**: `https://donut.push.network`

\</details\>

---

## 📈 Vision & Future Roadmap

This is just the beginning. Our mission is to build a thriving, player-driven ecosystem.

- **Phase 1: Competitive Foundations**

  - **Tournament System**: Launch weekly and monthly tournaments with massive $SD prize pools.
  - **Seasonal Leaderboards**: Introduce seasons with exclusive rewards for top players.

- **Phase 2: Asset Ownership**

  - **NFT Achievements**: Mint your greatest achievements as ownable NFTs.
  - **NFT Spaceship Hangar**: Collect, trade, and battle with unique NFT starships that have special stats and abilities.

- **Phase 3: Community & Social**

  - **Guild System**: Form alliances, compete in guild-vs-guild wars, and share resources.
  - **P2P Asset Marketplace**: A dedicated place to trade your NFT ships and achievements.

- **Phase 4: DeFi Integration**

  - **Liquidity Mining**: Provide liquidity for the $SD token on Euclid Swap to earn rewards.
  - **Staking Rewards**: Stake your $SD to earn a share of platform revenue.

---

## 🛠️ Technical Deep Dive

\<details\>
\<summary\>\<strong\>Click to view Technical Architecture & Project Structure\</strong\>\</summary\>

### Architecture

- **Frontend**: Built with **HTML5 Canvas** and pure **Vanilla JavaScript (ES6+)** for maximum performance and zero dependencies. The UI is crafted with CSS3 for a modern, responsive feel.
- **Web3 Integration**: A robust hybrid system using **Web3.js** and **Wagmi** ensures reliable wallet connections and smart contract interactions.
- **Game Engine**: A custom-built engine features an Entity Component System, optimized collision detection, advanced particle systems (for weapons, explosions, and transitions), and a dynamic audio manager.
- **Backend**: An **Express.js** server provides a RESTful API for features like anti-cheat verification, player statistics, and the Twitter verification system.
- **Blockchain**: Dual smart contracts are deployed on the **Push Testnet**—one for the full game logic and a minimal, gas-optimized contract for handling $SD rewards.

### Project Structure

```
space-defender-game/
├── index.html              # Main game page
├── styles/
│   └── main.css            # All game styles
├── js/
│   ├── config.js           # Game configuration (weapons, aliens, levels)
│   ├── web3Manager.js      # Web3 wallet & contract interaction
│   ├── entities.js         # Player, Alien, Bullet, and PowerUp classes
│   ├── gameEngine.js       # Core game loop, rendering, and logic
│   ├── main.js             # Main application controller
│   └── ...                 # Other managers and helpers
├── contracts/
│   └── SpaceDefender.sol   # Solidity smart contract for leaderboard and rewards
├── backend/                # Express.js backend server
└── assets/                 # Images, audio, and other game assets
```

\</details\>

---

## 🤝 Contributing & Contact

We welcome community contributions to make Space Defender even better\!

1.  Fork the repository.
2.  Create a new feature branch (`git checkout -b feature/AmazingNewFeature`).
3.  Commit your changes and test thoroughly.
4.  Submit a pull request for review.

<!-- end list -->

- **X/Twitter**: [@chainalphaai](https://x.com/chainalphaai)
- **Support**: [Join the Push Discord](https://discord.com/invite/pushchain)

_Built with ❤️ by [@chainalphaai](https://x.com/chainalphaai) for the Push Hackathon._
