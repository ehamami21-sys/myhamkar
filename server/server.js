const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config();

const { User, Job, SiteSettings, Contact } = require('./models');

const app = express();

// ==================== Middleware ====================
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

// ==================== Middleware احراز هویت ====================
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'لطفاً وارد شوید' });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'توکن نامعتبر یا منقضی شده' });
  }
}

// ==================== Middleware فقط ادمین ====================
function adminMiddleware(req, res, next) {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ message: 'دسترسی غیرمجاز' });
  }
  next();
}

// ==================== API: ثبت‌نام ====================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, phone, password, city, role } = req.body;

    // اعتبارسنجی
    if (!name || !phone || !password || !city) {
      return res.status(400).json({ message: 'اسم، شماره تماس، شهر و رمز عبور الزامی است' });
    }

    if (password.length < 4) {
      return res.status(400).json({ message: 'رمز عبور حداقل ۴ کاراکتر باشد' });
    }

    // بررسی تکراری نبودن شماره
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ message: 'این شماره تماس قبلاً ثبت شده است' });
    }

    // هش کردن پسورد
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // ساخت کاربر
    const userData = {
      name,
      phone,
      city,
      role: role || 'worker',
      password: hashedPassword,
      whatsapp: req.body.whatsapp || '',
      skills: req.body.skills || [],
      experience: req.body.experience || '',
      about: req.body.about || '',
      company: req.body.company || ''
    };

    const user = new User(userData);
    await user.save();

    // ساخت توکن
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      message: 'ثبت‌نام با موفقیت انجام شد',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        city: user.city,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: ورود ====================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ message: 'شماره تماس و رمز عبور الزامی است' });
    }

    const user = await User.findOne({ phone, isActive: true });
    if (!user) {
      return res.status(400).json({ message: 'کاربری با این شماره یافت نشد' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'رمز عبور اشتباه است' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      message: 'ورود موفقیت‌آمیز',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        city: user.city,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: دریافت پروفایل کاربر ====================
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'کاربر یافت نشد' });
    }
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: ویرایش پروفایل ====================
app.put('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const updates = {};
    const allowedFields = ['name', 'whatsapp', 'city', 'skills', 'experience', 'about', 'company'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'کاربر یافت نشد' });
    }

    res.json({ message: 'پروفایل با موفقیت ویرایش شد', user });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: ثبت آگهی ====================
app.post('/api/jobs', authMiddleware, async (req, res) => {
  try {
    const { title, description, city, skills, salary, contactPhone, expireDate } = req.body;

    if (!title || !city || !contactPhone) {
      return res.status(400).json({ message: 'عنوان، شهر و شماره تماس الزامی است' });
    }

    const job = new Job({
      title,
      description: description || '',
      city,
      skills: skills || [],
      salary: salary || 'توافقی',
      contactPhone,
      employer: req.userId,
      expireDate: expireDate || undefined
    });

    await job.save();

    res.status(201).json({ message: 'آگهی با موفقیت ثبت شد', job });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: دریافت همه آگهی‌ها ====================
app.get('/api/jobs', async (req, res) => {
  try {
    const { city, skill, search, page = 1, limit = 20 } = req.query;
    
    const filter = { isActive: true, expireDate: { $gte: new Date() } };
    
    if (city) filter.city = new RegExp(city, 'i');
    if (skill) filter.skills = new RegExp(skill, 'i');
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const jobs = await Job.find(filter)
      .populate('employer', 'name phone company')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(filter);

    res.json({
      jobs,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: دریافت یک آگهی ====================
app.get('/api/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'name phone company city');
    
    if (!job) {
      return res.status(404).json({ message: 'آگهی یافت نشد' });
    }

    // افزایش بازدید
    job.views += 1;
    await job.save();

    res.json(job);
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: حذف آگهی توسط کارفرما ====================
app.delete('/api/jobs/:id', authMiddleware, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ message: 'آگهی یافت نشد' });
    }

    if (job.employer.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'شما مجاز به حذف این آگهی نیستید' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'آگهی با موفقیت حذف شد' });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: گرفتن لیست کارگرها ====================
app.get('/api/workers', async (req, res) => {
  try {
    const { city, skill, search, page = 1, limit = 20 } = req.query;
    
    const filter = { role: 'worker', isActive: true };
    
    if (city) filter.city = new RegExp(city, 'i');
    if (skill) filter.skills = new RegExp(skill, 'i');
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { skills: new RegExp(search, 'i') },
        { about: new RegExp(search, 'i') }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const workers = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      workers,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: گرفتن پروفایل یک کارگر ====================
app.get('/api/workers/:id', async (req, res) => {
  try {
    const worker = await User.findOne({ _id: req.params.id, role: 'worker' })
      .select('-password');
    
    if (!worker) {
      return res.status(404).json({ message: 'کارگر یافت نشد' });
    }

    res.json(worker);
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: تنظیمات سایت (عمومی) ====================
app.get('/api/settings', async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== API: تماس با ما ====================
app.post('/api/contact', async (req, res) => {
  try {
    const { name, phone, message } = req.body;
    
    if (!name || !phone) {
      return res.status(400).json({ message: 'نام و شماره تماس الزامی است' });
    }

    const contact = new Contact({ name, phone, message });
    await contact.save();

    res.status(201).json({ message: 'پیام شما با موفقیت ارسال شد' });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== پنل ادمین: ورود ====================
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
      // ساخت یا پیدا کردن ادمین
      let admin = await User.findOne({ role: 'admin' });
      if (!admin) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD, salt);
        
        admin = new User({
          name: 'مدیر سیستم',
          phone: '0000000000',
          city: 'کابل',
          role: 'admin',
          password: hashedPassword
        });
        await admin.save();
      }

      const token = jwt.sign(
        { userId: admin._id, role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({ message: 'ورود موفق', token });
    }

    res.status(400).json({ message: 'نام کاربری یا رمز عبور اشتباه است' });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== پنل ادمین: آمار ====================
app.get('/api/admin/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalWorkers = await User.countDocuments({ role: 'worker' });
    const totalEmployers = await User.countDocuments({ role: 'employer' });
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ isActive: true, expireDate: { $gte: new Date() } });
    const totalContacts = await Contact.countDocuments();
    const unreadContacts = await Contact.countDocuments({ isRead: false });

    res.json({
      totalUsers,
      totalWorkers,
      totalEmployers,
      totalJobs,
      activeJobs,
      totalContacts,
      unreadContacts
    });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== پنل ادمین: مدیریت کاربران ====================
app.get('/api/admin/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await User.countDocuments();

    res.json({ users, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// پنل ادمین: حذف کاربر
app.delete('/api/admin/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'کاربر یافت نشد' });
    }
    res.json({ message: 'کاربر با موفقیت حذف شد' });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// پنل ادمین: ویرایش کاربر
app.put('/api/admin/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updates = {};
    const allowedFields = ['name', 'phone', 'city', 'role', 'isActive', 'skills', 'company'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'کاربر یافت نشد' });
    }

    res.json({ message: 'کاربر با موفقیت ویرایش شد', user });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== پنل ادمین: مدیریت آگهی‌ها ====================
app.get('/api/admin/jobs', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const jobs = await Job.find()
      .populate('employer', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Job.countDocuments();

    res.json({ jobs, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// پنل ادمین: حذف آگهی
app.delete('/api/admin/jobs/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'آگهی یافت نشد' });
    }
    res.json({ message: 'آگهی با موفقیت حذف شد' });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// پنل ادمین: ویرایش آگهی
app.put('/api/admin/jobs/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updates = {};
    const allowedFields = ['title', 'description', 'city', 'skills', 'salary', 'contactPhone', 'isActive', 'expireDate'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({ message: 'آگهی یافت نشد' });
    }

    res.json({ message: 'آگهی با موفقیت ویرایش شد', job });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== پنل ادمین: تنظیمات سایت ====================
app.get('/api/admin/settings', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = await SiteSettings.create({});
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

app.put('/api/admin/settings', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updates = {};
    const allowedFields = ['siteName', 'siteDescription', 'primaryColor', 'secondaryColor', 'contactEmail', 'contactPhone', 'aboutUs', 'logo', 'ads', 'languages'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    updates.updatedAt = new Date();

    let settings = await SiteSettings.findOneAndUpdate(
      {},
      { $set: updates },
      { new: true, upsert: true }
    );

    res.json({ message: 'تنظیمات با موفقیت ذخیره شد', settings });
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== پنل ادمین: پیام‌های تماس ====================
app.get('/api/admin/contacts', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

app.put('/api/admin/contacts/:id/read', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    res.json(contact);
  } catch (err) {
    res.status(500).json({ message: 'خطای سرور', error: err.message });
  }
});

// ==================== اتصال و اجرا ====================
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/hamkar';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ متصل به MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 سرور همکار روی پورت ${PORT} اجرا شد`);
    });
  })
  .catch((err) => {
    console.error('❌ خطای اتصال به MongoDB:', err.message);
    process.exit(1);
  });