// Mental Health Companion App - JavaScript Functionality

class MentalHealthCompanion {
    constructor() {
        this.currentSection = 'welcome';
        this.currentMood = null;
        this.conversationHistory = [];
        this.moodHistory = [];
        this.exerciseHistory = [];
        this.userData = this.loadUserData();
        this.isTyping = false;
        this.currentExercise = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadProgress();
        this.showLoadingScreen();
    }

    // Event Binding
    bindEvents() {
        // Loading and App Start
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => this.hideLoadingScreen(), 2000);
        });

        // Navigation
        document.getElementById('menu-btn').addEventListener('click', () => this.toggleMenu());
        document.getElementById('close-menu').addEventListener('click', () => this.closeMenu());
        document.getElementById('start-chat').addEventListener('click', () => this.startChat());

        // Menu navigation
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.showSection(section);
                this.closeMenu();
                this.updateActiveMenuItem(item);
            });
        });

        // Welcome mood selection
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.addEventListener('click', () => this.selectWelcomeMood(btn));
        });

        // Chat functionality
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // Mood tracker
        document.getElementById('mood-slider').addEventListener('input', (e) => {
            this.updateMoodDisplay(e.target.value);
        });
        document.getElementById('save-mood').addEventListener('click', () => this.saveMoodEntry());

        // Exercise cards
        document.querySelectorAll('.exercise-card').forEach(card => {
            card.addEventListener('click', () => {
                const exerciseType = card.dataset.exercise;
                this.startExercise(exerciseType);
            });
        });

        // Modal controls
        document.getElementById('close-exercise').addEventListener('click', () => this.closeExerciseModal());
        document.getElementById('emergency-btn').addEventListener('click', () => this.showCrisisModal());
        document.getElementById('crisis-help').addEventListener('click', () => this.showCrisisModal());
        document.getElementById('close-crisis').addEventListener('click', () => this.closeCrisisModal());

        // Click outside to close modals
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.add('hidden');
                }
            });
        });

        // Auto-save data
        setInterval(() => this.saveUserData(), 30000); // Save every 30 seconds
    }

    // UI Management
    showLoadingScreen() {
        document.getElementById('loading-screen').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    }

    hideLoadingScreen() {
        document.getElementById('loading-screen').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
    }

    toggleMenu() {
        document.getElementById('side-menu').classList.toggle('active');
    }

    closeMenu() {
        document.getElementById('side-menu').classList.remove('active');
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.section, .welcome-section').forEach(section => {
            section.classList.add('hidden');
        });

        // Show target section
        if (sectionName === 'welcome') {
            document.getElementById('welcome-section').classList.remove('hidden');
        } else {
            document.getElementById(`${sectionName}-section`).classList.remove('hidden');
        }

        this.currentSection = sectionName;

        // Initialize section-specific functionality
        if (sectionName === 'mood') {
            this.initializeMoodTracker();
        } else if (sectionName === 'progress') {
            this.updateProgressDisplay();
        }
    }

    updateActiveMenuItem(activeItem) {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        activeItem.classList.add('active');
    }

    // Welcome Section
    selectWelcomeMood(button) {
        document.querySelectorAll('.mood-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        button.classList.add('selected');
        this.currentMood = button.dataset.mood;
    }

    startChat() {
        this.showSection('chat');
        this.updateActiveMenuItem(document.querySelector('[data-section="chat"]'));
        
        // Initialize chat with welcome message
        if (this.conversationHistory.length === 0) {
            this.initializeChat();
        }
    }

    // Chat System
    initializeChat() {
        const welcomeMessage = this.generateWelcomeMessage();
        this.addMessage('bot', welcomeMessage);
        this.updateQuickResponses(['How are you feeling?', 'I need support', 'Anxiety help', 'Feeling low']);
        this.updateStats();
    }

    generateWelcomeMessage() {
        const messages = {
            great: "I'm so glad to hear you're feeling great! I'm here to help you maintain that positive energy. What would you like to talk about today?",
            good: "It's wonderful that you're feeling good today! I'm here to support you. What's on your mind?",
            okay: "Thank you for sharing. It's completely normal to feel just okay sometimes. I'm here to listen and help. What would you like to discuss?",
            low: "I hear that you're feeling low, and I want you to know that's okay. You're not alone, and I'm here to support you. Would you like to talk about what's troubling you?",
            struggling: "I'm really glad you reached out. It takes courage to acknowledge when we're struggling. I'm here to help and support you through this. You don't have to face this alone."
        };

        return messages[this.currentMood] || "Hello! I'm MindCare, your mental health companion. I'm here to listen, support, and help you feel better. How can I assist you today?";
    }

    addMessage(sender, content, showTime = true) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = sender === 'bot' ? '<i class="fas fa-heart"></i>' : '<i class="fas fa-user"></i>';

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.textContent = content;

        if (showTime) {
            const time = document.createElement('div');
            time.className = 'message-time';
            time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            messageContent.appendChild(time);
        }

        if (sender === 'user') {
            messageDiv.appendChild(messageContent);
            messageDiv.appendChild(avatar);
        } else {
            messageDiv.appendChild(avatar);
            messageDiv.appendChild(messageContent);
        }

        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        // Store in conversation history
        this.conversationHistory.push({ sender, content, timestamp: new Date().toISOString() });
    }

    showTypingIndicator() {
        const messagesContainer = document.getElementById('chat-messages');
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing-message';
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-heart"></i>
            </div>
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        this.isTyping = true;
    }

    hideTypingIndicator() {
        const typingMessage = document.querySelector('.typing-message');
        if (typingMessage) {
            typingMessage.remove();
        }
        this.isTyping = false;
    }

    sendMessage() {
        const input = document.getElementById('message-input');
        const message = input.value.trim();
        
        if (!message) return;

        this.addMessage('user', message);
        input.value = '';

        // Show typing indicator and generate response
        this.showTypingIndicator();
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage('bot', response);
            this.updateQuickResponsesBasedOnContext(message);
            this.updateStats();
        }, 1500 + Math.random() * 1500); // Random delay between 1.5-3 seconds
    }

    generateResponse(userMessage) {
        const message = userMessage.toLowerCase();
        
        // Crisis detection
        if (this.detectCrisisKeywords(message)) {
            setTimeout(() => this.showCrisisModal(), 1000);
            return "I'm concerned about what you've shared. Your safety and wellbeing are very important. I'm going to show you some crisis resources that might help. Please don't hesitate to reach out for professional help.";
        }

        // Anxiety responses
        if (message.includes('anxious') || message.includes('anxiety') || message.includes('worried') || message.includes('panic')) {
            return "I understand you're feeling anxious, and that can be really overwhelming. Anxiety is very common and treatable. Try some deep breathing - breathe in for 4 counts, hold for 7, and out for 8. Would you like me to guide you through a breathing exercise?";
        }

        // Depression responses
        if (message.includes('depressed') || message.includes('sad') || message.includes('hopeless') || message.includes('empty')) {
            return "Thank you for sharing these difficult feelings with me. Depression can make everything feel harder, but you're taking a positive step by reaching out. Remember that these feelings are temporary, even when they don't feel like it. What's one small thing that usually brings you a little comfort?";
        }

        // Stress responses
        if (message.includes('stressed') || message.includes('overwhelmed') || message.includes('pressure')) {
            return "Stress can feel so overwhelming, but you're not alone in feeling this way. Let's break things down into smaller, manageable pieces. What's one specific thing that's causing you stress right now? Sometimes talking through it can help us find solutions.";
        }

        // Positive responses
        if (message.includes('better') || message.includes('good') || message.includes('happy') || message.includes('great')) {
            return "I'm so glad to hear that! It's wonderful when we can recognize the good moments. What do you think has been helping you feel this way? Celebrating these positive feelings is important for your mental health.";
        }

        // Sleep issues
        if (message.includes('sleep') || message.includes('tired') || message.includes('insomnia')) {
            return "Sleep problems can really impact how we feel during the day. Good sleep hygiene can make a big difference. Try to keep a consistent sleep schedule, avoid screens an hour before bed, and create a relaxing bedtime routine. Are there specific things keeping you awake?";
        }

        // Relationship issues
        if (message.includes('relationship') || message.includes('family') || message.includes('friends') || message.includes('lonely')) {
            return "Relationships can be both our greatest source of support and stress. It's completely normal to have ups and downs with the people in our lives. What's been on your mind about your relationships? Sometimes talking through these feelings can provide clarity.";
        }

        // Work/school stress
        if (message.includes('work') || message.includes('school') || message.includes('job') || message.includes('study')) {
            return "Work and academic pressures can be really challenging. Remember that your worth isn't defined by your performance. It's important to find balance and set boundaries. What aspect of work/school is bothering you most? Let's see if we can find some strategies to help.";
        }

        // Generic supportive responses
        const genericResponses = [
            "Thank you for sharing that with me. Your feelings are valid, and I'm here to listen. Can you tell me more about what you're experiencing?",
            "I hear what you're saying, and I want you to know that you're not alone in feeling this way. Many people go through similar experiences. What would help you feel supported right now?",
            "That sounds really challenging. You're being very brave by talking about this. What's one thing you think might help you feel even a little bit better today?",
            "I appreciate you opening up to me. Sometimes just expressing our thoughts and feelings can be helpful. How are you taking care of yourself through this?",
            "It sounds like you have a lot on your mind. That can feel overwhelming, but breaking things down into smaller pieces can help. What feels most important to address right now?"
        ];

        return genericResponses[Math.floor(Math.random() * genericResponses.length)];
    }

    detectCrisisKeywords(message) {
        const crisisKeywords = [
            'suicide', 'kill myself', 'end it all', 'not worth living', 'want to die',
            'self harm', 'hurt myself', 'cutting', 'overdose', 'pills'
        ];
        
        return crisisKeywords.some(keyword => message.includes(keyword));
    }

    updateQuickResponses(responses) {
        const container = document.getElementById('quick-responses');
        container.innerHTML = '';
        
        responses.forEach(response => {
            const btn = document.createElement('button');
            btn.className = 'quick-response-btn';
            btn.textContent = response;
            btn.addEventListener('click', () => {
                document.getElementById('message-input').value = response;
                this.sendMessage();
            });
            container.appendChild(btn);
        });
    }

    updateQuickResponsesBasedOnContext(message) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('anxiety') || lowerMessage.includes('anxious')) {
            this.updateQuickResponses(['Breathing exercise', 'Grounding technique', 'Tell me more', 'What triggers it?']);
        } else if (lowerMessage.includes('sad') || lowerMessage.includes('depressed')) {
            this.updateQuickResponses(['Self-care ideas', 'Activities I enjoy', 'Someone to talk to', 'Professional help']);
        } else if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelmed')) {
            this.updateQuickResponses(['Time management', 'Relaxation techniques', 'Setting boundaries', 'Break it down']);
        } else {
            this.updateQuickResponses(['How do I cope?', 'I need support', 'Feeling anxious', 'Self-care tips']);
        }
    }

    // Mood Tracking
    initializeMoodTracker() {
        this.updateMoodDisplay(5); // Default to neutral
        this.loadMoodHistory();
    }

    updateMoodDisplay(value) {
        const emoji = document.getElementById('mood-emoji');
        const text = document.getElementById('mood-text');
        
        const moods = {
            1: { emoji: '😢', text: 'Very Low', color: '#FF6B6B' },
            2: { emoji: '😔', text: 'Low', color: '#FF8E8E' },
            3: { emoji: '😕', text: 'Below Average', color: '#FFB946' },
            4: { emoji: '😐', text: 'Neutral-Low', color: '#FFC966' },
            5: { emoji: '😐', text: 'Neutral', color: '#6B73FF' },
            6: { emoji: '🙂', text: 'Neutral-Good', color: '#8B92FF' },
            7: { emoji: '😊', text: 'Above Average', color: '#51CF66' },
            8: { emoji: '😄', text: 'Good', color: '#42C5B5' },
            9: { emoji: '😁', text: 'Great', color: '#36B89F' },
            10: { emoji: '🤩', text: 'Excellent', color: '#2AA08A' }
        };

        const mood = moods[value];
        emoji.textContent = mood.emoji;
        text.textContent = mood.text;
        text.style.color = mood.color;
    }

    saveMoodEntry() {
        const slider = document.getElementById('mood-slider');
        const note = document.getElementById('mood-note').value;
        const today = new Date().toDateString();

        // Check if mood already recorded today
        const existingEntryIndex = this.moodHistory.findIndex(entry => 
            new Date(entry.date).toDateString() === today
        );

        const moodEntry = {
            date: new Date().toISOString(),
            mood: parseInt(slider.value),
            note: note,
            emoji: document.getElementById('mood-emoji').textContent,
            text: document.getElementById('mood-text').textContent
        };

        if (existingEntryIndex >= 0) {
            this.moodHistory[existingEntryIndex] = moodEntry;
        } else {
            this.moodHistory.push(moodEntry);
        }

        // Clear the note
        document.getElementById('mood-note').value = '';
        
        // Show success feedback
        this.showToast('Mood saved successfully! 🌟');
        
        // Update mood history display
        this.loadMoodHistory();
        this.updateStats();
        this.saveUserData();
    }

    loadMoodHistory() {
        const logContainer = document.getElementById('mood-log');
        logContainer.innerHTML = '';

        if (this.moodHistory.length === 0) {
            logContainer.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No mood entries yet. Start by saving your first mood!</p>';
            return;
        }

        // Sort by date (most recent first)
        const sortedHistory = [...this.moodHistory].sort((a, b) => new Date(b.date) - new Date(a.date));

        sortedHistory.slice(0, 5).forEach(entry => {
            const entryDiv = document.createElement('div');
            entryDiv.className = 'mood-entry';
            
            const date = new Date(entry.date);
            const formattedDate = date.toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
            });

            entryDiv.innerHTML = `
                <div class="mood-entry-info">
                    <div class="mood-entry-emoji">${entry.emoji}</div>
                    <div class="mood-entry-details">
                        <h4>${entry.text} (${entry.mood}/10)</h4>
                        ${entry.note ? `<p>${entry.note}</p>` : ''}
                    </div>
                </div>
                <div class="mood-entry-date">${formattedDate}</div>
            `;
            
            logContainer.appendChild(entryDiv);
        });
    }

    // Exercise System
    startExercise(exerciseType) {
        this.currentExercise = exerciseType;
        document.getElementById('exercise-modal').classList.remove('hidden');
        
        const title = document.getElementById('exercise-title');
        const content = document.getElementById('exercise-content');

        switch (exerciseType) {
            case 'breathing':
                title.textContent = 'Breathing Exercise';
                this.startBreathingExercise(content);
                break;
            case 'grounding':
                title.textContent = '5-4-3-2-1 Grounding';
                this.startGroundingExercise(content);
                break;
            case 'meditation':
                title.textContent = 'Quick Meditation';
                this.startMeditationExercise(content);
                break;
            case 'gratitude':
                title.textContent = 'Gratitude Practice';
                this.startGratitudeExercise(content);
                break;
        }
    }

    startBreathingExercise(container) {
        container.innerHTML = `
            <div class="exercise-content">
                <p class="exercise-instructions">Follow the breathing circle and breathe with the rhythm.</p>
                <div class="breathing-circle" id="breathing-circle">
                    Breathe
                </div>
                <div class="exercise-controls">
                    <button id="start-breathing" class="primary-btn">Start Exercise</button>
                    <button id="stop-breathing" class="secondary-btn hidden">Stop</button>
                </div>
            </div>
        `;

        let breathingTimer = null;
        let phase = 0; // 0: inhale, 1: hold, 2: exhale
        const phases = ['inhale', 'hold', 'exhale'];
        const durations = [4000, 7000, 8000]; // 4-7-8 breathing
        
        const circle = document.getElementById('breathing-circle');
        const startBtn = document.getElementById('start-breathing');
        const stopBtn = document.getElementById('stop-breathing');

        const startBreathing = () => {
            startBtn.classList.add('hidden');
            stopBtn.classList.remove('hidden');
            
            const cycle = () => {
                circle.className = `breathing-circle ${phases[phase]}`;
                circle.textContent = phases[phase].charAt(0).toUpperCase() + phases[phase].slice(1);
                
                breathingTimer = setTimeout(() => {
                    phase = (phase + 1) % 3;
                    if (phase === 0) {
                        // Completed a full cycle
                        circle.textContent = 'Breathe';
                    }
                    cycle();
                }, durations[phase]);
            };
            
            cycle();
        };

        const stopBreathing = () => {
            if (breathingTimer) {
                clearTimeout(breathingTimer);
                breathingTimer = null;
            }
            circle.className = 'breathing-circle';
            circle.textContent = 'Breathe';
            startBtn.classList.remove('hidden');
            stopBtn.classList.add('hidden');
            
            this.completeExercise('breathing');
        };

        startBtn.addEventListener('click', startBreathing);
        stopBtn.addEventListener('click', stopBreathing);
    }

    startGroundingExercise(container) {
        const steps = [
            { count: 5, sense: 'things you can see', icon: '👀' },
            { count: 4, sense: 'things you can touch', icon: '✋' },
            { count: 3, sense: 'things you can hear', icon: '👂' },
            { count: 2, sense: 'things you can smell', icon: '👃' },
            { count: 1, sense: 'thing you can taste', icon: '👅' }
        ];

        let currentStep = 0;
        let itemsFound = 0;

        const updateStep = () => {
            const step = steps[currentStep];
            container.innerHTML = `
                <div class="exercise-content">
                    <div class="exercise-visual">${step.icon}</div>
                    <h3>Find ${step.count} ${step.sense}</h3>
                    <p class="exercise-instructions">Take your time and really focus on each one.</p>
                    <div style="margin: 20px 0;">
                        <p>Found: ${itemsFound}/${step.count}</p>
                        <div class="exercise-controls">
                            <button id="found-item" class="primary-btn">I Found One</button>
                            ${currentStep > 0 ? '<button id="prev-step" class="secondary-btn">Previous</button>' : ''}
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('found-item').addEventListener('click', () => {
                itemsFound++;
                if (itemsFound >= step.count) {
                    currentStep++;
                    itemsFound = 0;
                    if (currentStep < steps.length) {
                        updateStep();
                    } else {
                        this.completeGroundingExercise(container);
                    }
                } else {
                    updateStep();
                }
            });

            if (currentStep > 0) {
                document.getElementById('prev-step').addEventListener('click', () => {
                    currentStep--;
                    itemsFound = 0;
                    updateStep();
                });
            }
        };

        updateStep();
    }

    completeGroundingExercise(container) {
        container.innerHTML = `
            <div class="exercise-content">
                <div class="exercise-visual">🌟</div>
                <h3>Well Done!</h3>
                <p class="exercise-instructions">
                    You've completed the 5-4-3-2-1 grounding exercise. 
                    This technique helps bring your attention to the present moment 
                    and can be very helpful when feeling anxious or overwhelmed.
                </p>
                <div class="exercise-controls">
                    <button onclick="document.getElementById('exercise-modal').classList.add('hidden')" class="primary-btn">
                        Finish
                    </button>
                </div>
            </div>
        `;
        this.completeExercise('grounding');
    }

    startMeditationExercise(container) {
        let timeLeft = 300; // 5 minutes in seconds
        let meditationTimer = null;
        let isRunning = false;

        const updateTimer = () => {
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            return `${minutes}:${seconds.toString().padStart(2, '0')}`;
        };

        container.innerHTML = `
            <div class="exercise-content">
                <div class="exercise-visual">🧘‍♀️</div>
                <h3>Mindfulness Meditation</h3>
                <p class="exercise-instructions">
                    Sit comfortably, close your eyes, and focus on your breath. 
                    When your mind wanders, gently bring your attention back to your breathing.
                </p>
                <div style="font-size: 2rem; margin: 30px 0; color: var(--primary-color);" id="meditation-timer">
                    ${updateTimer()}
                </div>
                <div class="exercise-controls">
                    <button id="start-meditation" class="primary-btn">Start Meditation</button>
                    <button id="pause-meditation" class="secondary-btn hidden">Pause</button>
                    <button id="reset-meditation" class="secondary-btn">Reset</button>
                </div>
            </div>
        `;

        const timerDisplay = document.getElementById('meditation-timer');
        const startBtn = document.getElementById('start-meditation');
        const pauseBtn = document.getElementById('pause-meditation');
        const resetBtn = document.getElementById('reset-meditation');

        const startMeditation = () => {
            if (!isRunning) {
                isRunning = true;
                startBtn.classList.add('hidden');
                pauseBtn.classList.remove('hidden');
                
                meditationTimer = setInterval(() => {
                    timeLeft--;
                    timerDisplay.textContent = updateTimer();
                    
                    if (timeLeft <= 0) {
                        clearInterval(meditationTimer);
                        this.completeMeditationExercise(container);
                    }
                }, 1000);
            }
        };

        const pauseMeditation = () => {
            if (isRunning) {
                isRunning = false;
                clearInterval(meditationTimer);
                startBtn.classList.remove('hidden');
                pauseBtn.classList.add('hidden');
                startBtn.textContent = 'Resume';
            }
        };

        const resetMeditation = () => {
            clearInterval(meditationTimer);
            isRunning = false;
            timeLeft = 300;
            timerDisplay.textContent = updateTimer();
            startBtn.classList.remove('hidden');
            pauseBtn.classList.add('hidden');
            startBtn.textContent = 'Start Meditation';
        };

        startBtn.addEventListener('click', startMeditation);
        pauseBtn.addEventListener('click', pauseMeditation);
        resetBtn.addEventListener('click', resetMeditation);
    }

    completeMeditationExercise(container) {
        container.innerHTML = `
            <div class="exercise-content">
                <div class="exercise-visual">✨</div>
                <h3>Meditation Complete!</h3>
                <p class="exercise-instructions">
                    Great job completing your 5-minute meditation session. 
                    Regular meditation practice can help reduce stress, improve focus, 
                    and promote emotional well-being.
                </p>
                <div class="exercise-controls">
                    <button onclick="document.getElementById('exercise-modal').classList.add('hidden')" class="primary-btn">
                        Finish
                    </button>
                </div>
            </div>
        `;
        this.completeExercise('meditation');
    }

    startGratitudeExercise(container) {
        let gratitudeItems = [];

        const updateGratitudeList = () => {
            const listHTML = gratitudeItems.map((item, index) => 
                `<div style="background: var(--background-secondary); padding: 10px; border-radius: 8px; margin: 5px 0;">
                    ${index + 1}. ${item}
                </div>`
            ).join('');

            container.innerHTML = `
                <div class="exercise-content">
                    <div class="exercise-visual">💖</div>
                    <h3>Gratitude Practice</h3>
                    <p class="exercise-instructions">
                        Think of things you're grateful for today. They can be big or small - 
                        every positive thing in your life counts!
                    </p>
                    <div style="margin: 20px 0;">
                        <input type="text" id="gratitude-input" placeholder="I'm grateful for..." 
                               style="width: 100%; padding: 10px; border: 2px solid var(--border-color); border-radius: 8px; margin-bottom: 10px;">
                        <button id="add-gratitude" class="primary-btn" style="width: 100%;">Add to List</button>
                    </div>
                    <div style="max-height: 200px; overflow-y: auto; margin: 20px 0;">
                        ${listHTML}
                    </div>
                    <div class="exercise-controls">
                        <button id="finish-gratitude" class="primary-btn" ${gratitudeItems.length < 3 ? 'disabled' : ''}>
                            ${gratitudeItems.length < 3 ? `Add ${3 - gratitudeItems.length} more` : 'Finish Exercise'}
                        </button>
                    </div>
                </div>
            `;

            const input = document.getElementById('gratitude-input');
            const addBtn = document.getElementById('add-gratitude');
            const finishBtn = document.getElementById('finish-gratitude');

            const addGratitude = () => {
                const value = input.value.trim();
                if (value) {
                    gratitudeItems.push(value);
                    input.value = '';
                    updateGratitudeList();
                }
            };

            addBtn.addEventListener('click', addGratitude);
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') addGratitude();
            });

            if (gratitudeItems.length >= 3) {
                finishBtn.addEventListener('click', () => {
                    this.completeGratitudeExercise(container, gratitudeItems);
                });
            }
        };

        updateGratitudeList();
    }

    completeGratitudeExercise(container, items) {
        container.innerHTML = `
            <div class="exercise-content">
                <div class="exercise-visual">🙏</div>
                <h3>Thank You for Sharing!</h3>
                <p class="exercise-instructions">
                    You've identified ${items.length} things you're grateful for. 
                    Practicing gratitude regularly can improve your mood and overall well-being.
                </p>
                <div class="exercise-controls">
                    <button onclick="document.getElementById('exercise-modal').classList.add('hidden')" class="primary-btn">
                        Finish
                    </button>
                </div>
            </div>
        `;
        this.completeExercise('gratitude');
    }

    completeExercise(exerciseType) {
        this.exerciseHistory.push({
            type: exerciseType,
            date: new Date().toISOString(),
            completed: true
        });
        
        this.showToast('Exercise completed! Great job! 🎉');
        this.updateStats();
        this.saveUserData();
    }

    closeExerciseModal() {
        document.getElementById('exercise-modal').classList.add('hidden');
        this.currentExercise = null;
    }

    // Crisis Support
    showCrisisModal() {
        document.getElementById('crisis-modal').classList.remove('hidden');
    }

    closeCrisisModal() {
        document.getElementById('crisis-modal').classList.add('hidden');
    }

    // Progress and Statistics
    updateProgressDisplay() {
        this.updateStats();
        this.generateInsights();
    }

    updateStats() {
        // Days tracked
        const uniqueDays = new Set(
            this.moodHistory.map(entry => new Date(entry.date).toDateString())
        ).size;
        document.getElementById('days-tracked').textContent = uniqueDays;

        // Conversations
        const conversationDays = new Set(
            this.conversationHistory.map(entry => new Date(entry.timestamp).toDateString())
        ).size;
        document.getElementById('conversations').textContent = conversationDays;

        // Exercises completed
        document.getElementById('exercises-completed').textContent = this.exerciseHistory.length;
    }

    generateInsights() {
        const insights = document.getElementById('insights-content');
        
        if (this.moodHistory.length === 0) {
            insights.innerHTML = '<p>Start tracking your mood and using exercises to see personalized insights here.</p>';
            return;
        }

        let insightText = '<div>';

        // Mood trends
        if (this.moodHistory.length > 1) {
            const recent = this.moodHistory.slice(-7); // Last 7 entries
            const avgMood = recent.reduce((sum, entry) => sum + entry.mood, 0) / recent.length;
            
            insightText += `<p><strong>Recent Mood Average:</strong> ${avgMood.toFixed(1)}/10</p>`;
            
            if (avgMood >= 7) {
                insightText += '<p>🌟 You\'ve been maintaining good mental health recently!</p>';
            } else if (avgMood >= 5) {
                insightText += '<p>💙 Your mood has been balanced. Consider incorporating more self-care activities.</p>';
            } else {
                insightText += '<p>💜 It looks like you\'ve been having some tough days. Remember that reaching out for support is always okay.</p>';
            }
        }

        // Exercise patterns
        if (this.exerciseHistory.length > 0) {
            const exerciseTypes = {};
            this.exerciseHistory.forEach(ex => {
                exerciseTypes[ex.type] = (exerciseTypes[ex.type] || 0) + 1;
            });
            
            const mostUsed = Object.keys(exerciseTypes).reduce((a, b) => 
                exerciseTypes[a] > exerciseTypes[b] ? a : b
            );
            
            insightText += `<p><strong>Your favorite exercise:</strong> ${mostUsed.charAt(0).toUpperCase() + mostUsed.slice(1)}</p>`;
        }

        // Engagement insights
        if (this.conversationHistory.length > 0) {
            insightText += `<p><strong>Total messages:</strong> ${this.conversationHistory.length}</p>`;
            insightText += '<p>🎯 You\'re actively engaging with your mental health - that\'s fantastic!</p>';
        }

        insightText += '</div>';
        insights.innerHTML = insightText;
    }

    // Data Management
    loadUserData() {
        try {
            const data = localStorage.getItem('mentalHealthData');
            if (data) {
                const parsed = JSON.parse(data);
                this.conversationHistory = parsed.conversationHistory || [];
                this.moodHistory = parsed.moodHistory || [];
                this.exerciseHistory = parsed.exerciseHistory || [];
                return parsed;
            }
        } catch (error) {
            console.error('Error loading user data:', error);
        }
        return {};
    }

    saveUserData() {
        try {
            const data = {
                conversationHistory: this.conversationHistory,
                moodHistory: this.moodHistory,
                exerciseHistory: this.exerciseHistory,
                lastSaved: new Date().toISOString()
            };
            localStorage.setItem('mentalHealthData', JSON.stringify(data));
        } catch (error) {
            console.error('Error saving user data:', error);
        }
    }

    loadProgress() {
        // Load any saved progress on app start
        if (this.conversationHistory.length > 0) {
            // Restore chat if exists
            this.conversationHistory.forEach(msg => {
                this.addMessage(msg.sender, msg.content, false);
            });
        }
    }

    // UI Feedback
    showToast(message) {
        // Create toast notification
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: var(--shadow-medium);
            z-index: 10000;
            font-weight: 500;
            opacity: 0;
            transform: translateY(50px);
            transition: all 0.3s ease;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        }, 100);

        // Remove after 3 seconds
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(50px)';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.mindCareApp = new MentalHealthCompanion();
});

// PWA Support (if needed for GitHub Pages)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/mental-health-companion/sw.js')
            .then(function(registration) {
                console.log('SW registered: ', registration);
            }).catch(function(registrationError) {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
