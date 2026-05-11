import mongoose, { Schema, Document } from 'mongoose';
import { ApplicationStatus } from '../constants/enums.js';

export interface IStatusHistory extends Document {
  fromStatus: ApplicationStatus;
  toStatus: ApplicationStatus;
  note?: string;
  application: mongoose.Types.ObjectId;
  changedAt: Date;
}

const statusHistorySchema: Schema = new Schema(
  {
    fromStatus: {
      type: String,
      enum: Object.values(ApplicationStatus),
      required: true,
    },
    toStatus: {
      type: String,
      enum: Object.values(ApplicationStatus),
      required: true,
    },
    note: {
      type: String,
      default: null,
    },
    application: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: 'changedAt',
      updatedAt: false,
    },
  }
);

const StatusHistory = mongoose.model<IStatusHistory>('StatusHistory', statusHistorySchema);
export default StatusHistory;
