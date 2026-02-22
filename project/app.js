// Main Application JavaScript
// Wait for DOM to be ready
document.addEventListener('DOMContentLoaded', function () {
    // Get DOM elements
    const navLinks = document.querySelectorAll('.nav-link');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const homePanel = document.getElementById('homePanel');
    const profilePanel = document.getElementById('profilePanel');
    const featureGrid = document.querySelector('.feature-grid');
    const mainPanels = document.querySelectorAll('.main-panel');
    const loginModal = document.getElementById('authModal');
    const navbar = document.querySelector('.navbar');

    // Check authentication status on load
    checkAuthStatus();

    // Mobile Menu Toggle
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Navigation Click Handler
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.dataset.target;

            // Handle Logout
            if (link.id === 'logoutBtn') {
                handleLogout();
                return;
            }

            // Update Active State
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            navMenu.classList.remove('active'); // Close mobile menu

            // View Switching
            if (target === 'home') {
                homePanel.style.display = 'block';
                featureGrid.style.display = 'grid';
                profilePanel.style.display = 'none';
                mainPanels.forEach(p => p.classList.remove('active'));
            } else if (target === 'features') {
                homePanel.style.display = 'none';
                featureGrid.style.display = 'grid';
                profilePanel.style.display = 'none';
                mainPanels.forEach(p => p.classList.remove('active'));
            } else if (target === 'profile') {
                homePanel.style.display = 'none';
                featureGrid.style.display = 'none';
                profilePanel.style.display = 'block';
                mainPanels.forEach(p => p.classList.remove('active'));
                loadProfile();
            }
        });
    });

    async function handleLogout() {
        try {
            await api.logout();
            // Hide navbar and main content
            navbar.style.display = 'none';
            homePanel.style.display = 'none';
            featureGrid.style.display = 'none';
            profilePanel.style.display = 'none';
            mainPanels.forEach(p => {
                p.classList.remove('active');
                p.style.display = 'none';
            });
            // Show login modal
            loginModal.style.display = 'flex';
        } catch (error) {
            console.error('Logout failed:', error);
        }
    }

    async function loadProfile() {
        try {
            const user = await api.getUser();
            document.getElementById('profileUsername').textContent = user.username;
            document.getElementById('profileEmail').textContent = user.email || 'No email provided';
            document.getElementById('profileJoined').textContent = new Date(user.created_at).toLocaleDateString();

            // Load Settings
            if (user.settings) {
                document.getElementById('soundToggle').checked = user.settings.soundEnabled || false;
                document.getElementById('contrastToggle').checked = user.settings.highContrast || false;
                applySettings(user.settings);
            }
        } catch (error) {
            console.error('Failed to load profile:', error);
        }
    }

    // Settings Handlers
    const soundToggle = document.getElementById('soundToggle');
    const contrastToggle = document.getElementById('contrastToggle');

    async function saveSettings() {
        const settings = {
            soundEnabled: soundToggle.checked,
            highContrast: contrastToggle.checked
        };
        applySettings(settings);
        try {
            await api.updateSettings(settings);
        } catch (error) {
            console.error('Failed to save settings:', error);
        }
    }

    function applySettings(settings) {
        if (settings.highContrast) {
            document.body.classList.add('high-contrast');
        } else {
            document.body.classList.remove('high-contrast');
        }
    }

    if (soundToggle) soundToggle.addEventListener('change', saveSettings);
    if (contrastToggle) contrastToggle.addEventListener('change', saveSettings);

    // Feature Card Logic
    const featureCards = document.querySelectorAll('.feature-card');

    featureCards.forEach(card => {
        card.addEventListener('click', () => {
            featureCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            mainPanels.forEach(panel => panel.classList.remove('active'));

            const targetId = card.dataset.feature;
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
                homePanel.style.display = 'none';
                profilePanel.style.display = 'none';

                if (targetId === 'progress-tracker') loadProgress();
                if (targetId === 'daily-schedule') loadSchedule();
            }
        });
    });

    async function checkAuthStatus() {
        try {
            const progress = await api.getProgress();
            // User is authenticated
            navbar.style.display = 'flex';
            loginModal.style.display = 'none';
            homePanel.style.display = 'block';
            featureGrid.style.display = 'grid';
            loadProgress();
            loadSchedule();
        } catch (error) {
            // User is not authenticated
            navbar.style.display = 'none';
            homePanel.style.display = 'none';
            featureGrid.style.display = 'none';
            profilePanel.style.display = 'none';
            loginModal.style.display = 'flex';
        }
    }

    // Authentication Logic
    window.toggleAuthMode = function () {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const errorDiv = document.getElementById('authError');

        if (loginForm.style.display === 'none') {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
        } else {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        }
        errorDiv.style.display = 'none';
    };

    window.handleLogin = async function () {
        const usernameInput = document.getElementById('loginUsername');
        const passwordInput = document.getElementById('loginPassword');
        const errorDiv = document.getElementById('authError');

        try {
            await api.login(usernameInput.value, passwordInput.value);
            loginModal.style.display = 'none';
            navbar.style.display = 'flex';
            homePanel.style.display = 'block';
            featureGrid.style.display = 'grid';
            loadProgress();
            loadSchedule();
        } catch (error) {
            errorDiv.textContent = error.message || 'Login failed';
            errorDiv.style.display = 'block';
        }
    };

    window.handleRegister = async function () {
        const usernameInput = document.getElementById('regUsername');
        const emailInput = document.getElementById('regEmail');
        const passwordInput = document.getElementById('regPassword');
        const errorDiv = document.getElementById('authError');

        try {
            await api.register(usernameInput.value, passwordInput.value, emailInput.value);
            await api.login(usernameInput.value, passwordInput.value);
            loginModal.style.display = 'none';
            navbar.style.display = 'flex';
            homePanel.style.display = 'block';
            featureGrid.style.display = 'grid';
            loadProgress();
        } catch (error) {
            errorDiv.textContent = error.message || 'Registration failed';
            errorDiv.style.display = 'block';
        }
    };

    // AI Chat functionality
    window.sendMessage = function () {
        const input = document.getElementById('chatInput');
        const message = input.value.trim();

        if (message) {
            addChatMessage(message, 'user');
            input.value = '';

            setTimeout(() => {
                generateAIResponse(message);
            }, 500);
        }
    };

    function addChatMessage(message, sender) {
        const chatContainer = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = sender === 'user' ? '👤' : '🤖';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        bubble.textContent = message;

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(bubble);
        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    async function generateAIResponse(userMessage) {
        try {
            const messages = [
                { role: 'system', content: 'You are a helpful, patient, and supportive AI assistant designed to help individuals with autism. Use clear, simple language and be encouraging.' },
                { role: 'user', content: userMessage }
            ];

            console.log('Sending chat request...', messages);
            const response = await api.chatWithAI(messages);
            console.log('Received response:', response);

            if (response.choices && response.choices[0]) {
                const aiMessage = response.choices[0].message.content;
                addChatMessage(aiMessage, 'ai');

                await api.saveConversation(userMessage, 'user');
                await api.saveConversation(aiMessage, 'ai');
            } else if (response.error) {
                console.error('API Error:', response.error);
                addChatMessage(`Error: ${response.error.message || 'Unable to get response'}`, 'ai');
            }
        } catch (error) {
            console.error('AI chat error:', error);
            addChatMessage('Sorry, I had trouble responding. The AI service may be unavailable. Please check the console for details.', 'ai');
        }
    }

    // Visual Communication Board
    window.speakMessage = async function (text) {
        const output = document.getElementById('messageOutput');
        output.textContent = text;

        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            window.speechSynthesis.speak(utterance);
        }

        try {
            await api.saveVisualMessage(text, { type: 'visual_board' });
        } catch (error) {
            console.error('Failed to save visual message:', error);
        }
    };

    // Emotion Learning
    window.selectEmotion = async function (emotion) {
        const cards = document.querySelectorAll('.emotion-card');
        cards.forEach(card => card.classList.remove('selected'));
        event.target.closest('.emotion-card').classList.add('selected');

        try {
            await api.logEmotion(emotion, 5);
        } catch (error) {
            console.error('Failed to log emotion:', error);
        }
    };

    // Daily Schedule
    window.toggleScheduleItem = async function (element, activityId) {
        element.classList.toggle('completed');

        try {
            await api.completeActivity(activityId);
        } catch (error) {
            console.error('Failed to complete activity:', error);
        }
    };

    // Progress Tracker
    window.loadProgress = async function () {
        try {
            const data = await api.getProgress();

            if (data.progress) {
                document.getElementById('conversationsCount').textContent = data.progress.conversations || 0;
                document.getElementById('emotionsCount').textContent = data.progress.emotions || 0;
                document.getElementById('messagesCount').textContent = data.progress.messages || 0;
                document.getElementById('streakCount').textContent = data.progress.streak_days || 0;
            }
        } catch (error) {
            console.error('Failed to load progress:', error);
        }
    };

    window.loadSchedule = async function () {
        try {
            const schedule = await api.getSchedule();
            const scheduleList = document.getElementById('scheduleList');

            if (schedule && schedule.length > 0) {
                scheduleList.innerHTML = schedule.map(item => `
                    <div class="schedule-item ${item.completed ? 'completed' : ''}" onclick="toggleScheduleItem(this, ${item.id})">
                        <span class="schedule-icon">${item.icon || '⭐'}</span>
                        <span class="schedule-time">${item.time}</span>
                        <div class="schedule-activity">
                            <strong>${item.activity}</strong>
                            ${item.description ? `<p>${item.description}</p>` : ''}
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Failed to load schedule:', error);
        }
    };

    // Conversation Coach Functionality
    let currentScenarioType = '';
    let conversationHistory = [];
    let turnCount = 0;
    let feedbackCount = 0;

    const scenarios = {
        'greeting': {
            title: 'Greeting Someone',
            systemPrompt: 'You are roleplaying as a friendly person at a coffee shop. The user is practicing greeting you. Start by making eye contact and waiting for them to greet you. Respond naturally and warmly. After 2-3 exchanges, provide gentle feedback on their greeting skills (tone, eye contact mention, friendliness).',
            initialMessage: '*You see someone you know at a coffee shop. They notice you.*'
        },
        'small-talk': {
            title: 'Small Talk',
            systemPrompt: 'You are roleplaying as a colleague making small talk. Discuss casual topics like weather, weekend plans, or hobbies. Keep responses brief and natural. After 3-4 exchanges, provide feedback on conversation flow and topic transitions.',
            initialMessage: '*You run into a colleague in the hallway.*\n\nHey! How\'s your day going?'
        },
        'asking-help': {
            title: 'Asking for Help',
            systemPrompt: 'You are roleplaying as a helpful store employee. The user needs to practice asking for help politely. Respond helpfully and after they ask, provide feedback on their politeness, clarity, and tone.',
            initialMessage: '*You are in a store looking for something. An employee is nearby.*'
        },
        'making-plans': {
            title: 'Making Plans',
            systemPrompt: 'You are roleplaying as a friend. The user wants to make plans to hang out. Respond naturally to their suggestions. After planning, provide feedback on their communication clarity and flexibility.',
            initialMessage: '*A friend texts you.*\n\nHey! We should hang out sometime soon!'
        },
        'ending-conversation': {
            title: 'Ending a Conversation',
            systemPrompt: 'You are in a conversation that has been going for a while. The user needs to practice ending it politely. Respond naturally and provide feedback on how gracefully they ended the conversation.',
            initialMessage: '*You\'ve been chatting for 10 minutes and need to leave soon.*\n\nThis has been really nice!'
        },
        'expressing-feelings': {
            title: 'Expressing Feelings',
            systemPrompt: 'You are a supportive friend. The user is practicing expressing their feelings. Listen empathetically and respond supportively. Provide feedback on how clearly they expressed themselves and their emotional awareness.',
            initialMessage: '*A close friend asks how you\'re doing.*\n\nHey, you seem a bit quiet today. Everything okay?'
        },
        'saying-thanks': {
            title: 'Saying Thank You',
            systemPrompt: 'You are someone who just helped the user. They need to practice expressing gratitude appropriately. Respond warmly to their thanks. After they thank you, provide feedback on their sincerity and appropriateness.',
            initialMessage: '*Someone just held the door open for you and helped you carry your bags.*'
        },
        'body-language': {
            title: 'Understanding Body Language',
            systemPrompt: 'You are a coach teaching about body language. Describe different body language scenarios and ask the user what they think the person is feeling. Provide feedback on their interpretation and explain the social cues.',
            initialMessage: '*Let\'s practice reading body language!*\n\nImagine someone is standing with their arms crossed, looking away, and tapping their foot. What do you think they might be feeling?'
        },
        'starting-conversation': {
            title: 'Starting a Conversation',
            systemPrompt: 'You are someone sitting alone at a park bench. The user wants to practice starting a conversation with a stranger. Be friendly but realistic. Provide feedback on their conversation starter and approach.',
            initialMessage: '*You are sitting on a park bench. Someone is sitting nearby reading a book.*'
        }
    };

    window.startConversation = function (scenarioType) {
        console.log('Starting conversation with scenario:', scenarioType);

        if (!scenarios[scenarioType]) {
            console.error('Scenario not found:', scenarioType);
            alert('Scenario not found: ' + scenarioType);
            return;
        }

        currentScenarioType = scenarioType;
        const scenario = scenarios[scenarioType];

        console.log('Scenario loaded:', scenario);

        document.getElementById('scenarioSelection').style.display = 'none';
        document.getElementById('conversationPractice').style.display = 'block';
        document.getElementById('currentScenario').textContent = `Scenario: ${scenario.title}`;

        conversationHistory = [];
        turnCount = 0;
        feedbackCount = 0;
        updateCoachStats();

        const coachMessages = document.getElementById('coachMessages');
        coachMessages.innerHTML = '';

        addCoachMessage(scenario.initialMessage, 'coach');
        console.log('Conversation started successfully');
    };

    window.endPractice = function () {
        document.getElementById('scenarioSelection').style.display = 'block';
        document.getElementById('conversationPractice').style.display = 'none';
        document.getElementById('feedbackBox').style.display = 'none';
    };

    window.sendCoachMessage = async function () {
        const input = document.getElementById('coachInput');
        const message = input.value.trim();

        if (!message) return;

        addCoachMessage(message, 'user');
        input.value = '';
        turnCount++;
        updateCoachStats();

        conversationHistory.push({
            role: 'user',
            content: message
        });

        await getCoachResponse();
    };

    async function getCoachResponse() {
        try {
            const scenario = scenarios[currentScenarioType];
            const messages = [
                { role: 'system', content: scenario.systemPrompt },
                ...conversationHistory
            ];

            const response = await api.chatWithAI(messages);

            if (response.choices && response.choices[0]) {
                const aiMessage = response.choices[0].message.content;

                conversationHistory.push({
                    role: 'assistant',
                    content: aiMessage
                });

                // Check if message contains feedback
                if (aiMessage.includes('Feedback:') || aiMessage.includes('💡')) {
                    const parts = aiMessage.split(/Feedback:|💡/);
                    if (parts.length > 1) {
                        addCoachMessage(parts[0].trim(), 'coach');
                        showFeedback(parts[1].trim());
                        feedbackCount++;
                        updateCoachStats();
                    } else {
                        addCoachMessage(aiMessage, 'coach');
                    }
                } else {
                    addCoachMessage(aiMessage, 'coach');
                }
            }
        } catch (error) {
            console.error('Coach response error:', error);
            addCoachMessage('Sorry, I had trouble responding. Please try again.', 'coach');
        }
    }

    window.getHint = async function () {
        try {
            const hintPrompt = `Based on the current conversation, provide a brief, helpful hint (1-2 sentences) for what the user could say next in this ${scenarios[currentScenarioType].title} scenario.`;

            const messages = [
                { role: 'system', content: scenarios[currentScenarioType].systemPrompt },
                ...conversationHistory,
                { role: 'user', content: hintPrompt }
            ];

            const response = await api.chatWithAI(messages);

            if (response.choices && response.choices[0]) {
                showFeedback('Hint: ' + response.choices[0].message.content);
            }
        } catch (error) {
            console.error('Hint error:', error);
        }
    };

    function addCoachMessage(message, sender) {
        const coachMessages = document.getElementById('coachMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = sender === 'user' ? '👤' : '🎯';

        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        bubble.textContent = message;

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(bubble);
        coachMessages.appendChild(messageDiv);
        coachMessages.scrollHeight;
    }

    function showFeedback(feedbackText) {
        const feedbackBox = document.getElementById('feedbackBox');
        const feedbackContent = document.getElementById('feedbackContent');

        feedbackContent.textContent = feedbackText;
        feedbackBox.style.display = 'flex';

        setTimeout(() => {
            feedbackBox.style.display = 'none';
        }, 10000);
    }

    function updateCoachStats() {
        document.getElementById('turnCount').textContent = turnCount;
        document.getElementById('feedbackCount').textContent = feedbackCount;
    }

    // Visual Communication Board Functions
    let currentMessage = [];

    window.addToMessage = function (word, icon) {
        currentMessage.push({ word, icon });
        updateMessageDisplay();
    };

    function updateMessageDisplay() {
        const display = document.getElementById('messageDisplay');
        if (currentMessage.length === 0) {
            display.innerHTML = '<span style="color: var(--color-text-secondary);">Select images to build your message...</span>';
        } else {
            display.innerHTML = currentMessage.map(item =>
                `<span style="display: inline-flex; align-items: center; margin: 4px; padding: 6px 12px; background: var(--color-primary); color: white; border-radius: 20px; font-size: 14px;">
                    <span style="margin-right: 6px;">${item.icon}</span>
                    ${item.word}
                </span>`
            ).join('');
        }
    }

    window.speakMessage = async function () {
        const messageText = currentMessage.map(item => item.word).join(' ');

        if (!messageText) {
            alert('Please build a message first!');
            return;
        }

        const output = document.getElementById('messageDisplay');

        // Speak the message
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(messageText);
            utterance.rate = 0.9; // Slightly slower for clarity
            utterance.pitch = 1.0;
            window.speechSynthesis.speak(utterance);
        } else {
            alert('Speech synthesis not supported in this browser');
        }

        // Save to database
        try {
            await api.saveVisualMessage(messageText, {
                type: 'visual_board',
                items: currentMessage
            });
            // Update progress in real-time
            await loadProgress();
        } catch (error) {
            console.error('Failed to save visual message:', error);
        }
    };

    window.clearMessage = function () {
        currentMessage = [];
        updateMessageDisplay();
    };

    // Language Builder Functions
    let currentSentence = [];
    let currentExercise = 'basic';
    let sentenceScore = 0;
    let sentencesCompleted = 0;

    const exercises = {
        basic: {
            title: '"I want..." sentences',
            level: 'Level 1',
            difficulty: 'Beginner',
            words: ['I', 'want', 'to', 'play', 'eat', 'drink', 'learn', 'go', 'outside', 'home', 'water', 'pizza', 'sleep', 'read'],
            examples: ['I want pizza', 'I want to play', 'I want to go outside', 'I want to sleep'],
            hints: ['Start with "I"', 'Add "want"', 'Choose what you want']
        },
        questions: {
            title: 'Asking Questions',
            level: 'Level 2',
            difficulty: 'Beginner',
            words: ['Can', 'I', 'have', 'please', 'Where', 'is', 'the', 'bathroom', 'help', 'water', 'food', 'book', 'May', 'Could'],
            examples: ['Can I have water please', 'Where is the bathroom', 'May I have help please', 'Could I have food'],
            hints: ['Start with "Can" or "Where"', 'Be polite with "please"', 'Ask clearly']
        },
        descriptions: {
            title: 'Describing Things',
            level: 'Level 3',
            difficulty: 'Intermediate',
            words: ['The', 'is', 'big', 'small', 'red', 'blue', 'happy', 'sad', 'cat', 'dog', 'house', 'car', 'very', 'really'],
            examples: ['The cat is happy', 'The car is red', 'The house is very big', 'The dog is really small'],
            hints: ['Start with "The"', 'Add a noun (cat, dog, house)', 'Describe it with "is" + adjective']
        },
        feelings: {
            title: 'Expressing Feelings',
            level: 'Level 4',
            difficulty: 'Intermediate',
            words: ['I', 'feel', 'am', 'happy', 'sad', 'excited', 'worried', 'tired', 'because', 'today', 'very', 'a', 'little', 'bit'],
            examples: ['I feel happy today', 'I am very excited', 'I feel a little tired', 'I am sad because'],
            hints: ['Start with "I feel" or "I am"', 'Choose an emotion', 'You can add "very" or "a little"']
        },
        social: {
            title: 'Social Phrases',
            level: 'Level 5',
            difficulty: 'Advanced',
            words: ['Hello', 'How', 'are', 'you', 'I', 'am', 'fine', 'thank', 'Nice', 'to', 'meet', 'See', 'later', 'Goodbye', 'please', 'Sorry'],
            examples: ['Hello how are you', 'I am fine thank you', 'Nice to meet you', 'See you later', 'Sorry please'],
            hints: ['Greet with "Hello"', 'Ask "How are you"', 'Be polite and friendly']
        },
        storytelling: {
            title: 'Simple Stories',
            level: 'Level 6',
            difficulty: 'Advanced',
            words: ['I', 'went', 'to', 'the', 'park', 'school', 'store', 'and', 'saw', 'a', 'friend', 'dog', 'cat', 'We', 'played', 'talked', 'had', 'fun'],
            examples: ['I went to the park', 'I saw a friend and we played', 'We went to the store', 'I had fun at school'],
            hints: ['Start with "I went to"', 'Add what you did', 'Use "and" to connect ideas']
        },
        complex: {
            title: 'Complex Sentences',
            level: 'Level 7',
            difficulty: 'Expert',
            words: ['I', 'like', 'to', 'play', 'because', 'it', 'is', 'fun', 'When', 'go', 'outside', 'feel', 'happy', 'If', 'can', 'will', 'try', 'my', 'best'],
            examples: ['I like to play because it is fun', 'When I go outside I feel happy', 'If I can I will try my best'],
            hints: ['Use "because" to explain why', 'Use "When" to talk about time', 'Use "If" for conditions']
        }
    };

    window.addWord = function (word) {
        currentSentence.push(word);
        updateSentenceBuilder();
    };

    function updateSentenceBuilder() {
        const builder = document.getElementById('sentenceBuilder');
        if (currentSentence.length === 0) {
            builder.innerHTML = '<span style="color: var(--color-text-secondary);">Tap words below to build your sentence...</span>';
        } else {
            builder.innerHTML = currentSentence.map((word, index) =>
                `<span class="word-chip" style="cursor: pointer; margin: 4px;" onclick="removeWord(${index})">
                    ${word} <span style="margin-left: 4px; opacity: 0.7;">×</span>
                </span>`
            ).join('');
        }
    }

    window.removeWord = function (index) {
        currentSentence.splice(index, 1);
        updateSentenceBuilder();
    };

    window.checkSentence = function () {
        const feedback = document.getElementById('sentenceFeedback');
        const sentence = currentSentence.join(' ');

        if (currentSentence.length === 0) {
            feedback.style.display = 'block';
            feedback.style.background = '#fff3cd';
            feedback.style.color = '#856404';
            feedback.innerHTML = '⚠️ Please build a sentence first!';
            return;
        }

        // Enhanced validation based on current exercise
        const exercise = exercises[currentExercise];
        const hasSubject = currentSentence.some(word => ['I', 'You', 'The', 'We', 'He', 'She'].includes(word));
        const hasVerb = currentSentence.some(word => ['want', 'is', 'have', 'go', 'play', 'eat', 'feel', 'am', 'like', 'went', 'saw'].includes(word));

        // Calculate sentence quality
        const wordCount = currentSentence.length;
        let quality = 'good';
        let points = 10;

        if (wordCount >= 5 && hasSubject && hasVerb) {
            quality = 'excellent';
            points = 20;
        } else if (wordCount >= 3 && hasSubject && hasVerb) {
            quality = 'great';
            points = 15;
        } else if (hasSubject || hasVerb) {
            quality = 'okay';
            points = 5;
        }

        if (hasSubject && hasVerb) {
            sentenceScore += points;
            sentencesCompleted++;

            feedback.style.display = 'block';
            feedback.style.background = '#d4edda';
            feedback.style.color = '#155724';
            feedback.innerHTML = `
                ✅ <strong>${quality === 'excellent' ? 'Excellent!' : quality === 'great' ? 'Great job!' : 'Well done!'}</strong> "${sentence}"<br>
                <small>+${points} points! Total: ${sentenceScore} points | Completed: ${sentencesCompleted} sentences</small><br>
                <small style="margin-top: 4px; display: block;">💡 ${getEncouragement()}</small>
            `;

            // Update stats display
            updateLanguageStats();
        } else {
            feedback.style.display = 'block';
            feedback.style.background = '#f8d7da';
            feedback.style.color = '#721c24';
            feedback.innerHTML = `
                💡 <strong>Good try!</strong> "${sentence}"<br>
                <small>Tip: ${exercise.hints[Math.floor(Math.random() * exercise.hints.length)]}</small>
            `;
        }
    };

    function getEncouragement() {
        const messages = [
            'You\'re doing amazing!',
            'Keep up the great work!',
            'You\'re a natural at this!',
            'Fantastic progress!',
            'You\'re getting better and better!',
            'What a wonderful sentence!',
            'You should be proud!',
            'Excellent communication skills!'
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    function updateLanguageStats() {
        const statsDiv = document.getElementById('languageStats');
        if (statsDiv) {
            statsDiv.innerHTML = `
                <div style="display: flex; gap: 16px; margin-top: 12px;">
                    <div style="padding: 8px 16px; background: var(--color-primary); color: white; border-radius: 8px;">
                        <strong>${sentenceScore}</strong> Points
                    </div>
                    <div style="padding: 8px 16px; background: var(--color-secondary); color: white; border-radius: 8px;">
                        <strong>${sentencesCompleted}</strong> Completed
                    </div>
                </div>
            `;
        }
    }

    window.showHint = function () {
        const exercise = exercises[currentExercise];
        const hint = exercise.hints[Math.floor(Math.random() * exercise.hints.length)];
        const feedback = document.getElementById('sentenceFeedback');

        feedback.style.display = 'block';
        feedback.style.background = '#d1ecf1';
        feedback.style.color = '#0c5460';
        feedback.innerHTML = `💡 <strong>Hint:</strong> ${hint}`;

        setTimeout(() => {
            feedback.style.display = 'none';
        }, 5000);
    };

    window.showExamples = function () {
        const exercise = exercises[currentExercise];
        const feedback = document.getElementById('sentenceFeedback');

        feedback.style.display = 'block';
        feedback.style.background = '#e7f3ff';
        feedback.style.color = '#004085';
        feedback.innerHTML = `
            📚 <strong>Example Sentences:</strong><br>
            <ul style="margin: 8px 0; padding-left: 20px;">
                ${exercise.examples.map(ex => `<li>${ex}</li>`).join('')}
            </ul>
        `;
    };

    window.randomSentence = function () {
        const exercise = exercises[currentExercise];
        const example = exercise.examples[Math.floor(Math.random() * exercise.examples.length)];

        // Build the sentence from the example
        currentSentence = example.split(' ');
        updateSentenceBuilder();

        // Show message
        const feedback = document.getElementById('sentenceFeedback');
        feedback.style.display = 'block';
        feedback.style.background = '#fff3cd';
        feedback.style.color = '#856404';
        feedback.innerHTML = `🎲 <strong>Random example loaded!</strong> Try to understand how it's built, then create your own!`;
    };

    window.clearSentence = function () {
        currentSentence = [];
        updateSentenceBuilder();
        document.getElementById('sentenceFeedback').style.display = 'none';
    };

    window.speakSentence = function () {
        const sentence = currentSentence.join(' ');

        if (!sentence) {
            alert('Please build a sentence first!');
            return;
        }

        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(sentence);
            utterance.rate = 0.8;
            window.speechSynthesis.speak(utterance);
        }
    };

    window.changeExercise = function (exerciseType) {
        currentExercise = exerciseType;
        const exercise = exercises[exerciseType];

        // Update UI
        document.querySelector('.learning-title').textContent = `Current Exercise: ${exercise.title}`;
        document.querySelector('.badge').textContent = exercise.level;

        // Update word bank
        const wordBank = document.querySelector('.word-bank');
        wordBank.innerHTML = exercise.words.map(word =>
            `<div class="word-chip" onclick="addWord('${word}')">${word}</div>`
        ).join('');

        // Clear current sentence
        clearSentence();
    };

    // Emotion Learning Functions
    window.selectEmotion = async function (element, emotion, description) {
        const cards = document.querySelectorAll('.emotion-card');
        cards.forEach(card => card.classList.remove('selected'));
        element.classList.add('selected');

        // Show feedback
        const feedbackDiv = document.getElementById('emotionFeedback');
        const descriptionDiv = document.getElementById('emotionDescription');
        const strategiesDiv = document.getElementById('emotionStrategies');

        descriptionDiv.textContent = description;

        // Provide strategies based on emotion
        const strategies = {
            'Happy': [
                'Share your happiness with others',
                'Remember what made you happy',
                'Do activities you enjoy'
            ],
            'Sad': [
                'Talk to someone you trust',
                'Do something that usually makes you feel better',
                'Remember that it\'s okay to feel sad sometimes'
            ],
            'Angry': [
                'Take deep breaths',
                'Count to 10 slowly',
                'Take a break from the situation',
                'Talk about your feelings'
            ],
            'Excited': [
                'Channel your energy into activities',
                'Share your excitement appropriately',
                'Stay safe while having fun'
            ],
            'Worried': [
                'Talk to someone about your worries',
                'Take deep breaths',
                'Focus on things you can control',
                'Try a calming activity'
            ],
            'Calm': [
                'Enjoy this peaceful feeling',
                'Notice what helps you feel calm',
                'Use this time to rest or reflect'
            ],
            'Tired': [
                'Take a rest or nap if possible',
                'Drink water',
                'Avoid demanding tasks',
                'Go to bed early tonight'
            ],
            'Confused': [
                'Ask questions to understand better',
                'Break things down into smaller parts',
                'Ask for help from someone you trust'
            ]
        };

        strategiesDiv.innerHTML = (strategies[emotion] || [])
            .map(strategy => `<li>${strategy}</li>`)
            .join('');

        feedbackDiv.style.display = 'block';

        // Log emotion to database
        try {
            await api.logEmotion(emotion, 5, description);
            // Update progress in real-time
            await loadProgress();
        } catch (error) {
            console.error('Failed to log emotion:', error);
        }
    };

    // Real-time Progress Tracker
    window.loadProgress = async function () {
        try {
            const data = await api.getProgress();

            if (data.progress) {
                // Update stat values
                const conversationsCount = data.progress.conversations || 0;
                const emotionsCount = data.progress.emotions || 0;
                const messagesCount = data.progress.messages || 0;
                const streakCount = data.progress.streak_days || 0;

                document.getElementById('conversationsCount').textContent = conversationsCount;
                document.getElementById('emotionsCount').textContent = emotionsCount;
                document.getElementById('messagesCount').textContent = messagesCount;
                document.getElementById('streakCount').textContent = streakCount;

                // Update progress bars
                updateProgressBar('conversationsProgress', conversationsCount, 100);
                updateProgressBar('emotionsProgress', emotionsCount, 50);
                updateProgressBar('messagesProgress', messagesCount, 200);
                updateProgressBar('streakProgress', streakCount, 30);
            }

            // Check for new achievements
            await api.checkAchievements();
        } catch (error) {
            console.error('Failed to load progress:', error);
        }
    };

    function updateProgressBar(id, current, max) {
        const percentage = Math.min((current / max) * 100, 100);
        const progressBar = document.getElementById(id);
        if (progressBar) {
            progressBar.style.width = percentage + '%';
        }
    }

    // Initialize displays
    updateMessageDisplay();
    updateSentenceBuilder();

    // Auto-refresh progress every 10 seconds
    setInterval(loadProgress, 10000);
});
