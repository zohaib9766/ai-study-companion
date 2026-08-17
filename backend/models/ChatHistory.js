const mongoose = require('mongoose')

const chatHistorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document', required: true },
  title: { type: String, default: 'New Conversation' },
  messages: [{
    role: { type: String, enum: ['user', 'ai'] },
    content: String,
    time: String
  }]
}, { timestamps: true })

module.exports = mongoose.model('ChatHistory', chatHistorySchema)