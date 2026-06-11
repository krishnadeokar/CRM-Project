const testUsersAndProducts = async () => {
    const baseUrl = 'http://localhost:5000/api';
    let adminToken;
    let managerId;
    let agentId;
    let productId;

    // 1. Login as Admin
    console.log('--- Authenticating Admin ---');
    try {
        const res = await fetch(`${baseUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@acme.com', password: 'password123' })
        });
        const data = await res.json();
        if (res.status === 200) {
            adminToken = data.token;
            console.log('Admin Logged In');
        } else {
            console.error('Admin Login Failed', data);
            return;
        }
    } catch (err) { console.error(err); return; }

    // 2. Create Manager
    console.log('\n--- Creating Manager ---');
    try {
        const res = await fetch(`${baseUrl}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Manager',
                email: `manager${Date.now()}@acme.com`,
                password: 'password123',
                role: 'Manager'
            })
        });
        const data = await res.json();
        console.log('Create Manager Status:', res.status);
        managerId = data._id;
        console.log('Manager ID:', managerId);
    } catch (err) { console.error(err); }

    // 3. Create Agent
    console.log('\n--- Creating Agent ---');
    try {
        const res = await fetch(`${baseUrl}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Agent',
                email: `agent${Date.now()}@acme.com`,
                password: 'password123',
                role: 'Agent',
                managerId: managerId
            })
        });
        const data = await res.json();
        console.log('Create Agent Status:', res.status);
        agentId = data._id;
        console.log('Agent ID:', agentId);
    } catch (err) { console.error(err); }

    // 4. Get All Users
    console.log('\n--- Fetching All Users ---');
    try {
        const res = await fetch(`${baseUrl}/users`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const data = await res.json();
        console.log('Users Count:', data.length);
    } catch (err) { console.error(err); }

    // 5. Get User By ID
    if (agentId) {
        console.log('\n--- Get User By ID ---');
        try {
            const res = await fetch(`${baseUrl}/users/${agentId}`, {
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            console.log('Get User Status:', res.status);
            console.log('User:', data.name, '-', data.role);
        } catch (err) { console.error(err); }
    }

    // 6. Update User
    if (agentId) {
        console.log('\n--- Updating Agent ---');
        try {
            const res = await fetch(`${baseUrl}/users/${agentId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({ name: 'Updated Agent Name' })
            });
            const data = await res.json();
            console.log('Update Status:', res.status);
            console.log('Updated Name:', data.name);
        } catch (err) { console.error(err); }
    }

    // 7. Create Product
    console.log('\n--- Creating Product ---');
    try {
        const res = await fetch(`${baseUrl}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Penthouse',
                location: 'New York',
                description: 'Luxury penthouse in Manhattan',
                properties: { beds: 3, baths: 2 }
            })
        });
        const data = await res.json();
        console.log('Create Product Status:', res.status);
        productId = data._id;
    } catch (err) { console.error(err); }

    // 8. Get All Products
    console.log('\n--- Fetching Products ---');
    try {
        const res = await fetch(`${baseUrl}/products`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const data = await res.json();
        console.log('Products Count:', data.length);
    } catch (err) { console.error(err); }

    // 9. Get Product By ID
    if (productId) {
        console.log('\n--- Get Product By ID ---');
        try {
            const res = await fetch(`${baseUrl}/products/${productId}`, {
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            console.log('Get Product Status:', res.status);
            console.log('Product:', data.name);
        } catch (err) { console.error(err); }
    }

    // 10. Update Product
    if (productId) {
        console.log('\n--- Updating Product ---');
        try {
            const res = await fetch(`${baseUrl}/products/${productId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({ name: 'Updated Penthouse' })
            });
            const data = await res.json();
            console.log('Update Product Status:', res.status);
            console.log('Updated Name:', data.name);
        } catch (err) { console.error(err); }
    }

    // 11. Delete Product
    if (productId) {
        console.log('\n--- Deleting Product ---');
        try {
            const res = await fetch(`${baseUrl}/products/${productId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            console.log('Delete Status:', res.status);
            console.log('Response:', data.message);
        } catch (err) { console.error(err); }
    }

    // 12. Delete Agent
    if (agentId) {
        console.log('\n--- Deleting Agent ---');
        try {
            const res = await fetch(`${baseUrl}/users/${agentId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            console.log('Delete Agent Status:', res.status);
            console.log('Response:', data.message);
        } catch (err) { console.error(err); }
    }
};

testUsersAndProducts();
