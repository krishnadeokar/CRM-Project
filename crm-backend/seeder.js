const mongoose = require('mongoose');
const dotenv = require('dotenv');
const colors = require('colors');
const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Lead = require('./src/models/Lead');
const CallLog = require('./src/models/CallLog');
const LeadProduct = require('./src/models/LeadProduct');
const Application = require('./src/models/Application');
const Document = require('./src/models/Document');

// Load env vars
dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...'.green.inverse);

        // Clear existing data
        await User.deleteMany();
        await Product.deleteMany();
        await Lead.deleteMany();
        await CallLog.deleteMany();
        await LeadProduct.deleteMany();
        await Application.deleteMany();
        await Document.deleteMany();
        console.log('Data Destroyed...'.red.inverse);

        // ✅ ONLY TWO REAL USERS (UNIQUE EMAIL SAFE)
        const admin = await User.create({
            name: 'Ayush Admin',
            email: 'ayushuddhavsasane@gmail.com',
            password: 'password123',
            role: 'Admin'
        });

        const manager = await User.create({
            name: 'Dhiraj Manager',
            email: 'dhirajwagh2004@gmail.com',
            password: 'password123',
            role: 'Manager'
        });

        // 🔥 Reuse users for other roles (NO duplicate emails)
        const agent = admin;
        const customer = manager;

        console.log('Users Created (Only 2 Emails Used Everywhere)'.green);

        // 2. Create Products
        const product1 = await Product.create({
            name: 'Luxury Villa',
            description: '4BHK Villa with pool',
            location: 'Beverly Hills',
            address: '123 Palm Dr',
            thumbnail: 'https://example.com/thumb.jpg',
            images: [
                'https://example.com/img1.jpg',
                'https://example.com/img2.jpg'
            ],
            properties: { bedrooms: 4, bathrooms: 5, sqft: 5000 }
        });

        const product2 = await Product.create({
            name: 'City Apartment',
            description: '2BHK modern apartment',
            location: 'Manhattan',
            address: '456 Park Ave',
            properties: { bedrooms: 2, bathrooms: 2, sqft: 1200 }
        });

        console.log(`Products Created: ${product1.name}, ${product2.name}`.green);

        // 3. Create Leads (ONLY 2 EMAILS USED)
        const lead1 = await Lead.create({
            name: 'Jane Doe',
            email: 'ayushuddhavsasane@gmail.com',
            phone: '555-987-6543',
            source: 'Facebook',
            status: 'New',
            notes: 'Interested in villas',
            assignedTo: agent._id
        });

        const lead2 = await Lead.create({
            name: 'Bob Smith',
            email: 'dhirajwagh2004@gmail.com',
            phone: '555-123-4567',
            source: 'Website',
            status: 'Contacted',
            notes: 'Looking for apartments'
        });

        console.log(`Leads Created: ${lead1.name}, ${lead2.name}`.green);

        // 4. Link Leads to Products
        const leadProduct1 = await LeadProduct.create({
            leadId: lead1._id,
            productId: product1._id,
            status: 'Interested'
        });

        const leadProduct2 = await LeadProduct.create({
            leadId: lead2._id,
            productId: product2._id,
            status: 'New'
        });

        console.log('Leads Linked to Products'.green);

        // 5. Create Call Logs
        await CallLog.create({
            leadId: lead1._id,
            agentId: agent._id,
            leadProductId: leadProduct1._id,
            notes: 'Called, willing to visit tomorrow.',
            followupDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        await CallLog.create({
            leadId: lead2._id,
            agentId: agent._id,
            leadProductId: leadProduct2._id,
            notes: 'Left voicemail, will try again.',
            followupDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
        });

        console.log('Call Logs Created'.green);

        // 6. Create Application
        const application = await Application.create({
            leadProductId: leadProduct1._id,
            leadId: lead1._id,
            userId: customer._id,
            amount: 500000,
            status: 'Under Review'
        });

        console.log(`Application Created: ${application._id}`.green);

        // 7. Create Documents
        await Document.create({
            url: '/uploads/sample_id_proof.pdf',
            type: 'ID Proof',
            applicationId: application._id,
            userId: customer._id,
            status: 'Verified'
        });

        await Document.create({
            url: '/uploads/sample_address_proof.pdf',
            type: 'Address Proof',
            applicationId: application._id,
            userId: customer._id,
            status: 'Pending'
        });

        console.log('Documents Created'.green);

        console.log('\nData Imported!'.green.inverse);
        console.log('\nLogin Credentials:'.cyan);
        console.log('  ayushuddhavsasane@gmail.com / password123');
        console.log('  dhirajwagh2004@gmail.com / password123');

        process.exit();
    } catch (err) {
        console.error(`${err}`.red.inverse);
        process.exit(1);
    }
};

seedData();