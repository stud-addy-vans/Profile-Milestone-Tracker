document.addEventListener('DOMContentLoaded', () => {
    const addProfileForm = document.getElementById('addProfileForm');
    const nameInput = document.getElementById('name');
    const birthdateInput = document.getElementById('birthdate');
    const profileListDiv = document.getElementById('profileList');
    const resultContainer = document.getElementById('result-container');
    const errorContainer = document.getElementById('error-container');
    const themeToggle = document.getElementById('themeToggle');
    const remindersSection = document.getElementById('remindersSection');
    const compareBtn = document.getElementById('compareBtn');
    const comparisonDialog = document.getElementById('comparisonDialog');
    const comparisonResultDiv = document.getElementById('comparisonResult');
    const closeDialogBtn = document.getElementById('closeDialogBtn');

    // --- State Variables ---
    let ageInterval = null;
    let profiles = [];
    let selectedProfileIds = [];
    let currentProfile = null;

    // --- Core Functions: Load, Render, Save ---
    function loadProfilesFromStorage() {
        const storedProfiles = localStorage.getItem('ageCalcProfiles');
        if (storedProfiles) {
            profiles = JSON.parse(storedProfiles);
        }
    }

    function saveProfilesToStorage() {
        localStorage.setItem('ageCalcProfiles', JSON.stringify(profiles));
    }

    function renderProfiles() {
        profileListDiv.innerHTML = '';
        if (profiles.length === 0) {
            profileListDiv.innerHTML = '<p>No profiles saved yet. Add one above!</p>';
            return;
        }
        profiles.forEach(profile => {
            const profileItem = document.createElement('div');
            profileItem.className = 'profile-item';
            profileItem.dataset.id = profile.id;
            profileItem.innerHTML = `
                <div class="profile-info">
                    <input type="checkbox" class="profile-checkbox" data-id="${profile.id}" ${selectedProfileIds.includes(profile.id) ? 'checked' : ''}>
                    <strong>${profile.name}</strong> (${new Date(profile.date).toLocaleDateString()})
                </div>
                <div class="profile-actions">
                    <button class="btn load-btn">Load</button>
                    <button class="btn delete-btn">Delete</button>
                </div>
            `;
            profileListDiv.appendChild(profileItem);
        });
    }

    function renderReminders() {
        const upcomingBirthdays = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        profiles.forEach(profile => {
            const birthDate = new Date(profile.date);
            const countdown = calculateBirthdayCountdown(birthDate);
            if (countdown.days >= 0 && countdown.days <= 30) {
                upcomingBirthdays.push({ name: profile.name, ...countdown });
            }
        });
        if (upcomingBirthdays.length === 0) {
            remindersSection.style.display = 'none';
            return;
        }
        upcomingBirthdays.sort((a, b) => a.days - b.days);
        let remindersHTML = '<h2>🔔 Upcoming Birthdays</h2>';
        upcomingBirthdays.forEach(bday => {
            let message = (bday.days === 0) 
                ? `<strong>${bday.name}'s birthday is TODAY! 🎉</strong>`
                : `<strong>${bday.name}'s</strong> birthday is in <strong>${bday.days}</strong> day(s).`;
            remindersHTML += `<div class="reminder-item">${message}</div>`;
        });
        remindersSection.innerHTML = remindersHTML;
        remindersSection.style.display = 'block';
    }

    // --- Comparison Functions ---
    function updateCompareButtonState() {
        const selectedCount = selectedProfileIds.length;
        compareBtn.textContent = `Compare (${selectedCount}/2)`;
        compareBtn.disabled = selectedCount !== 2;
    }

    function handleCompare() {
        if (selectedProfileIds.length !== 2) return;
        const profile1 = profiles.find(p => p.id === selectedProfileIds[0]);
        const profile2 = profiles.find(p => p.id === selectedProfileIds[1]);
        const date1 = new Date(profile1.date);
        const date2 = new Date(profile2.date);
        const olderProfile = date1 < date2 ? profile1 : profile2;
        const youngerProfile = date1 < date2 ? profile2 : profile1;
        const difference = calculateAgeDifference(date1, date2);
        comparisonResultDiv.innerHTML = `<h3>Age Comparison</h3><p><strong>${olderProfile.name}</strong> is <strong>${difference.years}</strong> years, <strong>${difference.months}</strong> months, and <strong>${difference.days}</strong> days older than <strong>${youngerProfile.name}</strong>.</p>`;
        comparisonDialog.showModal();
    }
    
    function calculateAgeDifference(d1, d2) {
        const date1 = new Date(d1); const date2 = new Date(d2);
        let olderDate = date1 < date2 ? date1 : date2;
        let youngerDate = date1 < date2 ? date2 : date1;
        let years = youngerDate.getFullYear() - olderDate.getFullYear();
        let months = youngerDate.getMonth() - olderDate.getMonth();
        let days = youngerDate.getDate() - olderDate.getDate();
        if (days < 0) { months--; days += new Date(youngerDate.getFullYear(), youngerDate.getMonth(), 0).getDate(); }
        if (months < 0) { years--; months += 12; }
        return { years, months, days };
    }

    // --- Share Functionality ---
    function handleShare() {
        const shareBtn = document.getElementById('shareBtn');
        if (!shareBtn) return;
        shareBtn.classList.add('hide-from-capture'); // Hide button from screenshot
        shareBtn.disabled = true;

        html2canvas(resultContainer, {
            useCORS: true,
            backgroundColor: document.body.classList.contains('dark-mode') ? '#121212' : '#f4f7f6',
            scale: 2
        }).then(canvas => {
            const link = document.createElement('a');
            const profileName = currentProfile ? currentProfile.name.replace(/\s+/g, '-') : 'age';
            link.download = `${profileName}-stats.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }).catch(err => {
            console.error('Image generation failed:', err);
            alert('Could not generate image.');
        }).finally(() => {
            shareBtn.classList.remove('hide-from-capture'); // Show button again
            shareBtn.disabled = false;
        });
    }

    // --- Event Handlers ---
    function handleAddProfile(e) {
        e.preventDefault();
        const name = nameInput.value.trim();
        const date = birthdateInput.value;
        if (!name || !date) { alert('Please enter both a name and a birthdate.'); return; }
        profiles.push({ id: Date.now(), name, date });
        saveProfilesToStorage();
        renderProfiles();
        renderReminders();
        addProfileForm.reset();
    }

    function handleProfileActions(e) {
        const target = e.target;
        const profileItem = target.closest('.profile-item');
        if (!profileItem) return;
        const profileId = Number(profileItem.dataset.id);
        if (target.classList.contains('load-btn')) loadProfile(profileId);
        else if (target.classList.contains('delete-btn')) deleteProfile(profileId);
        else if (target.classList.contains('profile-checkbox')) {
            if (target.checked) {
                if (selectedProfileIds.length < 2) selectedProfileIds.push(profileId);
                else target.checked = false;
            } else {
                selectedProfileIds = selectedProfileIds.filter(id => id !== profileId);
            }
            updateCompareButtonState();
        }
    }
    
    function loadProfile(id) {
        clearInterval(ageInterval);
        const profile = profiles.find(p => p.id === id);
        if (!profile) return;
        currentProfile = profile;
        updateDisplay(profile);
        ageInterval = setInterval(() => updateDisplay(profile), 1000);
    }

    function deleteProfile(id) {
        if (confirm('Are you sure you want to delete this profile?')) {
            profiles = profiles.filter(p => p.id !== id);
            selectedProfileIds = selectedProfileIds.filter(selectedId => selectedId !== id);
            saveProfilesToStorage();
            renderProfiles();
            renderReminders();
            updateCompareButtonState();
            if (currentProfile && currentProfile.id === id) {
                resultContainer.classList.remove('visible');
                clearInterval(ageInterval);
                currentProfile = null;
            }
        }
    }
    
    // --- The Main Display Function ---
    function updateDisplay(profile) {
        const birthDate = new Date(profile.date);
        const ageDetails = calculateAgeDetails(birthDate);
        const birthdayCountdown = calculateBirthdayCountdown(birthDate);
        const dayOfWeek = getDayOfWeek(birthDate);
        const westernZodiac = getWesternZodiac(birthDate);
        const birthstone = getBirthstone(birthDate);
        const generation = getGeneration(birthDate);
        const chineseZodiac = getChineseZodiac(birthDate);
        const lifePathNumber = getLifePathNumber(birthDate);

        resultContainer.innerHTML = `
            <div class="result-card">
                <h2><span>🎂 Age of ${profile.name}</span><button id="shareBtn" class="btn">Share 🖼️</button></h2>
                <p><span class="value">${ageDetails.years}</span> Y, <span class="value">${ageDetails.months}</span> M, <span class="value">${ageDetails.days}</span> D</p>
            </div>
            <div class="result-card"><h2>⏳ Next Birthday</h2><p><span class="value">${birthdayCountdown.days}</span> d, <span class="value">${birthdayCountdown.hours}</span> h, <span class="value">${birthdayCountdown.minutes}</span> m, <span class="value">${birthdayCountdown.seconds}</span> s</p></div>
            <div class="result-card"><h2>✨ Fun Facts</h2><div class="fun-facts-grid"><p>Born on: <span class="value">${dayOfWeek}</span></p><p>Birthstone: <span class="value">${birthstone}</span></p><p>Western Zodiac: <span class="value">${westernZodiac}</span></p><p>Chinese Zodiac: <span class="value">${chineseZodiac}</span></p><p>Generation: <span class="value">${generation}</span></p><p>Life Path #: <span class="value">${lifePathNumber}</span></p></div></div>
            <div class="result-card"><h2>🕰️ Lifetime Summary</h2><p><span class="value">${ageDetails.totalDays.toLocaleString()}</span> Days</p><p><span class="value">${ageDetails.totalHours.toLocaleString()}</span> Hours</p><p><span class="value">${ageDetails.totalMinutes.toLocaleString()}</span> Mins</p><p>Seconds: <span class="value">${ageDetails.totalSeconds.toLocaleString()}</span></p></div>
        `;
        resultContainer.classList.add('visible');
        document.getElementById('shareBtn').addEventListener('click', handleShare);
    }
    
    // --- Initial Setup & Event Listeners ---
    function init() {
        addProfileForm.addEventListener('submit', handleAddProfile);
        profileListDiv.addEventListener('click', handleProfileActions);
        compareBtn.addEventListener('click', handleCompare);
        closeDialogBtn.addEventListener('click', () => comparisonDialog.close());
        themeToggle.addEventListener('change', () => {
            const isDark = themeToggle.checked;
            document.body.classList.toggle('dark-mode', isDark);
            localStorage.setItem('dark-mode', isDark);
        });
        const savedTheme = localStorage.getItem('dark-mode') === 'true';
        document.body.classList.toggle('dark-mode', savedTheme);
        themeToggle.checked = savedTheme;
        loadProfilesFromStorage();
        renderProfiles();
        renderReminders();
        updateCompareButtonState();
    }
    
    init();

    // --- All Calculation Helper Functions ---
    function calculateAgeDetails(birthDate) {
        const now = new Date();
        let years = now.getFullYear() - birthDate.getFullYear();
        let months = now.getMonth() - birthDate.getMonth();
        let days = now.getDate() - birthDate.getDate();
        if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
        if (months < 0) { years--; months += 12; }
        const totalMilliseconds = now - birthDate;
        const totalSeconds = Math.floor(totalMilliseconds / 1000);
        const totalMinutes = Math.floor(totalSeconds / 60);
        const totalHours = Math.floor(totalMinutes / 60);
        const totalDays = Math.floor(totalHours / 24);
        return { years, months, days, totalDays, totalHours, totalMinutes, totalSeconds };
    }
    function calculateBirthdayCountdown(birthDate) {
        const now = new Date();
        let nextBirthday = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());
        if (now > nextBirthday) { nextBirthday.setFullYear(now.getFullYear() + 1); }
        const diff = nextBirthday - now;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        return { days, hours, minutes, seconds };
    }
    function getDayOfWeek(birthDate) {
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        return days[birthDate.getDay()];
    }
    function getWesternZodiac(birthDate) {
        const day = birthDate.getDate(); const month = birthDate.getMonth() + 1;
        if ((month == 1 && day >= 20) || (month == 2 && day <= 18)) return "Aquarius ♒";
        if ((month == 2 && day >= 19) || (month == 3 && day <= 20)) return "Pisces ♓";
        if ((month == 3 && day >= 21) || (month == 4 && day <= 19)) return "Aries ♈";
        if ((month == 4 && day >= 20) || (month == 5 && day <= 20)) return "Taurus ♉";
        if ((month == 5 && day >= 21) || (month == 6 && day <= 20)) return "Gemini ♊";
        if ((month == 6 && day >= 21) || (month == 7 && day <= 22)) return "Cancer ♋";
        if ((month == 7 && day >= 23) || (month == 8 && day <= 22)) return "Leo ♌";
        if ((month == 8 && day >= 23) || (month == 9 && day <= 22)) return "Virgo ♍";
        if ((month == 9 && day >= 23) || (month == 10 && day <= 22)) return "Libra ♎";
        if ((month == 10 && day >= 23) || (month == 11 && day <= 21)) return "Scorpio ♏";
        if ((month == 11 && day >= 22) || (month == 12 && day <= 21)) return "Sagittarius ♐";
        if ((month == 12 && day >= 22) || (month == 1 && day <= 19)) return "Capricorn ♑";
    }
    function getBirthstone(birthDate) {
        const stones = ["Garnet", "Amethyst", "Aquamarine", "Diamond", "Emerald", "Pearl", "Ruby", "Peridot", "Sapphire", "Opal", "Topaz", "Turquoise"];
        return stones[birthDate.getMonth()];
    }
    function getGeneration(birthDate) {
        const year = birthDate.getFullYear();
        if (year >= 1997 && year <= 2012) return "Generation Z";
        if (year >= 1981 && year <= 1996) return "Millennial";
        if (year >= 1965 && year <= 1980) return "Generation X";
        if (year >= 1946 && year <= 1964) return "Baby Boomer";
        if (year >= 1928 && year <= 1945) return "The Silent Generation";
        return "The Greatest Generation";
    }
    function getChineseZodiac(birthDate) {
        const animals = ["Rat 🐀", "Ox 🐂", "Tiger 🐅", "Rabbit 🐇", "Dragon 🐉", "Snake 🐍", "Horse 🐎", "Goat 🐐", "Monkey 🐒", "Rooster 🐓", "Dog 🐕", "Pig 🐖"];
        return animals[(birthDate.getFullYear() - 1900) % 12];
    }
    function getLifePathNumber(birthDate) {
        let numStr = String(birthDate.getDate()) + String(birthDate.getMonth() + 1) + String(birthDate.getFullYear());
        let sum = (n) => n.split('').reduce((acc, curr) => acc + Number(curr), 0);
        let total = sum(numStr);
        while (total > 9 && total !== 11 && total !== 22) { total = sum(String(total)); }
        return total;
    }
});