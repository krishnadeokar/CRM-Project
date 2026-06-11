require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { initGridFS } = require('./config/gridfs');

const PORT = process.env.PORT || 5000;

// Connect to Database, then initialize GridFS
connectDB().then(() => {
    initGridFS();
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
