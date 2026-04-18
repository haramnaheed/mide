/**
 * ESL Toolkit Application Logic
 * Handles section navigation, active states, dynamic title updates, and theme toggling.
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // Selectors
    const navButtons = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.getElementById('pageTitle');
    const themeToggle = document.getElementById('themeToggle');
    
    // Navigation Logic
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and sections
            navButtons.forEach(btn => btn.classList.remove('active'));
            sections.forEach(sec => {
                sec.classList.remove('active');
                // Reset animation via reflow
                sec.style.animation = 'none';
                sec.offsetHeight; // trigger reflow
            });
            
            // Add active class to clicked button
            button.classList.add('active');
            
            // Update Header Title
            pageTitle.textContent = button.textContent;
            pageTitle.style.animation = 'none';
            pageTitle.offsetHeight;
            pageTitle.style.animation = 'fadeInUp 0.6s ease forwards';
            
            // Show Target Section
            const targetId = button.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.classList.add('active');
                targetSection.style.animation = 'fadeInUp 0.6s ease forwards';
            }
        });
    });

    // Theme Toggling Logic (Dark Mode <-> Light Mode)
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        themeToggle.style.transform = 'scale(0.95)';
        setTimeout(() => {
            themeToggle.style.transform = 'scale(1)';
        }, 150);
    });

    // --- AI Diagnostic Tutor Logic ---
    const btnAnalyze = document.getElementById('btnAnalyze');
    const aiInput = document.getElementById('aiInput');
    const aiLoader = document.getElementById('aiLoader');
    const aiResults = document.getElementById('aiResults');
    
    // Output Elements
    const outError = document.getElementById('outError');
    const outCorrection = document.getElementById('outCorrection');
    const outExplanation = document.getElementById('outExplanation');
    const outPracticeList = document.getElementById('outPracticeList');

    btnAnalyze.addEventListener('click', async () => {
        const text = aiInput.value.trim();
        if(!text) return alert("Please enter a sentence to analyze!");

        // UI State: Loading
        btnAnalyze.disabled = true;
        aiResults.classList.remove('ai-results-visible');
        aiResults.classList.add('ai-results-hidden');
        aiLoader.classList.remove('loader-hidden');
        aiLoader.classList.add('loader-visible');

        try {
            // Fetch from our local backend proxy
            const response = await fetch('http://localhost:3000/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });

            const data = await response.json();

            if(data.error) {
                throw new Error(data.error);
            }

            // Populate UI with JSON response from Gemini
            outError.textContent = data.detectedError;
            outCorrection.textContent = data.correctedSentence;
            outExplanation.textContent = data.explanation;

            // Generate Practice List Items dynamically
            outPracticeList.innerHTML = '';
            if (data.practice && data.practice.length > 0) {
                data.practice.forEach(item => {
                    const li = document.createElement('li');
                    li.className = 'error-item';
                    li.innerHTML = `<span class="incorrect">❓</span> <span class="correct" style="color:var(--text-primary); font-weight:400;">${item}</span>`;
                    outPracticeList.appendChild(li);
                });
            } else {
                outPracticeList.innerHTML = '<li>No practice examples generated.</li>';
            }

            // UI State: Success Output
            aiLoader.classList.remove('loader-visible');
            aiLoader.classList.add('loader-hidden');
            
            aiResults.classList.remove('ai-results-hidden');
            aiResults.classList.add('ai-results-visible');

        } catch (err) {
            console.error(err);
            alert("Error: Could not connect to Backend. Did you start the Node.js server?");
            aiLoader.classList.remove('loader-visible');
            aiLoader.classList.add('loader-hidden');
        } finally {
            btnAnalyze.disabled = false;
        }
    });

});
