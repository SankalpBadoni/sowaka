require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Company = require('./models/Company');
const User = require('./models/User');
const ReviewCycle = require('./models/ReviewCycle');
const Feedback = require('./models/Feedback');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/performance_eval');
    console.log('Connected to MongoDB for seeding');

    // Clear existing data
    await Company.deleteMany({});
    await User.deleteMany({});
    await ReviewCycle.deleteMany({});
    await Feedback.deleteMany({});

    console.log('Database cleared');

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    // ==========================================
    // Scenario A: Ashoka Textiles (Hierarchical)
    // ==========================================
    const ashoka = await Company.create({ name: 'Ashoka Textiles' });

    const ashokaCOO = await User.create({
      companyId: ashoka._id,
      name: 'COO',
      email: 'coo@ashoka.com',
      password,
      roles: ['Manager']
    });

    const rohan = await User.create({
      companyId: ashoka._id,
      name: 'Rohan',
      email: 'rohan@ashoka.com',
      password,
      roles: ['Manager', 'Employee'],
      managerId: ashokaCOO._id
    });

    const priya = await User.create({
      companyId: ashoka._id,
      name: 'Priya',
      email: 'priya@ashoka.com',
      password,
      roles: ['Manager', 'Employee'],
      managerId: rohan._id
    });

    // Priya's 6 team members
    const priyaTeamIds = [];
    for (let i = 1; i <= 6; i++) {
      const emp = await User.create({
        companyId: ashoka._id,
        name: `Ashoka Emp ${i}`,
        email: `emp${i}@ashoka.com`,
        password,
        roles: ['Employee'],
        managerId: priya._id
      });
      priyaTeamIds.push(emp._id);
    }

    const kavitaHR = await User.create({
      companyId: ashoka._id,
      name: 'Kavita',
      email: 'kavita@ashoka.com',
      password,
      roles: ['HR', 'Employee'] // Testing multiple roles
    });

    // Review Cycles for Ashoka
    const pastCycle = await ReviewCycle.create({
      companyId: ashoka._id,
      name: 'July 2026 Review',
      month: 'July',
      year: 2026,
      status: 'Closed'
    });

    const currentCycle = await ReviewCycle.create({
      companyId: ashoka._id,
      name: 'August 2026 Review',
      month: 'August',
      year: 2026,
      status: 'Active'
    });

    // Generate past feedback for Priya's team
    for (const empId of priyaTeamIds) {
      await Feedback.create({
        companyId: ashoka._id,
        reviewCycleId: pastCycle._id,
        reviewerId: priya._id,
        revieweeId: empId,
        status: 'Submitted',
        metrics: {
          ownership: { score: 4, comment: 'Good ownership' },
          communication: { score: 5, comment: 'Great communication' },
          qualityOfWork: { score: 4, comment: 'Solid work' },
          teamwork: { score: 3, comment: 'Needs to collaborate more' },
          reliability: { score: 5, comment: 'Very reliable' }
        }
      });
    }

    // Generate current pending feedback for Priya's team (so HR sees pending)
    for (const empId of priyaTeamIds) {
      await Feedback.create({
        companyId: ashoka._id,
        reviewCycleId: currentCycle._id,
        reviewerId: priya._id,
        revieweeId: empId,
        status: 'Pending'
      });
    }

    // Rohan reviewing Priya (Pending)
    await Feedback.create({
      companyId: ashoka._id,
      reviewCycleId: currentCycle._id,
      reviewerId: rohan._id,
      revieweeId: priya._id,
      status: 'Pending'
    });


    // ==========================================
    // Scenario B: Bright Path Consulting (Flat)
    // ==========================================
    const brightPath = await Company.create({ name: 'Bright Path Consulting' });

    const founder = await User.create({
      companyId: brightPath._id,
      name: 'Founder',
      email: 'founder@brightpath.com',
      password,
      roles: ['Manager']
    });

    const brightPathCycle = await ReviewCycle.create({
      companyId: brightPath._id,
      name: 'August 2026 Review',
      month: 'August',
      year: 2026,
      status: 'Active'
    });

    for (let i = 1; i <= 8; i++) {
      const emp = await User.create({
        companyId: brightPath._id,
        name: `BrightPath Emp ${i}`,
        email: `bp_emp${i}@brightpath.com`,
        password,
        roles: ['Employee'],
        managerId: founder._id
      });

      await Feedback.create({
        companyId: brightPath._id,
        reviewCycleId: brightPathCycle._id,
        reviewerId: founder._id,
        revieweeId: emp._id,
        status: 'Pending'
      });
    }

    console.log('Database seeded successfully');
    console.log('Sample Logins (Password for all: password123):');
    console.log('HR (Ashoka): kavita@ashoka.com');
    console.log('Manager (Ashoka): priya@ashoka.com');
    console.log('Employee (Ashoka): emp1@ashoka.com');
    console.log('Founder (Bright Path): founder@brightpath.com');

    process.exit();
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
