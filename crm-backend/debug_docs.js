const mongoose = require('mongoose');
const Document = require('./src/models/Document');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const docs = await Document.find().sort({ createdAt: -1 }).limit(5);
        console.log(`Found ${docs.length} recent documents`);

        docs.forEach(doc => {
            console.log('\n-------------------');
            console.log('ID:', doc._id);
            console.log('Type:', doc.type);
            console.log('DB URL (raw):', doc.url);

            // Check file existence
            const absolutePath = path.resolve(process.cwd(), doc.url);
            const exists = fs.existsSync(absolutePath);
            console.log('Absolute Path:', absolutePath);
            console.log('File Exists on Disk?', exists);

            // Expected Serve path
            const expectedUrl = 'http://localhost:5000/' + doc.url.replace(/\\/g, '/');
            console.log('Expected Access URL:', expectedUrl);
        });

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
};

run();
