const express = require("express");
const router = express.Router();
const { Redis } = require("@upstash/redis");

const Player = require("../models/Player");
const GameScore = require("../models/GameScore");

// Initialize Upstash Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

console.log("Upstash Redis client initialized");

/**
 * Get global leaderboard
 * GET /api/leaderboard/global
 */
router.get("/global", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const gameMode = req.query.gameMode || "normal";

    // Check Redis cache first
    const cacheKey = `leaderboard:global:${gameMode}`;
    const cachedResult = await redis.get(cacheKey);

    if (cachedResult) {
      console.log(`Cache hit for ${cacheKey}`);
      return res.json(JSON.parse(cachedResult));
    }

    console.log(`Cache miss for ${cacheKey}, querying database`);

    // Get top scores by game mode
    let matchQuery = { validated: true };
    if (gameMode !== "all") {
      matchQuery.gameMode = gameMode;
    }

    // Optimized single aggregation pipeline with $lookup to join player data
    const leaderboardResults = await GameScore.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$player",
          highScore: { $max: "$score" },
          lastPlayed: { $max: "$createdAt" },
          totalGames: { $sum: 1 },
          totalAliensKilled: { $sum: "$aliensKilled" },
        },
      },
      { $sort: { highScore: -1, lastPlayed: -1 } },
      { $limit: limit },
      {
        $lookup: {
          from: "players", // MongoDB collection name (lowercase pluralized)
          localField: "_id",
          foreignField: "address",
          as: "playerData",
        },
      },
      {
        $unwind: {
          path: "$playerData",
          preserveNullAndEmptyArrays: true, // Keep records even if no player data found
        },
      },
      {
        $project: {
          _id: 0,
          address: "$_id",
          highScore: 1,
          lastPlayed: 1,
          totalGames: 1,
          totalAliensKilled: 1,
          twitterHandle: {
            $ifNull: ["$playerData.twitterHandle", null],
          },
          twitterVerified: {
            $ifNull: ["$playerData.twitterVerified", false],
          },
        },
      },
    ]);

    // Add rank to each player
    const leaderboard = leaderboardResults.map((player, index) => ({
      ...player,
      rank: index + 1,
    }));

    const response = {
      leaderboard,
      gameMode,
      count: leaderboard.length,
      lastUpdated: new Date(),
    };

    // Cache the result in Redis with 60-second expiration
    await redis.set(cacheKey, JSON.stringify(response), { ex: 60 });
    console.log(`Cached result for ${cacheKey} with 60s TTL`);

    res.json(response);
  } catch (error) {
    console.error("Leaderboard error details:", {
      message: error.message,
      stack: error.stack,
      gameMode: req.query.gameMode,
      limit: req.query.limit,
    });
    res.status(500).json({
      error: "Failed to get leaderboard",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

/**
 * Get level-specific leaderboard
 * GET /api/leaderboard/level/:level
 */
router.get("/level/:level", async (req, res) => {
  try {
    const level = parseInt(req.params.level);
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);

    if (level < 1 || level > 10) {
      return res.status(400).json({ error: "Invalid level" });
    }

    const levelScores = await GameScore.aggregate([
      { $match: { level: level, validated: true } },
      {
        $group: {
          _id: "$player",
          bestScore: { $max: "$score" },
          bestTime: { $min: "$playTime" },
          attempts: { $sum: 1 },
          lastPlayed: { $max: "$createdAt" },
        },
      },
      { $sort: { bestScore: -1, bestTime: 1 } },
      { $limit: limit },
      {
        $project: {
          address: "$_id",
          bestScore: 1,
          bestTime: 1,
          attempts: 1,
          lastPlayed: 1,
        },
      },
    ]);

    const leaderboard = levelScores.map((player, index) => ({
      ...player,
      rank: index + 1,
    }));

    res.json({
      leaderboard,
      level,
      count: leaderboard.length,
    });
  } catch (error) {
    console.error("Level leaderboard error:", error);
    res.status(500).json({ error: "Failed to get level leaderboard" });
  }
});

/**
 * Get player's rank
 * GET /api/leaderboard/rank/:address
 */
router.get("/rank/:address", async (req, res) => {
  try {
    const { address } = req.params;
    const gameMode = req.query.gameMode || "normal";

    const player = await Player.findOne({ address: address.toLowerCase() });
    if (!player) {
      return res.status(404).json({ error: "Player not found" });
    }

    // Get player's highest score from GameScore collection
    let matchQuery = { player: address.toLowerCase(), validated: true };
    if (gameMode !== "all") {
      matchQuery.gameMode = gameMode;
    }

    const playerHighScore = await GameScore.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: "$player",
          highScore: { $max: "$score" },
        },
      },
    ]);

    const currentPlayerScore = playerHighScore[0]?.highScore || 0;

    // Count players with higher scores
    let globalMatchQuery = { validated: true };
    if (gameMode !== "all") {
      globalMatchQuery.gameMode = gameMode;
    }

    const playersAbove = await GameScore.aggregate([
      { $match: globalMatchQuery },
      {
        $group: {
          _id: "$player",
          highScore: { $max: "$score" },
        },
      },
      {
        $match: {
          highScore: { $gt: currentPlayerScore },
        },
      },
      { $count: "count" },
    ]);

    const rank = (playersAbove[0]?.count || 0) + 1;

    // Get total number of players who have played
    const totalPlayersResult = await GameScore.aggregate([
      { $match: globalMatchQuery },
      {
        $group: {
          _id: "$player",
          highScore: { $max: "$score" },
        },
      },
      { $count: "count" },
    ]);

    const totalPlayers = totalPlayersResult[0]?.count || 0;

    res.json({
      address: address.toLowerCase(),
      rank,
      totalPlayers,
      highScore: currentPlayerScore,
      percentile:
        totalPlayers > 0
          ? Math.round((1 - (rank - 1) / totalPlayers) * 100)
          : 0,
    });
  } catch (error) {
    console.error("Rank error:", error);
    res.status(500).json({ error: "Failed to get player rank" });
  }
});

/**
 * Get weekly leaderboard
 * GET /api/leaderboard/weekly
 */
router.get("/weekly", async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const weeklyScores = await GameScore.aggregate([
      {
        $match: {
          createdAt: { $gte: weekAgo },
          validated: true,
        },
      },
      {
        $group: {
          _id: "$player",
          bestScore: { $max: "$score" },
          totalScore: { $sum: "$score" },
          gamesPlayed: { $sum: 1 },
          aliensKilled: { $sum: "$aliensKilled" },
          lastPlayed: { $max: "$createdAt" },
        },
      },
      { $sort: { bestScore: -1, totalScore: -1 } },
      { $limit: limit },
      {
        $project: {
          address: "$_id",
          bestScore: 1,
          totalScore: 1,
          gamesPlayed: 1,
          aliensKilled: 1,
          lastPlayed: 1,
        },
      },
    ]);

    const leaderboard = weeklyScores.map((player, index) => ({
      ...player,
      rank: index + 1,
    }));

    res.json({
      leaderboard,
      period: "weekly",
      startDate: weekAgo,
      endDate: new Date(),
      count: leaderboard.length,
    });
  } catch (error) {
    console.error("Weekly leaderboard error:", error);
    res.status(500).json({ error: "Failed to get weekly leaderboard" });
  }
});

module.exports = router;
