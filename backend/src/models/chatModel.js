import prisma from '../config/prisma.js';

export const ChatModel = {
  // Conversations
  createConversation: (userId, title) =>
    prisma.conversation.create({
      data: { user_id: userId, title: title || 'New conversation' },
    }),

  findConversations: (userId) =>
    prisma.conversation.findMany({
      where: { user_id: userId },
      orderBy: { updated_at: 'desc' },
      include: { _count: { select: { messages: true } } },
    }),

  findConversation: (id, userId) =>
    prisma.conversation.findFirst({
      where: { id, user_id: userId },
      include: { messages: { orderBy: { created_at: 'asc' } } },
    }),

  touchConversation: (id) =>
    prisma.conversation.update({ where: { id }, data: { updated_at: new Date() } }),

  deleteConversation: (id, userId) =>
    prisma.conversation.deleteMany({ where: { id, user_id: userId } }),

  // Messages
  saveMessage: (conversationId, role, content) =>
    prisma.chatMessage.create({ data: { conversation_id: conversationId, role, content } }),

  getMessages: (conversationId) =>
    prisma.chatMessage.findMany({
      where: { conversation_id: conversationId },
      orderBy: { created_at: 'asc' },
    }),
};
