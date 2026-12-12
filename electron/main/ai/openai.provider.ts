import { db } from '../db';
import { settings } from '../db/schema';
import { eq } from 'drizzle-orm';
import { decryptSecret } from '../utils/crypto';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIProvider {
  isConfigured(): Promise<boolean>;
  testConnection(): Promise<{ success: boolean; message: string; latencyMs?: number; model?: string }>;
  chatCompletion(messages: ChatMessage[], model?: string, options?: { maxTokens?: number; temperature?: number }): Promise<{ content: string; usageTokens: number }>;
}

export class OpenAIProvider implements AIProvider {
  private readonly defaultModel = 'gpt-3.5-turbo';
  private readonly baseUrl = 'https://api.openai.com/v1';

  async isConfigured(): Promise<boolean> {
    try {
      const records = db.select()
        .from(settings)
        .where(eq(settings.key, 'ai_openai_api_key'))
        .all();
      return !!(records && records.length > 0 && records[0].value && records[0].value.trim().length > 0);
    } catch {
      return false;
    }
  }

  private async getApiKey(): Promise<string> {
    const records = db.select()
      .from(settings)
      .where(eq(settings.key, 'ai_openai_api_key'))
      .all();
      
    if (!records || records.length === 0 || !records[0].value || records[0].value.trim().length === 0) {
      throw new Error('OpenAI API key is not configured. Please configure your API key in Settings → AI Assistant.');
    }
    
    return decryptSecret(records[0].value);
  }

  async testConnection(): Promise<{ success: boolean; message: string; latencyMs?: number; model?: string }> {
    let apiKey: string;
    try {
      apiKey = await this.getApiKey();
    } catch (err: any) {
      return { success: false, message: err.message || 'API key is not configured.' };
    }

    const start = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout for test

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: this.defaultModel,
          messages: [{ role: 'user', content: 'ping' }],
          max_tokens: 5,
        }),
        signal: controller.signal
      });

      clearTimeout(timeout);
      const latencyMs = Date.now() - start;

      if (!response.ok) {
        let errorDetails = '';
        try {
          const errBody = await response.text();
          errorDetails = errBody.replace(apiKey, '***MASKED_KEY***');
        } catch {
          errorDetails = response.statusText;
        }

        if (response.status === 401) {
          return { success: false, message: 'Authentication failed: Invalid OpenAI API key.' };
        } else if (response.status === 429) {
          return { success: false, message: 'OpenAI rate limit or credit quota exceeded.' };
        } else if (response.status >= 500) {
          return { success: false, message: `OpenAI service is temporarily unavailable (${response.status}).` };
        }
        return { success: false, message: `OpenAI API returned error ${response.status}: ${errorDetails}` };
      }

      return {
        success: true,
        message: 'OpenAI API connection verified successfully.',
        latencyMs,
        model: this.defaultModel
      };
    } catch (err: any) {
      clearTimeout(timeout);
      if (err.name === 'AbortError') {
        return { success: false, message: 'Connection test timed out after 10 seconds. Check your internet connection.' };
      }
      const msg = (err?.message || String(err)).replace(apiKey, '***MASKED_KEY***');
      return { success: false, message: `Network connection failed: ${msg}` };
    }
  }

  async chatCompletion(
    messages: ChatMessage[],
    model: string = this.defaultModel,
    options?: { maxTokens?: number; temperature?: number }
  ): Promise<{ content: string; usageTokens: number }> {
    const apiKey = await this.getApiKey();
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000); // 45s request timeout

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: model || this.defaultModel,
          messages,
          max_tokens: options?.maxTokens || 2048,
          temperature: options?.temperature ?? 0.3,
        }),
        signal: controller.signal
      });

      clearTimeout(timeout);

      if (!response.ok) {
        let errorText = await response.text();
        errorText = errorText.replace(apiKey, '***MASKED_API_KEY***');
        console.error(`OpenAI API Error: ${response.status} ${response.statusText} - ${errorText}`);

        if (response.status === 401) {
          throw new Error('OpenAI API authentication failed: Invalid API key.');
        } else if (response.status === 429) {
          throw new Error('OpenAI rate limit or quota exceeded. Please check your account balance.');
        } else if (response.status >= 500) {
          throw new Error('OpenAI upstream server error. Please try again in a few moments.');
        }
        throw new Error(`OpenAI API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      return {
        content: data.choices?.[0]?.message?.content || '',
        usageTokens: data.usage?.total_tokens || 0
      };
    } catch (err: any) {
      clearTimeout(timeout);
      if (err.name === 'AbortError') {
        throw new Error('AI request timed out after 45 seconds. The provider did not respond in time.');
      }
      const errorMessage = err?.message || String(err);
      throw new Error(errorMessage.replace(apiKey, '***MASKED_API_KEY***'));
    }
  }
}
