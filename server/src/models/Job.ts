import { Model, Schema, Types, model } from 'mongoose';
import { VisaEligibility } from '../types/visa';

export interface IJob {
  _id: string;
  title: string;
  description: string;
  company: string;
  location: string;
  salaryMin?: number;
  salaryMax?: number;
  remote: boolean;
  skills: string[];
  experienceLevel: 'graduate' | 'junior' | 'mid' | 'senior';
  visaEligibility: VisaEligibility;
  employerId: Types.ObjectId;
  status: 'active' | 'closed';
  createdAt: Date;
  updatedAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    title:          { type: String, required: true, trim: true },
    description:    { type: String, required: true },
    company:        { type: String, required: true, trim: true },
    location:       { type: String, required: true, trim: true },
    salaryMin:      { type: Number },
    salaryMax:      { type: Number },
    remote:         { type: Boolean, required: true, default: false },
    skills:         { type: [String], default: [] },
    experienceLevel:{ type: String, enum: ['graduate', 'junior', 'mid', 'senior'], required: true },
    visaEligibility:{ type: String, enum: Object.values(VisaEligibility), required: true },
    employerId:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status:         { type: String, enum: ['active', 'closed'], default: 'active', required: true },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', company: 'text', description: 'text' });
jobSchema.index({ status: 1, visaEligibility: 1, location: 1 });
jobSchema.index({ status: 1, visaEligibility: 1, experienceLevel: 1 });
jobSchema.index({ status: 1, visaEligibility: 1, remote: 1 });

export const Job = model<IJob, Model<IJob>>('Job', jobSchema);
