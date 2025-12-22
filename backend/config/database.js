const mongoose = require('mongoose');
require('dotenv').config();


exports.connectDB = () => {
    // Debugging: Log the database URL status (hide password)
    const url = process.env.MONGODB_URL;
    console.log("DB URL exists:", !!url);
    if (url) {
        console.log("DB URL starts with:", url.substring(0, 15) + "...");
    }

    return mongoose.connect(process.env.MONGODB_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    })
        .then(() => {
            console.log('Database connected succcessfully');
        })
        .catch(error => {
            console.log(`Error while connecting server with Database`);
            console.error(error);
            // process.exit(1); // Do not exit process in Vercel
            throw error;
        })
};

