/**
 * Learning Tool AI - Session Management
 *
 * Robust AI session manager for Chrome's Prompt API (Gemini Nano)
 * Handles availability checking, session lifecycle, token monitoring,
 * streaming support, and comprehensive error handling.
 */

import { MAIN_SYSTEM_PROMPT, TOKEN_LIMITS, estimateTokens } from './prompts.js';

/**
 * AI availability states
 */
export const AI_STATUS = {
  AVAILABLE: 'available',
  DOWNLOADABLE: 'downloadable', // Model needs to be downloaded first
  DOWNLOADING: 'downloading',   // Model is currently downloading
  NOT_AVAILABLE: 'not_available',
  ERROR: 'error'
};

/**
 * AI Session Manager
 * Manages the lifecycle of AI sessions and provides utilities for content generation
 */
export class AISessionManager {
  constructor() {
    this.currentSession = null;
    this.sessionStartTime = null;
    this.tokenUsage = {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0
    };
  }

  /**
   * Check if Chrome AI APIs are available
   * @returns {Object} { available: boolean, api: Object|null, status: string }
   */
  async checkAIAvailability() {
    try {
      // Check for AI API in different patterns (Chrome evolving API)
      const hasSelfAI = typeof self !== 'undefined' && typeof self.ai !== 'undefined';
      const hasWindowAI = typeof window !== 'undefined' && typeof window.ai !== 'undefined';
      const hasLanguageModel = typeof LanguageModel !== 'undefined';

      if (!hasSelfAI && !hasWindowAI && !hasLanguageModel) {
        return {
          available: false,
          api: null,
          status: AI_STATUS.NOT_AVAILABLE,
          message: 'Chrome AI APIs not available. Please enable chrome://flags/#prompt-api-for-gemini-nano'
        };
      }

      // Get the language model API
      const languageModelAPI = hasLanguageModel
        ? LanguageModel
        : (hasSelfAI ? self.ai.languageModel : window.ai.languageModel);

      // Check availability status
      const availability = await languageModelAPI.capabilities();
      const status = availability.available;

      return {
        available: status === AI_STATUS.AVAILABLE || status === AI_STATUS.DOWNLOADABLE,
        api: languageModelAPI,
        status: status,
        message: this._getStatusMessage(status),
        capabilities: availability
      };
    } catch (error) {
      console.error('AI availability check failed:', error);
      return {
        available: false,
        api: null,
        status: AI_STATUS.ERROR,
        message: `Error checking AI availability: ${error.message}`
      };
    }
  }

  /**
   * Get user-friendly status message
   * @private
   */
  _getStatusMessage(status) {
    switch (status) {
      case AI_STATUS.AVAILABLE:
        return 'AI is ready to generate content';
      case AI_STATUS.DOWNLOADABLE:
        return 'AI model needs to be downloaded (this may take 5-10 minutes)';
      case AI_STATUS.DOWNLOADING:
        return 'AI model is downloading... Please wait and try again in a few minutes';
      case AI_STATUS.NOT_AVAILABLE:
        return 'AI is not available on this device';
      default:
        return `AI status: ${status}`;
    }
  }

  /**
   * Trigger model download in background
   * @param {Object} languageModelAPI - The language model API
   */
  async triggerModelDownload(languageModelAPI) {
    try {
      console.log('Triggering AI model download...');
      const session = await languageModelAPI.create({
        systemPrompt: 'Download trigger'
      });
      await session.destroy();
      console.log('Download initiated successfully');
      return true;
    } catch (error) {
      console.error('Failed to trigger download:', error);
      return false;
    }
  }

  /**
   * Create a new AI session with system prompt
   * @param {Object} options - Session configuration
   * @returns {Object} { success: boolean, session: Object|null, error: string|null }
   */
  async createSession(options = {}) {
    try {
      // Check availability first
      const availabilityCheck = await this.checkAIAvailability();

      if (!availabilityCheck.available) {
        // If downloadable, trigger download
        if (availabilityCheck.status === AI_STATUS.DOWNLOADABLE) {
          await this.triggerModelDownload(availabilityCheck.api);
        }

        return {
          success: false,
          session: null,
          error: availabilityCheck.message,
          status: availabilityCheck.status
        };
      }

      // If downloading, inform user to wait
      if (availabilityCheck.status === AI_STATUS.DOWNLOADING) {
        return {
          success: false,
          session: null,
          error: availabilityCheck.message,
          status: availabilityCheck.status
        };
      }

      // Clean up existing session if any
      if (this.currentSession) {
        await this.destroySession();
      }

      // Create new session
      const systemPrompt = options.systemPrompt || MAIN_SYSTEM_PROMPT;
      const temperature = options.temperature !== undefined ? options.temperature : 0.7;
      const topK = options.topK || 40;

      this.currentSession = await availabilityCheck.api.create({
        systemPrompt,
        temperature,
        topK
      });

      this.sessionStartTime = Date.now();
      this.tokenUsage = {
        promptTokens: estimateTokens(systemPrompt),
        completionTokens: 0,
        totalTokens: estimateTokens(systemPrompt)
      };

      console.log('AI session created successfully');
      console.log('Token usage:', this.tokenUsage);

      return {
        success: true,
        session: this.currentSession,
        error: null,
        status: AI_STATUS.AVAILABLE
      };
    } catch (error) {
      console.error('Failed to create AI session:', error);
      return {
        success: false,
        session: null,
        error: `Failed to create AI session: ${error.message}`,
        status: AI_STATUS.ERROR
      };
    }
  }

  /**
   * Generate content using the current session
   * @param {string} prompt - User prompt
   * @param {Function} onProgress - Optional progress callback for streaming
   * @returns {Object} { success: boolean, content: string|null, error: string|null }
   */
  async generateContent(prompt, onProgress = null) {
    try {
      if (!this.currentSession) {
        throw new Error('No active AI session. Create a session first.');
      }

      // Check token limits
      const promptTokens = estimateTokens(prompt);
      const totalInputTokens = this.tokenUsage.totalTokens + promptTokens;

      if (totalInputTokens > (TOKEN_LIMITS.CONTEXT_WINDOW - TOKEN_LIMITS.RESERVED_OUTPUT)) {
        throw new Error(
          `Token limit exceeded. Current: ${totalInputTokens}, Max: ${TOKEN_LIMITS.CONTEXT_WINDOW}`
        );
      }

      console.log('Generating content...');
      console.log('Prompt tokens:', promptTokens);
      console.log('Total input tokens:', totalInputTokens);

      let content = '';

      // Check if streaming is supported and requested
      if (onProgress && typeof this.currentSession.promptStreaming === 'function') {
        // Use streaming for real-time updates
        const stream = await this.currentSession.promptStreaming(prompt);

        for await (const chunk of stream) {
          content = chunk; // Each chunk is cumulative
          onProgress(chunk);
        }
      } else {
        // Use standard prompt (non-streaming)
        content = await this.currentSession.prompt(prompt);
        if (onProgress) {
          onProgress(content);
        }
      }

      // Update token usage
      const completionTokens = estimateTokens(content);
      this.tokenUsage.promptTokens += promptTokens;
      this.tokenUsage.completionTokens += completionTokens;
      this.tokenUsage.totalTokens += (promptTokens + completionTokens);

      console.log('Content generated successfully');
      console.log('Completion tokens:', completionTokens);
      console.log('Total tokens:', this.tokenUsage.totalTokens);

      return {
        success: true,
        content,
        error: null,
        tokenUsage: { ...this.tokenUsage }
      };
    } catch (error) {
      console.error('Content generation failed:', error);
      return {
        success: false,
        content: null,
        error: `Content generation failed: ${error.message}`,
        tokenUsage: { ...this.tokenUsage }
      };
    }
  }

  /**
   * Get current token usage statistics
   * @returns {Object} Token usage information
   */
  getTokenUsage() {
    const remaining = TOKEN_LIMITS.CONTEXT_WINDOW - this.tokenUsage.totalTokens;
    const percentage = (this.tokenUsage.totalTokens / TOKEN_LIMITS.CONTEXT_WINDOW) * 100;

    return {
      ...this.tokenUsage,
      remaining,
      percentage: Math.round(percentage),
      limit: TOKEN_LIMITS.CONTEXT_WINDOW,
      canContinue: remaining > TOKEN_LIMITS.RESERVED_OUTPUT
    };
  }

  /**
   * Get session duration
   * @returns {number} Duration in milliseconds
   */
  getSessionDuration() {
    if (!this.sessionStartTime) return 0;
    return Date.now() - this.sessionStartTime;
  }

  /**
   * Destroy the current session and clean up resources
   */
  async destroySession() {
    try {
      if (this.currentSession) {
        await this.currentSession.destroy();
        console.log('AI session destroyed');
      }
    } catch (error) {
      console.error('Error destroying session:', error);
    } finally {
      this.currentSession = null;
      this.sessionStartTime = null;
      // Keep token usage for debugging/analytics
    }
  }

  /**
   * Reset the session manager completely
   */
  reset() {
    this.destroySession();
    this.tokenUsage = {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0
    };
  }

  /**
   * Check if session is active and healthy
   * @returns {boolean}
   */
  isSessionActive() {
    return this.currentSession !== null;
  }

  /**
   * Get session statistics
   * @returns {Object} Session stats
   */
  getSessionStats() {
    return {
      active: this.isSessionActive(),
      duration: this.getSessionDuration(),
      tokenUsage: this.getTokenUsage(),
      startTime: this.sessionStartTime
    };
  }
}

/**
 * Singleton instance for global use
 */
export const aiSessionManager = new AISessionManager();

/**
 * Convenience function to generate learning content
 * Handles session creation, content generation, and cleanup
 *
 * @param {string} topic - Learning topic
 * @param {Object} options - Generation options
 * @param {Function} onProgress - Progress callback
 * @returns {Object} Generation result
 */
export async function generateLearningContent(topic, options = {}, onProgress = null) {
  const manager = new AISessionManager();

  try {
    // Create session
    const sessionResult = await manager.createSession({
      temperature: options.temperature || 0.7
    });

    if (!sessionResult.success) {
      return {
        success: false,
        content: null,
        error: sessionResult.error,
        status: sessionResult.status
      };
    }

    // Generate content
    const userPrompt = options.customPrompt || `Create a comprehensive learning module on: **${topic}**

**Difficulty Level:** ${options.difficulty || 'Intermediate'}

Generate complete, ready-to-display HTML with all sections, SVG diagrams, examples, and quizzes. Make it visually beautiful and pedagogically sound.`;

    const result = await manager.generateContent(userPrompt, onProgress);

    // Get final stats
    const stats = manager.getSessionStats();

    return {
      ...result,
      stats
    };
  } catch (error) {
    return {
      success: false,
      content: null,
      error: `Unexpected error: ${error.message}`,
      status: AI_STATUS.ERROR
    };
  } finally {
    // Always clean up
    await manager.destroySession();
  }
}
