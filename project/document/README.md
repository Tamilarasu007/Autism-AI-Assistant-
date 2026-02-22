# Autism AI Assistant - Installation Guide

## Project Structure

```
autism-ai-assistant/
│
├── index.html              # Main HTML file
├── styles.css              # All styling and CSS variables
├── app.js                  # Main application JavaScript
├── advanced-modules.js     # Advanced JavaScript modules
├── backend-server.py       # Python Flask backend server
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## Prerequisites

- Python 3.8 or higher
- Modern web browser (Chrome, Firefox, Safari, Edge)
- OpenAI API key (optional, for AI chat functionality)

## Installation Steps

### 1. Install Python Dependencies

```bash
# Create a virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install required packages
pip install -r requirements.txt
```

### 2. Set Up OpenAI API Key (Optional)

For server-side API key management, set it as an environment variable:

```bash
# On Windows:
set OPENAI_API_KEY=your_api_key_here

# On macOS/Linux:
export OPENAI_API_KEY=your_api_key_here
```

Alternatively, users can enter their API key directly in the browser (stored in session only).

### 3. Run the Backend Server

```bash
python backend-server.py
```

The server will start at: `http://localhost:5000`

### 4. Open the Frontend

Simply open `index.html` in your web browser:
- Double-click the file, or
- Right-click → Open with → Your browser
- Or drag and drop into browser window

## Features

### 1. AI Conversation Coach
- Practice social conversations with GPT-4
- Get real-time guidance on communication
- Learn social cues and appropriate responses

### 2. Visual Communication Board (AAC)
- Express needs using pictures and symbols
- Build messages with visual cards
- Text-to-speech output

### 3. Visual Daily Schedule
- Predictable routines with visual cues
- Check off completed activities
- Reduce anxiety through structure

### 4. Emotion Recognition
- Identify and express emotions
- Learn coping strategies
- Track emotional patterns

### 5. Language Builder
- Interactive sentence construction
- Word bank exercises
- Grammar feedback

### 6. Progress Tracker
- Monitor achievements
- Track learning milestones
- View statistics and trends

## Database Features

The backend creates an SQLite database (`autism_assistant.db`) that stores:
- User accounts and authentication
- Conversation history
- Visual messages
- Emotion logs
- Daily schedules
- Progress tracking
- Achievements

## API Endpoints

### Authentication
- `POST /api/register` - Create new user account
- `POST /api/login` - User login
- `POST /api/logout` - User logout

### Conversations
- `POST /api/conversations` - Save conversation
- `GET /api/conversations` - Get conversation history

### Visual Messages
- `POST /api/visual-messages` - Save visual message
- `GET /api/visual-messages` - Get message history

### Emotions
- `POST /api/emotions` - Log emotion
- `GET /api/emotions` - Get emotion history
- `GET /api/emotions/analysis` - Get emotion analysis

### Schedule
- `POST /api/schedule` - Add schedule activity
- `GET /api/schedule` - Get daily schedule
- `PUT /api/schedule/<id>/complete` - Mark activity complete

### Progress
- `GET /api/progress` - Get user progress
- `POST /api/achievements/check` - Check for new achievements

### AI Chat
- `POST /api/ai/chat` - Proxy for OpenAI API (server-side key)

## Configuration

### Backend Configuration
Edit `backend-server.py` to change:
- Port number (default: 5000)
- Database name (default: autism_assistant.db)
- CORS settings
- API endpoints

### Frontend Configuration
Edit `advanced-modules.js` to change:
- API base URL (default: http://localhost:5000/api)
- Analytics settings
- Speech recognition settings

## Browser Compatibility

Tested and working on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Features that require specific browser APIs:
- Speech Recognition (Chrome, Edge)
- Text-to-Speech (All modern browsers)
- Notifications (All modern browsers with permission)

## Offline Mode

The application supports offline functionality:
- Visual communication works offline
- Schedule viewing works offline
- Language builder works offline
- AI chat requires internet connection

## Security Notes

1. **API Keys**: Never commit API keys to version control
2. **Sessions**: Backend uses secure session management
3. **Passwords**: Hashed using SHA-256 (consider upgrading to bcrypt for production)
4. **CORS**: Configure CORS settings for production deployment

## Troubleshooting

### Backend won't start
- Check if port 5000 is already in use
- Verify Python dependencies are installed
- Check Python version (3.8+)

### Frontend can't connect to backend
- Ensure backend server is running
- Check CORS settings in backend-server.py
- Verify API base URL in advanced-modules.js

### Speech features not working
- Check browser compatibility
- Grant microphone permissions
- Ensure HTTPS for production (required for some features)

### Database errors
- Delete `autism_assistant.db` and restart server to recreate
- Check file permissions
- Ensure SQLite is properly installed

## Development

### Adding New Features

1. **Frontend**: Add HTML to `index.html`, styles to `styles.css`, logic to `app.js`
2. **Backend**: Add endpoints to `backend-server.py`, update database schema
3. **Modules**: Add reusable classes to `advanced-modules.js`

### Testing

- Test all features in different browsers
- Test with and without backend connection
- Test with various screen sizes
- Test accessibility features

## Deployment

### Frontend Only (Static Hosting)
- Deploy HTML/CSS/JS files to:
  - GitHub Pages
  - Netlify
  - Vercel
  - Any static host

### Full Stack (with Backend)
- Deploy backend to:
  - Heroku
  - AWS
  - Google Cloud
  - DigitalOcean

- Update API base URL in `advanced-modules.js`
- Configure environment variables
- Set up proper database (PostgreSQL recommended for production)

## Contributing

This is an educational project for autism support. Contributions welcome:
1. Fork the repository
2. Create feature branch
3. Test thoroughly
4. Submit pull request

## License

MIT License - Feel free to use and modify for educational purposes.

## Support

For issues or questions:
- Check the troubleshooting section
- Review browser console for errors
- Check backend logs for server issues

## Acknowledgments

- Built with modern web technologies
- Powered by OpenAI GPT-4
- Designed with autism-friendly UX principles
- Based on AAC and visual learning research

## Roadmap

Future enhancements:
- Mobile app version
- More AAC symbols and categories
- Voice customization
- Progress charts and visualizations
- Parent/caregiver dashboard
- Multi-language support
- Integration with educational platforms
