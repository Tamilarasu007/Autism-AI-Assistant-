# Environment Setup Guide

## Setting Up Your Environment Variables

This project uses environment variables to securely store sensitive information like API keys and database credentials.

### Quick Start

1. **Copy the example file:**
   ```bash
   copy .env.example .env
   ```

2. **Edit the `.env` file** and add your actual API keys and configuration:
   - Replace `your_openai_api_key_here` with your actual OpenAI API key
   - Update database credentials if different from defaults
   - Set a secure Flask secret key

### Environment Variables Explained

#### OpenAI API Configuration
- **OPENAI_API_KEY**: Your OpenAI API key (required for AI chat features)
  - Get your key from: https://platform.openai.com/api-keys

#### Optional: Google Gemini API
- **GEMINI_API_KEY**: Alternative to OpenAI (optional)
  - Get your key from: https://makersuite.google.com/app/apikey

#### Database Configuration
- **DB_HOST**: MySQL database host (default: `localhost`)
- **DB_USER**: MySQL username (default: `root`)
- **DB_PASSWORD**: MySQL password (default: empty for XAMPP)
- **DB_NAME**: Database name (default: `autism_assistant`)

#### Flask Configuration
- **FLASK_SECRET_KEY**: Secret key for Flask sessions (generate a random string)
- **FLASK_DEBUG**: Enable debug mode (default: `True`)

### Installing Dependencies

After setting up your `.env` file, install the required packages:

```bash
pip install -r requirements.txt
```

### Security Notes

⚠️ **IMPORTANT**: 
- Never commit the `.env` file to version control
- The `.env` file is already listed in `.gitignore`
- Share `.env.example` instead, which contains no sensitive data
- Keep your API keys secure and rotate them regularly

### Running the Application

Once your `.env` file is configured:

```bash
python backend-server.py
```

The server will automatically load your environment variables from the `.env` file.
