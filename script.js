document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const timeDisplay = document.getElementById('timeDisplay');
    const customMinutesInput = document.getElementById('customMinutes');
    const startBtn = document.getElementById('startBtn');
    const resetBtn = document.getElementById('resetBtn');
    const circle = document.querySelector('.progress-ring__circle');

    // Timer Variables
    let timerInterval = null;
    let totalSeconds = parseInt(customMinutesInput.value) * 60;
    let remainingSeconds = totalSeconds;
    let isRunning = false;

    // SVG Circle setup
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = 0;

    function setProgress(percent) {
        const offset = circumference - (percent / 100) * circumference;
        circle.style.strokeDashoffset = offset;
    }

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    function updateDisplay() {
        timeDisplay.textContent = formatTime(remainingSeconds);
        const percent = (remainingSeconds / totalSeconds) * 100;
        setProgress(percent);
    }

    // Audio Context Setup (lazy load to avoid policy issues)
    let audioCtx = null;

    function playBeep() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        // Resume if suspended (browser autoplay policy)
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5

        gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(1, audioCtx.currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start(audioCtx.currentTime);
        oscillator.stop(audioCtx.currentTime + 1);
    }

    function timerComplete() {
        clearInterval(timerInterval);
        isRunning = false;
        startBtn.textContent = 'Start';
        remainingSeconds = 0;
        updateDisplay();
        playBeep();
        
        // Blink effect
        let blinks = 0;
        const blinkInterval = setInterval(() => {
            timeDisplay.style.opacity = timeDisplay.style.opacity === '0' ? '1' : '0';
            blinks++;
            if (blinks >= 6) {
                clearInterval(blinkInterval);
                timeDisplay.style.opacity = '1';
            }
        }, 300);
    }

    function startTimer() {
        if (remainingSeconds <= 0) {
            // Reset if starting from 0
            resetTimer();
        }

        if (!isRunning) {
            isRunning = true;
            startBtn.textContent = 'Pause';
            
            // To ensure 1-second accurate intervals
            let lastTime = Date.now();

            timerInterval = setInterval(() => {
                const now = Date.now();
                const delta = Math.floor((now - lastTime) / 1000);
                
                if (delta >= 1) {
                    remainingSeconds -= delta;
                    lastTime = now;
                    
                    if (remainingSeconds <= 0) {
                        timerComplete();
                    } else {
                        updateDisplay();
                    }
                }
            }, 100); // Check more frequently than 1s to maintain precision
        } else {
            isRunning = false;
            startBtn.textContent = 'Start';
            clearInterval(timerInterval);
        }
    }

    function resetTimer() {
        clearInterval(timerInterval);
        isRunning = false;
        startBtn.textContent = 'Start';
        
        let customMin = parseInt(customMinutesInput.value);
        if (isNaN(customMin) || customMin < 1) {
            customMin = 1;
            customMinutesInput.value = 1;
        }
        
        totalSeconds = customMin * 60;
        remainingSeconds = totalSeconds;
        updateDisplay();
    }

    // Event Listeners
    startBtn.addEventListener('click', startTimer);
    resetBtn.addEventListener('click', resetTimer);
    customMinutesInput.addEventListener('change', () => {
        if (!isRunning) {
            resetTimer();
        }
    });

    // Initialize display
    updateDisplay();
});
