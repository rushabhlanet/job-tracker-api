import { Request, Response } from 'express';
import { ReminderService } from '../services/reminder.service';
import { asyncHandler } from '../utils/asyncHandler';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const reminders = await ReminderService.list(req.user._id);

  res.status(200).json({
    success: true,
    data: reminders,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const reminder = await ReminderService.create(req.body, req.user._id);

  res.status(201).json({
    success: true,
    data: reminder,
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const reminder = await ReminderService.update(req.params.id as string, req.user._id, req.body);

  res.status(200).json({
    success: true,
    data: reminder,
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const result = await ReminderService.remove(req.params.id as string, req.user._id);

  res.status(200).json({
    success: true,
    ...result,
  });
});
