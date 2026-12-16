const mongoose = require("mongoose");
const {memberStatuses,enquiryStatuses}=require("./lifecycle");

const options = {
  timestamps: true,
  versionKey: false,
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.ownerId;
      return ret;
    }
  }
};
const email = { type: String, required: true, trim: true, lowercase: true,
  maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ };
const name = { type: String, required: true, trim: true, maxlength: 100 };

const memberSchema = new mongoose.Schema({
  ownerId: {type: mongoose.Schema.Types.ObjectId, ref:"User", index:true, select:false},
  name,
  email,
  phone: { type: String, trim: true, default: "", maxlength: 15,
    validate: value => value === "" || /^\+?[0-9\s-]{7,15}$/.test(value) },
  plan: { type: String, enum: ["basic", "standard", "premium"], default: "basic", required: true },
  status: {type:String,enum:memberStatuses,default:"pending",required:true,index:true},
  statusChangedAt: {type:Date,default:Date.now}
}, { ...options, collection: "members" });
memberSchema.index({ plan: 1, createdAt: -1 });

const enquirySchema = new mongoose.Schema({
  ownerId: {type: mongoose.Schema.Types.ObjectId, ref:"User", index:true, select:false},
  name,
  email,
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  status: {type:String,enum:enquiryStatuses,default:"open",required:true,index:true},
  reply: {type:String,trim:true,maxlength:1000,default:""},
  statusChangedAt: {type:Date,default:Date.now}
}, { ...options, collection: "enquiries" });
enquirySchema.index({ email: 1, createdAt: -1 });

function createModels(connection) {
  return {
    members: connection.model("Member", memberSchema),
    enquiries: connection.model("Enquiry", enquirySchema)
  };
}
module.exports = { createModels };
