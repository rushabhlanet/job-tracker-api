import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/user.model';

interface IUserResponse extends Partial<IUser> {
  password?: string;
}
import { ApiError } from '../utils/apiError';
import { asyncHandler } from '../utils/asyncHandler';

const signToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'd5da564c1d480e1e9368bbdc6b82e1630f4aa86df9cda839c65aff46540a5107', {
    expiresIn: (process.env.JWT_EXPIRES_IN as string) || '7d',
  } as jwt.SignOptions);
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, 'User already exists');
  }

  const user = await User.create({ name, email, password });

  const token = signToken(user._id.toString());

  
  const userResponse: IUserResponse = user.toObject();
  delete userResponse.password;

  res.status(201).json({
    success: true,
    data: {
      token,
      user: userResponse,
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(user._id.toString());

  
  const userResponse: IUserResponse = user.toObject();
  delete userResponse.password;

  res.status(200).json({
    success: true,
    data: {
      token,
      user: userResponse,
    },
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});
