const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { asyncHandler } = require('../utils/helpers');

function formatUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    isActive: user.isActive,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

exports.register = asyncHandler(async (req, res) => {
  const { fullName, email, mobile, password, confirmPassword } = req.body;

  if (!fullName || !email || !mobile || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide full name, email, mobile number, and password.',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Passwords do not match.',
    });
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.',
    });
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    fullName: fullName.trim(),
    email: email.toLowerCase().trim(),
    mobile: mobile.trim(),
    passwordHash,
    role: 'customer',
    lastLoginAt: new Date(),
  });

  const token = generateToken(user);
  res.status(201).json({
    success: true,
    message: 'Welcome to NEW AURA! Your account has been created.',
    token,
    user: formatUser(user),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please enter both email and password.',
    });
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: 'Your account has been deactivated. Contact support for assistance.',
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = generateToken(user);
  res.json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: formatUser(user),
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: formatUser(req.user),
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { fullName, mobile, avatar } = req.body;
  const user = await User.findById(req.user._id);

  if (fullName !== undefined) user.fullName = fullName.trim();
  if (mobile !== undefined) user.mobile = mobile.trim();
  if (avatar !== undefined) user.avatar = avatar.trim();

  await user.save();
  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatUser(user),
  });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current password and new password are required.',
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'New password must be at least 6 characters long.',
    });
  }

  if (confirmPassword !== undefined && newPassword !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'New password and confirmation do not match.',
    });
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.status(400).json({
      success: false,
      message: 'Current password is incorrect.',
    });
  }

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});
