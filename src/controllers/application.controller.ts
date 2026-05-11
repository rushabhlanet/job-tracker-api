import mongoose from 'mongoose';
import { Request, Response } from 'express';
import Application, { IApplication } from '../models/application.model';
import Company from '../models/company.model';
import StatusHistory from '../models/statusHistory.model';
import Reminder from '../models/reminder.model';
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';
import { ApplicationStatus } from '../constants/enums';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const {
    status,
    workType,
    companyId,
    salaryMin,
    appliedAfter,
    appliedBefore,
    tag,
    search,
    page = 1,
    limit = 20,
  } = req.query;

  const query: mongoose.FilterQuery<IApplication> = { user: req.user._id };

  if (status) query.status = status as string;
  if (workType) query.workType = workType as string;
  if (companyId) query.company = companyId as string;
  if (salaryMin) query.salaryMin = { $gte: Number(salaryMin) };
  if (appliedAfter || appliedBefore) {
    query.appliedDate = {};
    if (appliedAfter) (query.appliedDate as any).$gte = new Date(appliedAfter as string);
    if (appliedBefore) (query.appliedDate as any).$lte = new Date(appliedBefore as string);
  }
  if (tag) query.tags = tag as string;
  if (search) {
    query.$or = [
      { jobTitle: { $regex: search as string, $options: 'i' } },
      { tags: { $regex: search as string, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const pageSize = Math.min(Number(limit), 50);
  
  const [applications, total] = await Promise.all([
    Application.find(query)
      .populate('company', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize),
    Application.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: applications,
    pagination: {
      total: Number(total),
      page: Number(page),
      limit: pageSize,
      pages: Math.ceil(Number(total) / pageSize),
    },
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const { companyId, ...appData } = req.body;

  const company = await Company.findOne({ _id: companyId, user: req.user._id });
  if (!company) {
    throw new ApiError(404, 'Company not found or unauthorized');
  }

  const application = await Application.create({
    ...appData,
    company: companyId,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: application,
  });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id })
    .populate('company')
    .populate({
      path: 'statushistory',
      options: { sort: { changedAt: -1 } },
      strictPopulate: false
    });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  
  const statusHistory = await StatusHistory.find({ application: application._id }).sort({ changedAt: -1 });
  const reminders = await Reminder.find({ application: application._id }).sort({ remindAt: 1 });

  res.status(200).json({
    success: true,
    data: {
      ...application.toObject(),
      statusHistory,
      reminders,
    },
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  const allowedFields = [
    'jobTitle',
    'workType',
    'salaryMin',
    'salaryMax',
    'jobUrl',
    'coverLetter',
    'notes',
    'tags',
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      application.set(field, req.body[field]);
    }
  });

  await application.save();

  res.status(200).json({
    success: true,
    data: application,
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });  

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  await Application.deleteOne({ _id: req.params.id });
  await StatusHistory.deleteMany({ application: req.params.id });
  await Reminder.deleteMany({ application: req.params.id })
  

  res.status(200).json({
    success: true,
    message: 'Deleted',
  });
});

export const changeStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status, note } = req.body;
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  const oldStatus = application.status;
  
  await StatusHistory.create({
    fromStatus: oldStatus,
    toStatus: status,
    note,
    application: application._id,
  });

  application.status = status;
  await application.save();

  res.status(200).json({
    success: true,
    data: application,
  });
});

export const uploadResume = asyncHandler(async (req: Request, res: Response) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user._id });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (!req.file) {
    throw new ApiError(400, 'Please upload a file');
  }

  application.resumeFilePath = req.file.path;
  await application.save();

  res.status(200).json({
    success: true,
    message: 'Resume uploaded successfully',
    filePath: req.file.path,
  });
});

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user._id;

  
  const statsByStatus = await Application.aggregate([
    { $match: { user: userId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const total = statsByStatus.reduce((acc, curr) => acc + curr.count, 0);
  const byStatus: Record<string, number> = {};
  statsByStatus.forEach((s) => {
    byStatus[s._id] = s.count;
  });

  
  const appliedCount = byStatus[ApplicationStatus.APPLIED] || 0;
  
  
  const beyondAppliedCount = statsByStatus
    .filter((s) => ![ApplicationStatus.WISHLIST, ApplicationStatus.APPLIED].includes(s._id))
    .reduce((acc, curr) => acc + curr.count, 0);
    
  const responseRate = appliedCount > 0 ? (beyondAppliedCount / appliedCount) * 100 : 0;
  const offerRate = appliedCount > 0 ? ((byStatus[ApplicationStatus.OFFER] || 0) / appliedCount) * 100 : 0;

  
  const upcomingRemindersCount = await Reminder.countDocuments({
    user: userId,
    sent: false,
    remindAt: { $gt: new Date() },
  });

  
  const recentHistory = await StatusHistory.find()
    .populate({
      path: 'application',
      match: { user: userId },
      select: 'jobTitle',
      populate: { path: 'company', select: 'name' }
    })
    .sort({ changedAt: -1 })
    .limit(5);

  
  const filteredHistory = recentHistory.filter(h => h.application);

  res.status(200).json({
    success: true,
    data: {
      total,
      byStatus,
      rates: {
        responseRate: Math.round(responseRate * 100) / 100,
        offerRate: Math.round(offerRate * 100) / 100,
      },
      upcomingRemindersCount,
      recentHistory: filteredHistory,
    },
  });
});
