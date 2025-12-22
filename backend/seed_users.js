const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/user');
const Profile = require('./models/profile');
const bcrypt = require('bcrypt');

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("DB Connected");

        const passwordPlain = "#Thestudy13";
        const hashedPassword = await bcrypt.hash(passwordPlain, 10);

        const usersToSeed = [
            {
                email: "as9261747@gmail.com",
                firstName: "Abhishek",
                lastName: "Kumar Singh",
                accountType: "Admin",
                about: "Admin User"
            },
            {
                email: "instructor@studynotion.com",
                firstName: "Instructor",
                lastName: "User",
                accountType: "Instructor",
                about: "Instructor User"
            },
            {
                email: "student@studynotion.com",
                firstName: "Student",
                lastName: "User",
                accountType: "Student",
                about: "Student User"
            }
        ];

        for (const user of usersToSeed) {
            const existingUser = await User.findOne({ email: user.email });

            if (existingUser) {
                console.log(`User ${user.email} already exists. Updating...`);
                existingUser.firstName = user.firstName;
                existingUser.lastName = user.lastName;
                existingUser.password = hashedPassword;
                existingUser.accountType = user.accountType;

                // Ensure profile exists
                if (!existingUser.additionalDetails) {
                    const profile = await Profile.create({
                        gender: "Male",
                        dateOfBirth: null,
                        about: user.about,
                        contactNumber: null
                    });
                    existingUser.additionalDetails = profile._id;
                }
                existingUser.image = `https://api.dicebear.com/5.x/initials/svg?seed=${user.firstName} ${user.lastName}`;

                await existingUser.save();
                console.log(`User ${user.email} updated successfully.`);
            } else {
                console.log(`Creating new ${user.accountType} user (${user.email})...`);
                const profile = await Profile.create({
                    gender: "Male",
                    dateOfBirth: null,
                    about: user.about,
                    contactNumber: null
                });

                await User.create({
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    password: hashedPassword,
                    accountType: user.accountType,
                    additionalDetails: profile._id,
                    image: `https://api.dicebear.com/5.x/initials/svg?seed=${user.firstName} ${user.lastName}`,
                    active: true,
                    approved: true
                });
                console.log(`User ${user.email} created successfully.`);
            }
        }

        console.log("Seeding complete.");
        process.exit(0);

    } catch (error) {
        console.error("Error seeding users:", error);
        process.exit(1);
    }
};

seedUsers();
