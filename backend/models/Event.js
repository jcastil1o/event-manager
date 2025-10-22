import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: String,
  time: String,
  location: String,
  description: String,
  participants: [String],
});

export default mongoose.model("Event", eventSchema);
