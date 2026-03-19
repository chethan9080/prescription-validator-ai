import { ChatService } from '../services/chatService.js';

export const ChatController = {
  // POST /api/v1/chat — stream a response
  stream: async (req, res, next) => {
    try {
      const { messages, conversationId } = req.body;
      await ChatService.streamChat({
        messages,
        userId: req.user.id,
        conversationId: conversationId || null,
        res,
      });
    } catch (err) {
      // If headers already sent (streaming started), can't use normal error handler
      if (res.headersSent) {
        res.write(`event: error\ndata: ${JSON.stringify({ message: err.message })}\n\n`);
        return res.end();
      }
      next(err);
    }
  },

  // GET /api/v1/chat — list conversations
  list: async (req, res, next) => {
    try {
      const data = await ChatService.getConversations(req.user.id);
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/v1/chat/:id — get conversation with messages
  get: async (req, res, next) => {
    try {
      const data = await ChatService.getConversation(req.params.id, req.user.id);
      res.json({ status: 'success', data });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/v1/chat/:id
  delete: async (req, res, next) => {
    try {
      await ChatService.deleteConversation(req.params.id, req.user.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
