import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/user.model';
import { ApiError } from '../utils/apiError';

export class AuthService {
  private static signToken(id: string): string {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'd5da564c1d480e1e9368bbdc6b82e1630f4aa86df9cda839c65aff46540a5107', {
      expiresIn: (process.env.JWT_EXPIRES_IN as string) || '7d',
    } as jwt.SignOptions);
  }

  static async register(userData: Partial<IUser>) {
    const { name, email, password } = userData;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError(400, 'User already exists');
    }

    const user = await User.create({ name, email, password });
    const token = this.signToken(user._id.toString());

    const userResponse = user.toObject();
    delete (userResponse as any).password;

    return { token, user: userResponse };
  }

  static async login(credentials: Partial<IUser>) {
    const { email, password } = credentials;

    if (!email || !password) {
      throw new ApiError(400, 'Please provide email and password');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const token = this.signToken(user._id.toString());
    const userResponse = user.toObject();
    delete (userResponse as any).password;

    return { token, user: userResponse };
  }
}
