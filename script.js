// Global variables
let selectedVoice = null;
let userName = null;
let recognition = null;
let synthesis = window.speechSynthesis;
let isListening = false;
let currentVoice = null;

// Educational topics database
const educationalTopics = {
    math: {
        keywords: ['math', 'mathematics', 'calculate', 'equation', 'algebra', 'geometry', 'trigonometry'],
        responses: [
            "Mathematics is the study of numbers, shapes, and patterns. It helps us solve problems and understand the world around us!",
            "Math includes topics like addition, subtraction, multiplication, division, algebra, and geometry. What specific topic would you like to learn about?",
            "Mathematics is everywhere! From counting objects to solving complex equations, it's a fundamental tool for understanding our universe."
        ]
    },
    science: {
        keywords: ['science', 'physics', 'chemistry', 'biology', 'experiment', 'atom', 'molecule', 'energy'],
        responses: [
            "Science is the systematic study of the natural world through observation and experimentation!",
            "Science includes physics (matter and energy), chemistry (atoms and molecules), and biology (living things). What interests you?",
            "Scientists ask questions, make observations, and conduct experiments to understand how our world works!"
        ]
    },
    english: {
        keywords: ['english', 'grammar', 'language', 'literature', 'reading', 'writing', 'vocabulary', 'spell'],
        responses: [
            "English is the study of language, including reading, writing, grammar, and literature. It helps us communicate effectively!",
            "English covers grammar rules, vocabulary, reading comprehension, and creative writing. Which area would you like to focus on?",
            "Language is powerful! Through English, we can express ideas, share stories, and connect with others around the world."
        ]
    },
    history: {
        keywords: ['history', 'past', 'ancient', 'war', 'civilization', 'event', 'historical', 'date'],
        responses: [
            "History is the study of past events and human societies. It helps us understand how we got to where we are today!",
            "By studying history, we learn from past mistakes and successes, helping us build a better future.",
            "History includes everything from ancient civilizations to recent events. What period interests you?"
        ]
    },
    geography: {
        keywords: ['geography', 'country', 'continent', 'map', 'earth', 'location', 'place', 'land'],
        responses: [
            "Geography is the study of Earth's physical features, climate, and human populations across different regions!",
            "Geography helps us understand where places are, what they're like, and how people interact with their environment.",
            "From mountains to oceans, cities to countries - geography explores our amazing planet!"
        ]
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Check for saved user name and voice preference
    userName = localStorage.getItem('userName');
    const savedVoiceType = localStorage.getItem('voiceType');
    
    // Setup voice selection buttons
    document.getElementById('maleVoice').addEventListener('click', () => selectVoice('male'));
    document.getElementById('femaleVoice').addEventListener('click', () => selectVoice('female'));
    
    // Setup main screen buttons
    document.getElementById('listenBtn').addEventListener('click', toggleListening);
    document.getElementById('aboutBtn').addEventListener('click', showAboutModal);
    document.getElementById('changeVoiceBtn').addEventListener('click', changeVoice);
    document.getElementById('clearChatBtn').addEventListener('click', clearChat);
    
    // Setup modal
    const aboutModal = document.getElementById('aboutModal');
    document.querySelector('.close-btn').addEventListener('click', () => {
        aboutModal.classList.remove('active');
    });
    
    aboutModal.addEventListener('click', (e) => {
        if (e.target === aboutModal) {
            aboutModal.classList.remove('active');
        }
    });
    
    // Initialize speech recognition if available
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onresult = handleSpeechResult;
        recognition.onerror = handleSpeechError;
        recognition.onend = handleSpeechEnd;
    } else {
        alert('Speech recognition is not supported in your browser. Please use Chrome or Edge for full functionality.');
    }
    
    // If user has saved preferences and hasn't set name, ask for name
    if (savedVoiceType && !userName) {
        // Wait a moment for UI to load, then ask for name
        setTimeout(() => {
            askForName();
        }, 500);
    }
}

function selectVoice(voiceType) {
    localStorage.setItem('voiceType', voiceType);
    
    // Find appropriate voice
    const voices = synthesis.getVoices();
    let voice = null;
    
    if (voiceType === 'male') {
        voice = voices.find(v => v.name.includes('Male') || v.name.includes('male') || 
                                (v.lang.startsWith('en') && !v.name.includes('Female') && 
                                 !v.name.includes('female') && !v.name.includes('Zira')));
        if (!voice) {
            // Fallback to a common male voice name pattern
            voice = voices.find(v => v.name.includes('David') || v.name.includes('Mark') || 
                                    v.name.includes('Google UK English Male'));
        }
    } else {
        voice = voices.find(v => v.name.includes('Female') || v.name.includes('female') || 
                                v.name.includes('Zira') || v.name.includes('Karen') ||
                                v.name.includes('Google UK English Female'));
        if (!voice) {
            // Fallback to a common female voice
            voice = voices.find(v => v.name.includes('Samantha') || v.name.includes('Victoria') ||
                                    v.lang.startsWith('en') && !v.name.includes('Male'));
        }
    }
    
    // If still no voice found, use first available English voice
    if (!voice) {
        voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
    }
    
    currentVoice = voice;
    selectedVoice = voiceType;
    
    // Switch to main screen
    document.getElementById('voiceSelectionScreen').classList.remove('active');
    document.getElementById('mainScreen').classList.add('active');
    
    // Get user's name if not already saved
    if (!userName) {
        setTimeout(() => {
            askForName();
        }, 500);
    } else {
        // Greet the user with their name
        setTimeout(() => {
            greetUser();
        }, 500);
    }
}

function askForName() {
    const name = prompt("Hi! What's your name? (Don't worry, I'll remember it!)");
    if (name && name.trim()) {
        userName = name.trim();
        localStorage.setItem('userName', userName);
        addMessage(`Nice to meet you, ${userName}! I'm your study assistant. I'll help you learn and answer your questions.`, 'assistant');
        speakToUser(`Hey ${userName}! Nice to meet you! I'm your study assistant. Feel free to ask me anything about your subjects, and I'll explain it in a friendly way!`);
    }
}

function greetUser() {
    const greeting = `Hey ${userName}! Welcome back! Ready to learn something new today? Just click the microphone button and ask me anything!`;
    addMessage(greeting, 'assistant');
    speakToUser(greeting);
}

function changeVoice() {
    document.getElementById('mainScreen').classList.remove('active');
    document.getElementById('voiceSelectionScreen').classList.add('active');
}

function clearChat() {
    document.getElementById('chatMessages').innerHTML = '';
    addMessage(`Chat cleared! What would you like to learn about today, ${userName}?`, 'assistant');
}

function showAboutModal() {
    document.getElementById('aboutModal').classList.add('active');
}

function toggleListening() {
    if (!recognition) {
        alert('Speech recognition is not available in your browser.');
        return;
    }
    
    if (isListening) {
        stopListening();
    } else {
        startListening();
    }
}

function startListening() {
    if (recognition && !isListening) {
        isListening = true;
        recognition.start();
        
        const listenBtn = document.getElementById('listenBtn');
        const listenText = document.getElementById('listenText');
        const listenIcon = document.getElementById('listenIcon');
        const statusText = document.getElementById('statusText');
        
        listenBtn.classList.add('listening');
        listenText.textContent = 'Listening...';
        listenIcon.textContent = '🎙️';
        statusText.textContent = `I'm listening, ${userName || 'friend'}...`;
    }
}

function stopListening() {
    if (recognition && isListening) {
        isListening = false;
        recognition.stop();
        
        const listenBtn = document.getElementById('listenBtn');
        const listenText = document.getElementById('listenText');
        const listenIcon = document.getElementById('listenIcon');
        const statusText = document.getElementById('statusText');
        
        listenBtn.classList.remove('listening');
        listenText.textContent = 'Click to Speak';
        listenIcon.textContent = '🎤';
        statusText.textContent = '';
    }
}

function handleSpeechResult(event) {
    const transcript = event.results[0][0].transcript;
    
    // Display user's message
    addMessage(transcript, 'user');
    
    // Process and respond
    processUserInput(transcript);
    
    stopListening();
}

function handleSpeechError(event) {
    console.error('Speech recognition error:', event.error);
    const statusText = document.getElementById('statusText');
    
    if (event.error === 'no-speech') {
        statusText.textContent = "I didn't catch that. Could you try again?";
    } else if (event.error === 'network') {
        statusText.textContent = "Network error. Please check your connection.";
    } else {
        statusText.textContent = "Something went wrong. Please try again.";
    }
    
    stopListening();
}

function handleSpeechEnd() {
    stopListening();
}

function processUserInput(input) {
    const lowerInput = input.toLowerCase();
    const statusText = document.getElementById('statusText');
    statusText.textContent = 'Thinking...';
    
    // Check for greeting
    if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey')) {
        const response = `Hey ${userName || 'there'}! How can I help you with your studies today?`;
        addMessage(response, 'assistant');
        speakToUser(response);
        statusText.textContent = '';
        return;
    }
    
    // Check for subject-related questions
    let response = null;
    let matchedSubject = null;
    
    for (const [subject, data] of Object.entries(educationalTopics)) {
        if (data.keywords.some(keyword => lowerInput.includes(keyword))) {
            matchedSubject = subject;
            response = data.responses[Math.floor(Math.random() * data.responses.length)];
            break;
        }
    }
    
    // If it's a question about a specific topic
    if (matchedSubject) {
        // Add personalized response
        const personalizedResponse = `${userName || 'Friend'}, ${response} What would you like to know more about?`;
        addMessage(personalizedResponse, 'assistant');
        speakToUser(personalizedResponse);
    } 
    // If it's a general question
    else if (lowerInput.includes('what') || lowerInput.includes('explain') || lowerInput.includes('tell me') || 
             lowerInput.includes('how') || lowerInput.includes('why')) {
        response = `That's a great question, ${userName || 'friend'}! Could you tell me which subject this is about? For example, is it about math, science, English, history, or geography?`;
        addMessage(response, 'assistant');
        speakToUser(response);
    }
    // If it's a thank you
    else if (lowerInput.includes('thank') || lowerInput.includes('thanks')) {
        response = `You're very welcome, ${userName || 'friend'}! I'm always here to help you learn. Is there anything else you'd like to know?`;
        addMessage(response, 'assistant');
        speakToUser(response);
    }
    // Default friendly response
    else {
        response = `I understand you said "${input}". ${userName || 'Friend'}, could you ask me a question about your studies? For example, you could ask about math, science, English, history, or geography!`;
        addMessage(response, 'assistant');
        speakToUser(response);
    }
    
    statusText.textContent = '';
}

function addMessage(text, type) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function speakToUser(text) {
    if (!currentVoice) {
        // Load voices and try again
        const voices = synthesis.getVoices();
        const voiceType = localStorage.getItem('voiceType') || 'male';
        
        if (voiceType === 'male') {
            currentVoice = voices.find(v => v.name.includes('Male') || v.name.includes('David') || 
                                        v.name.includes('Mark')) || voices.find(v => v.lang.startsWith('en'));
        } else {
            currentVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Zira') || 
                                        v.name.includes('Samantha')) || voices.find(v => v.lang.startsWith('en'));
        }
        
        if (!currentVoice) {
            currentVoice = voices[0];
        }
    }
    
    // Stop any ongoing speech
    synthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = currentVoice;
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    utterance.onstart = () => {
        const statusText = document.getElementById('statusText');
        statusText.textContent = 'Speaking...';
    };
    
    utterance.onend = () => {
        const statusText = document.getElementById('statusText');
        statusText.textContent = '';
    };
    
    synthesis.speak(utterance);
}

// Load voices when they become available
if (synthesis.onvoiceschanged !== undefined) {
    synthesis.onvoiceschanged = () => {
        // Voices are loaded
        const voiceType = localStorage.getItem('voiceType');
        if (voiceType) {
            selectVoice(voiceType);
        }
    };
}

// Initialize voices
setTimeout(() => {
    const voices = synthesis.getVoices();
    if (voices.length > 0) {
        const voiceType = localStorage.getItem('voiceType');
        if (voiceType) {
            selectVoice(voiceType);
        }
    }
}, 100);
