const express = require("express");
const { body, validationResult } = require("express-validator");
const router = express.Router();
const connectToDatabase = require("../lib/db");
const twitterVerificationService = require("../services/twitterVerificationService");
const web3Service = require("../services/web3Service");

const Player = require("../models/Player");

/**
 * Generate verification code for Twitter proof
 * POST /api/twitter/generate-code
 */
router.post(
  "/generate-code",
  [
    body("walletAddress")
      .isEthereumAddress()
      .withMessage("Invalid wallet address"),
  ],
  async (req, res) => {
    try {
      await connectToDatabase();

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { walletAddress } = req.body;

      // Check if player is already verified
      const player = await Player.findOne({
        address: walletAddress.toLowerCase(),
      });

      if (player && player.twitterVerified) {
        return res.status(400).json({
          error: "Twitter account already verified for this wallet",
        });
      }

      // Generate verification code
      const verificationCode =
        twitterVerificationService.generateVerificationCode(walletAddress);

      // Get pre-formatted tweet template
      const requiredTweet =
        twitterVerificationService.getTweetTemplate(verificationCode);
      const tweetUrl =
        twitterVerificationService.getShareableTweetUrl(verificationCode);

      res.json({
        success: true,
        verificationCode,
        requiredTweet,
        tweetUrl,
        instructions: {
          step1: `Click "Post Tweet" to open Twitter with the message pre-filled`,
          step2: `Post the tweet on X/Twitter (must include @rise_chain)`,
          step3: "Copy the tweet URL and submit it below for verification",
          step4: "You'll receive 1 SD token upon successful verification! 🎉",
          expiresIn: "30 minutes",
          note: "Make sure to include the verification code in your tweet",
        },
        requirements: {
          mustInclude: [
            "Verification code",
            "@rise_chain mention",
            "Space Defender reference",
          ],
          optional: [
            "@chainalphaai mention (bonus)",
            "Game URL",
            "Hashtags: #RiseChain #SpaceDefender #Web3Gaming",
          ],
        },
      });
    } catch (error) {
      console.error("Generate code error:", error);
      res.status(500).json({ error: "Failed to generate verification code" });
    }
  }
);

/**
 * Verify Twitter tweet and reward SD
 * POST /api/twitter/verify
 */
router.post(
  "/verify",
  [
    body("walletAddress")
      .isEthereumAddress()
      .withMessage("Invalid wallet address"),
    body("tweetUrl").isURL().withMessage("Invalid tweet URL"),
    body("twitterHandle")
      .isString()
      .isLength({ min: 1, max: 50 })
      .withMessage("Invalid Twitter handle"),
  ],
  async (req, res) => {
    try {
      await connectToDatabase();

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { walletAddress, tweetUrl, twitterHandle } = req.body;

      // Check if player is already verified
      const player = await Player.findOne({
        address: walletAddress.toLowerCase(),
      });

      if (player && player.twitterVerified) {
        return res.status(400).json({
          error: "Twitter account already verified for this wallet",
        });
      }

      // Get verification code
      const verificationCode =
        twitterVerificationService.getVerificationCode(walletAddress);
      if (!verificationCode) {
        return res.status(400).json({
          error:
            "No active verification code found. Please generate a new one.",
        });
      }

      // Verify the tweet
      const verificationResult =
        await twitterVerificationService.verifyTweetByUrl(
          tweetUrl,
          verificationCode
        );

      if (!verificationResult.success) {
        return res.status(400).json({
          error: verificationResult.error || "Tweet verification failed",
        });
      }

      // Mark verification code as used
      twitterVerificationService.markCodeAsUsed(walletAddress);

      // Update player in database
      const updateData = {
        twitterHandle: twitterHandle.replace("@", ""),
        twitterVerified: true,
        twitterVerifiedAt: new Date(),
        twitterVerificationTweetUrl: tweetUrl,
      };

      const updatedPlayer = await Player.findOneAndUpdate(
        { address: walletAddress.toLowerCase() },
        { $set: updateData, $inc: { ssdEarned: 1 } }, // Add 1 SD to earned amount
        { new: true, upsert: true }
      );

      // Reward 1 SD token via blockchain
      let txHash = null;
      let blockchainRewardSuccess = false;

      try {
        if (web3Service.isEnabled) {
          // Call the contract's verifyTwitter function with 1 SD reward
          const rewardResult = await web3Service.verifyTwitter(
            walletAddress,
            updateData.twitterHandle
          );
          if (rewardResult.success) {
            txHash = rewardResult.txHash;
            blockchainRewardSuccess = true;
          }
        }
      } catch (error) {
        console.error("Blockchain reward failed:", error);
        // Continue even if blockchain reward fails
      }

      res.json({
        success: true,
        message:
          "Twitter verification successful! 1 SD token has been credited to your account.",
        player: {
          address: updatedPlayer.address,
          twitterHandle: updatedPlayer.twitterHandle,
          twitterVerified: updatedPlayer.twitterVerified,
          ssdEarned: updatedPlayer.ssdEarned,
        },
        reward: {
          amount: 1,
          currency: "SD",
          txHash: txHash,
          blockchainSuccess: blockchainRewardSuccess,
        },
        verification: {
          verifiedAt: updatedPlayer.twitterVerifiedAt,
          tweetUrl: tweetUrl,
        },
      });
    } catch (error) {
      console.error("Twitter verification error:", error);
      res.status(500).json({ error: "Failed to verify Twitter account" });
    }
  }
);

/**
 * Check verification status
 * GET /api/twitter/status/:walletAddress
 */
router.get("/status/:walletAddress", async (req, res) => {
  try {
    await connectToDatabase();

    const { walletAddress } = req.params;

    if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
      return res.status(400).json({ error: "Invalid wallet address format" });
    }

    const player = await Player.findOne({
      address: walletAddress.toLowerCase(),
    });

    if (!player) {
      return res.json({
        isVerified: false,
        twitterHandle: null,
        hasActiveCode: false,
      });
    }

    // Check if there's an active verification code
    const activeCode =
      twitterVerificationService.getVerificationCode(walletAddress);

    res.json({
      isVerified: player.twitterVerified || false,
      twitterHandle: player.twitterHandle || null,
      verifiedAt: player.twitterVerifiedAt || null,
      hasActiveCode: !!activeCode,
      activeCode: activeCode, // Only return for debugging, remove in production
    });
  } catch (error) {
    console.error("Twitter status check error:", error);
    res.status(500).json({ error: "Failed to check Twitter status" });
  }
});

/**
 * Get verification instructions
 * GET /api/twitter/instructions
 */
router.get("/instructions", (req, res) => {
  res.json({
    process: "Twitter/X Verification for SD Rewards",
    description: "Verify your Twitter/X account and earn 1 SD token! 🎉",
    chain: "Rise Blockchain",
    steps: [
      {
        step: 1,
        title: "Generate Verification Code",
        description:
          "Click 'Generate Code' to get your unique verification code",
        action: "Connect wallet and generate code",
      },
      {
        step: 2,
        title: "Post Tweet on X/Twitter",
        description: `Click "Post Tweet" button to open Twitter/X with pre-filled message mentioning ${twitterVerificationService.YOUR_TWITTER_HANDLE}`,
        action: "Post the tweet with your verification code",
        important:
          "Must include @rise_chain mention and your verification code",
      },
      {
        step: 3,
        title: "Submit Tweet URL",
        description:
          "Copy your tweet URL and paste it in the verification form",
        action: "Submit tweet URL for automated verification",
      },
      {
        step: 4,
        title: "Receive Reward",
        description:
          "Get 1 SD token instantly credited to your wallet upon successful verification",
        reward: "1 SD Token on Rise Chain",
      },
    ],
    requirements: {
      required: [
        {
          item: "Verification Code",
          description: "Your unique code generated in step 1",
        },
        {
          item: "@rise_chain mention",
          description: "Must tag Rise Chain official account",
        },
        {
          item: "Space Defender reference",
          description: twitterVerificationService.REQUIRED_PHRASE,
        },
      ],
      optional: [
        {
          item: "@chainalphaai mention",
          description: "Additional mention helps with verification",
        },
        {
          item: "Game URL",
          description: twitterVerificationService.GAME_URL,
        },
        {
          item: "Hashtags",
          description: twitterVerificationService.HASHTAGS,
        },
      ],
    },
    rewards: {
      amount: "1 SD Token",
      blockchain: "Rise Testnet",
      claimTime: "Instant upon verification",
    },
    expiresIn: "30 minutes",
    note: "Each wallet can only verify once. Make sure to include all required elements!",
  });
});

module.exports = router;
