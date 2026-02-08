
document.addEventListener("DOMContentLoaded", () => {
    const accordions = document.querySelectorAll(".accordion");

    
    accordions.forEach((accordion, index) => {
        const isOpen = localStorage.getItem(`accordion-${index}`) === "true";
        if (isOpen) {
            accordion.classList.add("open");
        }
    });

    
    accordions.forEach((accordion, index) => {
        const header = accordion.querySelector(".accordion-header");
        const textSpan = accordion.querySelector(".accordion-header span:not(.arrow)");

        header.addEventListener("click", (e) => {
            
            if (e.target === textSpan) {
                return;
            }
            accordion.classList.toggle("open");
            
            const isOpen = accordion.classList.contains("open");
            localStorage.setItem(`accordion-${index}`, isOpen);
        });
    });
});


document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".header");
    const toggleButton = document.getElementById("toggleSticky");

    
    const isStickyDisabled = localStorage.getItem("stickyDisabled") === "true";
    if (isStickyDisabled) {
        header.style.position = "static";
    } else {
        header.style.position = "sticky";
    }

    
    if (toggleButton) {
        toggleButton.addEventListener("click", () => {
            if (header.style.position === "sticky" || header.style.position === "") {
                header.style.position = "static"; 
                localStorage.setItem("stickyDisabled", "true");
            } else {
                header.style.position = "sticky"; 
                localStorage.setItem("stickyDisabled", "false");
            }
        });
    }
});


document.addEventListener("DOMContentLoaded", () => {
    const toggleFullWidth = document.getElementById("toggleFullWidth");
    const mainpage = document.querySelector(".mainpage");
    const sidebars = document.querySelectorAll(".sidebar");

    
    const isFullWidth = localStorage.getItem("fullWidth") === "true";
    if (mainpage && isFullWidth) {
        mainpage.classList.add("full");
        sidebars.forEach(sb => sb.classList.add("hide"));
    }

    
    if (toggleFullWidth && mainpage) {
        toggleFullWidth.addEventListener("click", () => {
            mainpage.classList.toggle("full");
            sidebars.forEach(sb => sb.classList.toggle("hide"));
            
            const isFull = mainpage.classList.contains("full");
            localStorage.setItem("fullWidth", isFull);
        });
    }
});



let multipleChoiceAttempts = {};
let fillInAttempts = {};
const correctAnswers = {
    'fillInForm1': 'a',
    'fillInForm2': 'li'

};

document.addEventListener("DOMContentLoaded", () => {
    console.log("DOMContentLoaded event fired");
    
    
    const multipleChoiceForms = document.querySelectorAll('form[id^="multipleChoiceForm"]');
    console.log(`Found ${multipleChoiceForms.length} multiple choice forms`);
    
    if (multipleChoiceForms.length === 0) {
        console.error("No multiple choice forms found! Checking all forms:");
        const allForms = document.querySelectorAll('form');
        allForms.forEach((form, idx) => {
            console.log(`Form ${idx}: id="${form.id}"`);
        });
    }
    
    multipleChoiceForms.forEach(form => {
        const formId = form.id;
        console.log(`Setting up form: ${formId}`);
        
        if (!multipleChoiceAttempts[formId]) {
            multipleChoiceAttempts[formId] = 0;
        }
        
        form.addEventListener('submit', function(e) {
            console.log(`Submit event fired for ${formId}`);
            e.preventDefault();
            
            
            const firstRadio = this.querySelector('input[type="radio"]');
            const answerName = firstRadio ? firstRadio.name : null;
            console.log(`Looking for answer name: ${answerName}`);

            
            const selected = answerName ? this.querySelector(`input[name="${answerName}"]:checked`) : this.querySelector('input[type="radio"]:checked');
            console.log(`Selected element:`, selected);
            
            const feedback = this.querySelector('.feedback');
            const submitBtn = this.querySelector('.submit-btn');
            
            if (!selected) {
                feedback.textContent = 'Selecteer alstublieft een antwoord';
                feedback.className = 'feedback incorrect';
                return;
            }
            
            multipleChoiceAttempts[formId]++;
            
            
            const labelElement = this.querySelector(`label[for="${selected.id}"]`);
            const answerText = labelElement ? labelElement.textContent.trim() : (selected.nextElementSibling?.textContent?.trim() || '');
            
            console.log(`Form ${formId}: Answer = "${answerText}", Value = "${selected.value}"`);
            
            
            localStorage.setItem(`${formId}_answer`, answerText);
            localStorage.setItem(`${formId}_selectedOption`, selected.id);
            localStorage.setItem(`${formId}_isAnswered`, 'true');
            localStorage.setItem(`${formId}_attempts`, multipleChoiceAttempts[formId]);
            
            console.log(`Saved to localStorage:`, {
                answer: localStorage.getItem(`${formId}_answer`),
                selectedOption: localStorage.getItem(`${formId}_selectedOption`),
                isAnswered: localStorage.getItem(`${formId}_isAnswered`),
                attempts: localStorage.getItem(`${formId}_attempts`)
            });
            
            if (selected.value === 'correct') {
                feedback.textContent = '✓ Goed! Prima gedaan!';
                feedback.className = multipleChoiceAttempts[formId] === 1 ? 'feedback correct-first' : 'feedback correct-second';
                localStorage.setItem(`${formId}_isCorrect`, 'true');
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.5';
                submitBtn.style.cursor = 'not-allowed';
                // Mark the selected option visually
                const selectedLabel = this.querySelector(`label[for="${selected.id}"]`);
                if (selectedLabel) {
                    const color = multipleChoiceAttempts[formId] === 1 ? '#22c55e' : '#fb923c';
                    selectedLabel.style.color = color;
                    selectedLabel.style.fontWeight = 'bold';
                }
            } else {
                localStorage.setItem(`${formId}_isCorrect`, 'false');
                // Mark the selected option red
                const selectedLabel = this.querySelector(`label[for="${selected.id}"]`);
                if (selectedLabel) {
                    selectedLabel.style.color = '#ef4444';
                }
                
                if (multipleChoiceAttempts[formId] === 1) {
                    feedback.textContent = '✗ Fout. Je hebt nog 1 poging!';
                    feedback.className = 'feedback incorrect';
                } else {
                    feedback.textContent = '✗ Fout. Het juiste antwoord staat hierboven gemarkeerd.';
                    feedback.className = 'feedback incorrect';
                    submitBtn.disabled = true;
                    submitBtn.style.opacity = '0.5';
                    submitBtn.style.cursor = 'not-allowed';
                    // Mark the correct answer in green
                    this.querySelectorAll(`input[name="${answerName}"]`).forEach(radio => {
                        if (radio.value === 'correct') {
                            const label = this.querySelector(`label[for="${radio.id}"]`);
                            if (label) {
                                label.style.color = '#22c55e';
                                label.style.fontWeight = 'bold';
                            }
                        }
                    });
                }
            }
        });

        
        form.querySelectorAll('input[type="radio"]').forEach(radio => {
            radio.addEventListener('change', function() {
                const labelElement = form.querySelector(`label[for="${this.id}"]`);
                const answerText = labelElement ? labelElement.textContent.trim() : (this.nextElementSibling?.textContent?.trim() || '');
                localStorage.setItem(`${formId}_selectedOption`, this.id);
                localStorage.setItem(`${formId}_answer`, answerText);
                console.log(`Auto-saved selection for ${formId}:`, { selectedOption: this.id, answer: answerText });
            });
        });
    });
    
    
    console.log("Attempting to restore saved answers from localStorage");
    multipleChoiceForms.forEach(form => {
        const formId = form.id;
        const firstRadio = form.querySelector('input[type="radio"]');
        const answerName = firstRadio ? firstRadio.name : null;
        
        const savedSelectedOption = localStorage.getItem(`${formId}_selectedOption`);
        const savedIsAnswered = localStorage.getItem(`${formId}_isAnswered`);
        const savedIsCorrect = localStorage.getItem(`${formId}_isCorrect`);
        const savedAttempts = localStorage.getItem(`${formId}_attempts`);
        
        console.log(`Restoring ${formId}:`, {savedSelectedOption, savedIsAnswered, savedIsCorrect, savedAttempts});
        
        if (savedSelectedOption) {
            
            const radio = form.querySelector(`input[id="${savedSelectedOption}"]`);
            if (radio) {
                radio.checked = true;
                console.log(`Restored selection: ${savedSelectedOption}`);
            }
        }
        
        if (savedIsAnswered === 'true') {
            const feedback = form.querySelector('.feedback');
            const submitBtn = form.querySelector('.submit-btn');
            
            
            submitBtn.disabled = true;
            submitBtn.style.opacity = '0.5';
            submitBtn.style.cursor = 'not-allowed';
            
            // Restore visual feedback
            if (savedIsCorrect === 'true') {
                const attempts = savedAttempts ? parseInt(savedAttempts, 10) : 1;
                feedback.textContent = '✓ Goed! Prima gedaan!';
                feedback.className = attempts === 1 ? 'feedback correct-first' : 'feedback correct-second';
                // Mark selected option as correct (green for 1st attempt, orange for 2nd)
                if (savedSelectedOption) {
                    const selectedLabel = form.querySelector(`label[for="${savedSelectedOption}"]`);
                    if (selectedLabel) {
                        const color = attempts === 1 ? '#22c55e' : '#fb923c';
                        selectedLabel.style.color = color;
                        selectedLabel.style.fontWeight = 'bold';
                    }
                }
            } else {
                feedback.textContent = '✗ Fout. Het juiste antwoord staat hierboven gemarkeerd.';
                feedback.className = 'feedback incorrect';
                // Mark selected option as incorrect (red)
                if (savedSelectedOption) {
                    const selectedLabel = form.querySelector(`label[for="${savedSelectedOption}"]`);
                    if (selectedLabel) {
                        selectedLabel.style.color = '#ef4444';
                    }
                }
                // Mark correct answer in green
                form.querySelectorAll(`input[name="${answerName}"]`).forEach(radio => {
                    if (radio.value === 'correct') {
                        const label = form.querySelector(`label[for="${radio.id}"]`);
                        if (label) {
                            label.style.color = '#22c55e';
                            label.style.fontWeight = 'bold';
                        }
                    }
                });
            }
            
            
            if (savedAttempts) {
                multipleChoiceAttempts[formId] = parseInt(savedAttempts);
                console.log(`Restored attempts for ${formId}: ${multipleChoiceAttempts[formId]}`);
            }
        }
    });

    
    // Handle all fill-in-the-blank forms (fillInForm1, fillInForm2, etc.)
    const fillInForms = document.querySelectorAll('form[id^="fillInForm"]');
    let fillInAttempts = {}; // Track attempts per form
    
    fillInForms.forEach(form => {
        const formId = form.id;
        const inputId = formId.replace('fillInForm', 'userAnswer'); // fillInForm1 -> userAnswer1
        const hintBtnId = formId.replace('fillInForm', 'hintBtn'); // fillInForm1 -> hintBtn1
        const hintId = formId.replace('fillInForm', 'hint'); // fillInForm1 -> hint1
        const feedbackId = formId.replace('fillInForm', 'fillIn-feedback'); // fillInForm1 -> fillIn-feedback1
        
        const input = document.getElementById(inputId);
        const hintBtn = document.getElementById(hintBtnId);
        const hint = document.getElementById(hintId);
        const feedback = document.getElementById(feedbackId);
        
        console.log(`Setting up fill-in form: ${formId}`, {inputId, hintBtnId, hintId, feedbackId});
        
        if (!fillInAttempts[formId]) {
            fillInAttempts[formId] = 0;
        }
        
        // Hint button handler
        if (hintBtn && hint) {
            hintBtn.addEventListener('click', function() {
                hint.classList.toggle('show');
                hintBtn.textContent = hint.classList.contains('show') ? 'Hint verbergen' : 'Hint tonen';
            });
        }
        
        // Form submit handler
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!input) {
                console.error(`Input element not found for ${formId}`);
                return;
            }
            
            const answer = input.value.trim().toLowerCase();
            const submitBtn = this.querySelector('.submit-btn');
            
            if (!answer) {
                feedback.textContent = 'Voer alstublieft een antwoord in';
                feedback.className = 'feedback incorrect';
                return;
            }
            
            fillInAttempts[formId]++;
            
            const correctAnswer = correctAnswers[formId];
            if (answer === correctAnswer) {
                feedback.textContent = '✓ Goed! Goed gedaan!';
                feedback.className = fillInAttempts[formId] === 1 ? 'feedback correct-first' : 'feedback correct-second';
                localStorage.setItem(`${formId}_answer`, answer);
                localStorage.setItem(`${formId}_isAnswered`, 'true');
                localStorage.setItem(`${formId}_isCorrect`, 'true');
                localStorage.setItem(`${formId}_attempts`, fillInAttempts[formId]);
                input.style.borderColor = fillInAttempts[formId] === 1 ? '#22c55e' : '#fb923c';
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.5';
                submitBtn.style.cursor = 'not-allowed';
                input.disabled = true;
            } else {
                if (fillInAttempts[formId] === 1) {
                    feedback.textContent = '✗ Fout. Je hebt nog 1 poging!';
                    feedback.className = 'feedback incorrect';
                    input.style.borderColor = '#ef4444';
                } else {
                    feedback.textContent = `✗ Fout. Het juiste antwoord is: ${correctAnswer.toUpperCase()}`;
                    feedback.className = 'feedback incorrect';
                    input.style.borderColor = '#ef4444';
                    localStorage.setItem(`${formId}_isAnswered`, 'true');
                    localStorage.setItem(`${formId}_isCorrect`, 'false');
                    localStorage.setItem(`${formId}_attempts`, fillInAttempts[formId]);
                    submitBtn.disabled = true;
                    submitBtn.style.opacity = '0.5';
                    submitBtn.style.cursor = 'not-allowed';
                    input.disabled = true;
                }
            }
        });
        
        // Input change handlers for auto-save
        if (input) {
            input.addEventListener('input', function() {
                if (fillInAttempts[formId] < 2) {
                    this.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                }
                localStorage.setItem(`${formId}_answer`, this.value);
            });
            
            input.addEventListener('blur', function() {
                localStorage.setItem(`${formId}_answer`, this.value);
                console.log(`Auto-saved ${formId} answer:`, this.value);
            });
        }
        
        // Restore saved state
        const savedAnswer = localStorage.getItem(`${formId}_answer`);
        const isAnswered = localStorage.getItem(`${formId}_isAnswered`);
        const isCorrect = localStorage.getItem(`${formId}_isCorrect`);
        const savedAttempts = localStorage.getItem(`${formId}_attempts`);
        
        if (input && savedAnswer) {
            input.value = savedAnswer;
        }
        
        if (savedAttempts) {
            fillInAttempts[formId] = parseInt(savedAttempts);
        }
        
        if (isAnswered === 'true') {
            const submitBtn = form.querySelector('.submit-btn');
            
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.5';
                submitBtn.style.cursor = 'not-allowed';
            }
            
            if (input) {
                input.disabled = true;
            }
            
            if (isCorrect === 'true') {
                feedback.textContent = '✓ Goed gedaan!';
                feedback.className = fillInAttempts[formId] === 1 ? 'feedback correct-first' : 'feedback correct-second';
                input.style.borderColor = fillInAttempts[formId] === 1 ? '#22c55e' : '#fb923c';
            } else {
                const correctAnswer = correctAnswers[formId];
                feedback.textContent = `✗ Volgende keer beter. Het juiste antwoord is: ${correctAnswer.toUpperCase()}`;
                feedback.className = 'feedback incorrect';
                input.style.borderColor = '#ef4444';
            }
        }
    });
});


function clearQuestionData() {
    
    const keys = Object.keys(localStorage);
    const re = /^(multiChoice_|multipleChoiceForm|fillIn)/i;
    keys.forEach(key => {
        if (re.test(key)) {
            localStorage.removeItem(key);
        }
    });
    return true;
}


window.clearQuestionData = clearQuestionData;


document.addEventListener('DOMContentLoaded', () => {
    const resetBtn = document.getElementById('resetQuestionsBtn');
    const resetConfirm = document.getElementById('resetConfirm');
    const resetYes = document.getElementById('resetConfirmYes');
    const resetNo = document.getElementById('resetConfirmNo');
    const toast = document.getElementById('toast');

    function showToast(msg, ms = 1800) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, ms);
    }

    if (resetBtn && resetConfirm && resetYes && resetNo) {
        resetBtn.addEventListener('click', () => {
            resetConfirm.style.display = 'flex';
        });

        resetNo.addEventListener('click', () => {
            resetConfirm.style.display = 'none';
        });

        resetYes.addEventListener('click', () => {
            
            clearQuestionData();
            resetConfirm.style.display = 'none';
            showToast('Vraagdata is verwijderd.');
            
            setTimeout(() => location.reload(), 900);
        });
    }
});


function buildAccountSummary() {
    const summaryList = document.getElementById('summaryList');
    if (!summaryList) return;

    
    
    const questions = [
        { key: 'multipleChoiceForm1', title: 'Wat is de belangrijkste functie van HTML?' },
        { key: 'multipleChoiceForm2', title: 'Wat doet deze code: <_ href="voorbeeld.html">voorbeeld<_>' },
        { key: 'multipleChoiceForm3', title: 'Waarom bestaan <strong> en <em>' },
        { key: 'fillInForm1', title: 'wat mist er op de lege plekken: <_ href="voorbeeld.html">voorbeeld<_>' },
        { key: 'fillInForm2', title: 'wat mist er op de lege plek (zie afbeelding vraag 4)?' }
    ];

    summaryList.innerHTML = '';

    questions.forEach(q => {
        const prefix = q.key;
        const isAnswered = localStorage.getItem(`${prefix}_isAnswered`);
        const isCorrect = localStorage.getItem(`${prefix}_isCorrect`);
        const attempts = localStorage.getItem(`${prefix}_attempts`);
        const answer = localStorage.getItem(`${prefix}_answer`);

        let status = 'Nog niet gemaakt';
        let badgeClass = 'badge-pending';
        if (isAnswered === 'true') {
            if (isCorrect === 'true') {
                status = 'Goed';
                badgeClass = 'badge-good';
            } else {
                status = 'Fout';
                badgeClass = 'badge-bad';
            }
        }

        const li = document.createElement('li');
        li.className = 'question-item';

        const titleEl = document.createElement('div');
        titleEl.className = 'question-title-small';
        titleEl.textContent = q.title;

        const statusEl = document.createElement('div');
        statusEl.className = `question-status ${badgeClass}`;
        statusEl.textContent = status;

        const metaEl = document.createElement('div');
        metaEl.className = 'question-meta';
        
        const used = attempts ? parseInt(attempts, 10) : 0;
        const maxAttempts = 2;
        const remaining = Math.max(0, maxAttempts - used);
        metaEl.textContent = `${used} gebruikt • ${remaining} over`;

        li.appendChild(titleEl);
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.gap = '12px';
        row.style.alignItems = 'center';
        row.appendChild(statusEl);
        row.appendChild(metaEl);
        li.appendChild(row);

        

        summaryList.appendChild(li);
    });
}


function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}


document.addEventListener('DOMContentLoaded', () => {
    
    setTimeout(buildAccountSummary, 50);
});
