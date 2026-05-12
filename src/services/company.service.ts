import Company, { ICompany } from '../models/company.model';
import Application from '../models/application.model';
import { ApiError } from '../utils/apiError';
import mongoose from 'mongoose';

export class CompanyService {
  static async list(userId: mongoose.Types.ObjectId) {
    return await Company.find({ user: userId }).sort({ createdAt: -1 });
  }

  static async create(companyData: Partial<ICompany>, userId: mongoose.Types.ObjectId) {
    return await Company.create({
      ...companyData,
      user: userId,
    });
  }

  static async getOne(id: string, userId: mongoose.Types.ObjectId) {
    const company = await Company.findOne({ _id: id, user: userId });

    if (!company) {
      throw new ApiError(404, 'Company not found');
    }

    const applications = await Application.find({ company: company._id, user: userId }).select('jobTitle status');

    return {
      ...company.toObject(),
      applications,
    };
  }

  static async update(id: string, userId: mongoose.Types.ObjectId, updateData: any) {
    const company = await Company.findOne({ _id: id, user: userId });

    if (!company) {
      throw new ApiError(404, 'Company not found');
    }

    const allowedFields = ['name', 'website', 'industry', 'location', 'notes'];
    allowedFields.forEach((field) => {
      if (updateData[field] !== undefined) {
        company.set(field, updateData[field]);
      }
    });

    await company.save();
    return company;
  }

  static async remove(id: string, userId: mongoose.Types.ObjectId) {
    const company = await Company.findOne({ _id: id, user: userId });

    if (!company) {
      throw new ApiError(404, 'Company not found');
    }

    await Company.deleteOne({ _id: id });
    return { message: 'Deleted' };
  }
}
