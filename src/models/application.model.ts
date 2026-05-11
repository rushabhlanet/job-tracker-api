import mongoose, { Schema, Document } from 'mongoose';
import { ApplicationStatus, WorkType } from '../constants/enums';

export interface IApplication extends Document {
  jobTitle: string;
  status: ApplicationStatus;
  workType: WorkType;
  salaryMin?: number;
  salaryMax?: number;
  appliedDate?: Date;
  jobUrl?: string;
  resumeFilePath?: string;
  coverLetter?: string;
  notes?: string;
  tags: string[];
  company: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
}

const applicationSchema: Schema = new Schema(
  {
    jobTitle: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(ApplicationStatus),
      default: ApplicationStatus.WISHLIST,
    },
    workType: {
      type: String,
      enum: Object.values(WorkType),
      default: WorkType.ONSITE,
    },
    salaryMin: {
      type: Number,
      default: null,
    },
    salaryMax: {
      type: Number,
      default: null,
    },
    appliedDate: {
      type: Date,
      default: null,
    },
    jobUrl: {
      type: String,
      default: null,
    },
    resumeFilePath: {
      type: String,
      default: null,
    },
    coverLetter: {
      type: String,
      default: null,
    },
    notes: {
      type: String,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model<IApplication>('Application', applicationSchema);
export default Application;
