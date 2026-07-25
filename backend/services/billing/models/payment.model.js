import mongoose from "mongoose";

const paymentSchema =
new mongoose.Schema({

  userId:{

    type:String,

    required:true

  },

  orderId:{

    type:String,

    required:true

  },

  paymentId:String,

  amount:Number,

  currency:{

    type:String,

    default:"INR"

  },

  credits:Number,

  plan:String,

  status:{

    type:String,

    enum:[
      "created",
      "paid",
      "failed"
    ],

    default:"created"

  }

},{
  timestamps:true
});

// Database Indexes for Query Optimization
paymentSchema.index({ orderId: 1 }, { unique: true });
paymentSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model(
  "Payment",
  paymentSchema
);