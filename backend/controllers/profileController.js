const Shopkeeper = require('../models/Shopkeeper');
const Company = require('../models/Company');

/** GET /api/profile/me — returns the currently authenticated user */
exports.me = async (req, res) => {
  try {
    const Model = req.user.role === 'company' ? Company : Shopkeeper;
    const user = await Model.findById(req.user.id);
    if (!user) return res.status(404).json({ ok: false, message: 'Account not found' });
    return res.json({ ok: true, role: req.user.role, user });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** PATCH /api/profile/me — update profile */
exports.update = async (req, res) => {
  try {
    const Model = req.user.role === 'company' ? Company : Shopkeeper;
    const user = await Model.findById(req.user.id);
    if (!user) return res.status(404).json({ ok: false, message: 'Account not found' });

    const allowedShopkeeper = ['shopName','ownerName','mobile','address','city','pincode','gstin'];
    const allowedCompany    = ['companyName','ownerName','mobile','address','logo','color','tag','gstin','creditDays','serviceablePincodes','etaDaysByZone'];
    const allowed = req.user.role === 'company' ? allowedCompany : allowedShopkeeper;

    allowed.forEach(f => {
      if (req.body[f] !== undefined) user[f] = req.body[f];
    });
    await user.save();
    return res.json({ ok: true, user });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/** POST /api/profile/change-password — Body: { oldPassword, newPassword } */
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ ok: false, message: 'New password must be at least 6 characters' });
    }
    const Model = req.user.role === 'company' ? Company : Shopkeeper;
    const user = await Model.findById(req.user.id).select('+password');
    if (!user) return res.status(404).json({ ok: false, message: 'Account not found' });
    const ok = await user.comparePassword(oldPassword);
    if (!ok) return res.status(401).json({ ok: false, message: 'Old password is incorrect' });
    user.password = newPassword;
    await user.save();
    return res.json({ ok: true, message: 'Password changed successfully' });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};
