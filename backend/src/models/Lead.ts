import mongoose, { Schema, Document } from 'mongoose';

export interface ILead extends Document {
  apollo_id: string;
  name: string;
  title: string;
  company: string;
  location: string;
  email?: string;
  category: string;
  tier: string;
  createdAt: Date;
}

const LeadSchema: Schema = new Schema({
  apollo_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  email: { type: String },
  category: { type: String, required: true },
  tier: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<ILead>('Lead', LeadSchema);
