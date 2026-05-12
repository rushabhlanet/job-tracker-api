import mongoose from 'mongoose';
import Application, { IApplication } from '../models/application.model';
import Company from '../models/company.model';
import StatusHistory from '../models/statusHistory.model';
import Reminder from '../models/reminder.model';
import { ApiError } from '../utils/apiError';
import { ApplicationStatus } from '../constants/enums';

export class ApplicationService {
  static async list(userId: mongoose.Types.ObjectId, queryParams: any) {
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
    } = queryParams;

    const query: mongoose.FilterQuery<IApplication> = { user: userId };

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

    return {
      applications,
      pagination: {
        total: Number(total),
        page: Number(page),
        limit: pageSize,
        pages: Math.ceil(Number(total) / pageSize),
      },
    };
  }

  static async create(appData: any, userId: mongoose.Types.ObjectId) {
    const { companyId, ...data } = appData;

    const company = await Company.findOne({ _id: companyId, user: userId });
    if (!company) {
      throw new ApiError(404, 'Company not found or unauthorized');
    }

    return await Application.create({
      ...data,
      company: companyId,
      user: userId,
    });
  }

  static async getOne(id: string, userId: mongoose.Types.ObjectId) {
    const application = await Application.findOne({ _id: id, user: userId }).populate('company');

    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    const statusHistory = await StatusHistory.find({ application: application._id }).sort({ changedAt: -1 });
    const reminders = await Reminder.find({ application: application._id }).sort({ remindAt: 1 });

    return {
      ...application.toObject(),
      statusHistory,
      reminders,
    };
  }

  static async update(id: string, userId: mongoose.Types.ObjectId, updateData: any) {
    const application = await Application.findOne({ _id: id, user: userId });

    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    const allowedFields = ['jobTitle', 'workType', 'salaryMin', 'salaryMax', 'jobUrl', 'coverLetter', 'notes', 'tags'];
    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        application.set(field, updateData[field]);
      }
    });

    await application.save();
    return application;
  }

  static async remove(id: string, userId: mongoose.Types.ObjectId) {
    const application = await Application.findOne({ _id: id, user: userId });

    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    await Application.deleteOne({ _id: id });
    await StatusHistory.deleteMany({ application: id });
    await Reminder.deleteMany({ application: id });

    return { message: 'Deleted' };
  }

  static async changeStatus(id: string, userId: mongoose.Types.ObjectId, statusData: any) {
    const { status, note } = statusData;
    const application = await Application.findOne({ _id: id, user: userId });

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
    return application;
  }

  static async uploadResume(id: string, userId: mongoose.Types.ObjectId, filePath: string) {
    const application = await Application.findOne({ _id: id, user: userId });

    if (!application) {
      throw new ApiError(404, 'Application not found');
    }

    application.resumeFilePath = filePath;
    await application.save();
    return application;
  }

  static async getStats(userId: mongoose.Types.ObjectId) {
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
        populate: { path: 'company', select: 'name' },
      })
      .sort({ changedAt: -1 })
      .limit(5);

    const filteredHistory = recentHistory.filter((h) => h.application);

    return {
      total,
      byStatus,
      rates: {
        responseRate: Math.round(responseRate * 100) / 100,
        offerRate: Math.round(offerRate * 100) / 100,
      },
      upcomingRemindersCount,
      recentHistory: filteredHistory,
    };
  }
}
