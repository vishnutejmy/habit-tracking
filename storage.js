/**
 * Storage Manager
 * Handles data persistence using in-memory storage with automatic save/load
 * Note: localStorage is not available in the sandboxed environment
 */

class StorageManager {
    constructor() {
        this.data = {
            habits: [],
            completionRecords: {},
            settings: {
                theme: 'light',
                firstVisit: true,
                onboardingCompleted: false
            },
            achievements: [],
            nextHabitId: 1,
            version: '2.0.0'
        };
        
        this.subscribers = [];
        this.initializeWithSampleData();
    }

    // Initialize with rich sample data
    initializeWithSampleData() {
        const sampleHabits = [
            {
                id: 1,
                name: 'Morning workout',
                category: 'Health & Fitness',
                difficulty: 'Medium',
                scheduledDays: [1, 2, 3, 4, 5], // Monday-Friday
                targetPerWeek: 5,
                createdDate: '2024-01-01',
                description: '30 minutes of exercise to start the day'
            },
            {
                id: 2,
                name: 'Read for 30 minutes',
                category: 'Learning & Growth',
                difficulty: 'Easy',
                scheduledDays: [1, 2, 3, 4, 5, 6, 7], // Daily
                targetPerWeek: 7,
                createdDate: '2024-01-01',
                description: 'Read books, articles, or educational content'
            },
            {
                id: 3,
                name: 'Meditate for 10 minutes',
                category: 'Mindfulness',
                difficulty: 'Easy',
                scheduledDays: [1, 2, 3, 4, 5, 6, 7], // Daily
                targetPerWeek: 7,
                createdDate: '2024-01-01',
                description: 'Mindfulness meditation or breathing exercises'
            },
            {
                id: 4,
                name: 'Drink 8 glasses of water',
                category: 'Health & Fitness',
                difficulty: 'Easy',
                scheduledDays: [1, 2, 3, 4, 5, 6, 7], // Daily
                targetPerWeek: 7,
                createdDate: '2024-01-01',
                description: 'Stay hydrated throughout the day'
            },
            {
                id: 5,
                name: 'Learn something new',
                category: 'Learning & Growth',
                difficulty: 'Medium',
                scheduledDays: [1, 2, 3, 4, 5], // Weekdays
                targetPerWeek: 5,
                createdDate: '2024-01-01',
                description: 'Explore new skills, concepts, or technologies'
            }
        ];

        this.data.habits = sampleHabits;
        this.data.nextHabitId = 6;

        // Generate realistic completion data spanning 2024-2025
        this.generateSampleCompletionData();
        this.generateSampleAchievements();
    }

    generateSampleCompletionData() {
        const startDate = new Date('2024-01-01');
        const endDate = new Date('2025-10-22');
        const currentDate = new Date(startDate);

        while (currentDate <= endDate) {
            const dateStr = this.formatDate(currentDate);
            const totalHabits = this.data.habits.length;
            let completedCount;

            // Create realistic variation with improving trend over time
            const daysSinceStart = Math.floor((currentDate - startDate) / (1000 * 60 * 60 * 24));
            const improvementFactor = Math.min(0.3 + (daysSinceStart / 660) * 0.4, 0.9);

            const rand = Math.random();
            if (rand < 0.05) {
                // 5% chance of 0% completion (bad days)
                completedCount = 0;
            } else if (rand < 0.15) {
                // 10% chance of low completion (40-60%)
                completedCount = Math.floor(totalHabits * (0.4 + Math.random() * 0.2));
            } else {
                // 85% chance of good completion (improving over time)
                const baseCompletion = 0.6 + (improvementFactor * 0.4);
                completedCount = Math.floor(totalHabits * (baseCompletion + Math.random() * (1 - baseCompletion)));
            }

            // Randomly select which habits were completed
            if (completedCount > 0) {
                const completedHabits = [];
                const shuffledHabits = [...this.data.habits].sort(() => Math.random() - 0.5);
                for (let j = 0; j < completedCount && j < shuffledHabits.length; j++) {
                    completedHabits.push(shuffledHabits[j].id);
                }
                this.data.completionRecords[dateStr] = completedHabits;
            }

            currentDate.setDate(currentDate.getDate() + 1);
        }
    }

    generateSampleAchievements() {
        const achievements = [
            {
                id: 'first_step',
                name: 'First Step',
                description: 'Complete your first habit',
                icon: '🎯',
                earned: true,
                earnedDate: '2024-01-01'
            },
            {
                id: 'week_warrior',
                name: 'Week Warrior',
                description: 'Complete all habits for 7 days straight',
                icon: '🔥',
                earned: true,
                earnedDate: '2024-02-15'
            },
            {
                id: 'consistency_king',
                name: 'Consistency King',
                description: 'Maintain a 30-day streak',
                icon: '💎',
                earned: true,
                earnedDate: '2024-03-01'
            },
            {
                id: 'perfect_month',
                name: 'Perfect Month',
                description: '100% completion for a full month',
                icon: '👑',
                earned: false,
                earnedDate: null
            },
            {
                id: 'habit_master',
                name: 'Habit Master',
                description: 'Complete 1000+ habit instances',
                icon: '🏆',
                earned: false,
                earnedDate: null
            },
            {
                id: 'early_bird',
                name: 'Early Bird',
                description: 'Complete morning habits 30 days in a row',
                icon: '🌅',
                earned: true,
                earnedDate: '2024-04-01'
            }
        ];

        this.data.achievements = achievements;
    }

    // Utility functions
    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    // Data access methods
    getHabits() {
        return this.data.habits;
    }

    getHabit(id) {
        return this.data.habits.find(h => h.id === id);
    }

    addHabit(habitData) {
        const habit = {
            id: this.data.nextHabitId++,
            name: habitData.name,
            category: habitData.category || 'Health & Fitness',
            difficulty: habitData.difficulty || 'Easy',
            scheduledDays: habitData.scheduledDays || [1, 2, 3, 4, 5, 6, 7],
            targetPerWeek: habitData.targetPerWeek || 7,
            createdDate: this.formatDate(new Date()),
            description: habitData.description || ''
        };
        
        this.data.habits.push(habit);
        this.notifySubscribers('HABIT_ADDED', habit);
        return habit;
    }

    updateHabit(id, updates) {
        const habitIndex = this.data.habits.findIndex(h => h.id === id);
        if (habitIndex !== -1) {
            this.data.habits[habitIndex] = { ...this.data.habits[habitIndex], ...updates };
            this.notifySubscribers('HABIT_UPDATED', this.data.habits[habitIndex]);
            return this.data.habits[habitIndex];
        }
        return null;
    }

    deleteHabit(id) {
        const habitIndex = this.data.habits.findIndex(h => h.id === id);
        if (habitIndex !== -1) {
            const habit = this.data.habits[habitIndex];
            this.data.habits.splice(habitIndex, 1);
            
            // Remove from all completion records
            Object.keys(this.data.completionRecords).forEach(date => {
                this.data.completionRecords[date] = this.data.completionRecords[date].filter(hId => hId !== id);
                if (this.data.completionRecords[date].length === 0) {
                    delete this.data.completionRecords[date];
                }
            });
            
            this.notifySubscribers('HABIT_DELETED', habit);
            return true;
        }
        return false;
    }

    // Completion records
    getCompletionRecords() {
        return this.data.completionRecords;
    }

    getDayCompletions(date) {
        const dateStr = typeof date === 'string' ? date : this.formatDate(date);
        return this.data.completionRecords[dateStr] || [];
    }

    isHabitCompleted(habitId, date) {
        const dateStr = typeof date === 'string' ? date : this.formatDate(date);
        const completions = this.data.completionRecords[dateStr] || [];
        return completions.includes(habitId);
    }

    toggleHabitCompletion(habitId, date) {
        const dateStr = typeof date === 'string' ? date : this.formatDate(date);
        const completions = this.data.completionRecords[dateStr] || [];
        
        if (completions.includes(habitId)) {
            // Remove completion
            this.data.completionRecords[dateStr] = completions.filter(id => id !== habitId);
            if (this.data.completionRecords[dateStr].length === 0) {
                delete this.data.completionRecords[dateStr];
            }
        } else {
            // Add completion
            if (!this.data.completionRecords[dateStr]) {
                this.data.completionRecords[dateStr] = [];
            }
            this.data.completionRecords[dateStr].push(habitId);
        }
        
        this.notifySubscribers('COMPLETION_TOGGLED', { habitId, date: dateStr });
        return !completions.includes(habitId);
    }

    // Achievements
    getAchievements() {
        return this.data.achievements;
    }

    getEarnedAchievements() {
        return this.data.achievements.filter(a => a.earned);
    }

    earnAchievement(achievementId) {
        const achievement = this.data.achievements.find(a => a.id === achievementId);
        if (achievement && !achievement.earned) {
            achievement.earned = true;
            achievement.earnedDate = this.formatDate(new Date());
            this.notifySubscribers('ACHIEVEMENT_EARNED', achievement);
            return achievement;
        }
        return null;
    }

    // Settings
    getSettings() {
        return this.data.settings;
    }

    updateSetting(key, value) {
        this.data.settings[key] = value;
        this.notifySubscribers('SETTING_UPDATED', { key, value });
    }

    // Statistics
    getStatistics(year = null) {
        const currentYear = year || new Date().getFullYear();
        const habits = this.data.habits;
        const records = this.data.completionRecords;
        
        let totalDays = 0;
        let totalCompletions = 0;
        let streakData = [];
        const weeklyData = {};
        
        // Filter dates for the specified year
        const yearDates = Object.keys(records).filter(date => {
            return new Date(date).getFullYear() === currentYear;
        }).sort();
        
        yearDates.forEach(date => {
            const completions = records[date] || [];
            const totalHabits = habits.length;
            const completionRate = totalHabits > 0 ? completions.length / totalHabits : 0;
            
            totalDays++;
            totalCompletions += completions.length;
            
            // Track streak data
            streakData.push(completionRate >= 0.8 ? 1 : 0);
            
            // Weekly data
            const dateObj = new Date(date);
            const week = this.getISOWeek(dateObj);
            if (!weeklyData[week]) {
                weeklyData[week] = [];
            }
            weeklyData[week].push(completionRate * 100);
        });
        
        // Calculate streaks
        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;
        
        // Current streak (from end)
        for (let i = streakData.length - 1; i >= 0; i--) {
            if (streakData[i] === 1) {
                currentStreak++;
            } else {
                break;
            }
        }
        
        // Longest streak
        streakData.forEach(day => {
            if (day === 1) {
                tempStreak++;
                longestStreak = Math.max(longestStreak, tempStreak);
            } else {
                tempStreak = 0;
            }
        });
        
        // Best week
        let bestWeek = 1;
        let bestWeekAvg = 0;
        Object.keys(weeklyData).forEach(week => {
            const weekAvg = weeklyData[week].reduce((a, b) => a + b, 0) / weeklyData[week].length;
            if (weekAvg > bestWeekAvg) {
                bestWeekAvg = weekAvg;
                bestWeek = parseInt(week);
            }
        });
        
        const avgCompletion = totalDays > 0 ? Math.round((totalCompletions / (totalDays * habits.length)) * 100) : 0;
        
        return {
            totalDays,
            avgCompletion,
            currentStreak,
            longestStreak,
            bestWeek,
            weeklyData,
            yearDates,
            totalHabits: habits.length
        };
    }

    // Get ISO week number
    getISOWeek(date) {
        const target = new Date(date.valueOf());
        const dayNumber = (date.getDay() + 6) % 7;
        target.setDate(target.getDate() - dayNumber + 3);
        const firstThursday = target.valueOf();
        target.setMonth(0, 1);
        if (target.getDay() !== 4) {
            target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
        }
        return 1 + Math.ceil((firstThursday - target) / 604800000);
    }

    // Data export/import
    exportData() {
        const exportData = {
            ...this.data,
            exportDate: this.formatDate(new Date()),
            version: this.data.version
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `habit-tracker-backup-${this.formatDate(new Date())}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    async importData(file) {
        try {
            const text = await file.text();
            const importedData = JSON.parse(text);
            
            // Validate imported data structure
            if (!importedData.habits || !importedData.completionRecords) {
                throw new Error('Invalid data format');
            }
            
            // Merge or replace data
            this.data = {
                ...this.data,
                ...importedData,
                settings: {
                    ...this.data.settings,
                    ...importedData.settings
                }
            };
            
            this.notifySubscribers('DATA_IMPORTED', importedData);
            return true;
        } catch (error) {
            console.error('Failed to import data:', error);
            throw new Error('Failed to import data. Please check the file format.');
        }
    }

    clearAllData() {
        this.data = {
            habits: [],
            completionRecords: {},
            settings: {
                theme: this.data.settings.theme, // Preserve theme
                firstVisit: false,
                onboardingCompleted: true
            },
            achievements: [],
            nextHabitId: 1,
            version: '2.0.0'
        };
        
        this.notifySubscribers('DATA_CLEARED', {});
    }

    // Subscription system for reactive updates
    subscribe(callback) {
        this.subscribers.push(callback);
        return () => {
            const index = this.subscribers.indexOf(callback);
            if (index > -1) {
                this.subscribers.splice(index, 1);
            }
        };
    }

    notifySubscribers(action, data) {
        this.subscribers.forEach(callback => {
            try {
                callback(action, data);
            } catch (error) {
                console.error('Subscriber callback error:', error);
            }
        });
    }
}

// Create global storage instance
window.storage = new StorageManager();