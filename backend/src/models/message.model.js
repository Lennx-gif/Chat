import mongoose from 'mongoose';
const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: false,
  },   
  text:{
    type: String,
  },
  image:{
    type: String,
  },
  video:{
    type: String,
},},
 {timestamps: true})

messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1, _id: -1 });
messageSchema.index({ receiverId: 1, senderId: 1, createdAt: -1, _id: -1 });
messageSchema.index({ groupId: 1, createdAt: -1, _id: -1 });

const Message = mongoose.model('Message', messageSchema);
export default Message;
