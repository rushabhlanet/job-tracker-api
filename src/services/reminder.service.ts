import Reminder from '../models/reminder.model';
import Application from '../models/application.model';
import { ApiError } from '../utils/apiError';
import mongoose from 'mongoose';

export class ReminderService {
  static async list(userId: mongoose.Types.ObjectId) {
    return await Reminder.find({
      user: userId,
      sent: false,
      remindAt: { $gt: new Date() },
    })
      .populate('application', 'jobTitle')
      .sort({ remindAt: 1 });
  }

  static async create(reminderData: any, userId: mongoose.Types.ObjectId) {
    const { title, remindAt, applicationId, notes } = reminderData;

    const application = await Application.findOne({ _id: applicationId, user: userId });
    if (!application) {
      throw new ApiError(404, 'Application not found or unauthorized');
    }

    return await Reminder.create({
      title,
      remindAt,
      notes,
      application: applicationId,
      user: userId,
    });
  }

  static async update(id: string, userId: mongoose.Types.ObjectId, updateData: any) {
    const reminder = await Reminder.findOne({ _id: id, user: userId });

    if (!reminder) {
      throw new ApiError(404, 'Reminder not found');
    }

    const allowedFields = ['title', 'remindAt', 'notes'];
    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        reminder.set(field, updateData[field]);
      }
    });

    await reminder.save();
    return reminder;
  }

  static async remove(id: string, userId: mongoose.Types.ObjectId) {
    const reminder = await Reminder.findOne({ _id: id, user: userId });

    if (!reminder) {
      throw new ApiError(404, 'Reminder not found');
    }

    await Reminder.deleteOne({ _id: id });
    return { message: 'Deleted successfully' };
  }
}
