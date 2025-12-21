const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/user');
const Category = require('./models/category');
const Profile = require('./models/profile');
const Course = require('./models/course');
const Section = require('./models/section');
const SubSection = require('./models/subSection');
const RatingAndReview = require('./models/ratingAndReview');
const CourseProgress = require('./models/courseProgress');
const bcrypt = require('bcrypt');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("DB Connected");
    } catch (error) {
        console.log("DB Connection Failed");
        console.error(error);
        process.exit(1);
    }
};

const getRandomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const getRandomElement = (arr) => arr[Math.floor(Math.random() * arr.length)];
const imageUrl = (seed) => `https://api.dicebear.com/5.x/initials/svg?seed=${seed}`;

const courseNames = [
    "Complete Web Development Bootcamp", "React JS Masterclass", "Angular for Beginners",
    "Node JS Advanced Concepts", "Python for Data Science", "Machine Learning A-Z",
    "Deep Learning Specialization", "Cyber Security Fundamentals", "Cloud Computing with AWS",
    "DevOps Masterclass", "UI/UX Design Essentials", "Mobile App Development with Flutter",
    "Java Programming for Beginners", "C++ System Programming", "Ethical Hacking Course"
];

const courseImageMap = {
    "Complete Web Development Bootcamp": "https://images.unsplash.com/photo-1547658719-da2b51169166?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "React JS Masterclass": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Angular for Beginners": "https://images.unsplash.com/photo-1561736778-92e52a7769ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Node JS Advanced Concepts": "https://images.unsplash.com/photo-1627398242454-45a1465c2479?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Python for Data Science": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Machine Learning A-Z": "https://images.unsplash.com/photo-1555255707-c07a664f6197?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Deep Learning Specialization": "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Cyber Security Fundamentals": "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Cloud Computing with AWS": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "DevOps Masterclass": "https://images.unsplash.com/photo-1667372393119-c81c0cda1aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "UI/UX Design Essentials": "https://images.unsplash.com/photo-1561070791-2526d30994b5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Mobile App Development with Flutter": "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Java Programming for Beginners": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "C++ System Programming": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "Ethical Hacking Course": "https://images.unsplash.com/photo-1563206767-5b1d97289374?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
};

const categoryNames = [
    { name: "Web Development", description: "Learn Web Development" },
    { name: "Artificial Intelligence", description: "Learn AI and ML" },
    { name: "Data Science", description: "Data Analysis and Big Data" },
    { name: "Cyber Security", description: "Network Security and Hacking" },
    { name: "Mobile Development", description: "Android and iOS Apps" }
];

const seedData = async () => {
    try {
        console.log("Clearing existing data...");
        await User.deleteMany({});
        await Category.deleteMany({});
        await Profile.deleteMany({});
        await Course.deleteMany({});
        await Section.deleteMany({});
        await SubSection.deleteMany({});
        await RatingAndReview.deleteMany({});
        await CourseProgress.deleteMany({});

        // Create Categories
        console.log("Creating Categories...");
        const categories = await Category.create(categoryNames);

        const password = await bcrypt.hash("Password123", 10);

        // Create Admin
        console.log("Creating Admin...");
        const adminProfile = await Profile.create({ gender: "Male", dateOfBirth: "1980-01-01", about: "Admin User", contactNumber: 1234567899 });
        await User.create({
            firstName: "Admin", lastName: "User", email: "admin@test.com", password: password, accountType: "Admin",
            additionalDetails: adminProfile._id, image: imageUrl("Admin")
        });

        // Create Instructors
        console.log("Creating Instructors...");
        const instructors = [];
        for (let i = 1; i <= 5; i++) {
            const profile = await Profile.create({ gender: "Male", dateOfBirth: "1990-01-01", about: `Instructor ${i}`, contactNumber: 9000000000 + i });
            const user = await User.create({
                firstName: `Instructor`, lastName: `${i}`, email: `instructor${i}@test.com`, password: password, accountType: "Instructor",
                additionalDetails: profile._id, image: imageUrl(`Instructor${i}`)
            });
            instructors.push(user);
        }

        // Create Students
        console.log("Creating Students...");
        for (let i = 1; i <= 10; i++) {
            const profile = await Profile.create({ gender: i % 2 === 0 ? "Female" : "Male", dateOfBirth: "2000-01-01", about: `Student ${i}`, contactNumber: 8000000000 + i });
            await User.create({
                firstName: `Student`, lastName: `${i}`, email: `student${i}@test.com`, password: password, accountType: "Student",
                additionalDetails: profile._id, image: imageUrl(`Student${i}`)
            });
        }

        // Create Courses
        console.log("Creating Courses...");
        let cheapCourseCount = 0;

        // Ensure at least 2 courses are cheap (1-5 Rs)
        // We will loop through courseNames and assign a random instructor and category
        for (let i = 0; i < courseNames.length; i++) {
            const instructor = getRandomElement(instructors);
            const category = getRandomElement(categories);

            let price;
            if (cheapCourseCount < 2) {
                price = getRandomInt(1, 5);
                cheapCourseCount++;
            } else {
                // Randomly decide if this is also cheap or normal price
                price = Math.random() > 0.8 ? getRandomInt(1, 5) : getRandomInt(499, 5000);
            }

            const course = await Course.create({
                courseName: courseNames[i],
                courseDescription: `Complete guide to ${courseNames[i]}. Learn from basics to advanced.`,
                instructor: instructor._id,
                whatYouWillLearn: "Everything you need to know about this topic.",
                price: price,
                thumbnail: courseImageMap[courseNames[i]] || `https://via.placeholder.com/300/000000/FFFFFF/?text=${courseNames[i].replace(/\s/g, '+')}`,

                category: category._id,
                tag: ["Education", "Tech", "Programming"],
                status: "Published",
                instructions: ["Watch all videos", "Respect others in forum"],
                studentsEnrolled: []
            });

            // Add course to Category
            await Category.findByIdAndUpdate(category._id, { $push: { courses: course._id } });
            // Add course to Instructor
            await User.findByIdAndUpdate(instructor._id, { $push: { courses: course._id } });

            // Add Sections and SubSections
            const numSections = getRandomInt(3, 5);
            for (let s = 1; s <= numSections; s++) {
                const section = await Section.create({ sectionName: `Section ${s}: Introduction`, courseId: course._id });
                await Course.findByIdAndUpdate(course._id, { $push: { courseContent: section._id } });

                const numSubSections = getRandomInt(2, 3);
                for (let sub = 1; sub <= numSubSections; sub++) {
                    const subSection = await SubSection.create({
                        title: `Lecture ${s}.${sub}`,
                        timeDuration: "10:00",
                        description: "This is a sample video description.",
                        videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" // Rick Roll implies placeholder video
                    });
                    await Section.findByIdAndUpdate(section._id, { $push: { subSection: subSection._id } });
                }
            }
        }

        console.log("Comprehensive Seed Completed Successfully");
        process.exit();

    } catch (error) {
        console.error("Error seeding data:", error);
        process.exit(1);
    }
};

connectDB().then(seedData);
