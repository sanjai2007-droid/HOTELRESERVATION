const API_BASE = 'http://localhost:8080/api';

// Globals
let currentUser = null;

// Initialize app
function initApp() {
    const savedUser = localStorage.getItem('hotel_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateNavState();
    }
}

// Router - basic SPA functionality
function loadPage(page) {
    fetch(`pages/${page}.html`)
        .then(response => {
            if (!response.ok) throw new Error("Page not found");
            return response.text();
        })
        .then(html => {
            const contentDiv = document.getElementById('app-content');
            contentDiv.innerHTML = html;
            
            // Execute scripts found in the loaded HTML
            const scripts = contentDiv.querySelectorAll('script');
            scripts.forEach(oldScript => {
                const newScript = document.createElement('script');
                Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
                newScript.appendChild(document.createTextNode(oldScript.innerHTML));
                oldScript.parentNode.replaceChild(newScript, oldScript);
            });

            // Execute page specific scripts
            if(page === 'rooms') loadRooms();
            if(page === 'home') loadFeaturedRooms();
            if(page === 'booking') {
                if(!currentUser) {
                    loadPage('login');
                    showAlert('Please login to view your bookings', 'error');
                } else {
                    loadMyBookings();
                }
            }
            if(page === 'admin') {
                if(!currentUser || currentUser.role !== 'ADMIN') {
                    loadPage('home');
                    showAlert('Unauthorized access', 'error');
                } else {
                    loadAdminData();
                }
            }
        })
        .catch(err => console.error(err));
}

// Update Nav bar based on auth
function updateNavState() {
    const authBtn = document.getElementById('auth-btn');
    const myBookingsBtn = document.getElementById('my-bookings-btn');
    const adminBtn = document.getElementById('admin-panel-btn');

    if (currentUser) {
        authBtn.innerText = 'Logout';
        authBtn.onclick = logout;
        myBookingsBtn.style.display = 'inline-block';
        if (currentUser.role === 'ADMIN') {
            adminBtn.style.display = 'inline-block';
        }
    } else {
        authBtn.innerText = 'Login';
        authBtn.onclick = () => loadPage('login');
        myBookingsBtn.style.display = 'none';
        adminBtn.style.display = 'none';
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('hotel_user');
    updateNavState();
    loadPage('home');
}

// Helper: Show Beautiful Alert
function showAlert(message, type = 'success') {
    const existing = document.getElementById('custom-alert');
    if (existing) existing.remove();

    const alertBox = document.createElement('div');
    alertBox.id = 'custom-alert';
    alertBox.style.position = 'fixed';
    alertBox.style.top = '20px';
    alertBox.style.right = '20px';
    alertBox.style.padding = '15px 20px';
    alertBox.style.borderRadius = '8px';
    alertBox.style.color = '#fff';
    alertBox.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    alertBox.style.zIndex = '9999';
    alertBox.style.fontSize = '1rem';
    alertBox.style.fontWeight = '500';
    alertBox.style.transition = 'all 0.3s ease';
    alertBox.style.opacity = '0';
    alertBox.style.transform = 'translateY(-20px)';
    
    if (type === 'success') {
        alertBox.style.backgroundColor = '#48bb78';
        alertBox.innerHTML = `✅ ${message}`;
    } else {
        alertBox.style.backgroundColor = '#f56565';
        alertBox.innerHTML = `⚠️ ${message}`;
    }
    
    document.body.appendChild(alertBox);
    
    // Animate In
    setTimeout(() => {
        alertBox.style.opacity = '1';
        alertBox.style.transform = 'translateY(0)';
    }, 10);

    // Animate Out
    setTimeout(() => {
        alertBox.style.opacity = '0';
        alertBox.style.transform = 'translateY(-20px)';
        setTimeout(() => alertBox.remove(), 300);
    }, 3000);
}

// --- Mock Backend Data (Fallback if Java Server is not running) ---
let mockRooms = [
    { id: 1, roomNumber: '101', type: 'Standard', price: 100.00, capacity: 2, description: 'Cozy standard room with city view.', imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&q=80', isAvailable: true },
    { id: 2, roomNumber: '201', type: 'Deluxe', price: 180.00, capacity: 3, description: 'Spacious deluxe room with a king-size bed.', imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80', isAvailable: true },
    { id: 3, roomNumber: '301', type: 'Suite', price: 350.00, capacity: 4, description: 'Luxury suite featuring a private balcony and jacuzzi.', imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80', isAvailable: true },
    { id: 4, roomNumber: '102', type: 'Standard', price: 100.00, capacity: 2, description: 'Comfortable standard room.', imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55dd58022a9?auto=format&fit=crop&q=80', isAvailable: true },
    { id: 5, roomNumber: '202', type: 'Deluxe', price: 180.00, capacity: 3, description: 'Premium deluxe room perfectly suited for families.', imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&q=80', isAvailable: false }
];
let mockUsers = [
    { id: 1, username: 'admin', role: 'ADMIN', email: 'admin@hotel.com', password: '123' },
    { id: 2, username: 'john', role: 'USER', email: 'john@example.com', password: '123' }
];
let mockBookings = [
    { id: 1, user: mockUsers[1], room: mockRooms[2], checkInDate: '2026-05-10', checkOutDate: '2026-05-12', totalPrice: 700.00, status: 'PENDING' }
];

async function handleMockRequest(endpoint, method, body) {
    console.log(`Fallback Mock API hit: ${method} ${endpoint}`);
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Rooms API
            if (endpoint.includes('/rooms/available')) resolve(mockRooms.filter(r => r.isAvailable));
            if (endpoint === '/rooms') resolve(mockRooms);
            
            // Login & Register API
            if (endpoint === '/users/login') {
                const user = mockUsers.find(u => u.username === body.username && u.password === body.password);
                if (user) resolve(user); else reject(new Error('Invalid credentials (Try username: admin, password: 123)'));
            }
            if (endpoint === '/users/register') {
                const newUser = { id: Date.now(), username: body.username, role: 'USER', email: body.email, password: body.password };
                mockUsers.push(newUser);
                resolve(newUser);
            }

            // Bookings API
            if (method === 'GET' && endpoint.includes('/bookings/user/')) {
                const userId = parseInt(endpoint.split('/').pop());
                resolve(mockBookings.filter(b => b.user.id === userId));
            }
            if (method === 'GET' && endpoint === '/bookings') {
                resolve(mockBookings);
            }
            if (method === 'POST' && endpoint === '/bookings') {
                const room = mockRooms.find(r => r.id == body.roomId);
                const user = mockUsers.find(u => u.id == body.userId);
                const newBooking = {
                    id: Date.now(), user, room,
                    checkInDate: body.checkInDate, checkOutDate: body.checkOutDate,
                    totalPrice: room.price * 2, // simplified mock price
                    status: 'PENDING'
                };
                mockBookings.push(newBooking);
                room.isAvailable = false; // mock state update
                resolve(newBooking);
            }
            if (method === 'PUT' && endpoint.includes('/status')) {
                const bookingId = parseInt(endpoint.split('/')[2]);
                const booking = mockBookings.find(b => b.id === bookingId);
                if (booking) {
                    booking.status = body.status;
                    if(body.status === 'CANCELLED') booking.room.isAvailable = true;
                    resolve(booking);
                } else reject(new Error('Booking not found'));
            }
        }, 300); // simulate network delay
    });
}

// --- Fetch Wrappers (Auto-Fallback if Backend is down) ---
async function fetchAPI(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body) options.body = JSON.stringify(body);

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        if (!response.ok) {
            let errStr = await response.text();
            throw new Error(errStr);
        }
        const text = await response.text();
        return text ? JSON.parse(text) : {};
    } catch (error) {
        // Fallback to Mock Data if Java Server is not reachable!
        console.warn('Java Backend is offline! Falling back to Mock API Data to keep site working smoothly.');
        return handleMockRequest(endpoint, method, body);
    }
}
