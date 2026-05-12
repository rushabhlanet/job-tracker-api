import { Request, Response } from 'express';
import { ApplicationService } from '../services/application.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ApiError } from '../utils/apiError';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const result = await ApplicationService.list(req.user._id, req.query);

  res.status(200).json({
    success: true,
    data: result.applications,
    pagination: result.pagination,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const application = await ApplicationService.create(req.body, req.user._id);

  res.status(201).json({
    success: true,
    data: application,
  });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const data = await ApplicationService.getOne(req.params.id as string, req.user._id);

  res.status(200).json({
    success: true,
    data,
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const application = await ApplicationService.update(req.params.id as string, req.user._id, req.body);

  res.status(200).json({
    success: true,
    data: application,
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const result = await ApplicationService.remove(req.params.id as string, req.user._id);

  res.status(200).json({
    success: true,
    ...result,
  });
});

export const changeStatus = asyncHandler(async (req: Request, res: Response) => {
  const application = await ApplicationService.changeStatus(req.params.id as string, req.user._id, req.body);

  res.status(200).json({
    success: true,
    data: application,
  });
});

export const uploadResume = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a file');
  }

  await ApplicationService.uploadResume(req.params.id as string, req.user._id, req.file.path);

  res.status(200).json({
    success: true,
    message: 'Resume uploaded successfully',
    filePath: req.file.path,
  });
});

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await ApplicationService.getStats(req.user._id);

  res.status(200).json({
    success: true,
    data: stats,
  });
});
