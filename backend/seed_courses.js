const mongoose = require('mongoose');
require('dotenv').config();
const Category = require('./models/Category');
const Course = require('./models/Course');
const User = require('./models/user');

const categoryData = [
    { name: "Web Development", description: "Learn how to build websites and web applications." },
    { name: "Artificial Intelligence", description: "Explore the world of AI and Machine Learning." },
    { name: "Data Science", description: "Analyze data to gain insights and make informed decisions." },
    { name: "Mobile Development", description: "Build apps for iOS and Android." },
    { name: "DevOps", description: "Bridge the gap between development and operations." }
];

const courseTitles = {
    "Web Development": ["Full Stack React", "Node.js Masterclass", "CSS Grid & Flexbox", "JavaScript for Beginners", "Advanced React Patterns"],
    "Artificial Intelligence": ["Intro to ML", "Deep Learning with Python", "NLP Fundamentals", "Computer Vision Basics", "AI Ethics"],
    "Data Science": ["Python for Data Science", "Data Visualization", "Big Data Analytics", "SQL Mastery", "Statistics for Data Science"],
    "Mobile Development": ["iOS Development with Swift", "Android Development with Kotlin", "React Native Bootcamp", "Flutter Essentials", "Mobile UX Design"],
    "DevOps": ["Docker & Kubernetes", "CI/CD Pipelines", "AWS Solutions Architect", "Terraform Infrastructure", "Linux Administration"]
};

// Helper to get random price < 10
const getRandomPrice = () => Math.floor(Math.random() * 9) + 1;

const seedCourses = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("DB Connected");

        // Find the instructor
        const instructorEmail = "instructor@studynotion.com";
        const instructor = await User.findOne({ email: instructorEmail, accountType: "Instructor" });

        if (!instructor) {
            console.error("Instructor not found. Please run seed_users.js first.");
            process.exit(1);
        }

        console.log(`Found Instructor: ${instructor.firstName} ${instructor.lastName}`);

        for (const cat of categoryData) {
            // Check if category exists, else create
            let category = await Category.findOne({ name: cat.name });
            if (!category) {
                category = await Category.create(cat);
                console.log(`Created Category: ${category.name}`);
            } else {
                console.log(`Category ${category.name} already exists.`);
            }

            // Create courses for this category
            const titles = courseTitles[cat.name] || [];

            for (const title of titles) {
                // Check if course already exists (by name and instructor to avoid duplicates on re-run)
                const existingCourse = await Course.findOne({ courseName: title, instructor: instructor._id });

                if (existingCourse) {
                    console.log(`Course "${title}" already exists.`);
                    // Ensure connection consistency if needed, but skipping for simplicity in seed
                    continue;
                }

                const price = getRandomPrice(); // Price < 10
                const newCourse = await Course.create({
                    courseName: title,
                    courseDescription: `Complete guide to ${title}. Master the concepts and build real-world projects.`,
                    instructor: instructor._id,
                    whatYouWillLearn: `You will learn everything about ${title}.`,
                    price: price,
                    thumbnail: `https://placehold.co/600x400?text=${encodeURIComponent(title)}`,
                    category: category._id,
                    tag: [cat.name, title.split(" ")[0]],
                    instructions: ["Watch the videos", "Complete the assignments", "Ask questions in forum"],
                    status: "Published",
                    studentsEnrolled: [],
                    ratingAndReviews: [],
                    createdAt: new Date(),
                    updatedAt: new Date()
                });

                console.log(`Created Course: "${title}" - Price: $${price}`);

                // Add course to Category
                await Category.findByIdAndUpdate(category._id, {
                    $push: { courses: newCourse._id }
                });

                // Add course to Instructor
                await User.findByIdAndUpdate(instructor._id, {
                    $push: { courses: newCourse._id }
                });
            }
        }

        console.log("Course seeding complete.");
        process.exit(0);

    } catch (error) {
        console.error("Error seeding courses:", error);
        process.exit(1);
    }
};

seedCourses();
