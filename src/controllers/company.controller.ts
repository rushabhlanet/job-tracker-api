import { Request, Response } from 'express';
import { CompanyService } from '../services/company.service';
import { asyncHandler } from '../utils/asyncHandler';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const companies = await CompanyService.list(req.user._id);

  res.status(200).json({
    success: true,
    data: companies,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const company = await CompanyService.create(req.body, req.user._id);

  res.status(201).json({
    success: true,
    data: company,
  });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const data = await CompanyService.getOne(req.params.id as string, req.user._id);

  res.status(200).json({
    success: true,
    data,
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const company = await CompanyService.update(req.params.id as string, req.user._id, req.body);

  res.status(200).json({
    success: true,
    data: company,
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const result = await CompanyService.remove(req.params.id as string, req.user._id);

  res.status(200).json({
    success: true,
    ...result,
  });
});
