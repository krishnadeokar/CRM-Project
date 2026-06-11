const testAuth = async () => {
    const baseUrl = 'http://localhost:5000/api/auth';

    // Test Data
    const registerData = {
        userName: 'Test Single Tenant Admin',
        email: `admin${Date.now()}@test.com`,
        password: 'password123'
    };

    // 1. Register
    console.log('--- Testing Registration ---');
    try {
        const regRes = await fetch(`${baseUrl}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(registerData)
        });
        const regJson = await regRes.json();
        console.log('Register Status:', regRes.status);
        console.log('Register Response:', regJson);

        if (regRes.status === 201) {
            // 2. Login
            console.log('\n--- Testing Login ---');
            const loginRes = await fetch(`${baseUrl}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: registerData.email,
                    password: registerData.password
                })
            });
            const loginJson = await loginRes.json();
            console.log('Login Status:', loginRes.status);
            console.log('Login Response:', loginJson);

            // 3. Login with wrong password
            console.log('\n--- Testing Login with Wrong Password ---');
            const badLoginRes = await fetch(`${baseUrl}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: registerData.email,
                    password: 'wrongpassword'
                })
            });
            const badLoginJson = await badLoginRes.json();
            console.log('Bad Login Status:', badLoginRes.status);
            console.log('Bad Login Response:', badLoginJson);

            // 4. Register duplicate user
            console.log('\n--- Testing Duplicate Registration ---');
            const dupRes = await fetch(`${baseUrl}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(registerData)
            });
            const dupJson = await dupRes.json();
            console.log('Duplicate Register Status:', dupRes.status);
            console.log('Duplicate Register Response:', dupJson);
        }
    } catch (error) {
        console.error('Error:', error);
    }
};

testAuth();
