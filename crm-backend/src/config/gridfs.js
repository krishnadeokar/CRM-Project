const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');

let bucket;

/**
 * Initialize GridFS bucket.
 * Call this AFTER mongoose.connect() has resolved.
 */
const initGridFS = () => {
    const db = mongoose.connection.db;
    bucket = new GridFSBucket(db, { bucketName: 'documents' });
    console.log('GridFS bucket initialized');
    return bucket;
};

/**
 * Get the GridFS bucket (lazy-init if needed).
 */
const getBucket = () => {
    if (!bucket) {
        return initGridFS();
    }
    return bucket;
};

module.exports = { initGridFS, getBucket };
