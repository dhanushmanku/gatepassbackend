// Shared configurations and utilities
const APP_CONFIG = {
    // API URL configuration
    API_URL: window.location.hostname === 'localhost' 
        ? 'http://localhost:3000'
        : 'https://gate-pass-system-server.onrender.com', // Production server URL - update this to your actual server URL
    APP_NAME: 'Gate Pass System',
    ORGANIZATION_NAME: 'College Access Management',
    AUTO_REFRESH_INTERVAL: 5000,
    TOAST_DURATION: 3000,
    REQUEST_TIMEOUT: 15000, // 15 seconds timeout
    IS_PRODUCTION: window.location.hostname !== 'localhost'
};

// Toast notification system
class Toast {
    static show(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type} fade-in`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, APP_CONFIG.TOAST_DURATION);
    }
}

// Authentication management
class Auth {
    static getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }
    
    static setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }
    
    static logout() {
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
    
    static checkAuth(allowedRoles = []) {
        const user = this.getUser();
        if (!user || (allowedRoles.length && !allowedRoles.includes(user.role))) {
            this.logout();
            return false;
        }
        return user;
    }
}

// API client with enhanced error handling and timeout
class ApiClient {
    static async request(endpoint, options = {}) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), APP_CONFIG.REQUEST_TIMEOUT);
            
            const apiUrl = APP_CONFIG.API_URL;
            
            console.log(`Making API request to: ${apiUrl}${endpoint}`);
            
            // Add debugging information
            console.log('Request details:', {
                url: `${apiUrl}${endpoint}`,
                method: options.method || 'GET',
                headers: options.headers,
                body: options.body ? JSON.parse(options.body) : undefined
            });
            
            const response = await fetch(`${apiUrl}${endpoint}`, {
                ...options,
                signal: controller.signal,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...options.headers
                },
                mode: 'cors' // Explicitly enable CORS
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Server not found. Please check your connection and API configuration.');
                }
                if (response.status === 500) {
                    throw new Error('Server error. Please try again later.');
                }
                if (response.status === 403 || response.status === 401) {
                    throw new Error('Access denied. Please check your API configuration.');
                }
                // Try to get detailed error message from response
                try {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Network response was not ok');
                } catch (e) {
                    throw new Error(`Network error (${response.status}). Please check API configuration.`);
                }
            }
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.message || 'Operation failed');
            }
            
            return data;
        } catch (error) {
            if (error.name === 'AbortError') {
                Toast.show('Request timed out. Please check your connection and try again.', 'error');
            } else if (error.message.includes('Failed to fetch') || error.message.includes('Network error')) {
                Toast.show('Cannot connect to server. Please check your internet connection.', 'error');
            } else if (!error.message.includes('Operation failed')) {
                Toast.show(error.message, 'error');
            } else {
                Toast.show(error.message, 'error');
            }
            throw error;
        }
    }
}

// Loading state management
class LoadingState {
    static show(element) {
        element.classList.add('loading');
        element.disabled = true;
    }
    
    static hide(element) {
        element.classList.remove('loading');
        element.disabled = false;
    }
}

// Date formatter
class DateFormatter {
    static format(dateString) {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// QR Code manager
class QRCodeManager {
    static create(element, data, options = {}) {
        element.innerHTML = '';
        return new QRCode(element, {
            text: data,
            width: 256,
            height: 256,
            colorDark: '#03505d',
            colorLight: '#ffffff',
            ...options
        });
    }
}

// Export all utilities
window.APP = {
    config: APP_CONFIG,
    Toast,
    Auth,
    ApiClient,
    LoadingState,
    DateFormatter,
    QRCodeManager
};