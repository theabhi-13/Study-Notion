const mongoose = require('mongoose');
require('dotenv').config();
const Course = require('./models/course');

mongoose.connect(process.env.MONGODB_URL).then(async () => {
    const count = await Course.countDocuments();
    console.log("Course Count:", count);
    const c = await Course.findOne();
    if (c) console.log("Sample Thumbnail:", c.thumbnail);
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
