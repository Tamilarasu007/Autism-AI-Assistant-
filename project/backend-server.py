# Autism AI Assistant - Flask Backend Server
# Python backend for data persistence, user management, and API integration

from flask import Flask, request, jsonify, session
from flask_cors import CORS
from datetime import datetime, timedelta
import json
import os
import mysql.connector
from functools import wraps
import hashlib
import secrets
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__, static_url_path='', static_folder='.')
# Use secret key from environment variable or generate a new one
app.secret_key = os.getenv('FLASK_SECRET_KEY', secrets.token_hex(32))
CORS(app, supports_credentials=True)

# OpenAI API Key is now loaded from .env file via os.getenv()
# No need to set it here - it's automatically available through environment variables

@app.route('/')
def index():
    return app.send_static_file('index.html')

# Database Configuration - loaded from environment variables
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),  # Default XAMPP password is empty
    'database': os.getenv('DB_NAME', 'autism_assistant')
}

def get_db_connection(init=False):
    """Get database connection"""
    config = DB_CONFIG.copy()
    if init:
        # Connect without database selected to create it
        del config['database']
    
    return mysql.connector.connect(**config)

def init_database():
    """Initialize MySQL database with required tables"""
    try:
        # Create database if not exists
        conn = get_db_connection(init=True)
        cursor = conn.cursor()
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_CONFIG['database']}")
        conn.close()

        # Connect to the database
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Users table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                email VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                settings TEXT
            )
        ''')
        
        # Conversations table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS conversations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                message TEXT NOT NULL,
                sender VARCHAR(50) NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Visual messages table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS visual_messages (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                message_text TEXT NOT NULL,
                message_data TEXT NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Emotions tracker
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS emotions_log (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                emotion VARCHAR(50) NOT NULL,
                intensity INT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                notes TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Schedule activities
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS schedule_activities (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                time VARCHAR(50) NOT NULL,
                activity VARCHAR(255) NOT NULL,
                icon VARCHAR(50),
                description TEXT,
                completed BOOLEAN DEFAULT 0,
                date DATE,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Progress tracking
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS progress (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                category VARCHAR(50) NOT NULL,
                value INT DEFAULT 0,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # Achievements
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS achievements (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                achievement_name VARCHAR(255) NOT NULL,
                achievement_type VARCHAR(50),
                unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        conn.commit()
        conn.close()
        print("Database initialized successfully!")
    except mysql.connector.Error as err:
        print(f"Error initializing database: {err}")

def hash_password(password):
    """Hash password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def login_required(f):
    """Decorator to require login for routes"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

# Authentication endpoints
@app.route('/api/register', methods=['POST'])
def register():
    """Register new user"""
    data = request.json
    username = data.get('username')
    password = data.get('password')
    email = data.get('email', '')
    
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
    
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        password_hash = hash_password(password)
        cursor.execute(
            'INSERT INTO users (username, password_hash, email) VALUES (%s, %s, %s)',
            (username, password_hash, email)
        )
        
        user_id = cursor.lastrowid
        
        # Initialize progress categories
        categories = ['conversations', 'emotions', 'messages', 'streak_days']
        for category in categories:
            cursor.execute(
                'INSERT INTO progress (user_id, category, value) VALUES (%s, %s, 0)',
                (user_id, category)
            )
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'message': 'User registered successfully',
            'user_id': user_id
        }), 201
        
    except mysql.connector.IntegrityError:
        return jsonify({'error': 'Username already exists'}), 409
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """User login"""
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    password_hash = hash_password(password)
    cursor.execute(
        'SELECT id, username FROM users WHERE username = %s AND password_hash = %s',
        (username, password_hash)
    )
    
    user = cursor.fetchone()
    conn.close()
    
    if user:
        session['user_id'] = user['id']
        session['username'] = user['username']
        return jsonify({
            'message': 'Login successful',
            'user_id': user['id'],
            'username': user['username']
        })
    else:
        return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    """User logout"""
    session.clear()
    return jsonify({'message': 'Logged out successfully'})

@app.route('/api/user', methods=['GET'])
@login_required
def get_user_profile():
    """Get current user profile"""
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute(
        'SELECT username, email, created_at, settings FROM users WHERE id = %s',
        (user_id,)
    )
    
    user = cursor.fetchone()
    conn.close()
    
    if user:
        # Parse settings JSON if it exists
        if user['settings']:
            try:
                user['settings'] = json.loads(user['settings'])
            except:
                user['settings'] = {}
        else:
            user['settings'] = {}
            
        return jsonify(user)
    else:
        return jsonify({'error': 'User not found'}), 404

@app.route('/api/user/settings', methods=['PUT'])
@login_required
def update_user_settings():
    """Update user settings"""
    user_id = session['user_id']
    data = request.json
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        'UPDATE users SET settings = %s WHERE id = %s',
        (json.dumps(data), user_id)
    )
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Settings updated successfully'})

# Conversation endpoints
@app.route('/api/conversations', methods=['POST'])
@login_required
def save_conversation():
    """Save conversation message"""
    data = request.json
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        'INSERT INTO conversations (user_id, message, sender) VALUES (%s, %s, %s)',
        (user_id, data['message'], data['sender'])
    )
    
    # Update progress
    cursor.execute(
        'UPDATE progress SET value = value + 1 WHERE user_id = %s AND category = "conversations"',
        (user_id,)
    )
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Conversation saved'}), 201

@app.route('/api/conversations', methods=['GET'])
@login_required
def get_conversations():
    """Get user's conversation history"""
    user_id = session['user_id']
    limit = request.args.get('limit', 50, type=int)
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute(
        'SELECT message, sender, timestamp FROM conversations WHERE user_id = %s ORDER BY timestamp DESC LIMIT %s',
        (user_id, limit)
    )
    
    conversations = cursor.fetchall()
    conn.close()
    
    return jsonify(conversations)

# Visual messages endpoints
@app.route('/api/visual-messages', methods=['POST'])
@login_required
def save_visual_message():
    """Save visual communication message"""
    data = request.json
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        'INSERT INTO visual_messages (user_id, message_text, message_data) VALUES (%s, %s, %s)',
        (user_id, data['message_text'], json.dumps(data['message_data']))
    )
    
    # Update progress
    cursor.execute(
        'UPDATE progress SET value = value + 1 WHERE user_id = %s AND category = "messages"',
        (user_id,)
    )
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Visual message saved'}), 201

@app.route('/api/visual-messages', methods=['GET'])
@login_required
def get_visual_messages():
    """Get user's visual message history"""
    user_id = session['user_id']
    limit = request.args.get('limit', 20, type=int)
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute(
        'SELECT message_text, message_data, timestamp FROM visual_messages WHERE user_id = %s ORDER BY timestamp DESC LIMIT %s',
        (user_id, limit)
    )
    
    messages = []
    for row in cursor.fetchall():
        messages.append({
            'message_text': row['message_text'],
            'message_data': json.loads(row['message_data']),
            'timestamp': row['timestamp']
        })
    
    conn.close()
    
    return jsonify(messages)

# Emotion tracking endpoints
@app.route('/api/emotions', methods=['POST'])
@login_required
def log_emotion():
    """Log user emotion"""
    data = request.json
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        'INSERT INTO emotions_log (user_id, emotion, intensity, notes) VALUES (%s, %s, %s, %s)',
        (user_id, data['emotion'], data.get('intensity', 5), data.get('notes', ''))
    )
    
    # Update progress
    cursor.execute(
        'UPDATE progress SET value = value + 1 WHERE user_id = %s AND category = "emotions"',
        (user_id,)
    )
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Emotion logged'}), 201

@app.route('/api/emotions', methods=['GET'])
@login_required
def get_emotions():
    """Get user's emotion history"""
    user_id = session['user_id']
    days = request.args.get('days', 7, type=int)
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute(
        '''SELECT emotion, intensity, timestamp, notes 
           FROM emotions_log 
           WHERE user_id = %s AND timestamp > DATE_SUB(NOW(), INTERVAL %s DAY)
           ORDER BY timestamp DESC''',
        (user_id, days)
    )
    
    emotions = cursor.fetchall()
    conn.close()
    
    return jsonify(emotions)

@app.route('/api/emotions/analysis', methods=['GET'])
@login_required
def analyze_emotions():
    """Get emotion analysis and patterns"""
    user_id = session['user_id']
    days = request.args.get('days', 7, type=int)
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute(
        '''SELECT emotion, COUNT(*) as count, AVG(intensity) as avg_intensity
           FROM emotions_log 
           WHERE user_id = %s AND timestamp > DATE_SUB(NOW(), INTERVAL %s DAY)
           GROUP BY emotion
           ORDER BY count DESC''',
        (user_id, days)
    )
    
    analysis = cursor.fetchall()
    conn.close()
    
    return jsonify(analysis)

# Schedule endpoints
@app.route('/api/schedule', methods=['POST'])
@login_required
def add_schedule_activity():
    """Add schedule activity"""
    data = request.json
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        '''INSERT INTO schedule_activities 
           (user_id, time, activity, icon, description, date) 
           VALUES (%s, %s, %s, %s, %s, %s)''',
        (user_id, data['time'], data['activity'], data.get('icon', '⭐'), 
         data.get('description', ''), data.get('date', datetime.now().date().isoformat()))
    )
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Activity added'}), 201

@app.route('/api/schedule', methods=['GET'])
@login_required
def get_schedule():
    """Get user's schedule"""
    user_id = session['user_id']
    date = request.args.get('date', datetime.now().date().isoformat())
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute(
        '''SELECT id, time, activity, icon, description, completed 
           FROM schedule_activities 
           WHERE user_id = %s AND date = %s
           ORDER BY time''',
        (user_id, date)
    )
    
    schedule = cursor.fetchall()
    conn.close()
    
    return jsonify(schedule)

@app.route('/api/schedule/<int:activity_id>/complete', methods=['PUT'])
@login_required
def complete_activity(activity_id):
    """Mark activity as completed"""
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        'UPDATE schedule_activities SET completed = 1 WHERE id = %s AND user_id = %s',
        (activity_id, user_id)
    )
    
    conn.commit()
    conn.close()
    
    return jsonify({'message': 'Activity marked as completed'})

# Progress endpoints
@app.route('/api/progress', methods=['GET'])
@login_required
def get_progress():
    """Get user's progress statistics"""
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute(
        'SELECT category, value FROM progress WHERE user_id = %s',
        (user_id,)
    )
    
    progress = {row['category']: row['value'] for row in cursor.fetchall()}
    
    # Get achievements
    cursor.execute(
        'SELECT achievement_name, achievement_type, unlocked_at FROM achievements WHERE user_id = %s ORDER BY unlocked_at DESC',
        (user_id,)
    )
    
    achievements = cursor.fetchall()
    
    conn.close()
    
    return jsonify({
        'progress': progress,
        'achievements': achievements
    })

@app.route('/api/achievements/check', methods=['POST'])
@login_required
def check_achievements():
    """Check and unlock new achievements based on progress"""
    user_id = session['user_id']
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # Get current progress
    cursor.execute('SELECT category, value FROM progress WHERE user_id = %s', (user_id,))
    progress = {row['category']: row['value'] for row in cursor.fetchall()}
    
    # Define achievement criteria
    achievement_criteria = [
        ('First Conversation', 'conversation', progress.get('conversations', 0) >= 1),
        ('Conversation Master', 'conversation', progress.get('conversations', 0) >= 50),
        ('Emotion Explorer', 'emotion', progress.get('emotions', 0) >= 10),
        ('Communication Champion', 'message', progress.get('messages', 0) >= 100),
        ('Week Warrior', 'streak', progress.get('streak_days', 0) >= 7),
        ('Month Master', 'streak', progress.get('streak_days', 0) >= 30),
    ]
    
    unlocked = []
    for name, atype, criteria_met in achievement_criteria:
        if criteria_met:
            # Check if already unlocked
            cursor.execute(
                'SELECT id FROM achievements WHERE user_id = %s AND achievement_name = %s',
                (user_id, name)
            )
            if not cursor.fetchone():
                cursor.execute(
                    'INSERT INTO achievements (user_id, achievement_name, achievement_type) VALUES (%s, %s, %s)',
                    (user_id, name, atype)
                )
                unlocked.append(name)
    
    conn.commit()
    conn.close()
    
    return jsonify({'unlocked': unlocked})

# OpenAI proxy endpoint (for secure API key handling)
@app.route('/api/ai/chat', methods=['POST'])
@login_required
def ai_chat():
    """AI chat endpoint supporting multiple providers (OpenAI, Google Gemini)"""
    import requests
    
    data = request.json
    messages = data.get('messages', [])
    
    # Try Google Gemini first (free tier available)
    GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')
    
    if GEMINI_API_KEY:
        try:
            print("Trying Google Gemini API...")
            response = chat_with_gemini(messages, GEMINI_API_KEY)
            if response:
                return jsonify(response)
        except Exception as e:
            print(f"Gemini failed: {str(e)}")
    
    # Fallback to OpenAI
    OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY', '')
    
    if OPENAI_API_KEY:
        try:
            print("Trying OpenAI API...")
            response = chat_with_openai(messages, OPENAI_API_KEY, data)
            if response:
                return jsonify(response)
        except Exception as e:
            print(f"OpenAI failed: {str(e)}")
    
    # If both fail or no keys available, use mock responses
    print("Using mock AI responses (no API keys configured)")
    return jsonify(generate_mock_response(messages))

def chat_with_gemini(messages, api_key):
    """Chat using Google Gemini API"""
    import requests
    
    # Convert OpenAI format to Gemini format
    gemini_messages = []
    system_instruction = ""
    
    for msg in messages:
        if msg['role'] == 'system':
            system_instruction = msg['content']
        elif msg['role'] == 'user':
            gemini_messages.append({
                'role': 'user',
                'parts': [{'text': msg['content']}]
            })
        elif msg['role'] == 'assistant':
            gemini_messages.append({
                'role': 'model',
                'parts': [{'text': msg['content']}]
            })
    
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={api_key}"
    
    payload = {
        'contents': gemini_messages,
        'generationConfig': {
            'temperature': 0.7,
            'maxOutputTokens': 300,
        }
    }
    
    if system_instruction:
        payload['systemInstruction'] = {'parts': [{'text': system_instruction}]}
    
    response = requests.post(url, json=payload, timeout=30)
    
    if response.status_code == 200:
        result = response.json()
        if 'candidates' in result and len(result['candidates']) > 0:
            text = result['candidates'][0]['content']['parts'][0]['text']
            # Convert to OpenAI format for compatibility
            return {
                'choices': [{
                    'message': {
                        'role': 'assistant',
                        'content': text
                    }
                }]
            }
    
    return None

def chat_with_openai(messages, api_key, data):
    """Chat using OpenAI API"""
    import requests
    
    headers = {
        'Content-Type': 'application/json',
        'Authorization': f'Bearer {api_key}'
    }
    
    payload = {
        'model': 'gpt-3.5-turbo',
        'messages': messages,
        'temperature': data.get('temperature', 0.7),
        'max_tokens': data.get('max_tokens', 300)
    }
    
    response = requests.post(
        'https://api.openai.com/v1/chat/completions',
        headers=headers,
        json=payload,
        timeout=30
    )
    
    if response.status_code == 200:
        return response.json()
    
    return None

def generate_mock_response(messages):
    """Generate helpful mock responses when no API is available"""
    user_message = ""
    for msg in reversed(messages):
        if msg['role'] == 'user':
            user_message = msg['content'].lower()
            break
    
    # Pattern matching for common queries
    if any(word in user_message for word in ['hello', 'hi', 'hey']):
        response = "Hello! I'm here to help you. How are you feeling today?"
    elif any(word in user_message for word in ['help', 'assist']):
        response = "I'm here to support you! What would you like help with?"
    elif any(word in user_message for word in ['thank', 'thanks']):
        response = "You're very welcome! I'm happy to help you anytime."
    elif any(word in user_message for word in ['bye', 'goodbye']):
        response = "Goodbye! Take care, and feel free to come back anytime you need support."
    elif any(word in user_message for word in ['feel', 'emotion', 'sad', 'happy', 'angry']):
        response = "It's great that you're sharing your feelings! Remember, all emotions are valid. Would you like to talk more about how you're feeling?"
    elif any(word in user_message for word in ['friend', 'social']):
        response = "Making friends can be challenging, but you're doing great by practicing! Remember to be yourself and show genuine interest in others."
    else:
        response = "I understand. That's a good point. Can you tell me more about what you're thinking?"
    
    return {
        'choices': [{
            'message': {
                'role': 'assistant',
                'content': response
            }
        }]
    }

# Health check
@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    # Initialize database
    init_database()
    
    # Run the server
    print("🚀 Starting Autism AI Assistant Backend Server...")
    print("📍 Server running at: http://localhost:5000")
    print("📊 Database: MySQL (autism_assistant)")
    app.run(debug=True, host='0.0.0.0', port=5000)
