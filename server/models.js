const mongoose = require('mongoose');

// ==================== مدل کاربر ====================
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'اسم الزامی است'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'شماره تماس الزامی است'],
    unique: true,
    trim: true
  },
  whatsapp: {
    type: String,
    default: '',
    trim: true
  },
  city: {
    type: String,
    required: [true, 'شهر الزامی است'],
    trim: true
  },
  role: {
    type: String,
    enum: ['worker', 'employer', 'admin'],
    required: true
  },
  // فیلدهای مخصوص کارگر
  skills: {
    type: [String],
    default: []
  },
  experience: {
    type: String,
    default: ''
  },
  about: {
    type: String,
    default: ''
  },
  // فیلد مخصوص کارفرما
  company: {
    type: String,
    default: ''
  },
  password: {
    type: String,
    required: [true, 'رمز عبور الزامی است'],
    minlength: [4, 'رمز عبور حداقل ۴ کاراکتر باشد']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ==================== مدل آگهی شغل ====================
const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'عنوان شغل الزامی است'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  city: {
    type: String,
    required: [true, 'شهر الزامی است'],
    trim: true
  },
  skills: {
    type: [String],
    default: []
  },
  salary: {
    type: String,
    default: 'توافقی'
  },
  contactPhone: {
    type: String,
    required: [true, 'شماره تماس الزامی است'],
    trim: true
  },
  employer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  expireDate: {
    type: Date,
    default: function() {
      // پیش‌فرض ۳۰ روز بعد
      const d = new Date();
      d.setDate(d.getDate() + 30);
      return d;
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ==================== مدل تنظیمات سایت ====================
const siteSettingsSchema = new mongoose.Schema({
  siteName: {
    type: String,
    default: 'همکار'
  },
  siteDescription: {
    type: String,
    default: 'پلتفرم کاریابی افغانستان - پیدا کردن کار و کارگر'
  },
  primaryColor: {
    type: String,
    default: '#1a237e'
  },
  secondaryColor: {
    type: String,
    default: '#ff6f00'
  },
  contactEmail: {
    type: String,
    default: ''
  },
  contactPhone: {
    type: String,
    default: ''
  },
  aboutUs: {
    type: String,
    default: ''
  },
  logo: {
    type: String,
    default: ''
  },
  ads: [{
    imageUrl: String,
    linkUrl: String,
    title: String,
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  languages: {
    type: [String],
    default: ['fa', 'ps']
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// ==================== مدل پیام تماس (اختیاری) ====================
const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  message: {
    type: String,
    default: ''
  },
  isRead: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ==================== خروجی ====================
module.exports = {
  User: mongoose.model('User', userSchema),
  Job: mongoose.model('Job', jobSchema),
  SiteSettings: mongoose.model('SiteSettings', siteSettingsSchema),
  Contact: mongoose.model('Contact', contactSchema)
};