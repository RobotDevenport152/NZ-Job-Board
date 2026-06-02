import { Model, Schema, Types, model } from 'mongoose';

export interface IApplication {
  _id: string;
  jobId: Types.ObjectId;
  candidateId: Types.ObjectId;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'rejected';
  eligibilityCheckPassed: boolean;
  coverNote?: string;
  appliedAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    jobId:                  { type: Schema.Types.ObjectId, ref: 'Job', required: true },
    candidateId:            { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status:                 { type: String, enum: ['pending', 'reviewed', 'shortlisted', 'rejected'], default: 'pending', required: true },
    eligibilityCheckPassed: { type: Boolean, required: true },
    coverNote:              { type: String },
  },
  { timestamps: { createdAt: 'appliedAt', updatedAt: 'updatedAt' } }
);

applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

export const Application = model<IApplication, Model<IApplication>>('Application', applicationSchema);
