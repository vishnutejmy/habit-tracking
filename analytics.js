/**
 * Analytics Manager
 * Handles chart generation and data analysis
 */

class AnalyticsManager {
    constructor(storage) {
        this.storage = storage;
        this.charts = {};
    }

    // Initialize analytics page
    init() {
        this.createWeeklyTrendsChart();
        this.createCategoryPerformanceChart();
        this.renderAchievements();
        this.generateInsights();
    }

    // Weekly trends chart
    createWeeklyTrendsChart() {
        const canvas = document.getElementById('weekly-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const stats = this.storage.getStatistics();
        
        // Prepare weekly data for the last 12 weeks
        const weeks = [];
        const completionRates = [];
        const currentDate = new Date();
        
        for (let i = 11; i >= 0; i--) {
            const weekStart = new Date(currentDate);
            weekStart.setDate(weekStart.getDate() - (i * 7));
            const weekNumber = this.storage.getISOWeek(weekStart);
            
            weeks.push(`W${weekNumber}`);
            
            // Calculate completion rate for this week
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 6);
            
            let weekCompletions = 0;
            let weekDays = 0;
            const totalHabits = this.storage.getHabits().length;
            
            const currentWeekDate = new Date(weekStart);
            while (currentWeekDate <= weekEnd && currentWeekDate <= currentDate) {
                const dateStr = this.storage.formatDate(currentWeekDate);
                const dayCompletions = this.storage.getDayCompletions(dateStr);
                weekCompletions += dayCompletions.length;
                weekDays++;
                currentWeekDate.setDate(currentWeekDate.getDate() + 1);
            }
            
            const weekRate = weekDays > 0 && totalHabits > 0 
                ? Math.round((weekCompletions / (weekDays * totalHabits)) * 100)
                : 0;
            completionRates.push(weekRate);
        }

        if (this.charts.weeklyChart) {
            this.charts.weeklyChart.destroy();
        }

        this.charts.weeklyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: weeks,
                datasets: [{
                    label: 'Completion Rate (%)',
                    data: completionRates,
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#1FB8CD',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                elements: {
                    point: {
                        hoverBackgroundColor: '#FFC185'
                    }
                }
            }
        });
    }

    // Category performance chart
    createCategoryPerformanceChart() {
        const canvas = document.getElementById('category-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const habits = this.storage.getHabits();
        const records = this.storage.getCompletionRecords();
        
        // Group habits by category
        const categoryData = {};
        const categoryColors = {
            'Health & Fitness': '#ef4444',
            'Learning & Growth': '#3b82f6',
            'Mindfulness': '#8b5cf6',
            'Productivity': '#f59e0b',
            'Social & Relationships': '#ec4899'
        };
        
        habits.forEach(habit => {
            if (!categoryData[habit.category]) {
                categoryData[habit.category] = {
                    total: 0,
                    completed: 0
                };
            }
        });
        
        // Calculate completion rates for last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        Object.keys(records).forEach(dateStr => {
            const date = new Date(dateStr);
            if (date >= thirtyDaysAgo) {
                const completions = records[dateStr];
                
                habits.forEach(habit => {
                    categoryData[habit.category].total++;
                    if (completions.includes(habit.id)) {
                        categoryData[habit.category].completed++;
                    }
                });
            }
        });
        
        const categories = Object.keys(categoryData);
        const completionRates = categories.map(category => {
            const data = categoryData[category];
            return data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0;
        });
        
        const colors = categories.map(category => categoryColors[category] || '#1FB8CD');

        if (this.charts.categoryChart) {
            this.charts.categoryChart.destroy();
        }

        this.charts.categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: completionRates,
                    backgroundColor: colors,
                    borderWidth: 0,
                    hoverBorderWidth: 3,
                    hoverBorderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed + '%';
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    // Render achievements
    renderAchievements() {
        const container = document.getElementById('achievements-grid');
        if (!container) return;

        const achievements = this.storage.getAchievements();
        
        container.innerHTML = achievements.map(achievement => `
            <div class="achievement-item ${achievement.earned ? 'earned' : ''}">
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-name">${achievement.name}</div>
                <p class="achievement-desc">${achievement.description}</p>
                ${achievement.earned ? `<small>Earned: ${new Date(achievement.earnedDate).toLocaleDateString()}</small>` : ''}
            </div>
        `).join('');
    }

    // Generate personal insights
    generateInsights() {
        const container = document.getElementById('insights-list');
        if (!container) return;

        const insights = this.calculateInsights();
        
        container.innerHTML = insights.map(insight => `
            <div class="insight-item">
                <div class="insight-icon">${insight.icon}</div>
                <p class="insight-text">${insight.text}</p>
            </div>
        `).join('');
    }

    calculateInsights() {
        const stats = this.storage.getStatistics();
        const habits = this.storage.getHabits();
        const insights = [];

        // Best performing day insight
        const dayPerformance = this.analyzeDayPerformance();
        if (dayPerformance.bestDay) {
            insights.push({
                icon: '📊',
                text: `You perform best on ${dayPerformance.bestDay}s with ${dayPerformance.bestRate}% completion rate.`
            });
        }

        // Streak insight
        if (stats.currentStreak > 0) {
            insights.push({
                icon: '🔥',
                text: `You're on a ${stats.currentStreak}-day streak! Keep the momentum going.`
            });
        } else {
            insights.push({
                icon: '💪',
                text: `Ready for a fresh start? Your longest streak was ${stats.longestStreak} days.`
            });
        }

        // Improvement insight
        const improvement = this.calculateImprovement();
        if (improvement.trend === 'improving') {
            insights.push({
                icon: '📈',
                text: `Great progress! You've improved by ${improvement.percentage}% over the last month.`
            });
        } else if (improvement.trend === 'declining') {
            insights.push({
                icon: '⚠️',
                text: `Time to refocus! Your completion rate has decreased by ${improvement.percentage}% recently.`
            });
        } else {
            insights.push({
                icon: '⚖️',
                text: 'Your performance has been consistent lately. Consider adding new challenges!'            });
        }

        // Category insight
        const categoryInsight = this.getBestCategory();
        if (categoryInsight) {
            insights.push({
                icon: '🎯',
                text: `${categoryInsight.category} habits are your strength with ${categoryInsight.rate}% completion rate.`
            });
        }

        // Motivation insight
        const totalCompletions = this.getTotalCompletions();
        insights.push({
            icon: '🏆',
            text: `You've completed ${totalCompletions} habits in total. Every completion builds a better you!`
        });

        return insights.slice(0, 5); // Return top 5 insights
    }

    analyzeDayPerformance() {
        const records = this.storage.getCompletionRecords();
        const dayStats = {
            0: { total: 0, completed: 0 }, // Sunday
            1: { total: 0, completed: 0 }, // Monday
            2: { total: 0, completed: 0 }, // Tuesday
            3: { total: 0, completed: 0 }, // Wednesday
            4: { total: 0, completed: 0 }, // Thursday
            5: { total: 0, completed: 0 }, // Friday
            6: { total: 0, completed: 0 }  // Saturday
        };
        
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const totalHabits = this.storage.getHabits().length;
        
        Object.keys(records).forEach(dateStr => {
            const date = new Date(dateStr);
            const dayOfWeek = date.getDay();
            const completions = records[dateStr].length;
            
            dayStats[dayOfWeek].total += totalHabits;
            dayStats[dayOfWeek].completed += completions;
        });
        
        let bestDay = null;
        let bestRate = 0;
        
        Object.keys(dayStats).forEach(day => {
            const stats = dayStats[day];
            if (stats.total > 0) {
                const rate = Math.round((stats.completed / stats.total) * 100);
                if (rate > bestRate) {
                    bestRate = rate;
                    bestDay = dayNames[parseInt(day)];
                }
            }
        });
        
        return { bestDay, bestRate };
    }

    calculateImprovement() {
        const records = this.storage.getCompletionRecords();
        const totalHabits = this.storage.getHabits().length;
        
        // Compare last 2 weeks with 2 weeks before that
        const now = new Date();
        const twoWeeksAgo = new Date(now.getTime() - (14 * 24 * 60 * 60 * 1000));
        const fourWeeksAgo = new Date(now.getTime() - (28 * 24 * 60 * 60 * 1000));
        
        let recentTotal = 0, recentCompleted = 0;
        let previousTotal = 0, previousCompleted = 0;
        
        Object.keys(records).forEach(dateStr => {
            const date = new Date(dateStr);
            const completions = records[dateStr].length;
            
            if (date >= twoWeeksAgo && date <= now) {
                recentTotal += totalHabits;
                recentCompleted += completions;
            } else if (date >= fourWeeksAgo && date < twoWeeksAgo) {
                previousTotal += totalHabits;
                previousCompleted += completions;
            }
        });
        
        if (previousTotal === 0) {
            return { trend: 'stable', percentage: 0 };
        }
        
        const recentRate = recentTotal > 0 ? (recentCompleted / recentTotal) * 100 : 0;
        const previousRate = (previousCompleted / previousTotal) * 100;
        const difference = Math.abs(recentRate - previousRate);
        
        if (difference < 5) {
            return { trend: 'stable', percentage: Math.round(difference) };
        } else if (recentRate > previousRate) {
            return { trend: 'improving', percentage: Math.round(difference) };
        } else {
            return { trend: 'declining', percentage: Math.round(difference) };
        }
    }

    getBestCategory() {
        const habits = this.storage.getHabits();
        const records = this.storage.getCompletionRecords();
        const categoryStats = {};
        
        habits.forEach(habit => {
            if (!categoryStats[habit.category]) {
                categoryStats[habit.category] = { total: 0, completed: 0 };
            }
        });
        
        // Calculate for last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        Object.keys(records).forEach(dateStr => {
            const date = new Date(dateStr);
            if (date >= thirtyDaysAgo) {
                const completions = records[dateStr];
                
                habits.forEach(habit => {
                    categoryStats[habit.category].total++;
                    if (completions.includes(habit.id)) {
                        categoryStats[habit.category].completed++;
                    }
                });
            }
        });
        
        let bestCategory = null;
        let bestRate = 0;
        
        Object.keys(categoryStats).forEach(category => {
            const stats = categoryStats[category];
            if (stats.total > 0) {
                const rate = Math.round((stats.completed / stats.total) * 100);
                if (rate > bestRate) {
                    bestRate = rate;
                    bestCategory = category;
                }
            }
        });
        
        return bestCategory ? { category: bestCategory, rate: bestRate } : null;
    }

    getTotalCompletions() {
        const records = this.storage.getCompletionRecords();
        let total = 0;
        
        Object.keys(records).forEach(dateStr => {
            total += records[dateStr].length;
        });
        
        return total;
    }

    // Cleanup charts when page changes
    destroy() {
        Object.values(this.charts).forEach(chart => {
            if (chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
        this.charts = {};
    }
}

// Export for use in main app
window.AnalyticsManager = AnalyticsManager;