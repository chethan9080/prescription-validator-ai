import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config/env.js';
import { ChatModel } from '../models/chatModel.js';
import { AppError } from '../middleware/errorHandler.js';

const client = new Anthropic({ apiKey: config.anthropic.apiKey });

const SYSTEM_PROMPT = `You are a medical prescription assistant. You help users understand their prescriptions, medicines, dosages, and potential drug interactions. 
Always remind users to consult their doctor or pharmacist for medical advice. 
Be clear, concise, and compassionate. Never diagnose conditions — only provide general educational information.`;

/**
 * Validate incoming messages array.
 * Must be non-empty, each item must have role (user|assistant) and content (string).
 */
const validateMessages = (messages) => {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new AppError('messages must be a non-empty array', 400);
  }
  for (const msg of messages) {
    if (!['user', 'assistant'].includes(msg.role)) {
      throw new AppError(`Invalid role "${msg.role}" — must be "user" or "assistant"`, 400);
    }
    if (typeof msg.content !== 'string' || !msg.content.trim()) {
      throw new AppError('Each message must have a non-empty string content', 400);
    }
  }
  // Last message must be from user
  if (messages[messages.length - 1].role !== 'user') {
    throw new AppError('Last message must be from the user', 400);
  }
};

export const ChatService = {
  /**
   * Stream a response from Claude and persist the conversation.
   * Writes SSE chunks to the Express response object.
   *
   * @param {object}   opts
   * @param {object[]} opts.messages        - Full conversation history
   * @param {number}   opts.userId          - Authenticated user ID
   * @param {number|null} opts.conversationId - Existing conversation or null to create new
   * @param {object}   opts.res             - Express response (writable stream)
   */
  streamChat: async ({ messages, userId, conversationId, res }) => {
    validateMessages(messages);

    // Resolve or create conversation
    let convId = conversationId ? Number(conversationId) : null;

    if (convId) {
      const conv = await ChatModel.findConversation(convId, userId);
      if (!conv) throw new AppError('Conversation not found', 404);
    } else {
      // Auto-title from first user message (truncated)
      const firstUserMsg = messages.find((m) => m.role === 'user');
      const title = firstUserMsg?.content.slice(0, 60) || 'New conversation';
      const conv = await ChatModel.createConversation(userId, title);
      convId = conv.id;
    }

    // Save the incoming user message
    const lastUserMsg = messages[messages.length - 1];
    await ChatModel.saveMessage(convId, 'user', lastUserMsg.content);

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Conversation-Id', String(convId));
    res.flushHeaders();

    // Send conversation ID as first event so client can track it
    res.write(`event: conversation\ndata: ${JSON.stringify({ conversationId: convId })}\n\n`);

    let fullResponse = '';

    try {
      // Stream from Anthropic
      const stream = client.messages.stream({
        model: config.anthropic.model,
        max_tokens: config.anthropic.maxTokens,
        system: SYSTEM_PROMPT,
        messages: messages.map(({ role, content }) => ({ role, content })),
      });

      for await (const event of stream) {
        if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
          const token = event.delta.text;
          fullResponse += token;
          res.write(`event: token\ndata: ${JSON.stringify({ token })}\n\n`);
        }
      }

      // Save complete assistant response
      await ChatModel.saveMessage(convId, 'assistant', fullResponse);
      await ChatModel.touchConversation(convId);

      // Signal completion
      res.write(`event: done\ndata: ${JSON.stringify({ conversationId: convId })}\n\n`);
    } catch (err) {
      res.write(`event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`);
    } finally {
      res.end();
    }
  },

  getConversations: (userId) => ChatModel.findConversations(userId),

  getConversation: async (id, userId) => {
    const conv = await ChatModel.findConversation(Number(id), userId);
    if (!conv) throw new AppError('Conversation not found', 404);
    return conv;
  },

  deleteConversation: async (id, userId) => {
    const deleted = await ChatModel.deleteConversation(Number(id), userId);
    if (deleted.count === 0) throw new AppError('Conversation not found', 404);
  },
};
