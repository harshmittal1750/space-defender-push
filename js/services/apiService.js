// API Service for Backend Communication
class APIService {
  constructor() {
    this.baseURL = CONFIG.API.BASE_URL || "http://localhost:3000/api";
    this.timeout = 10000; // 10 seconds
    
    // Debug logging
    console.log("🔧 APIService initialized");
    console.log("📍 Current origin:", window.location.origin);
    console.log("🌐 API Base URL:", this.baseURL);
    console.log("🔍 Is localhost:", window.location.origin.includes("localhost"));
  }

  /**
   * Make HTTP request with error handling
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    // Debug logging
    console.log(`🌐 API Request: ${options.method || 'GET'} ${url}`);
    
    const defaultOptions = {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: this.timeout,
      mode: 'cors', // Explicitly set CORS mode
      credentials: 'omit', // Don't send credentials for now
    };

    // Add player address to headers if available
    if (web3Manager && web3Manager.account) {
      defaultOptions.headers["X-Player-Address"] = web3Manager.account;
    }

    // Merge headers properly
    const finalOptions = { 
      ...defaultOptions, 
      ...options,
      headers: {
        ...defaultOptions.headers,
        ...(options.headers || {}),
      }
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      console.log(`📤 Request options:`, {
        url,
        method: finalOptions.method || 'GET',
        headers: finalOptions.headers,
      });

      const response = await fetch(url, {
        ...finalOptions,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log(`📥 Response status: ${response.status} ${response.statusText}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(`❌ API Error Response:`, errorData);
        throw new Error(
          errorData.error || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log(`✅ API Success:`, endpoint);
      return data;
    } catch (error) {
      if (error.name === "AbortError") {
        console.error(`⏱️ Request timeout for: ${url}`);
        throw new Error("Request timeout");
      }
      if (error.message.includes("CORS")) {
        console.error(`🚫 CORS Error for: ${url}`);
        console.error(`Make sure backend allows origin: ${window.location.origin}`);
      }
      console.error(`❌ API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  /**
   * Submit game score to backend
   */
  async submitScore(scoreData) {
    return await this.request("/game/submit-score", {
      method: "POST",
      body: JSON.stringify(scoreData),
    });
  }

  /**
   * Get global leaderboard
   */
  async getLeaderboard(gameMode = "normal", limit = 100) {
    return await this.request(
      `/leaderboard/global?gameMode=${gameMode}&limit=${limit}`
    );
  }

  /**
   * Get level-specific leaderboard
   */
  async getLevelLeaderboard(level, limit = 50) {
    return await this.request(`/leaderboard/level/${level}?limit=${limit}`);
  }

  /**
   * Get weekly leaderboard
   */
  async getWeeklyLeaderboard(limit = 50) {
    return await this.request(`/leaderboard/weekly?limit=${limit}`);
  }

  /**
   * Get player rank
   */
  async getPlayerRank(address, gameMode = "normal") {
    return await this.request(
      `/leaderboard/rank/${address}?gameMode=${gameMode}`
    );
  }

  /**
   * Get player statistics
   */
  async getPlayerStats(address) {
    return await this.request(`/player/${address}`);
  }

  /**
   * Get player's game history
   */
  async getPlayerHistory(address, options = {}) {
    const params = new URLSearchParams(options).toString();
    return await this.request(`/player/${address}/games?${params}`);
  }

  /**
   * Get all achievements
   */
  async getAchievements() {
    return await this.request("/achievements");
  }

  /**
   * Get player's achievements
   */
  async getPlayerAchievements(address) {
    return await this.request(`/achievements/player/${address}`);
  }

  /**
   * Get achievement leaderboard
   */
  async getAchievementLeaderboard(limit = 50) {
    return await this.request(`/achievements/leaderboard?limit=${limit}`);
  }

  /**
   * Get recent achievement unlocks
   */
  async getRecentAchievements(limit = 20) {
    return await this.request(`/achievements/recent?limit=${limit}`);
  }

  /**
   * Get game statistics
   */
  async getGameStats() {
    return await this.request("/game/stats");
  }

  /**
   * Compare two players
   */
  async comparePlayers(address1, address2) {
    return await this.request(`/player/compare/${address1}/${address2}`);
  }

  /**
   * Update player profile
   */
  async updatePlayerProfile(address, profileData) {
    return await this.request(`/player/${address}`, {
      method: "PUT",
      body: JSON.stringify(profileData),
    });
  }

  /**
   * Check API health
   */
  async healthCheck() {
    try {
      console.log("🏥 Performing health check...");
      const healthUrl = `${this.baseURL.replace("/api", "")}/health`;
      console.log("🏥 Health URL:", healthUrl);
      
      const response = await fetch(healthUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        mode: 'cors',
      });
      
      const data = await response.json();
      console.log("✅ Health check result:", data);
      return data;
    } catch (error) {
      console.error("❌ Health check failed:", error);
      return { status: "ERROR", error: error.message };
    }
  }

  /**
   * Test API connection
   */
  async testConnection() {
    console.log("🔍 Testing API connection...");
    console.log("📍 Origin:", window.location.origin);
    console.log("🌐 API Base URL:", this.baseURL);
    
    try {
      const health = await this.healthCheck();
      if (health.status === "OK") {
        console.log("✅ API connection successful!");
        return { success: true, health };
      } else {
        console.error("❌ API health check failed:", health);
        return { success: false, error: "Health check failed", health };
      }
    } catch (error) {
      console.error("❌ API connection test failed:", error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Generate game session ID
   */
  generateGameSession() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    const address = web3Manager?.account || "anonymous";

    return `${address.slice(0, 8)}-${timestamp}-${random}`;
  }

  /**
   * Get cached data with fallback
   */
  getCachedData(key, fallback = null) {
    try {
      const cached = localStorage.getItem(`api_cache_${key}`);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        // Cache for 5 minutes
        if (Date.now() - timestamp < 5 * 60 * 1000) {
          return data;
        }
      }
    } catch (error) {
      console.warn("Cache read error:", error);
    }
    return fallback;
  }

  /**
   * Set cached data
   */
  setCachedData(key, data) {
    try {
      localStorage.setItem(
        `api_cache_${key}`,
        JSON.stringify({
          data,
          timestamp: Date.now(),
        })
      );
    } catch (error) {
      console.warn("Cache write error:", error);
    }
  }

  /**
   * Get leaderboard with caching
   */
  async getLeaderboardCached(gameMode = "normal", limit = 100) {
    const cacheKey = `leaderboard_${gameMode}_${limit}`;
    const cached = this.getCachedData(cacheKey);

    if (cached) {
      return cached;
    }

    try {
      const data = await this.getLeaderboard(gameMode, limit);
      this.setCachedData(cacheKey, data);
      return data;
    } catch (error) {
      // Return cached data even if expired on error
      return (
        this.getCachedData(cacheKey) || {
          leaderboard: [],
          error: error.message,
        }
      );
    }
  }

  /**
   * Validate network connectivity
   */
  async validateConnection() {
    try {
      const health = await this.healthCheck();
      return health.status === "OK";
    } catch (error) {
      return false;
    }
  }

  /**
   * Batch multiple API calls
   */
  async batchRequests(requests) {
    try {
      const promises = requests.map(({ endpoint, options }) =>
        this.request(endpoint, options).catch((error) => ({
          error: error.message,
        }))
      );

      return await Promise.all(promises);
    } catch (error) {
      console.error("Batch request error:", error);
      throw error;
    }
  }
}

// Create global instance
const apiService = new APIService();

// Global debug function for testing API
window.testAPI = async function() {
  console.log("🧪 Testing API Connection...");
  console.log("=" .repeat(50));
  
  // Test 1: Check configuration
  console.log("📋 Configuration:");
  console.log("  - Origin:", window.location.origin);
  console.log("  - API Base URL:", apiService.baseURL);
  console.log("  - Is Localhost:", window.location.origin.includes("localhost"));
  console.log("");
  
  // Test 2: Health check
  console.log("🏥 Health Check:");
  try {
    const health = await apiService.healthCheck();
    console.log("  ✅ Health:", health);
  } catch (error) {
    console.error("  ❌ Health Check Failed:", error.message);
  }
  console.log("");
  
  // Test 3: Test player endpoint (if wallet connected)
  if (web3Manager && web3Manager.account) {
    console.log("👤 Player Data Test:");
    try {
      const playerData = await apiService.getPlayerStats(web3Manager.account);
      console.log("  ✅ Player Data:", playerData);
    } catch (error) {
      console.error("  ❌ Player Data Failed:", error.message);
    }
  } else {
    console.log("👤 Player Data Test: Skipped (wallet not connected)");
  }
  console.log("");
  
  // Test 4: Leaderboard
  console.log("🏆 Leaderboard Test:");
  try {
    const leaderboard = await apiService.getLeaderboard("normal", 5);
    console.log("  ✅ Leaderboard:", leaderboard);
  } catch (error) {
    console.error("  ❌ Leaderboard Failed:", error.message);
  }
  console.log("");
  
  console.log("=" .repeat(50));
  console.log("🧪 API Test Complete!");
};

console.log("💡 Tip: Run 'testAPI()' in console to test the API connection");
