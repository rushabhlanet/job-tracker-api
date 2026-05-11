import mongoose, { Schema, Document } from 'mongoose';

export interface IReminder extends Document {
  title: string;
  remindAt: Date;
  sent: boolean;
  notes?: string;
  application: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  createdAt: Date;
}

const reminderSchema: Schema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
    },
    remindAt: {
      type: Date,
      required: [true, 'Reminder date/time is required'],
    },
    sent: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      default: null,
    },
    application: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  }
);

const Reminder = mongoose.model<IReminder>('Reminder', reminderSchema);
export default Reminder;
