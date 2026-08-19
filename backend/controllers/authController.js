const jwt = require('jsonwebtoken');
const Shopkeeper = require('../models/Shopkeeper');
const Company = require('../models/Company');
const { sendOtpEmail, generateOtp } = require('../utils/sendEmail');

const OTP_EXPIRY_MINUTES = 10;

function signToken(user, role) {
  return jwt.sign(
    { id: user._id, role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '7d' }
  );
}

async function issueOtp(userDoc, name, role) {
  const otp = generateOtp();
  userDoc.otp = otp;
  userDoc.otpExpires = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  await userDoc.save();
  try {
    await sendOtpEmail({ to: userDoc.email, name, otp, role });
  } catch (err) {
    console.error('Email send failed:', err.message);
    // In dev mode, log the OTP so you can still test
    if (process.env.NODE_ENV !== 'production') console.log(`⚠️ OTP for ${userDoc.email}: ${otp}`);
  }
}

/* ============== SHOPKEEPER ============== */

exports.registerShopkeeper = async (req, res) => {
  try {
    const { shopName, ownerName, email, password, mobile, address, city, pincode } = req.body;
    if (!shopName || !ownerName || !email || !password || !mobile) {
      return res.status(400).json({ ok: false, message: 'Please fill all required fields' });
    }

    const existing = await Shopkeeper.findOne({ email: email.toLowerCase() });
    if (existing && existing.isVerified) {
      return res.status(409).json({ ok: false, message: 'Email already registered' });
    }

    let shop;
    if (existing && !existing.isVerified) {
      // Let user re-register with fresh OTP
      existing.shopName = shopName; existing.ownerName = ownerName;
      existing.password = password; existing.mobile = mobile;
      existing.address = address; existing.city = city; existing.pincode = pincode;
      shop = existing;
    } else {
      shop = new Shopkeeper({ shopName, ownerName, email, password, mobile, address, city, pincode });
    }
    await shop.save();
    await issueOtp(shop, ownerName, 'shopkeeper');

    return res.json({ ok: true, message: 'OTP sent to your email', email: shop.email });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.verifyShopkeeperOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const shop = await Shopkeeper.findOne({ email: email?.toLowerCase() }).select('+otp +otpExpires');
    if (!shop) return res.status(404).json({ ok: false, message: 'Account not found' });
    if (!shop.otp || !shop.otpExpires) return res.status(400).json({ ok: false, message: 'No OTP pending' });
    if (shop.otpExpires.getTime() < Date.now()) return res.status(400).json({ ok: false, message: 'OTP expired — request a new one' });
    if (shop.otp !== String(otp).trim()) return res.status(400).json({ ok: false, message: 'Incorrect OTP' });

    shop.isVerified = true;
    shop.otp = undefined;
    shop.otpExpires = undefined;
    await shop.save();

    const token = signToken(shop, 'shopkeeper');
    return res.json({
      ok: true,
      message: 'Email verified — welcome to AgencyScout!',
      token,
      user: { id: shop._id, shopName: shop.shopName, ownerName: shop.ownerName, email: shop.email },
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.resendShopkeeperOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const shop = await Shopkeeper.findOne({ email: email?.toLowerCase() });
    if (!shop) return res.status(404).json({ ok: false, message: 'Account not found' });
    if (shop.isVerified) return res.status(400).json({ ok: false, message: 'Already verified' });
    await issueOtp(shop, shop.ownerName, 'shopkeeper');
    return res.json({ ok: true, message: 'OTP resent to your email' });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.loginShopkeeper = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ ok: false, message: 'Please enter email and password' });

    const shop = await Shopkeeper.findOne({ email: email.toLowerCase() }).select('+password');
    if (!shop) return res.status(401).json({ ok: false, message: 'No account with this email — please register first' });
    if (!shop.isVerified) return res.status(403).json({ ok: false, message: 'Email not verified — please complete OTP verification', needsVerification: true });

    const ok = await shop.comparePassword(password);
    if (!ok) return res.status(401).json({ ok: false, message: 'Incorrect password' });

    const token = signToken(shop, 'shopkeeper');
    return res.json({
      ok: true,
      message: 'Welcome back!',
      token,
      user: { id: shop._id, shopName: shop.shopName, ownerName: shop.ownerName, email: shop.email },
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

/* ============== COMPANY ============== */

exports.registerCompany = async (req, res) => {
  try {
    const { companyName, ownerName, email, password, mobile, address } = req.body;
    if (!companyName || !ownerName || !email || !password || !mobile) {
      return res.status(400).json({ ok: false, message: 'Please fill all required fields' });
    }

    const existing = await Company.findOne({ email: email.toLowerCase() });
    if (existing && existing.isVerified) {
      return res.status(409).json({ ok: false, message: 'Email already registered' });
    }

    let co;
    if (existing && !existing.isVerified) {
      existing.companyName = companyName; existing.ownerName = ownerName;
      existing.password = password; existing.mobile = mobile; existing.address = address;
      co = existing;
    } else {
      co = new Company({
        companyName, ownerName, email, password, mobile, address,
        logo: companyName.charAt(0).toUpperCase(),
        color: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
      });
    }
    await co.save();
    await issueOtp(co, ownerName, 'company');

    return res.json({ ok: true, message: 'OTP sent to your email', email: co.email });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.verifyCompanyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const co = await Company.findOne({ email: email?.toLowerCase() }).select('+otp +otpExpires');
    if (!co) return res.status(404).json({ ok: false, message: 'Account not found' });
    if (!co.otp || !co.otpExpires) return res.status(400).json({ ok: false, message: 'No OTP pending' });
    if (co.otpExpires.getTime() < Date.now()) return res.status(400).json({ ok: false, message: 'OTP expired — request a new one' });
    if (co.otp !== String(otp).trim()) return res.status(400).json({ ok: false, message: 'Incorrect OTP' });

    co.isVerified = true;
    co.otp = undefined;
    co.otpExpires = undefined;
    await co.save();

    const token = signToken(co, 'company');
    return res.json({
      ok: true,
      message: 'Email verified — welcome to AgencyScout!',
      token,
      user: { id: co._id, companyName: co.companyName, email: co.email },
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.resendCompanyOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const co = await Company.findOne({ email: email?.toLowerCase() });
    if (!co) return res.status(404).json({ ok: false, message: 'Account not found' });
    if (co.isVerified) return res.status(400).json({ ok: false, message: 'Already verified' });
    await issueOtp(co, co.ownerName, 'company');
    return res.json({ ok: true, message: 'OTP resent to your email' });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};

exports.loginCompany = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ ok: false, message: 'Please enter email and password' });

    const co = await Company.findOne({ email: email.toLowerCase() }).select('+password');
    if (!co) return res.status(401).json({ ok: false, message: 'No account with this email — please register first' });
    if (!co.isVerified) return res.status(403).json({ ok: false, message: 'Email not verified — please complete OTP verification', needsVerification: true });

    const ok = await co.comparePassword(password);
    if (!ok) return res.status(401).json({ ok: false, message: 'Incorrect password' });

    const token = signToken(co, 'company');
    return res.json({
      ok: true,
      message: 'Welcome back!',
      token,
      user: { id: co._id, companyName: co.companyName, email: co.email },
    });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message });
  }
};
