import { Request, Response } from 'express';
import Company from '../models/company.model';
import Application from '../models/application.model';
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const companies = await Company.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: companies,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const { name, website, industry, location, notes } = req.body;

  const company = await Company.create({
    name,
    website,
    industry,
    location,
    notes,
    user: req.user._id,
  });

  res.status(201).json({
    success: true,
    data: company,
  });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const company = await Company.findOne({ _id: req.params.id, user: req.user._id });

  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  
  const applications = await Application.find({ company: company._id, user: req.user._id }).select('jobTitle status');

  res.status(200).json({
    success: true,
    data: {
      ...company.toObject(),
      applications,
    },
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const company = await Company.findOne({ _id: req.params.id, user: req.user._id });

  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  const allowedFields: string[] = ['name', 'website', 'industry', 'location', 'notes'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      company.set(field, req.body[field]);
    }
  });

  await company.save();

  res.status(200).json({
    success: true,
    data: company,
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const company = await Company.findOne({ _id: req.params.id, user: req.user._id });

  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  await Company.deleteOne({ _id: req.params.id });

  res.status(200).json({
    success: true,
    message: 'Deleted',
  });
});
