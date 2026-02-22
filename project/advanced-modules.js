/**
 * Advanced Modules for Autism AI Assistant
 * Handles API communication, authentication, and data persistence
 */

class APIHandler {
    constructor(baseUrl = 'http://localhost:5000/api') {
        this.baseUrl = baseUrl;
        this.token = null;
        this.user = null;
    }

    get headers() {
        const headers = {
            'Content-Type': 'application/json'
        };
        return headers;
    }

    async request(endpoint, options = {}) {
        const fetchOptions = {
            method: options.method || 'GET',
            headers: this.headers,
            credentials: 'include',
            ...options
        };

        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, fetchOptions);

            if (response.status === 401) {
                console.warn('Unauthorized access. User might need to log in.');
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            throw error;
        }
    }

    // Authentication
    async login(username, password) {
        const data = await this.request('/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        this.user = { id: data.user_id, username: data.username };
        return data;
    }

    async register(username, password, email) {
        return await this.request('/register', {
            method: 'POST',
            body: JSON.stringify({ username, password, email })
        });
    }

    async logout() {
        await this.request('/logout', { method: 'POST' });
        this.user = null;
    }

    async checkHealth() {
        return await this.request('/health');
    }

    // AI Chat
    async chatWithAI(messages) {
        return await this.request('/ai/chat', {
            method: 'POST',
            body: JSON.stringify({ messages })
        });
    }

    // Conversations
    async saveConversation(message, sender) {
        return await this.request('/conversations', {
            method: 'POST',
            body: JSON.stringify({ message, sender })
        });
    }

    async getConversations(limit = 50) {
        return await this.request(`/conversations?limit=${limit}`);
    }

    // Visual Messages
    async saveVisualMessage(text, data) {
        return await this.request('/visual-messages', {
            method: 'POST',
            body: JSON.stringify({ message_text: text, message_data: data })
        });
    }

    async getVisualMessages(limit = 20) {
        return await this.request(`/visual-messages?limit=${limit}`);
    }

    // Emotions
    async logEmotion(emotion, intensity, notes = '') {
        return await this.request('/emotions', {
            method: 'POST',
            body: JSON.stringify({ emotion, intensity, notes })
        });
    }

    async getEmotions(days = 7) {
        return await this.request(`/emotions?days=${days}`);
    }

    // Schedule
    async addScheduleActivity(activity) {
        return await this.request('/schedule', {
            method: 'POST',
            body: JSON.stringify(activity)
        });
    }

    async getSchedule(date) {
        const query = date ? `?date=${date}` : '';
        return await this.request(`/schedule${query}`);
    }

    async completeActivity(id) {
        return await this.request(`/schedule/${id}/complete`, { method: 'PUT' });
    }

    // Progress
    async getProgress() {
        return await this.request('/progress');
    }

    async checkAchievements() {
        return await this.request('/achievements/check', { method: 'POST' });
    }

    // User Profile
    async getUser() {
        return await this.request('/user');
    }

    async updateSettings(settings) {
        return await this.request('/user/settings', {
            method: 'PUT',
            body: JSON.stringify(settings)
        });
    }
}

// Export a singleton instance
const api = new APIHandler();
