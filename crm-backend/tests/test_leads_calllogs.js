const testLeadsAndCallLogs = async () => {
    const baseUrl = 'http://localhost:5000/api';
    let adminToken;
    let leadId;
    let leadProductId;
    let agentId;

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
            console.error('Login Failed');
            return;
        }
    } catch (err) { console.error(err); return; }

    // 2. Create a Product first (needed for lead creation)
    console.log('\n--- Creating Product ---');
    let productId;
    try {
        const res = await fetch(`${baseUrl}/products`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Product for Lead',
                location: 'Test City',
                description: 'Product for testing lead creation'
            })
        });
        const data = await res.json();
        console.log('Create Product Status:', res.status);
        productId = data._id;
    } catch (err) { console.error(err); }

    // 3. Create Lead (with specific product)
    console.log('\n--- Creating Lead (with Product) ---');
    try {
        const res = await fetch(`${baseUrl}/leads`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Lead 1',
                email: 'lead1@test.com',
                phone: '1234567890',
                source: 'Website',
                productId: productId
            })
        });
        const data = await res.json();
        console.log('Create Lead Status:', res.status);
        leadId = data.lead._id;
        leadProductId = data.leadProduct._id;
        console.log('Lead ID:', leadId);
        console.log('LeadProduct ID:', leadProductId);
    } catch (err) { console.error(err); }

    // 4. Create Lead (without product - defaults to oldest)
    console.log('\n--- Creating Lead (without Product - defaults to oldest) ---');
    try {
        const res = await fetch(`${baseUrl}/leads`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Lead 2',
                email: 'lead2@test.com',
                phone: '9876543210',
                source: 'Referral'
            })
        });
        const data = await res.json();
        console.log('Create Lead (no product) Status:', res.status);
        console.log('Default Product assigned:', data.leadProduct.productId);
    } catch (err) { console.error(err); }

    // 5. Get All Leads
    console.log('\n--- Fetching Leads ---');
    try {
        const res = await fetch(`${baseUrl}/leads`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const data = await res.json();
        console.log('Leads Count:', data.length);
    } catch (err) { console.error(err); }

    // 6. Get Lead By ID
    if (leadId) {
        console.log('\n--- Get Lead By ID ---');
        try {
            const res = await fetch(`${baseUrl}/leads/${leadId}`, {
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            console.log('Get Lead Status:', res.status);
            console.log('Lead:', data.name, '-', data.status);
        } catch (err) { console.error(err); }
    }

    // 7. Update Lead Status
    if (leadId) {
        console.log('\n--- Updating Lead Status ---');
        try {
            const res = await fetch(`${baseUrl}/leads/${leadId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    status: 'Contacted',
                    notes: 'Spoke with the lead, interested'
                })
            });
            const data = await res.json();
            console.log('Update Status:', res.status);
            console.log('New Lead Status:', data.status);
        } catch (err) { console.error(err); }
    }

    // 8. Create Agent for assignment test
    console.log('\n--- Creating Agent for Assignment ---');
    try {
        const res = await fetch(`${baseUrl}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify({
                name: 'Test Agent for Leads',
                email: `agent_lead_${Date.now()}@acme.com`,
                password: 'password123',
                role: 'Agent'
            })
        });
        const data = await res.json();
        agentId = data._id;
        console.log('Agent ID:', agentId);
    } catch (err) { console.error(err); }

    // 9. Assign Lead to Agent
    if (leadId && agentId) {
        console.log('\n--- Assigning Lead to Agent ---');
        try {
            const res = await fetch(`${baseUrl}/leads/${leadId}/assign`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({ agentId: agentId })
            });
            const data = await res.json();
            console.log('Assign Status:', res.status);
            console.log('Assigned To:', data.assignedTo?.name);
        } catch (err) { console.error(err); }
    }

    // 10. Create Call Log (with leadProductId)
    if (leadId && leadProductId) {
        console.log('\n--- Creating Call Log ---');
        try {
            const res = await fetch(`${baseUrl}/call-logs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    leadId: leadId,
                    leadProductId: leadProductId,
                    notes: 'Discussed product, lead is very interested',
                    followupDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 1 week
                })
            });
            const data = await res.json();
            console.log('Create Call Log Status:', res.status);
            console.log('Call Log ID:', data._id);
        } catch (err) { console.error(err); }

        // 11. Get Call Logs by Lead
        console.log('\n--- Fetching Call Logs ---');
        try {
            const res = await fetch(`${baseUrl}/call-logs/lead/${leadId}`, {
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            console.log('Call Logs Count:', data.length);
        } catch (err) { console.error(err); }
    }

    // 12. Delete Lead
    if (leadId) {
        console.log('\n--- Deleting Lead ---');
        try {
            const res = await fetch(`${baseUrl}/leads/${leadId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${adminToken}` }
            });
            const data = await res.json();
            console.log('Delete Lead Status:', res.status);
            console.log('Response:', data.message);
        } catch (err) { console.error(err); }
    }
};

testLeadsAndCallLogs();
