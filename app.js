/**
 * Main Application Controller
 * Handles UI interactions, navigation, and app state
 */

class HabitTrackerApp {
    constructor() {
        this.storage = window.storage;
        this.analytics = new AnalyticsManager(this.storage);
        this.currentPage = 'tracker';
        this.currentFilter = 'all';
        this.searchTerm = '';
        this.currentOnboardingStep = 1;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeTheme();
        this.checkOnboarding();
        this.renderCurrentPage();
        
        // Subscribe to storage changes
        this.storage.subscribe((action, data) => {
            this.handleStorageChange(action, data);
        });
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const page = e.currentTarget.dataset.page;
                this.navigateToPage(page);
            });
        });

        // Theme toggle
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
        }

        // Add habit form
        const addHabitForm = document.getElementById('add-habit-form');
        if (addHabitForm) {
            addHabitForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addHabit();
            });
        }

        // Search and filters
        const searchInput = document.getElementById('habit-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTerm = e.target.value.toLowerCase();
                this.renderHabits();
            });
        }

        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.currentFilter = e.target.dataset.filter;
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.renderHabits();
            });
        });

        // Year selector
        const yearSelect = document.getElementById('year-select');
        if (yearSelect) {
            yearSelect.addEventListener('change', (e) => {
                this.renderProgressPage();
            });
        }

        const prevYear = document.getElementById('prev-year');
        const nextYear = document.getElementById('next-year');
        if (prevYear && nextYear) {
            prevYear.addEventListener('click', () => {
                const select = document.getElementById('year-select');
                const currentYear = parseInt(select.value);
                if (currentYear > 2020) {
                    select.value = currentYear - 1;
                    this.renderProgressPage();
                }
            });
            
            nextYear.addEventListener('click', () => {
                const select = document.getElementById('year-select');
                const currentYear = parseInt(select.value);
                if (currentYear < 2030) {
                    select.value = currentYear + 1;
                    this.renderProgressPage();
                }
            });
        }

        // Settings
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', (e) => {
                const theme = e.currentTarget.dataset.theme;
                this.setTheme(theme);
            });
        });

        const exportBtn = document.getElementById('export-data');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportData();
            });
        }

        const importBtn = document.getElementById('import-data');
        const importFile = document.getElementById('import-file');
        if (importBtn && importFile) {
            importBtn.addEventListener('click', () => {
                importFile.click();
            });
            
            importFile.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.importData(file);
                }
            });
        }

        const clearBtn = document.getElementById('clear-data');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearAllData();
            });
        }

        // FAB
        const fab = document.getElementById('quick-add-fab');
        if (fab) {
            fab.addEventListener('click', () => {
                this.focusAddHabitInput();
            });
        }

        // Habits list (event delegation)
        const habitsList = document.getElementById('habits-list');
        if (habitsList) {
            habitsList.addEventListener('click', (e) => {
                if (e.target.classList.contains('habit-checkbox')) {
                    const habitId = parseInt(e.target.dataset.habitId);
                    this.toggleHabitCompletion(habitId);
                } else if (e.target.classList.contains('delete') || e.target.closest('.delete')) {
                    const habitId = parseInt(e.target.dataset.habitId || e.target.closest('.delete').dataset.habitId);
                    this.deleteHabit(habitId);
                }
            });
        }

        // Heat map tooltips
        this.initTooltips();
    }

    // Theme Management
    initializeTheme() {
        const settings = this.storage.getSettings();
        this.setTheme(settings.theme);
    }

    toggleTheme() {
        const currentTheme = document.body.dataset.theme;
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    setTheme(theme) {
        document.body.dataset.theme = theme;
        this.storage.updateSetting('theme', theme);
        
        // Update theme selector
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.toggle('active', option.dataset.theme === theme);
        });
    }

    // Navigation
    navigateToPage(page) {
        // Update active nav tab
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.page === page);
        });

        // Update active page
        document.querySelectorAll('.page').forEach(p => {
            p.classList.toggle('active', p.id === `${page}-page`);
        });

        this.currentPage = page;
        this.renderCurrentPage();
    }

    renderCurrentPage() {
        switch (this.currentPage) {
            case 'tracker':
                this.renderTrackerPage();
                break;
            case 'progress':
                this.renderProgressPage();
                break;
            case 'analytics':
                this.renderAnalyticsPage();
                break;
            case 'settings':
                this.renderSettingsPage();
                break;
        }
    }

    // Onboarding
    checkOnboarding() {
        const settings = this.storage.getSettings();
        if (settings.firstVisit) {
            this.showOnboarding();
        }
    }

    showOnboarding() {
        const modal = document.getElementById('onboarding-modal');
        modal.classList.add('show');
    }

    nextOnboardingStep() {
        const currentStep = document.querySelector('.onboarding-step.active');
        const nextStep = document.querySelector(`[data-step="${this.currentOnboardingStep + 1}"]`);
        
        if (nextStep) {
            currentStep.classList.remove('active');
            nextStep.classList.add('active');
            this.currentOnboardingStep++;
        }
    }

    completeOnboarding() {
        const modal = document.getElementById('onboarding-modal');
        modal.classList.remove('show');
        this.storage.updateSetting('firstVisit', false);
        this.storage.updateSetting('onboardingCompleted', true);
    }

    // Tracker Page
    renderTrackerPage() {
        this.updateDateDisplay();
        this.updateProgressRing();
        this.updateQuickStats();
        this.renderHabits();
    }

    updateDateDisplay() {
        const now = new Date();
        const currentDate = document.getElementById('current-date');
        const currentDay = document.getElementById('current-day');
        
        if (currentDate) {
            currentDate.textContent = now.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
        
        if (currentDay) {
            const today = now.toLocaleDateString('en-US', { weekday: 'long' });
            currentDay.textContent = `Happy ${today}! Let's make it count.`;
        }
    }

    updateProgressRing() {
        const today = this.storage.formatDate(new Date());
        const todayCompletions = this.storage.getDayCompletions(today);
        const totalHabits = this.storage.getHabits().length;
        const percentage = totalHabits > 0 ? Math.round((todayCompletions.length / totalHabits) * 100) : 0;
        
        const progressPercentage = document.getElementById('progress-percentage');
        const progressCircle = document.getElementById('progress-circle');
        
        if (progressPercentage) {
            progressPercentage.textContent = `${percentage}%`;
        }
        
        if (progressCircle) {
            const circumference = 2 * Math.PI * 54; // radius = 54
            const offset = circumference - (percentage / 100) * circumference;
            progressCircle.style.strokeDashoffset = offset;
        }
    }

    updateQuickStats() {
        const stats = this.storage.getStatistics();
        const earnedAchievements = this.storage.getEarnedAchievements();
        
        const currentStreakEl = document.getElementById('current-streak');
        const totalAchievementsEl = document.getElementById('total-achievements');
        
        if (currentStreakEl) {
            const streakText = stats.currentStreak === 1 ? '1 day streak' : `${stats.currentStreak} days streak`;
            currentStreakEl.textContent = streakText;
        }
        
        if (totalAchievementsEl) {
            const achievementText = earnedAchievements.length === 1 ? '1 achievement' : `${earnedAchievements.length} achievements`;
            totalAchievementsEl.textContent = achievementText;
        }
    }

    renderHabits() {
        const habitsList = document.getElementById('habits-list');
        if (!habitsList) return;

        const habits = this.storage.getHabits();
        const today = this.storage.formatDate(new Date());
        const todayCompletions = this.storage.getDayCompletions(today);
        
        // Filter habits
        let filteredHabits = habits.filter(habit => {
            const matchesSearch = habit.name.toLowerCase().includes(this.searchTerm);
            const isCompleted = todayCompletions.includes(habit.id);
            
            switch (this.currentFilter) {
                case 'completed':
                    return matchesSearch && isCompleted;
                case 'pending':
                    return matchesSearch && !isCompleted;
                default:
                    return matchesSearch;
            }
        });

        if (filteredHabits.length === 0) {
            habitsList.innerHTML = `
                <div class="empty-state">
                    <div style="text-align: center; padding: 40px; color: var(--color-text-secondary);">
                        <div style="font-size: 3rem; margin-bottom: 16px;">📝</div>
                        <h3>No habits found</h3>
                        <p>${habits.length === 0 ? 'Start building better habits today!' : 'Try adjusting your search or filter.'}</p>
                    </div>
                </div>
            `;
            return;
        }

        habitsList.innerHTML = filteredHabits.map(habit => {
            const isCompleted = todayCompletions.includes(habit.id);
            const categoryIcon = this.getCategoryIcon(habit.category);
            
            return `
                <div class="habit-item ${isCompleted ? 'completed' : ''}" data-habit-id="${habit.id}">
                    <div class="habit-checkbox ${isCompleted ? 'checked' : ''}" data-habit-id="${habit.id}"></div>
                    <div class="habit-content">
                        <div class="habit-name">${habit.name}</div>
                        <div class="habit-meta">
                            <span class="habit-category">
                                <span>${categoryIcon}</span>
                                <span>${habit.category}</span>
                            </span>
                            <span class="habit-difficulty difficulty-${habit.difficulty.toLowerCase()}">
                                ${habit.difficulty}
                            </span>
                        </div>
                    </div>
                    <div class="habit-actions">
                        <button class="habit-action-btn delete" data-habit-id="${habit.id}" title="Delete habit">
                            🗑️
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    getCategoryIcon(category) {
        const icons = {
            'Health & Fitness': '💪',
            'Learning & Growth': '📚',
            'Mindfulness': '🧘',
            'Productivity': '⚡',
            'Social & Relationships': '💝'
        };
        return icons[category] || '📝';
    }

    addHabit() {
        const nameInput = document.getElementById('habit-name');
        const categorySelect = document.getElementById('habit-category');
        const difficultySelect = document.getElementById('habit-difficulty');
        
        const name = nameInput.value.trim();
        if (!name) return;
        
        const habitData = {
            name,
            category: categorySelect.value,
            difficulty: difficultySelect.value
        };
        
        this.storage.addHabit(habitData);
        
        // Clear form
        nameInput.value = '';
        categorySelect.value = 'Health & Fitness';
        difficultySelect.value = 'Easy';
        
        // Show success feedback
        this.showToast('Habit added successfully! 🎉');
    }

    toggleHabitCompletion(habitId) {
        const today = new Date();
        const wasCompleted = this.storage.isHabitCompleted(habitId, today);
        
        this.storage.toggleHabitCompletion(habitId, today);
        
        // Check for achievements
        if (!wasCompleted) {
            this.checkAchievements();
        }
    }

    deleteHabit(habitId) {
        const habit = this.storage.getHabit(habitId);
        if (habit && confirm(`Are you sure you want to delete "${habit.name}"?`)) {
            this.storage.deleteHabit(habitId);
            this.showToast('Habit deleted successfully.');
        }
    }

    focusAddHabitInput() {
        const input = document.getElementById('habit-name');
        if (input) {
            input.focus();
            input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    // Progress Page
    renderProgressPage() {
        const yearSelect = document.getElementById('year-select');
        const year = yearSelect ? parseInt(yearSelect.value) : new Date().getFullYear();
        
        this.renderHeatMap(year);
        this.updateProgressStats(year);
    }

    renderHeatMap(year) {
        const container = document.getElementById('heat-map-grid');
        if (!container) return;

        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31);
        const today = new Date();
        const records = this.storage.getCompletionRecords();
        const totalHabits = this.storage.getHabits().length;

        // Clear previous content
        container.innerHTML = '';

        // Generate week headers
        const headers = document.createElement('div');
        headers.className = 'week-headers';
        headers.innerHTML = `
            <div class="week-label"></div>
            <div class="day-header">Mon</div>
            <div class="day-header">Tue</div>
            <div class="day-header">Wed</div>
            <div class="day-header">Thu</div>
            <div class="day-header">Fri</div>
            <div class="day-header">Sat</div>
            <div class="day-header">Sun</div>
        `;
        container.appendChild(headers);

        // Generate weeks
        for (let week = 1; week <= 52; week++) {
            const weekStart = this.getFirstDayOfISOWeek(year, week);
            
            if (weekStart > endDate) break;
            
            const weekRow = document.createElement('div');
            weekRow.className = 'week-row';
            
            // Week label
            const weekLabel = document.createElement('div');
            weekLabel.className = 'week-label';
            weekLabel.textContent = `W${week}`;
            weekRow.appendChild(weekLabel);
            
            // Generate 7 days
            for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
                const currentDate = new Date(weekStart);
                currentDate.setDate(weekStart.getDate() + dayOffset);
                
                const dayBlock = document.createElement('div');
                dayBlock.className = 'day-block';
                
                if (currentDate >= startDate && currentDate <= endDate && currentDate <= today) {
                    const dateStr = this.storage.formatDate(currentDate);
                    const dayCompletions = this.storage.getDayCompletions(dateStr);
                    const completionPercentage = totalHabits > 0 ? 
                        Math.round((dayCompletions.length / totalHabits) * 100) : 0;
                    
                    const level = this.getHeatLevel(completionPercentage);
                    dayBlock.style.backgroundColor = `var(--heat-${level})`;
                    dayBlock.dataset.date = dateStr;
                    dayBlock.dataset.completed = dayCompletions.length;
                    dayBlock.dataset.total = totalHabits;
                    dayBlock.dataset.percentage = completionPercentage;
                } else {
                    dayBlock.style.backgroundColor = 'var(--heat-0)';
                    dayBlock.style.opacity = '0.3';
                }
                
                weekRow.appendChild(dayBlock);
            }
            
            container.appendChild(weekRow);
        }
    }

    getFirstDayOfISOWeek(year, week) {
        const simple = new Date(year, 0, 1 + (week - 1) * 7);
        const dow = simple.getDay();
        const ISOweekStart = simple;
        if (dow <= 4)
            ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
        else
            ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
        return ISOweekStart;
    }

    getHeatLevel(percentage) {
        if (percentage === 0) return 0;
        if (percentage <= 25) return 1;
        if (percentage <= 50) return 2;
        if (percentage <= 75) return 3;
        return 4;
    }

    updateProgressStats(year) {
        const stats = this.storage.getStatistics(year);
        
        const totalDaysEl = document.getElementById('total-days');
        const avgCompletionEl = document.getElementById('avg-completion');
        const bestWeekEl = document.getElementById('best-week');
        const longestStreakEl = document.getElementById('longest-streak');
        
        if (totalDaysEl) totalDaysEl.textContent = stats.totalDays;
        if (avgCompletionEl) avgCompletionEl.textContent = `${stats.avgCompletion}%`;
        if (bestWeekEl) bestWeekEl.textContent = `W${stats.bestWeek}`;
        if (longestStreakEl) longestStreakEl.textContent = stats.longestStreak;
    }

    // Analytics Page
    renderAnalyticsPage() {
        // Destroy existing charts first
        this.analytics.destroy();
        
        // Small delay to ensure DOM is ready
        setTimeout(() => {
            this.analytics.init();
        }, 100);
    }

    // Settings Page
    renderSettingsPage() {
        // Settings are mostly static, but we can update any dynamic content here
        const settings = this.storage.getSettings();
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.toggle('active', option.dataset.theme === settings.theme);
        });
    }

    // Data Management
    exportData() {
        try {
            this.storage.exportData();
            this.showToast('Data exported successfully! 📁');
        } catch (error) {
            this.showToast('Failed to export data. Please try again.', 'error');
        }
    }

    async importData(file) {
        try {
            await this.storage.importData(file);
            this.showToast('Data imported successfully! 🎉');
            this.renderCurrentPage();
        } catch (error) {
            this.showToast(error.message, 'error');
        }
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
            this.storage.clearAllData();
            this.showToast('All data cleared successfully.');
            this.renderCurrentPage();
        }
    }

    // Achievements
    checkAchievements() {
        const achievements = this.storage.getAchievements();
        const stats = this.storage.getStatistics();
        const totalCompletions = this.getTotalCompletions();
        
        // Check various achievement conditions
        if (!achievements.find(a => a.id === 'first_step' && a.earned)) {
            if (totalCompletions >= 1) {
                const achievement = this.storage.earnAchievement('first_step');
                if (achievement) this.showAchievementToast(achievement);
            }
        }
        
        if (!achievements.find(a => a.id === 'week_warrior' && a.earned)) {
            if (stats.currentStreak >= 7) {
                const achievement = this.storage.earnAchievement('week_warrior');
                if (achievement) this.showAchievementToast(achievement);
            }
        }
        
        if (!achievements.find(a => a.id === 'consistency_king' && a.earned)) {
            if (stats.longestStreak >= 30) {
                const achievement = this.storage.earnAchievement('consistency_king');
                if (achievement) this.showAchievementToast(achievement);
            }
        }
    }

    getTotalCompletions() {
        const records = this.storage.getCompletionRecords();
        let total = 0;
        Object.keys(records).forEach(date => {
            total += records[date].length;
        });
        return total;
    }

    // UI Feedback
    showToast(message, type = 'success') {
        // Simple toast implementation
        const existingToast = document.querySelector('.simple-toast');
        if (existingToast) {
            existingToast.remove();
        }
        
        const toast = document.createElement('div');
        toast.className = 'simple-toast';
        toast.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: var(--glass-bg);
            backdrop-filter: var(--backdrop-blur);
            border: 1px solid var(--glass-border);
            border-radius: var(--radius-lg);
            padding: 16px 20px;
            color: var(--color-text);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.3s ease;
            max-width: 300px;
        `;
        
        toast.textContent = message;
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        }, 10);
        
        // Animate out
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    showAchievementToast(achievement) {
        const toast = document.getElementById('achievement-toast');
        const message = document.getElementById('toast-message');
        
        if (toast && message) {
            message.textContent = `${achievement.name}: ${achievement.description}`;
            toast.classList.add('show');
            
            setTimeout(() => {
                toast.classList.remove('show');
            }, 5000);
        }
    }

    // Tooltips
    initTooltips() {
        const tooltip = document.getElementById('tooltip');
        
        document.addEventListener('mouseover', (e) => {
            if (e.target.classList.contains('day-block') && e.target.dataset.date) {
                const date = new Date(e.target.dataset.date);
                const completed = e.target.dataset.completed || 0;
                const total = e.target.dataset.total || 0;
                const percentage = e.target.dataset.percentage || 0;
                
                tooltip.innerHTML = `
                    <strong>${date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</strong><br>
                    ${completed}/${total} habits completed<br>
                    ${percentage}% completion rate
                `;
                
                tooltip.classList.add('show');
                
                const rect = e.target.getBoundingClientRect();
                tooltip.style.left = rect.left + rect.width / 2 - tooltip.offsetWidth / 2 + 'px';
                tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
            }
        });
        
        document.addEventListener('mouseout', (e) => {
            if (e.target.classList.contains('day-block')) {
                tooltip.classList.remove('show');
            }
        });
    }

    // Storage change handler
    handleStorageChange(action, data) {
        switch (action) {
            case 'HABIT_ADDED':
            case 'HABIT_DELETED':
            case 'COMPLETION_TOGGLED':
                this.renderCurrentPage();
                break;
            case 'ACHIEVEMENT_EARNED':
                this.showAchievementToast(data);
                break;
        }
    }
}

// Global functions for onboarding
function nextOnboardingStep() {
    if (window.app) {
        window.app.nextOnboardingStep();
    }
}

function completeOnboarding() {
    if (window.app) {
        window.app.completeOnboarding();
    }
}

function closeToast() {
    const toast = document.getElementById('achievement-toast');
    if (toast) {
        toast.classList.remove('show');
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new HabitTrackerApp();
});