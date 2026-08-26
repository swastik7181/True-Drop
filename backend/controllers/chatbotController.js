const { getChatReply } = require('../utils/chatbot');

async function chat(req, res) {
  const { message } = req.body;
  if (!message || !String(message).trim()) {
    return res.status(400).json({ message: 'A non-empty "message" field is required.' });
  }
  const result = getChatReply(message);
  res.json(result);
}

module.exports = { chat };
