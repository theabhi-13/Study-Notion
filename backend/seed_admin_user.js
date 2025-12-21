const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/user');
const Profile = require('./models/profile');
const bcrypt = require('bcrypt');

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("DB Connected");

        const email = "as9261747@gmail.com";
        const firstName = "Abhishek";
        const lastName = "Kumar Singh"; // Splitting logic might be needed if schema enforces strict first/last
        // Actually schema has firstName and lastName. "Abhishek Kumar Singh" -> First: Abhishek, Last: Kumar Singh (or similar)

        // Let's use:
        // First: Abhishek
        // Last: Kumar Singh

        const passwordPlain = "#Thestudy13";
        const hashedPassword = await bcrypt.hash(passwordPlain, 10);

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log("User already exists. Updating credentials...");
            existingUser.firstName = "Abhishek";
            existingUser.lastName = "Kumar Singh";
            existingUser.password = hashedPassword;
            existingUser.accountType = "Admin";
            // Ensure they have a profile
            if (!existingUser.additionalDetails) {
                const profile = await Profile.create({
                    gender: "Male",
                    dateOfBirth: null,
                    about: "Admin User",
                    contactNumber: null
                });
                existingUser.additionalDetails = profile._id;
            }
            // Ensure image
            existingUser.image = `https://api.dicebear.com/5.x/initials/svg?seed=Abhishek Kumar Singh`;

            await existingUser.save();
            console.log("Admin user updated successfully.");
        } else {
            console.log("Creating new Admin user...");
            const profile = await Profile.create({
                gender: "Male",
                dateOfBirth: null,
                about: "Admin User",
                contactNumber: null
            });

            await User.create({
                firstName: "Abhishek",
                lastName: "Kumar Singh",
                email: email,
                password: hashedPassword,
                accountType: "Admin",
                additionalDetails: profile._id,
                image: `https://api.dicebear.com/5.x/initials/svg?seed=Abhishek Kumar Singh`,
                active: true,
                approved: true
            });
            console.log("Admin user created successfully.");
        }

        process.exit(0);

    } catch (error) {
        console.error("Error seeding admin:", error);
        process.exit(1);
    }
};

seedAdmin();
