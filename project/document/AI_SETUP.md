# 🤖 AI Configuration Guide

The Autism AI Assistant now supports **multiple AI providers** with automatic fallback!

## 🎯 Supported AI Providers

### 1. **Google Gemini** (Recommended - FREE!)
- ✅ **Free tier available**
- ✅ Generous quota
- ✅ Fast responses
- ✅ No credit card required

### 2. **OpenAI GPT-3.5**
- Requires paid account
- Better for complex conversations
- Fallback option

### 3. **Mock AI** (Offline Mode)
- Works without any API key
- Pattern-based responses
- Good for testing

---

## 🔑 How to Get a FREE Gemini API Key

### Step 1: Visit Google AI Studio
Go to: https://makersuite.google.com/app/apikey

### Step 2: Sign in with Google Account
Use any Google account (Gmail)

### Step 3: Create API Key
1. Click "Create API Key"
2. Select "Create API key in new project" (or use existing)
3. Copy the generated key

### Step 4: Add to Your Project
Open `backend-server.py` and find line 19:

```python
# Set OpenAI API Key (the user's key should be set here or as environment variable)
os.environ['OPENAI_API_KEY'] = 'your-openai-key-here'
```

Add this line right after it:

```python
os.environ['GEMINI_API_KEY'] = 'your-gemini-key-here'
```

**Example:**
```python
os.environ['OPENAI_API_KEY'] = 'sk-proj-...'
os.environ['GEMINI_API_KEY'] = 'AIzaSyD...'  # Your Gemini key
```

---

## 🚀 Quick Setup (Copy-Paste Ready)

Replace lines 18-19 in `backend-server.py` with:

```python
# AI API Keys
os.environ['GEMINI_API_KEY'] = 'PASTE_YOUR_GEMINI_KEY_HERE'  # Free!
os.environ['OPENAI_API_KEY'] = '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'
```

---

## 🔄 How It Works

The system tries providers in this order:

1. **Gemini** (if key is set) → Fast & Free
2. **OpenAI** (if key is set) → Fallback
3. **Mock AI** (always available) → Offline mode

---

## ✅ Testing Your Setup

After adding your Gemini key:

1. **Restart the server:**
   ```bash
   python backend-server.py
   ```

2. **Run the test:**
   ```bash
   python test_app.py
   ```

3. **Check the output:**
   - Should see: "Trying Google Gemini API..."
   - Should get: "✅ AI chat passed!"

---

## 🎮 Using the App

Once configured, all AI features work:
- 💬 AI Chat Assistant
- 🎯 Conversation Coach (all 9 scenarios)
- 🤖 Real-time feedback

---

## 🆘 Troubleshooting

### "Using mock AI responses"
- No API keys configured
- Add Gemini key (free!)

### "Gemini failed"
- Check API key is correct
- Verify internet connection
- Check quota at: https://makersuite.google.com/

### "OpenAI failed: insufficient_quota"
- Your OpenAI account needs credits
- Use Gemini instead (free!)

---

## 📊 Comparison

| Feature | Gemini | OpenAI | Mock |
|---------|--------|--------|------|
| Cost | FREE | Paid | FREE |
| Quality | Excellent | Excellent | Basic |
| Speed | Fast | Fast | Instant |
| Quota | Generous | Limited | Unlimited |
| Setup | Easy | Medium | None |

---

## 🎉 Recommendation

**Use Google Gemini!**
- It's completely free
- No credit card needed
- Takes 2 minutes to setup
- Works great for this app

Get your key now: https://makersuite.google.com/app/apikey
