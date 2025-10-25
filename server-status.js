// Server status checker
class ServerStatus {
    static async check() {
        try {
            const response = await fetch(`${APP.config.API_URL}/api/health`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Server returned ${response.status}`);
            }

            const data = await response.json();
            console.log('Server status:', data);
            return true;
        } catch (error) {
            console.error('Server connection error:', error);
            APP.Toast.show('Cannot connect to server. Please contact support.', 'error');
            return false;
        }
    }
}

// Add to global APP object
window.APP.ServerStatus = ServerStatus;

// Check server status on page load
document.addEventListener('DOMContentLoaded', () => {
    ServerStatus.check().then(isConnected => {
        if (!isConnected) {
            console.error('Failed to connect to server on page load');
        }
    });
});