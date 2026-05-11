import { Request, Response } from 'express';
import Reminder from '../models/reminder.model';
import Application from '../models/application.model';
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const reminders = await Reminder.find({
    user: req.user._id,
    sent: false,
    remindAt: { $gt: new Date() },
  })
    .populate('application', 'jobTitle')
    .sort({ remindAt: 1 });

  res.status(200).json({
    success: true,
    data: reminders,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const { title, remindAt, applicationId, notes } = req.body;

  const application = await Application.findOne({ _id: applicationId, user: req.user._id });
  if (!application) {
    throw new ApiError(404, 'Application not found or unauthorized');
  }

  const reminder = await Reminder.create({
    title,
    remindAt,
    notes,
    application: applicationId,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: reminder,
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id });

  if (!reminder) {
    throw new ApiError(404, 'Reminder not found');
  }

  const allowedFields = ['title', 'remindAt', 'notes'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      reminder.set(field, req.body[field]);
    }
  });

  await reminder.save();

  res.status(200).json({
    success: true,
    data: reminder,
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user._id });

  if (!reminder) {
    throw new ApiError(404, 'Reminder not found');
  }

  await Reminder.deleteOne({ _id: req.params.id });

  res.status(200).json({
    success: true,
    message: 'Deleted successfully',
  });
});
