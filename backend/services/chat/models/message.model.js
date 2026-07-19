import mongoose from "mongoose";

const fileSchema =
new mongoose.Schema({

  name:String,

  content:String

},{
  _id:false
});

const artifactSchema =
new mongoose.Schema({

  id:Number,

  type:String,

  title:String,

  files:[fileSchema],

  createdAt:String

},{
  _id:false
});

const messageSchema =
new mongoose.Schema({

  conversationId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Conversation"
  },

  role:{
    type:String,
    enum:[
      "user",
      "assistant"
    ]
  },

  content: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return v && v.trim().length > 0;
      },
      message: "Message content cannot be empty or only whitespace"
    }
  },
  images:[String],

  artifacts:[artifactSchema]

},{
  timestamps:true
});

const Message =
mongoose.model(
  "Message",
  messageSchema
);

export default Message;