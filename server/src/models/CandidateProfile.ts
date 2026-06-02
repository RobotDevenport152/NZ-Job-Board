import { Model, Schema, Types, model } from 'mongoose';
import { CandidateVisaStatus } from '../types/visa';

export interface IExperience {
  title: string;
  company: string;
  startDate: Date;
  endDate?: Date;
  current: boolean;
  description?: string;
}

export interface IEducation {
  institution: string;
  degree: string;
  field: string;
  graduationYear: number;
}

export interface ICandidateProfile {
  _id: string;
  userId: Types.ObjectId;
  visaStatus: CandidateVisaStatus;
  visaExpiryDate?: Date;
  skills: string[];
  experienceYears: number;
  experience: IExperience[];
  education: IEducation[];
  headline?: string;
  createdAt: Date;
  updatedAt: Date;
}

const experienceSchema = new Schema<IExperience>(
  {
    title:       { type: String, required: true },
    company:     { type: String, required: true },
    startDate:   { type: Date, required: true },
    endDate:     { type: Date },
    current:     { type: Boolean, required: true, default: false },
    description: { type: String },
  },
  { _id: false }
);

const educationSchema = new Schema<IEducation>(
  {
    institution:    { type: String, required: true },
    degree:         { type: String, required: true },
    field:          { type: String, required: true },
    graduationYear: { type: Number, required: true },
  },
  { _id: false }
);

const candidateProfileSchema = new Schema<ICandidateProfile>(
  {
    userId:         { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    visaStatus:     { type: String, enum: Object.values(CandidateVisaStatus), required: true },
    visaExpiryDate: { type: Date },
    skills:         { type: [String], default: [] },
    experienceYears:{ type: Number, required: true, default: 0 },
    experience:     { type: [experienceSchema], default: [] },
    education:      { type: [educationSchema], default: [] },
    headline:       { type: String },
  },
  { timestamps: true }
);

export const CandidateProfile = model<ICandidateProfile, Model<ICandidateProfile>>(
  'CandidateProfile',
  candidateProfileSchema
);
