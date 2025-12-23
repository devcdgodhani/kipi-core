import { Injectable, UnauthorizedException, ConflictException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersRepository } from './users.repository';
import { RolesRepository } from '../roles/roles.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as crypto from 'crypto';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly rolesRepository: RolesRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.usersRepository.findOne({ 
      $or: [{ email: registerDto.email }, { phone: registerDto.phone }] 
    }).catch(() => null);

    if (existingUser) {
      throw new ConflictException('User with this email or phone already exists');
    }

    // Get role based on roleType
    const roleType = registerDto.roleType || 'customer';
    const roleName = roleType === 'reseller' ? 'Reseller' : 'Customer';
    const role = await this.rolesRepository.findOne({ name: roleName });

    if (!role) {
      throw new NotFoundException(`Role ${roleName} not found. Please seed default roles first.`);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    // Generate OTP for verification
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = await this.usersRepository.create({
      name: registerDto.name,
      email: registerDto.email,
      phone: registerDto.phone,
      password: hashedPassword,
      role: role._id,
      otpCode,
      otpExpires,
      isVerified: false,
      isActive: true,
      addresses: [],
    } as any);

    // TODO: Send OTP via WhatsApp/Email
    console.log(`OTP for ${user.phone}: ${otpCode}`);

    return {
      message: 'Registration successful. Please verify your phone number.',
      userId: user._id,
      otpSent: true,
    };
  }

  async login(loginDto: LoginDto) {
    const user = await this.usersRepository.findOne({ email: loginDto.email }).catch(() => null);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Update last login
    await this.usersRepository.findOneAndUpdate(
      { _id: user._id },
      { lastLogin: new Date() },
    );

    // Get role with permissions
    const role = await this.rolesRepository.findOne({ _id: user.role });

    const payload = {
      sub: user._id,
      email: user.email,
      role: role.name,
      permissions: role.permissions,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: role.name,
        isVerified: user.isVerified,
      },
    };
  }

  async verifyOtp(userId: string, otp: string) {
    const user = await this.usersRepository.findOne({ _id: userId });

    if (!user.otpCode || !user.otpExpires) {
      throw new UnauthorizedException('No OTP found for this user');
    }

    if (new Date() > user.otpExpires) {
      throw new UnauthorizedException('OTP has expired');
    }

    if (user.otpCode !== otp) {
      throw new UnauthorizedException('Invalid OTP');
    }

    await this.usersRepository.findOneAndUpdate(
      { _id: userId },
      { isVerified: true, otpCode: undefined, otpExpires: undefined },
    );

    return { message: 'Phone number verified successfully' };
  }

  async forgotPassword(email: string) {
    const user = await this.usersRepository.findOne({ email }).catch(() => null);

    if (!user) {
      // Don't reveal if user exists
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetPasswordToken = await bcrypt.hash(resetToken, 10);
    const resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await this.usersRepository.findOneAndUpdate(
      { _id: user._id },
      { resetPasswordToken, resetPasswordExpires },
    );

    // TODO: Send reset link via email
    console.log(`Reset token for ${email}: ${resetToken}`);

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(token: string, newPassword: string) {
    const users = await this.usersRepository.find({});
    let user = null;

    for (const u of users) {
      if (u.resetPasswordToken && u.resetPasswordExpires) {
        const isValid = await bcrypt.compare(token, u.resetPasswordToken);
        if (isValid && new Date() < u.resetPasswordExpires) {
          user = u;
          break;
        }
      }
    }

    if (!user) {
      throw new UnauthorizedException('Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.usersRepository.findOneAndUpdate(
      { _id: user._id },
      {
        password: hashedPassword,
        resetPasswordToken: undefined,
        resetPasswordExpires: undefined,
      },
    );

    return { message: 'Password reset successfully' };
  }

  async getProfile(userId: string) {
    const user = await this.usersRepository.findOne({ _id: userId });
    const role = await this.rolesRepository.findOne({ _id: user.role });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: role.name,
      addresses: user.addresses,
      isVerified: user.isVerified,
      lastLogin: user.lastLogin,
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    return this.usersRepository.findOneAndUpdate(
      { _id: userId },
      updateProfileDto,
    );
  }

  // Admin methods
  async getAllUsers(filters?: any) {
    return this.usersRepository.find(filters || {});
  }

  async getUserById(id: string) {
    return this.usersRepository.findOne({ _id: id });
  }

  async blockUser(id: string) {
    return this.usersRepository.findOneAndUpdate(
      { _id: id },
      { isActive: false },
    );
  }

  async unblockUser(id: string) {
    return this.usersRepository.findOneAndUpdate(
      { _id: id },
      { isActive: true },
    );
  }
}
