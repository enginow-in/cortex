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

  },

  // Tracks whether the user's plan/credits were successfully applied by the
  // Auth service. The payment is only fully reconciled once this is true.
  // Until then, verification retries are allowed to re-attempt the cross-service
  // update instead of being permanently blocked.
  planUpdated:{

    type:Boolean,

    default:false

  }

},{
  timestamps:true
});

export default mongoose.model(
  "Payment",
  paymentSchema
);