const Address = require('../models/Address');
const { asyncHandler } = require('../utils/helpers');

exports.getAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ success: true, addresses });
});

exports.createAddress = asyncHandler(async (req, res) => {
  const { fullName, mobile, pincode, addressLine1, addressLine2, city, state, landmark, label, isDefault } = req.body;

  const existingCount = await Address.countDocuments({ user: req.user._id });
  const shouldBeDefault = Boolean(isDefault) || existingCount === 0;

  if (shouldBeDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
  }

  const address = await Address.create({
    user: req.user._id,
    fullName,
    mobile,
    pincode,
    addressLine1,
    addressLine2,
    city,
    state,
    landmark,
    label: label || 'Home',
    isDefault: shouldBeDefault,
  });

  res.status(201).json({
    success: true,
    message: 'Address saved successfully.',
    address,
  });
});

exports.updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, user: req.user._id });
  if (!address) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }

  const fields = ['fullName', 'mobile', 'pincode', 'addressLine1', 'addressLine2', 'city', 'state', 'landmark', 'label'];
  for (const field of fields) {
    if (req.body[field] !== undefined) address[field] = req.body[field];
  }

  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user._id }, { isDefault: false });
    address.isDefault = true;
  }

  await address.save();
  res.json({
    success: true,
    message: 'Address updated successfully.',
    address,
  });
});

exports.deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!address) {
    return res.status(404).json({ success: false, message: 'Address not found.' });
  }

  if (address.isDefault) {
    const nextAddr = await Address.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    if (nextAddr) {
      nextAddr.isDefault = true;
      await nextAddr.save();
    }
  }

  res.json({ success: true, message: 'Address deleted.' });
});
