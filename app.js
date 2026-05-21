// AuraTrack - Application JavaScript

// --- CORE APP STATE ---
let state = {
  currentDate: "", // Selected date string: YYYY-MM-DD
  user: {
    username: "Aura User",
    streak: 3,
    targetCalories: 2000,
    targetProtein: 130,
    targetCarbs: 220,
    targetFats: 65,
    targetWater: 2500,
    bmrSettings: {
      gender: "male",
      age: 25,
      weight: 74.2,
      height: 178,
      activity: "1.375",
      goal: "0"
    }
  },
  routines: [], 
  dailyLogs: {} 
};

let currentSessionEmail = null;

// --- DEFAULT FOOD CATALOG FOR QUICK LOGGING ---
const QUICK_FOOD_CATALOG = [
  { name: "Oatmeal with Honey", calories: 220, protein: 7, carbs: 42, fats: 3 },
  { name: "Scrambled Eggs (3x)", calories: 230, protein: 18, carbs: 2, fats: 16 },
  { name: "Greek Yogurt (150g)", calories: 120, protein: 15, carbs: 6, fats: 2 },
  { name: "Grilled Chicken Breast", calories: 165, protein: 31, carbs: 0, fats: 3.6 },
  { name: "Brown Rice (150g)", calories: 170, protein: 4, carbs: 36, fats: 1.5 },
  { name: "Whey Protein Shake", calories: 140, protein: 25, carbs: 3, fats: 2 },
  { name: "Apple with Peanut Butter", calories: 190, protein: 5, carbs: 22, fats: 10 },
  { name: "Baked Salmon (150g)", calories: 280, protein: 33, carbs: 0, fats: 15 },
  { name: "Mixed Garden Salad", calories: 90, protein: 2, carbs: 10, fats: 5 },
  { name: "Almonds (30g)", calories: 170, protein: 6, carbs: 6, fats: 15 }
];

// --- INITIAL SEED DATA FOR DEMO ---
function seedDatabaseIfEmpty() {
  let users = {};
  const data = localStorage.getItem("auratrack_users");
  if (data) {
    try {
      users = JSON.parse(data);
    } catch (e) {}
  }

  if (!users["demo@auratrack.com"]) {
    users["demo@auratrack.com"] = {
      name: "Aura Demo",
      email: "demo@auratrack.com",
      password: "123456",
      state: getSeededStateForUser("Aura Demo")
    };
    localStorage.setItem("auratrack_users", JSON.stringify(users));
  }
}

// --- DATABASE HELPERS ---
function saveToLocalStorage() {
  if (!currentSessionEmail) return;
  
  let users = {};
  const usersData = localStorage.getItem("auratrack_users");
  if (usersData) {
    try {
      users = JSON.parse(usersData);
    } catch (e) {
      console.error("Error parsing users on save", e);
    }
  }
  
  if (users[currentSessionEmail]) {
    users[currentSessionEmail].state = state;
    localStorage.setItem("auratrack_users", JSON.stringify(users));
  }
}

function loadFromLocalStorage() {
  const sessionEmail = localStorage.getItem("auratrack_session");
  if (!sessionEmail) return false;
  
  let users = {};
  const usersData = localStorage.getItem("auratrack_users");
  if (usersData) {
    try {
      users = JSON.parse(usersData);
    } catch (e) {
      console.error("Error parsing users on load", e);
      return false;
    }
  }
  
  if (users[sessionEmail]) {
    currentSessionEmail = sessionEmail;
    state = users[sessionEmail].state;
    state.currentDate = state.currentDate || getTodayDateString();
    return true;
  }
  return false;
}

function getLogForDate(dateStr) {
  if (!state.dailyLogs[dateStr]) {
    state.dailyLogs[dateStr] = {
      foods: [],
      exercises: [],
      waterIntake: 0,
      weight: getLatestWeightBefore(dateStr)
    };
  }
  return state.dailyLogs[dateStr];
}

function getLatestWeightBefore(dateStr) {
  // Sort dates descending
  const dates = Object.keys(state.dailyLogs).sort().reverse();
  const priorDate = dates.find(d => d < dateStr && state.dailyLogs[d].weight);
  if (priorDate) return state.dailyLogs[priorDate].weight;
  return state.user.bmrSettings.weight; // fallback
}

// --- DATE UTIL FUNCTIONS ---
function getTodayDateString() {
  const localDate = new Date();
  const yyyy = localDate.getFullYear();
  const mm = String(localDate.getMonth() + 1).padStart(2, '0');
  const dd = String(localDate.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getFormattedDateLabel(dateStr) {
  const today = getTodayDateString();
  if (dateStr === today) return "Today";
  
  const yesterday = getDateOffsetString(today, -1);
  if (dateStr === yesterday) return "Yesterday";
  
  const tomorrow = getDateOffsetString(today, 1);
  if (dateStr === tomorrow) return "Tomorrow";
  
  // Format as "Thu, May 21"
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function getDateOffsetString(dateStr, offsetDays) {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + offsetDays);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// --- DOM ELEMENTS REFERENCE ---
const DOM = {
  // Navigation Tabs
  tabButtons: document.querySelectorAll("[data-tab]"),
  tabPanes: document.querySelectorAll(".tab-pane"),
  viewTitle: document.getElementById("view-title"),
  viewSubtitle: document.getElementById("view-subtitle"),
  
  // Date navigator
  prevDateBtn: document.getElementById("prev-date-btn"),
  nextDateBtn: document.getElementById("next-date-btn"),
  currentDateLabel: document.getElementById("current-date-label"),
  datePickerInput: document.getElementById("date-picker-input"),
  
  // Sidebar User Info
  userNameDisplay: document.getElementById("user-display-name"),
  userStreakDisplay: document.getElementById("user-display-streak"),

  // Dashboard View
  dashNetCalories: document.getElementById("dash-net-calories"),
  dashTargetCalories: document.getElementById("dash-target-calories"),
  dashConsumedCalories: document.getElementById("dash-consumed-calories"),
  dashBurnedCalories: document.getElementById("dash-burned-calories"),
  dashRemainingCalories: document.getElementById("dash-remaining-calories"),
  dashCalorieProgressRing: document.getElementById("calorie-progress-ring"),
  
  dashWaterTotal: document.getElementById("dash-water-total"),
  dashWaterLevelFill: document.getElementById("water-level-fill"),
  dashWaterPercentage: document.getElementById("water-percentage"),
  dashWaterButtons: document.querySelectorAll("[data-water]"),
  dashResetWaterBtn: document.getElementById("reset-water-btn"),
  
  dashProteinCurrent: document.getElementById("dash-protein-current"),
  dashProteinGoal: document.getElementById("dash-protein-goal"),
  dashCarbsCurrent: document.getElementById("dash-carbs-current"),
  dashCarbsGoal: document.getElementById("dash-carbs-goal"),
  dashFatsCurrent: document.getElementById("dash-fats-current"),
  dashFatsGoal: document.getElementById("dash-fats-goal"),
  macroProteinFill: document.getElementById("macro-protein-fill"),
  macroCarbsFill: document.getElementById("macro-carbs-fill"),
  macroFatsFill: document.getElementById("macro-fats-fill"),
  
  dashRoutineSummary: document.getElementById("dash-routine-summary"),
  dashRoutineProgressBar: document.getElementById("dash-routine-progress-bar"),
  dashRoutineChecklist: document.getElementById("dash-routine-checklist"),
  dashGoToRoutinesBtn: document.getElementById("dash-go-to-routines-btn"),
  dashQuickLogFoodBtn: document.getElementById("dash-quick-log-food-btn"),
  dashQuickExerciseBtn: document.getElementById("dash-quick-exercise-btn"),
  dashStreakCount: document.getElementById("dash-streak-count"),
  dashStreakMessage: document.getElementById("dash-streak-message"),

  // Routines View
  routineCreatorForm: document.getElementById("routine-creator-form"),
  routineViewDateLabel: document.getElementById("routine-view-date-label"),
  routineCompletionPercentage: document.getElementById("routine-completion-percentage"),
  routineCompletionRatio: document.getElementById("routine-completion-ratio"),
  routineTabProgressBar: document.getElementById("routine-tab-progress-bar"),
  routinesList: document.getElementById("routines-list"),
  routineFilterContainer: document.getElementById("routine-filter-container"),

  // Calorie Log View
  calTargetDisplay: document.getElementById("cal-target-display"),
  calConsumedDisplay: document.getElementById("cal-consumed-display"),
  calBurnedDisplay: document.getElementById("cal-burned-display"),
  calNetDisplay: document.getElementById("cal-net-display"),
  quickFoodCatalogContainer: document.getElementById("quick-food-catalog-container"),
  quickAddTargetMeal: document.getElementById("quick-add-target-meal"),
  addExerciseBtn: document.getElementById("add-exercise-btn"),
  exerciseLogList: document.getElementById("exercise-log-list"),
  exerciseCaloriesSum: document.getElementById("exercise-calories-sum"),
  macroDetailP: document.getElementById("macro-detail-p"),
  macroDetailC: document.getElementById("macro-detail-c"),
  macroDetailF: document.getElementById("macro-detail-f"),

  // Analytics View
  latestWeightDisplay: document.getElementById("latest-weight-display"),
  weightLogForm: document.getElementById("weight-log-form"),
  logWeightValue: document.getElementById("log-weight-value"),

  // Settings View
  settingsGoalsForm: document.getElementById("settings-goals-form"),
  settingsTargetCalories: document.getElementById("settings-target-calories"),
  settingsTargetProtein: document.getElementById("settings-target-protein"),
  settingsTargetCarbs: document.getElementById("settings-target-carbs"),
  settingsTargetFats: document.getElementById("settings-target-fats"),
  settingsTargetWater: document.getElementById("settings-target-water"),
  
  settingsBmrForm: document.getElementById("settings-bmr-form"),
  bmrGender: document.getElementById("bmr-gender"),
  bmrAge: document.getElementById("bmr-age"),
  bmrWeight: document.getElementById("bmr-weight"),
  bmrHeight: document.getElementById("bmr-height"),
  bmrActivity: document.getElementById("bmr-activity"),
  bmrGoal: document.getElementById("bmr-goal"),
  bmrResults: document.getElementById("bmr-results"),
  bmrValCalculated: document.getElementById("bmr-val-calculated"),
  tdeeValCalculated: document.getElementById("tdee-val-calculated"),
  suggestedIntakeCalculated: document.getElementById("suggested-intake-calculated"),
  applyBmrSuggestionBtn: document.getElementById("apply-bmr-suggestion-btn"),
  
  profileUsername: document.getElementById("profile-username"),
  exportDataBtn: document.getElementById("export-data-btn"),
  importDataTriggerBtn: document.getElementById("import-data-trigger-btn"),
  importDataFile: document.getElementById("import-data-file"),
  clearAllDataBtn: document.getElementById("clear-all-data-btn"),

  // Modals
  foodModal: document.getElementById("food-modal"),
  closeFoodModalBtn: document.getElementById("close-food-modal-btn"),
  cancelFoodModalBtn: document.getElementById("cancel-food-modal-btn"),
  foodLogForm: document.getElementById("food-log-form"),
  foodLogMealType: document.getElementById("food-log-meal-type"),
  foodModalTitle: document.getElementById("food-modal-title"),
  
  exerciseModal: document.getElementById("exercise-modal"),
  closeExerciseModalBtn: document.getElementById("close-exercise-modal-btn"),
  cancelExerciseModalBtn: document.getElementById("cancel-exercise-modal-btn"),
  exerciseLogForm: document.getElementById("exercise-log-form"),
  quickExTagsContainer: document.querySelector(".quick-exercise-tags")
};

// --- CHART INSTANCES ---
let charts = {
  macroPie: null,
  weeklyCalories: null,
  weeklyRoutines: null,
  weightTrend: null
};

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  initDatabaseAndSession();
  
  initNavigation();
  initDateNavigator();
  initWaterTracker();
  initRoutinesModule();
  initCaloriesModule();
  initAnalyticsModule();
  initSettingsModule();
  initModals();
  
  initMotionSensors();
  initDesktopSimulation();
  
  // Refresh layout icons
  lucide.createIcons();
});

// --- UPDATE HEADER & DATE GLOBALS ---
function updateGlobalUIElements() {
  // Update Username and Streak
  DOM.userNameDisplay.textContent = state.user.username;
  DOM.userStreakDisplay.textContent = `Streak: ${state.user.streak} days`;
  
  // Header Date Label
  DOM.currentDateLabel.textContent = getFormattedDateLabel(state.currentDate);
  DOM.datePickerInput.value = state.currentDate;
}

// --- TAB NAVIGATION ---
let activeTab = "dashboard";

function initNavigation() {
  const switchTab = (tabId) => {
    activeTab = tabId;
    
    // Update active nav buttons
    DOM.tabButtons.forEach(btn => {
      if (btn.getAttribute("data-tab") === tabId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Update active panes
    DOM.tabPanes.forEach(pane => {
      if (pane.id === `tab-${tabId}`) {
        pane.classList.add("active");
      } else {
        pane.classList.remove("active");
      }
    });

    // Update headers
    switch (tabId) {
      case "dashboard":
        DOM.viewTitle.textContent = "Aura Dashboard";
        DOM.viewSubtitle.textContent = "Summary of your daily routine and nutrition.";
        break;
      case "routines":
        DOM.viewTitle.textContent = "Daily Routine Planner";
        DOM.viewSubtitle.textContent = "Manage your habits, set recurrence, and build consistency.";
        break;
      case "calories":
        DOM.viewTitle.textContent = "Nutrition & Active Log";
        DOM.viewSubtitle.textContent = "Log meals, calculate macro intakes, and record calories burned.";
        break;
      case "analytics":
        DOM.viewTitle.textContent = "Insights & Trends";
        DOM.viewSubtitle.textContent = "Track weight progress, routine execution rates, and caloric flows.";
        break;
      case "settings":
        DOM.viewTitle.textContent = "Aura settings";
        DOM.viewSubtitle.textContent = "Personalize profiles, calibrate BMRs, and manage data caches.";
        break;
    }

    renderCurrentTab();
  };

  DOM.tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      switchTab(btn.getAttribute("data-tab"));
    });
  });

  DOM.dashGoToRoutinesBtn.addEventListener("click", () => switchTab("routines"));
}

// Render the active tab view contents
function renderCurrentTab() {
  updateGlobalUIElements();
  lucide.createIcons();
  
  switch (activeTab) {
    case "dashboard":
      renderDashboardTab();
      break;
    case "routines":
      renderRoutinesTab();
      break;
    case "calories":
      renderCaloriesTab();
      break;
    case "analytics":
      renderAnalyticsTab();
      break;
    case "settings":
      renderSettingsTab();
      break;
  }
}

// --- DATE NAVIGATION ---
function initDateNavigator() {
  DOM.prevDateBtn.addEventListener("click", () => {
    state.currentDate = getDateOffsetString(state.currentDate, -1);
    renderCurrentTab();
  });
  
  DOM.nextDateBtn.addEventListener("click", () => {
    state.currentDate = getDateOffsetString(state.currentDate, 1);
    renderCurrentTab();
  });

  DOM.datePickerInput.addEventListener("change", (e) => {
    if (e.target.value) {
      state.currentDate = e.target.value;
      renderCurrentTab();
    }
  });
}

// --- MODULE: DASHBOARD TAB ---
function renderDashboardTab() {
  const log = getLogForDate(state.currentDate);
  
  // 1. Calories ring widget
  const target = state.user.targetCalories;
  
  // Calculate consumed
  let consumed = 0;
  log.foods.forEach(f => {
    consumed += Math.round(f.calories * f.servings);
  });

  // Calculate burned
  let burned = 0;
  log.exercises.forEach(ex => {
    burned += ex.calories;
  });

  const net = consumed - burned;
  const remaining = target - net;

  DOM.dashNetCalories.textContent = net.toLocaleString();
  DOM.dashTargetCalories.textContent = `Goal: ${target.toLocaleString()} kcal`;
  DOM.dashConsumedCalories.textContent = `${consumed.toLocaleString()} kcal`;
  DOM.dashBurnedCalories.textContent = `${burned.toLocaleString()} kcal`;
  DOM.dashRemainingCalories.textContent = `${Math.max(0, remaining).toLocaleString()} kcal`;

  // Draw SVG Progress Ring
  const circle = DOM.dashCalorieProgressRing;
  const radius = circle.r.baseVal.value;
  const circumference = 2 * Math.PI * radius;
  
  let percentage = net / target;
  if (percentage < 0) percentage = 0;
  if (percentage > 1.2) percentage = 1.2; // Cap ring representation visually so it doesn't overlap completely
  
  const offset = circumference - (percentage * circumference);
  circle.style.strokeDasharray = `${circumference}`;
  circle.style.strokeDashoffset = `${offset}`;

  // Color progress ring depending on progress
  if (percentage > 1.0) {
    circle.style.stroke = "var(--color-danger)"; // Exceeded target
  } else {
    circle.style.stroke = "var(--color-orange)";
  }

  // 2. Hydration
  const waterTarget = state.user.targetWater;
  const waterCurrent = log.waterIntake;
  DOM.dashWaterTotal.textContent = `${waterCurrent} / ${waterTarget} ml`;
  
  let waterPercent = Math.round((waterCurrent / waterTarget) * 100);
  if (waterPercent > 100) waterPercent = 100;
  
  DOM.dashWaterLevelFill.style.height = `${waterPercent}%`;
  DOM.dashWaterPercentage.textContent = `${waterPercent}%`;

  // 3. Macros Progress Bars
  let proteinTotal = 0;
  let carbsTotal = 0;
  let fatsTotal = 0;
  
  log.foods.forEach(f => {
    proteinTotal += (f.protein || 0) * f.servings;
    carbsTotal += (f.carbs || 0) * f.servings;
    fatsTotal += (f.fats || 0) * f.servings;
  });

  proteinTotal = Math.round(proteinTotal);
  carbsTotal = Math.round(carbsTotal);
  fatsTotal = Math.round(fatsTotal);

  DOM.dashProteinCurrent.textContent = `${proteinTotal}g`;
  DOM.dashProteinGoal.textContent = `${state.user.targetProtein}g`;
  DOM.dashCarbsCurrent.textContent = `${carbsTotal}g`;
  DOM.dashCarbsGoal.textContent = `${state.user.targetCarbs}g`;
  DOM.dashFatsCurrent.textContent = `${fatsTotal}g`;
  DOM.dashFatsGoal.textContent = `${state.user.targetFats}g`;

  const pPercent = Math.min(100, Math.round((proteinTotal / state.user.targetProtein) * 100)) || 0;
  const cPercent = Math.min(100, Math.round((carbsTotal / state.user.targetCarbs) * 100)) || 0;
  const fPercent = Math.min(100, Math.round((fatsTotal / state.user.targetFats) * 100)) || 0;

  DOM.macroProteinFill.style.width = `${pPercent}%`;
  DOM.macroCarbsFill.style.width = `${cPercent}%`;
  DOM.macroFatsFill.style.width = `${fPercent}%`;

  // 4. Daily Routine Checklist Preview
  renderDashboardRoutinesList();

  // 5. Streak display
  DOM.dashStreakCount.textContent = state.user.streak;
  if (state.user.streak > 0) {
    DOM.dashStreakMessage.innerHTML = `Awesome job! Keep checking off routines or logging calorie entries to preserve your **${state.user.streak}-day streak**!`;
  } else {
    DOM.dashStreakMessage.textContent = `Complete at least one habit or log food today to start a new streak!`;
  }
}

// Render the subset checklist on Dashboard
function renderDashboardRoutinesList() {
  const currentDayOfWeek = new Date(state.currentDate + "T00:00:00").getDay();
  const dayRoutines = state.routines.filter(r => r.recurrence.includes(currentDayOfWeek));
  const checklistElement = DOM.dashRoutineChecklist;
  checklistElement.innerHTML = "";

  if (dayRoutines.length === 0) {
    checklistElement.innerHTML = `<li class="empty-state">No routines scheduled for this day of the week.</li>`;
    DOM.dashRoutineSummary.textContent = "0 / 0 Completed";
    DOM.dashRoutineProgressBar.style.width = "0%";
    return;
  }

  let completedCount = 0;
  dayRoutines.forEach(r => {
    const isCompleted = r.history[state.currentDate] === true;
    if (isCompleted) completedCount++;

    const li = document.createElement("li");
    li.className = `routine-mini-item ${isCompleted ? 'completed' : ''}`;
    
    li.innerHTML = `
      <div class="routine-mini-left" data-id="${r.id}">
        <div class="routine-mini-checkbox">
          <i data-lucide="check"></i>
        </div>
        <div class="routine-mini-name">${r.name}</div>
      </div>
      <div class="routine-mini-tag tag-${r.category || 'health'}">${r.category || 'health'}</div>
    `;

    // Click handler to toggle status from dashboard!
    li.querySelector(".routine-mini-left").addEventListener("click", () => {
      toggleRoutineStatus(r.id);
    });

    checklistElement.appendChild(li);
  });

  DOM.dashRoutineSummary.textContent = `${completedCount} / ${dayRoutines.length} Completed`;
  const compPercent = Math.round((completedCount / dayRoutines.length) * 100);
  DOM.dashRoutineProgressBar.style.width = `${compPercent}%`;
  lucide.createIcons();
}

// --- WATER LOG ENGINE ---
function initWaterTracker() {
  DOM.dashWaterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const mlToAdd = parseInt(btn.getAttribute("data-water"));
      const log = getLogForDate(state.currentDate);
      log.waterIntake = (log.waterIntake || 0) + mlToAdd;
      
      // Sound synthesis
      SoundEffects.playWater();
      
      saveToLocalStorage();
      updateStreak();
      renderDashboardTab();
    });
  });

  DOM.dashResetWaterBtn.addEventListener("click", () => {
    if (confirm("Reset water logs for today?")) {
      const log = getLogForDate(state.currentDate);
      log.waterIntake = 0;
      saveToLocalStorage();
      renderDashboardTab();
    }
  });
}

// --- MODULE: ROUTINES TAB ---
let activeRoutineFilter = "all";

function initRoutinesModule() {
  // Creator form handler
  DOM.routineCreatorForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const name = document.getElementById("routine-name").value.trim();
    const time = document.getElementById("routine-time").value || "";
    const category = document.getElementById("routine-category").value;
    
    // Collect checkboxes
    const dayCheckboxes = document.querySelectorAll('input[name="recurrence-days"]:checked');
    const recurrence = Array.from(dayCheckboxes).map(cb => parseInt(cb.value));

    if (recurrence.length === 0) {
      alert("Please select at least one recurrence day of the week.");
      return;
    }

    const newHabit = {
      id: "r_" + Date.now(),
      name,
      time,
      category,
      recurrence,
      streak: 0,
      history: {}
    };

    state.routines.push(newHabit);
    saveToLocalStorage();
    
    // Clear form
    document.getElementById("routine-name").value = "";
    document.getElementById("routine-time").value = "";
    
    renderRoutinesTab();
  });

  // Category filter handlers
  DOM.routineFilterContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    
    // Update active visual
    DOM.routineFilterContainer.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");

    activeRoutineFilter = btn.getAttribute("data-filter");
    renderRoutinesTab();
  });
}

function renderRoutinesTab() {
  DOM.routineViewDateLabel.textContent = getFormattedDateLabel(state.currentDate);
  const currentDayOfWeek = new Date(state.currentDate + "T00:00:00").getDay();
  
  // Filter by recurrence day
  let dayRoutines = state.routines.filter(r => r.recurrence.includes(currentDayOfWeek));

  // Filter by active category filter pill
  if (activeRoutineFilter !== "all") {
    dayRoutines = dayRoutines.filter(r => r.category === activeRoutineFilter);
  }

  const listContainer = DOM.routinesList;
  listContainer.innerHTML = "";

  if (dayRoutines.length === 0) {
    listContainer.innerHTML = `
      <div class="empty-state text-center text-secondary py-5">
        <i data-lucide="check-square" style="width: 48px; height: 48px; color: var(--text-muted); stroke-width: 1.5; margin-bottom: 12px;"></i>
        <p>No habits scheduled for today under this category.</p>
        <p class="text-xs text-muted">Create a new habit on the sidebar or change the filters!</p>
      </div>
    `;
    DOM.routineCompletionPercentage.textContent = "0% Completed";
    DOM.routineCompletionRatio.textContent = "0/0 Habits";
    DOM.routineTabProgressBar.style.width = "0%";
    lucide.createIcons();
    return;
  }

  // Calculate percentage
  let completedCount = 0;
  let totalScheduled = dayRoutines.length;
  
  // Render list
  dayRoutines.forEach(r => {
    const isCompleted = r.history[state.currentDate] === true;
    if (isCompleted) completedCount++;

    const itemDiv = document.createElement("div");
    itemDiv.className = `routine-item ${isCompleted ? 'completed' : ''}`;
    
    // Render time details if present
    const timeDisplay = r.time ? `<span class="routine-time-badge"><i data-lucide="clock" style="width:12px; height:12px;"></i> ${formatTimeDisplay(r.time)}</span>` : "";
    const streakDisplay = r.streak > 0 ? `<span class="routine-item-streak"><i data-lucide="flame"></i> ${r.streak} day streak</span>` : "";

    itemDiv.innerHTML = `
      <div class="routine-item-checkbox" data-id="${r.id}">
        <i data-lucide="check"></i>
      </div>
      <div class="routine-item-details">
        <div class="routine-item-name">${r.name}</div>
        <div class="routine-item-meta">
          <span class="routine-mini-tag tag-${r.category || 'health'}">${r.category || 'health'}</span>
          ${timeDisplay}
          ${streakDisplay}
        </div>
      </div>
      <button class="btn-delete-routine" data-id="${r.id}" title="Delete Habit">
        <i data-lucide="trash-2"></i>
      </button>
    `;

    // Toggle click handler
    itemDiv.querySelector(".routine-item-checkbox").addEventListener("click", () => {
      toggleRoutineStatus(r.id);
    });

    // Delete handler
    itemDiv.querySelector(".btn-delete-routine").addEventListener("click", () => {
      deleteRoutine(r.id);
    });

    listContainer.appendChild(itemDiv);
  });

  // Calculate numbers
  const pct = Math.round((completedCount / totalScheduled) * 100);
  DOM.routineCompletionPercentage.textContent = `${pct}% Completed`;
  DOM.routineCompletionRatio.textContent = `${completedCount} / ${totalScheduled} Habits`;
  DOM.routineTabProgressBar.style.width = `${pct}%`;

  lucide.createIcons();
}

function formatTimeDisplay(time24) {
  const parts = time24.split(":");
  let hours = parseInt(parts[0]);
  const mins = parts[1];
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 hour should be 12
  return `${hours}:${mins} ${ampm}`;
}

function toggleRoutineStatus(id) {
  const habit = state.routines.find(r => r.id === id);
  if (!habit) return;

  const currentStatus = habit.history[state.currentDate] === true;
  habit.history[state.currentDate] = !currentStatus;

  // Recalculate streak for this specific habit
  recalculateHabitStreak(habit);

  if (!currentStatus) {
    SoundEffects.playComplete();
  }

  saveToLocalStorage();
  updateStreak();
  renderCurrentTab();
}

function recalculateHabitStreak(habit) {
  let streak = 0;
  let checkDate = getTodayDateString();
  
  // If today is logged, we start counting. Else we check yesterday.
  const todayChecked = habit.history[checkDate] === true;
  const yesterdayDate = getDateOffsetString(checkDate, -1);
  const yesterdayChecked = habit.history[yesterdayDate] === true;

  if (!todayChecked && !yesterdayChecked) {
    habit.streak = 0;
    return;
  }

  // Start with checkDate
  let dateToCheck = todayChecked ? checkDate : yesterdayDate;
  while (true) {
    const scheduledDays = habit.recurrence;
    const dateObj = new Date(dateToCheck + "T00:00:00");
    const dayOfWeek = dateObj.getDay();

    if (scheduledDays.includes(dayOfWeek)) {
      if (habit.history[dateToCheck] === true) {
        streak++;
      } else {
        // Streak broken
        break;
      }
    }
    
    // Check previous day
    dateToCheck = getDateOffsetString(dateToCheck, -1);
    
    // Safety break for over-indexing
    if (streak > 365) break;
  }
  
  habit.streak = streak;
}

function deleteRoutine(id) {
  if (confirm("Are you sure you want to delete this habit? All history logs for it will be lost.")) {
    state.routines = state.routines.filter(r => r.id !== id);
    saveToLocalStorage();
    renderCurrentTab();
  }
}

// --- MODULE: CALORIE LOG TAB ---
function initCaloriesModule() {
  // Render quick logs food catalog
  renderQuickFoodCatalog();

  // Log exercise modal opener
  DOM.addExerciseBtn.addEventListener("click", () => {
    openExerciseModal();
  });
  DOM.dashQuickExerciseBtn.addEventListener("click", () => {
    openExerciseModal();
  });

  // Modal forms
  DOM.foodLogForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("food-item-name").value.trim();
    const calories = parseInt(document.getElementById("food-item-calories").value);
    const servings = parseFloat(document.getElementById("food-item-servings").value);
    const protein = parseInt(document.getElementById("food-item-protein").value) || 0;
    const carbs = parseInt(document.getElementById("food-item-carbs").value) || 0;
    const fats = parseInt(document.getElementById("food-item-fats").value) || 0;
    const mealType = DOM.foodLogMealType.value;

    const log = getLogForDate(state.currentDate);
    
    const newFood = {
      id: "f_" + Date.now(),
      name,
      calories,
      protein,
      carbs,
      fats,
      servings,
      mealType
    };

    log.foods.push(newFood);
    saveToLocalStorage();
    updateStreak();
    
    closeModal(DOM.foodModal);
    renderCurrentTab();
  });

  DOM.exerciseLogForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("exercise-name").value.trim();
    const duration = parseInt(document.getElementById("exercise-duration").value);
    const calories = parseInt(document.getElementById("exercise-calories").value);

    const log = getLogForDate(state.currentDate);
    const newEx = {
      id: "ex_" + Date.now(),
      name,
      duration,
      calories
    };

    log.exercises.push(newEx);
    saveToLocalStorage();
    updateStreak();

    closeModal(DOM.exerciseModal);
    renderCurrentTab();
  });

  // Quick exercise tags event delegation
  DOM.quickExTagsContainer.addEventListener("click", (e) => {
    const tag = e.target.closest("button");
    if (!tag) return;

    document.getElementById("exercise-name").value = tag.getAttribute("data-ex-name");
    document.getElementById("exercise-duration").value = tag.getAttribute("data-ex-dur");
    document.getElementById("exercise-calories").value = tag.getAttribute("data-ex-cal");
  });
}

function renderQuickFoodCatalog() {
  const container = DOM.quickFoodCatalogContainer;
  container.innerHTML = "";

  QUICK_FOOD_CATALOG.forEach(food => {
    const button = document.createElement("button");
    button.className = "quick-food-btn";
    
    button.innerHTML = `
      <span class="quick-food-name">${food.name}</span>
      <span class="quick-food-cals">${food.calories} kcal</span>
      <span class="quick-food-macros">P:${food.protein}g C:${food.carbs}g F:${food.fats}g</span>
    `;

    button.addEventListener("click", () => {
      const selectedMeal = DOM.quickAddTargetMeal.value;
      const log = getLogForDate(state.currentDate);
      
      const newFood = {
        id: "f_quick_" + Date.now() + Math.random().toString(36).substr(2, 4),
        name: food.name,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats,
        servings: 1,
        mealType: selectedMeal
      };

      log.foods.push(newFood);
      saveToLocalStorage();
      updateStreak();
      renderCurrentTab();
    });

    container.appendChild(button);
  });
}

function renderCaloriesTab() {
  const log = getLogForDate(state.currentDate);
  const target = state.user.targetCalories;

  // 1. Calculate calorie flows
  let consumedSum = 0;
  let breakfastSum = 0;
  let lunchSum = 0;
  let dinnerSum = 0;
  let snacksSum = 0;

  let proteinSum = 0;
  let carbsSum = 0;
  let fatsSum = 0;

  // Group food logs in DOM
  const breakfastList = document.getElementById("breakfast-food-list");
  const lunchList = document.getElementById("lunch-food-list");
  const dinnerList = document.getElementById("dinner-food-list");
  const snacksList = document.getElementById("snacks-food-list");

  breakfastList.innerHTML = "";
  lunchList.innerHTML = "";
  dinnerList.innerHTML = "";
  snacksList.innerHTML = "";

  log.foods.forEach(f => {
    const entryCals = Math.round(f.calories * f.servings);
    consumedSum += entryCals;
    proteinSum += (f.protein || 0) * f.servings;
    carbsSum += (f.carbs || 0) * f.servings;
    fatsSum += (f.fats || 0) * f.servings;

    const li = document.createElement("li");
    li.className = "food-log-item";
    li.innerHTML = `
      <div class="food-item-info">
        <span class="food-name-display">${f.name}</span>
        <span class="food-macro-display">Servings: ${f.servings}x | P: ${Math.round(f.protein * f.servings)}g C: ${Math.round(f.carbs * f.servings)}g F: ${Math.round(f.fats * f.servings)}g</span>
      </div>
      <div class="food-calories-right">
        <span class="food-cals">${entryCals} kcal</span>
        <button class="btn-remove-log" data-id="${f.id}" data-type="food"><i data-lucide="trash-2"></i></button>
      </div>
    `;

    // Click handler to remove log
    li.querySelector(".btn-remove-log").addEventListener("click", () => {
      removeFoodLog(f.id);
    });

    if (f.mealType === "breakfast") {
      breakfastSum += entryCals;
      breakfastList.appendChild(li);
    } else if (f.mealType === "lunch") {
      lunchSum += entryCals;
      lunchList.appendChild(li);
    } else if (f.mealType === "dinner") {
      dinnerSum += entryCals;
      dinnerList.appendChild(li);
    } else {
      snacksSum += entryCals;
      snacksList.appendChild(li);
    }
  });

  // Calculate Exercise Burn
  let burnedSum = 0;
  const exerciseList = DOM.exerciseLogList;
  exerciseList.innerHTML = "";

  log.exercises.forEach(ex => {
    burnedSum += ex.calories;
    
    const li = document.createElement("li");
    li.className = "exercise-log-item";
    li.innerHTML = `
      <div class="exercise-item-info">
        <span class="exercise-name-display">${ex.name}</span>
        <span class="exercise-dur-display">${ex.duration} mins of active exercise</span>
      </div>
      <div class="exercise-calories-right">
        <span class="exercise-cals text-orange">-${ex.calories} kcal</span>
        <button class="btn-remove-log" data-id="${ex.id}" data-type="exercise"><i data-lucide="trash-2"></i></button>
      </div>
    `;

    li.querySelector(".btn-remove-log").addEventListener("click", () => {
      removeExerciseLog(ex.id);
    });

    exerciseList.appendChild(li);
  });

  // Update sums in Headers
  document.getElementById("breakfast-calories-sum").textContent = `${breakfastSum} kcal`;
  document.getElementById("lunch-calories-sum").textContent = `${lunchSum} kcal`;
  document.getElementById("dinner-calories-sum").textContent = `${dinnerSum} kcal`;
  document.getElementById("snacks-calories-sum").textContent = `${snacksSum} kcal`;
  DOM.exerciseCaloriesSum.textContent = `${burnedSum} kcal burned`;

  // Update Banner Calorie Indicators
  const netCals = consumedSum - burnedSum;
  DOM.calTargetDisplay.textContent = `${target.toLocaleString()} kcal`;
  DOM.calConsumedDisplay.textContent = `${consumedSum.toLocaleString()} kcal`;
  DOM.calBurnedDisplay.textContent = `${burnedSum.toLocaleString()} kcal`;
  DOM.calNetDisplay.textContent = `${netCals.toLocaleString()} kcal`;

  // Dynamic colors for Net Calories
  if (netCals > target) {
    DOM.calNetDisplay.className = "banner-value text-danger";
  } else {
    DOM.calNetDisplay.className = "banner-value text-emerald";
  }

  // Update macro indicators
  DOM.macroDetailP.textContent = `${Math.round(proteinSum)}g`;
  DOM.macroDetailC.textContent = `${Math.round(carbsSum)}g`;
  DOM.macroDetailF.textContent = `${Math.round(fatsSum)}g`;

  // Render macro Pie/Donut Chart using Chart.js
  renderMacroPieChart(proteinSum, carbsSum, fatsSum);

  // Setup Meal Add Button triggers
  document.querySelectorAll(".add-meal-btn").forEach(btn => {
    btn.onclick = () => {
      const type = btn.getAttribute("data-meal-type");
      openFoodModal(type);
    };
  });

  DOM.dashQuickLogFoodBtn.onclick = () => {
    openFoodModal("breakfast");
  };

  lucide.createIcons();
}

function removeFoodLog(id) {
  const log = getLogForDate(state.currentDate);
  log.foods = log.foods.filter(f => f.id !== id);
  saveToLocalStorage();
  renderCurrentTab();
}

function removeExerciseLog(id) {
  const log = getLogForDate(state.currentDate);
  log.exercises = log.exercises.filter(ex => ex.id !== id);
  saveToLocalStorage();
  renderCurrentTab();
}

// Draw/Update Macro Pie Chart using Chart.js
function renderMacroPieChart(p, c, f) {
  const ctx = document.getElementById("macro-pie-chart").getContext("2d");
  
  const hasData = (p + c + f) > 0;
  const chartData = hasData ? [p*4, c*4, f*9] : [1, 1, 1]; // Calorie weighting: 4kcal/g protein/carb, 9kcal/g fat
  const chartColors = hasData 
    ? ["rgba(236, 72, 153, 0.8)", "rgba(14, 165, 233, 0.8)", "rgba(234, 179, 8, 0.8)"] 
    : ["rgba(255, 255, 255, 0.05)", "rgba(255, 255, 255, 0.05)", "rgba(255, 255, 255, 0.05)"];
  
  if (charts.macroPie) {
    charts.macroPie.data.datasets[0].data = chartData;
    charts.macroPie.data.datasets[0].backgroundColor = chartColors;
    charts.macroPie.update();
  } else {
    charts.macroPie = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: ["Protein (kcal)", "Carbs (kcal)", "Fats (kcal)"],
        datasets: [{
          data: chartData,
          backgroundColor: chartColors,
          borderWidth: 1,
          borderColor: "rgba(255, 255, 255, 0.1)"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            enabled: hasData,
            callbacks: {
              label: function(context) {
                const label = context.label || '';
                const val = context.raw || 0;
                return ` ${label}: ${val} kcal`;
              }
            }
          }
        },
        cutout: "70%"
      }
    });
  }
}

// --- MODULE: ANALYTICS TAB ---
function initAnalyticsModule() {
  DOM.weightLogForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const weight = parseFloat(DOM.logWeightValue.value);
    
    const log = getLogForDate(state.currentDate);
    log.weight = weight;
    
    // Also save in BMR settings profile as current weight
    state.user.bmrSettings.weight = weight;
    
    saveToLocalStorage();
    DOM.logWeightValue.value = "";
    
    renderAnalyticsTab();
  });
}

function renderAnalyticsTab() {
  const log = getLogForDate(state.currentDate);
  
  // Weight indicator
  if (log.weight) {
    DOM.latestWeightDisplay.textContent = `Logged Today: ${log.weight} kg`;
  } else {
    const fallback = getLatestWeightBefore(state.currentDate);
    DOM.latestWeightDisplay.textContent = `Latest: ${fallback ? fallback + ' kg' : '--'}`;
  }

  // Get last 7 days keys
  const weeklyLabels = [];
  const weeklyConsumed = [];
  const weeklyBurned = [];
  const weeklyRoutinesCompletion = [];
  const weightTrendLabels = [];
  const weightTrendValues = [];

  for (let i = 6; i >= 0; i--) {
    const dStr = getDateOffsetString(state.currentDate, -i);
    const label = getFormattedDateLabel(dStr);
    
    weeklyLabels.push(label);

    const dayLog = state.dailyLogs[dStr] || { foods: [], exercises: [], waterIntake: 0 };
    
    // 1. Calories consumed vs burned
    let cons = 0;
    dayLog.foods.forEach(f => cons += Math.round(f.calories * f.servings));
    weeklyConsumed.push(cons);

    let burn = 0;
    dayLog.exercises.forEach(ex => burn += ex.calories);
    weeklyBurned.push(burn);

    // 2. Routine Completion Rate
    const dayOfWeek = new Date(dStr + "T00:00:00").getDay();
    const dailyRoutines = state.routines.filter(r => r.recurrence.includes(dayOfWeek));
    if (dailyRoutines.length > 0) {
      let done = 0;
      dailyRoutines.forEach(r => {
        if (r.history[dStr] === true) done++;
      });
      weeklyRoutinesCompletion.push(Math.round((done / dailyRoutines.length) * 100));
    } else {
      weeklyRoutinesCompletion.push(0);
    }
  }

  // Get all dates for Weight trend
  const sortedLogDates = Object.keys(state.dailyLogs).sort();
  sortedLogDates.forEach(dStr => {
    const dLog = state.dailyLogs[dStr];
    if (dLog.weight) {
      weightTrendLabels.push(getFormattedDateLabel(dStr));
      weightTrendValues.push(dLog.weight);
    }
  });

  // Render Charts
  renderCalorieWeeklyChart(weeklyLabels, weeklyConsumed, weeklyBurned);
  renderRoutineWeeklyChart(weeklyLabels, weeklyRoutinesCompletion);
  renderWeightTrendChart(weightTrendLabels, weightTrendValues);
}

// Weekly calories: bar vs line chart
function renderCalorieWeeklyChart(labels, consumed, burned) {
  const ctx = document.getElementById("chart-calories-weekly").getContext("2d");
  
  if (charts.weeklyCalories) {
    charts.weeklyCalories.data.labels = labels;
    charts.weeklyCalories.data.datasets[0].data = consumed;
    charts.weeklyCalories.data.datasets[1].data = burned;
    charts.weeklyCalories.update();
  } else {
    charts.weeklyCalories = new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Consumed",
            data: consumed,
            backgroundColor: "rgba(168, 85, 247, 0.6)",
            borderColor: "var(--color-purple)",
            borderWidth: 1,
            borderRadius: 4
          },
          {
            label: "Burned",
            data: burned,
            backgroundColor: "rgba(249, 115, 22, 0.6)",
            borderColor: "var(--color-orange)",
            borderWidth: 1,
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "var(--text-secondary)" } },
          y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "var(--text-secondary)" } }
        },
        plugins: {
          legend: { labels: { color: "var(--text-primary)" } }
        }
      }
    });
  }
}

// Weekly routine checklist rates
function renderRoutineWeeklyChart(labels, completions) {
  const ctx = document.getElementById("chart-routines-weekly").getContext("2d");
  
  if (charts.weeklyRoutines) {
    charts.weeklyRoutines.data.labels = labels;
    charts.weeklyRoutines.data.datasets[0].data = completions;
    charts.weeklyRoutines.update();
  } else {
    charts.weeklyRoutines = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [{
          label: "Completion %",
          data: completions,
          borderColor: "var(--color-green)",
          backgroundColor: "rgba(16, 185, 129, 0.1)",
          tension: 0.3,
          fill: true,
          borderWidth: 2,
          pointBackgroundColor: "var(--color-green)"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "var(--text-secondary)" } },
          y: { min: 0, max: 100, grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "var(--text-secondary)" } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}

// Weight progression trend line chart
function renderWeightTrendChart(labels, weights) {
  const ctx = document.getElementById("chart-weight-trend").getContext("2d");
  
  if (charts.weightTrend) {
    charts.weightTrend.data.labels = labels;
    charts.weightTrend.data.datasets[0].data = weights;
    charts.weightTrend.update();
  } else {
    charts.weightTrend = new Chart(ctx, {
      type: "line",
      data: {
        labels: labels,
        datasets: [{
          label: "Weight (kg)",
          data: weights,
          borderColor: "var(--color-blue)",
          backgroundColor: "rgba(14, 165, 233, 0.1)",
          tension: 0.2,
          fill: true,
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: "var(--color-blue)"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "var(--text-secondary)" } },
          y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "var(--text-secondary)" } }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }
}

// --- MODULE: SETTINGS TAB ---
function initSettingsModule() {
  // Goal Settings Form
  DOM.settingsGoalsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    state.user.targetCalories = parseInt(DOM.settingsTargetCalories.value);
    state.user.targetProtein = parseInt(DOM.settingsTargetProtein.value);
    state.user.targetCarbs = parseInt(DOM.settingsTargetCarbs.value);
    state.user.targetFats = parseInt(DOM.settingsTargetFats.value);
    state.user.targetWater = parseInt(DOM.settingsTargetWater.value);

    saveToLocalStorage();
    alert("Daily nutrition targets saved successfully.");
    renderCurrentTab();
  });

  // BMR & TDEE Calculator
  DOM.settingsBmrForm.addEventListener("submit", (e) => {
    e.preventDefault();
    
    const gender = DOM.bmrGender.value;
    const age = parseInt(DOM.bmrAge.value);
    const weight = parseFloat(DOM.bmrWeight.value);
    const height = parseFloat(DOM.bmrHeight.value);
    const activity = parseFloat(DOM.bmrActivity.value);
    const goalVal = parseInt(DOM.bmrGoal.value);

    // Calculate BMR using Harris-Benedict Formula
    let bmr = 0;
    if (gender === "male") {
      bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
    } else {
      bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
    }

    bmr = Math.round(bmr);
    const tdee = Math.round(bmr * activity);
    const suggestedCal = Math.round(tdee + goalVal);

    // Update state calculations cache
    state.user.bmrSettings = { gender, age, weight, height, activity: String(activity), goal: String(goalVal) };

    // Display values in results container
    DOM.bmrValCalculated.textContent = `${bmr.toLocaleString()} kcal`;
    DOM.tdeeValCalculated.textContent = `${tdee.toLocaleString()} kcal`;
    DOM.suggestedIntakeCalculated.textContent = `${suggestedCal.toLocaleString()} kcal`;
    
    DOM.bmrResults.classList.remove("hidden");
    
    // Save to local storage
    saveToLocalStorage();
  });

  // Apply BMR Suggestion trigger
  DOM.applyBmrSuggestionBtn.addEventListener("click", () => {
    const suggestedCal = parseInt(DOM.suggestedIntakeCalculated.textContent.replace(/,/g, ''));
    if (!suggestedCal) return;

    state.user.targetCalories = suggestedCal;
    
    // Suggest balanced macros: 30% Protein, 45% Carbs, 25% Fats
    const proteinCal = suggestedCal * 0.30;
    const carbsCal = suggestedCal * 0.45;
    const fatsCal = suggestedCal * 0.25;

    state.user.targetProtein = Math.round(proteinCal / 4);
    state.user.targetCarbs = Math.round(carbsCal / 4);
    state.user.targetFats = Math.round(fatsCal / 9);

    saveToLocalStorage();
    alert(`Applied intake targets!\n\nCalories: ${state.user.targetCalories} kcal\nProtein: ${state.user.targetProtein}g\nCarbs: ${state.user.targetCarbs}g\nFats: ${state.user.targetFats}g`);
    renderCurrentTab();
  });

  // Export Data trigger
  DOM.exportDataBtn.addEventListener("click", () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `auratrack_backup_${getTodayDateString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  });

  // Import Data triggers
  DOM.importDataTriggerBtn.addEventListener("click", () => {
    DOM.importDataFile.click();
  });

  DOM.importDataFile.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
      try {
        const importedState = JSON.parse(event.target.result);
        
        // Validation check
        if (importedState.user && importedState.routines && importedState.dailyLogs) {
          state = importedState;
          saveToLocalStorage();
          alert("AuraTrack data imported successfully!");
          renderCurrentTab();
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Failed to parse JSON file.");
      }
    };
    reader.readAsText(file);
  });

  // Clear data trigger
  DOM.clearAllDataBtn.addEventListener("click", () => {
    if (confirm("WARNING: Are you absolutely sure you want to reset AuraTrack? This will permanently delete all user accounts, routine streaks, weight charts, and logged calories from this device.")) {
      localStorage.removeItem("auratrack_users");
      localStorage.removeItem("auratrack_session");
      alert("AuraTrack reset complete. Reloading application...");
      window.location.reload();
    }
  });
}

function renderSettingsTab() {
  // Goals Targets input sync
  DOM.settingsTargetCalories.value = state.user.targetCalories;
  DOM.settingsTargetProtein.value = state.user.targetProtein;
  DOM.settingsTargetCarbs.value = state.user.targetCarbs;
  DOM.settingsTargetFats.value = state.user.targetFats;
  DOM.settingsTargetWater.value = state.user.targetWater;

  // BMR calculator input sync
  DOM.bmrGender.value = state.user.bmrSettings.gender;
  DOM.bmrAge.value = state.user.bmrSettings.age;
  DOM.bmrWeight.value = state.user.bmrSettings.weight;
  DOM.bmrHeight.value = state.user.bmrSettings.height;
  DOM.bmrActivity.value = state.user.bmrSettings.activity;
  DOM.bmrGoal.value = state.user.bmrSettings.goal;

  // Username
  DOM.profileUsername.value = state.user.username;
  DOM.profileUsername.onchange = (e) => {
    state.user.username = e.target.value.trim() || "Aura User";
    saveToLocalStorage();
    renderCurrentTab();
  };
}

// --- MODULE: STREAKS ENGINE ---
// Streak tracks overall daily interactions: logging food OR completing routines OR drinking water
function updateStreak() {
  const dates = Object.keys(state.dailyLogs).sort();
  const today = getTodayDateString();
  const yesterday = getDateOffsetString(today, -1);

  // If there are no daily logs, streak remains unchanged
  if (dates.length === 0) {
    state.user.streak = 0;
    saveToLocalStorage();
    return;
  }

  let streakCount = 0;
  let checkDate = today;

  // We determine if active today. If not, we start checking from yesterday.
  const todayActive = isDateActive(today);
  const yesterdayActive = isDateActive(yesterday);

  if (!todayActive && !yesterdayActive) {
    state.user.streak = 0;
    saveToLocalStorage();
    return;
  }

  checkDate = todayActive ? today : yesterday;
  while (true) {
    if (isDateActive(checkDate)) {
      streakCount++;
      checkDate = getDateOffsetString(checkDate, -1);
    } else {
      break;
    }
  }

  state.user.streak = streakCount;
  saveToLocalStorage();
}

// Check if a user did anything on a specific date (logged food, exercise, drank water, or did a routine)
function isDateActive(dateStr) {
  const log = state.dailyLogs[dateStr];
  
  // Did they log any food?
  if (log && log.foods && log.foods.length > 0) return true;

  // Did they log any exercise?
  if (log && log.exercises && log.exercises.length > 0) return true;

  // Did they track water (> 0 ml)?
  if (log && log.waterIntake > 0) return true;

  // Did they check off a routine?
  const dayOfWeek = new Date(dateStr + "T00:00:00").getDay();
  const scheduled = state.routines.filter(r => r.recurrence.includes(dayOfWeek));
  const doneRoutine = scheduled.some(r => r.history[dateStr] === true);
  if (doneRoutine) return true;

  return false;
}

// --- MODAL DIALOG CONTROLLERS ---
function initModals() {
  // Food modal close
  DOM.closeFoodModalBtn.onclick = () => closeModal(DOM.foodModal);
  DOM.cancelFoodModalBtn.onclick = () => closeModal(DOM.foodModal);
  
  // Exercise modal close
  DOM.closeExerciseModalBtn.onclick = () => closeModal(DOM.exerciseModal);
  DOM.cancelExerciseModalBtn.onclick = () => closeModal(DOM.exerciseModal);
  
  // Close modal when backdrop clicked
  window.onclick = function(event) {
    if (event.target === DOM.foodModal) closeModal(DOM.foodModal);
    if (event.target === DOM.exerciseModal) closeModal(DOM.exerciseModal);
  };
}

function openFoodModal(mealType) {
  DOM.foodLogMealType.value = mealType;
  DOM.foodModalTitle.textContent = `Log ${mealType.charAt(0).toUpperCase() + mealType.slice(1)} Item`;
  
  // Clean inputs
  document.getElementById("food-item-name").value = "";
  document.getElementById("food-item-calories").value = "";
  document.getElementById("food-item-servings").value = "1";
  document.getElementById("food-item-protein").value = "";
  document.getElementById("food-item-carbs").value = "";
  document.getElementById("food-item-fats").value = "";

  openModal(DOM.foodModal);
}

function openExerciseModal() {
  document.getElementById("exercise-name").value = "";
  document.getElementById("exercise-duration").value = "";
  document.getElementById("exercise-calories").value = "";

  openModal(DOM.exerciseModal);
}

function openModal(modalEl) {
  modalEl.classList.add("open");
}

function closeModal(modalEl) {
  modalEl.classList.remove("open");
}

// --- DATABASE & SESSION CONTROLLER ---
function initDatabaseAndSession() {
  seedDatabaseIfEmpty();

  initAuthUI();

  const sessionEmail = localStorage.getItem("auratrack_session");
  if (sessionEmail) {
    let users = {};
    try {
      users = JSON.parse(localStorage.getItem("auratrack_users") || "{}");
    } catch (e) {}
    
    if (users[sessionEmail]) {
      loadUserSession(sessionEmail);
      return;
    }
  }
  
  performLogout(); 
}

function initAuthUI() {
  const tabLogin = document.getElementById("tab-login-btn");
  const tabRegister = document.getElementById("tab-register-btn");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  
  if (tabLogin && tabRegister && loginForm && registerForm) {
    tabLogin.onclick = () => {
      tabLogin.classList.add("active");
      tabRegister.classList.remove("active");
      loginForm.classList.add("active");
      registerForm.classList.remove("active");
    };
    
    tabRegister.onclick = () => {
      tabRegister.classList.add("active");
      tabLogin.classList.remove("active");
      registerForm.classList.add("active");
      loginForm.classList.remove("active");
    };
  }
  
  if (loginForm) {
    loginForm.onsubmit = (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      const password = document.getElementById("login-password").value;
      
      let users = {};
      try {
        users = JSON.parse(localStorage.getItem("auratrack_users") || "{}");
      } catch(err) {}
      
      const user = users[email];
      if (user && user.password === password) {
        localStorage.setItem("auratrack_session", email);
        loadUserSession(email);
        
        document.getElementById("login-email").value = "";
        document.getElementById("login-password").value = "";
      } else {
        alert("Invalid email or password. Try the demo account!");
      }
    };
  }
  
  if (registerForm) {
    registerForm.onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim().toLowerCase();
      const password = document.getElementById("reg-password").value;
      
      let users = {};
      try {
        users = JSON.parse(localStorage.getItem("auratrack_users") || "{}");
      } catch(err) {}
      
      if (users[email]) {
        alert("This email address is already registered.");
        return;
      }
      
      const userState = getSeededStateForUser(name);
      users[email] = {
        name: name,
        email: email,
        password: password,
        state: userState
      };
      
      localStorage.setItem("auratrack_users", JSON.stringify(users));
      localStorage.setItem("auratrack_session", email);
      
      loadUserSession(email);
      
      document.getElementById("reg-name").value = "";
      document.getElementById("reg-email").value = "";
      document.getElementById("reg-password").value = "";
    };
  }
  
  const logoutBtns = [
    document.getElementById("sidebar-logout-btn"),
    document.getElementById("settings-logout-btn")
  ];
  
  logoutBtns.forEach(btn => {
    if (btn) {
      btn.onclick = () => {
        if (confirm("Are you sure you want to log out?")) {
          performLogout();
        }
      };
    }
  });
}

function loadUserSession(email) {
  currentSessionEmail = email;
  let users = JSON.parse(localStorage.getItem("auratrack_users") || "{}");
  state = users[email].state;
  
  state.currentDate = getTodayDateString();
  
  document.getElementById("auth-container").classList.add("hidden");
  document.getElementById("auth-container").classList.remove("active");
  document.getElementById("app-workspace").classList.remove("hidden");
  
  const mobileNav = document.getElementById("mobile-nav-bar");
  if (mobileNav) mobileNav.classList.remove("hidden");
  
  updateGlobalUIElements();
  renderCurrentTab();
  
  checkSensorsAvailable();
}

function performLogout() {
  saveToLocalStorage();
  localStorage.removeItem("auratrack_session");
  currentSessionEmail = null;
  
  document.getElementById("auth-container").classList.remove("hidden");
  document.getElementById("auth-container").classList.add("active");
  document.getElementById("app-workspace").classList.add("hidden");
  
  const mobileNav = document.getElementById("mobile-nav-bar");
  if (mobileNav) mobileNav.classList.add("hidden");
}

function getSeededStateForUser(username) {
  const newState = {
    currentDate: getTodayDateString(),
    user: {
      username: username || "Aura User",
      streak: 3,
      targetCalories: 2000,
      targetProtein: 130,
      targetCarbs: 220,
      targetFats: 65,
      targetWater: 2500,
      bmrSettings: {
        gender: "male",
        age: 25,
        weight: 74.2,
        height: 178,
        activity: "1.375",
        goal: "0"
      }
    },
    routines: [],
    dailyLogs: {}
  };

  const todayStr = getTodayDateString();
  const yesterdayStr = getDateOffsetString(todayStr, -1);
  const twoDaysAgoStr = getDateOffsetString(todayStr, -2);
  const threeDaysAgoStr = getDateOffsetString(todayStr, -3);
  const fourDaysAgoStr = getDateOffsetString(todayStr, -4);
  const fiveDaysAgoStr = getDateOffsetString(todayStr, -5);
  const sixDaysAgoStr = getDateOffsetString(todayStr, -6);

  newState.routines = [
    {
      id: "r1",
      name: "Morning Meditate & Hydrate",
      time: "07:00",
      category: "health",
      recurrence: [0, 1, 2, 3, 4, 5, 6],
      streak: 5,
      history: {
        [yesterdayStr]: true,
        [twoDaysAgoStr]: true,
        [threeDaysAgoStr]: true,
        [fourDaysAgoStr]: true,
        [fiveDaysAgoStr]: true,
        [sixDaysAgoStr]: false
      }
    },
    {
      id: "r2",
      name: "30-Minute Outdoor Jogging",
      time: "08:00",
      category: "fitness",
      recurrence: [1, 3, 5],
      streak: 3,
      history: {
        [yesterdayStr]: true,
        [twoDaysAgoStr]: false,
        [threeDaysAgoStr]: true,
        [fourDaysAgoStr]: false,
        [fiveDaysAgoStr]: true,
        [sixDaysAgoStr]: false
      }
    },
    {
      id: "r3",
      name: "Read 10 Pages of a Book",
      time: "21:30",
      category: "mind",
      recurrence: [0, 1, 2, 3, 4, 5, 6],
      streak: 4,
      history: {
        [yesterdayStr]: true,
        [twoDaysAgoStr]: true,
        [threeDaysAgoStr]: true,
        [fourDaysAgoStr]: true,
        [fiveDaysAgoStr]: false,
        [sixDaysAgoStr]: true
      }
    },
    {
      id: "r4",
      name: "Plan Tomorrow's Priorities",
      time: "22:00",
      category: "productivity",
      recurrence: [0, 1, 2, 3, 4, 5, 6],
      streak: 6,
      history: {
        [yesterdayStr]: true,
        [twoDaysAgoStr]: true,
        [threeDaysAgoStr]: true,
        [fourDaysAgoStr]: true,
        [fiveDaysAgoStr]: true,
        [sixDaysAgoStr]: true
      }
    }
  ];

  newState.dailyLogs[todayStr] = {
    foods: [
      { id: "f1", name: "Oatmeal with Honey", calories: 220, protein: 7, carbs: 42, fats: 3, servings: 1, mealType: "breakfast" },
      { id: "f2", name: "Greek Yogurt (150g)", calories: 120, protein: 15, carbs: 6, fats: 2, servings: 1.2, mealType: "breakfast" },
      { id: "f3", name: "Grilled Chicken Breast", calories: 165, protein: 31, carbs: 0, fats: 3.6, servings: 1.5, mealType: "lunch" },
      { id: "f4", name: "Brown Rice (150g)", calories: 170, protein: 4, carbs: 36, fats: 1.5, servings: 1, mealType: "lunch" }
    ],
    exercises: [
      { id: "e1", name: "Strength Training", duration: 45, calories: 220 }
    ],
    waterIntake: 1250,
    weight: 74.2
  };

  newState.dailyLogs[yesterdayStr] = {
    foods: [
      { id: "fy1", name: "Eggs & Oatmeal", calories: 450, protein: 25, carbs: 45, fats: 18, servings: 1, mealType: "breakfast" },
      { id: "fy2", name: "Chicken & Rice", calories: 510, protein: 45, carbs: 55, fats: 11, servings: 1, mealType: "lunch" },
      { id: "fy3", name: "Baked Salmon & Veg", calories: 480, protein: 38, carbs: 12, fats: 22, servings: 1.2, mealType: "dinner" },
      { id: "fy4", name: "Whey Shake & Almonds", calories: 310, protein: 31, carbs: 9, fats: 17, servings: 1, mealType: "snacks" }
    ],
    exercises: [
      { id: "ey1", name: "Jogging", duration: 30, calories: 300 }
    ],
    waterIntake: 2500,
    weight: 74.3
  };

  newState.dailyLogs[twoDaysAgoStr] = {
    foods: [
      { id: "f2y1", name: "Cereal & Milk", calories: 350, protein: 12, carbs: 60, fats: 8, servings: 1, mealType: "breakfast" },
      { id: "f2y2", name: "Salad with Tuna", calories: 380, protein: 28, carbs: 15, fats: 18, servings: 1.5, mealType: "lunch" },
      { id: "f2y3", name: "Pasta with Meatballs", calories: 720, protein: 35, carbs: 90, fats: 24, servings: 1, mealType: "dinner" }
    ],
    exercises: [],
    waterIntake: 1750,
    weight: 74.4
  };

  newState.dailyLogs[threeDaysAgoStr] = {
    foods: [
      { id: "f3y1", name: "Scrambled Eggs & Toast", calories: 390, protein: 24, carbs: 24, fats: 20, servings: 1, mealType: "breakfast" },
      { id: "f3y2", name: "Chicken Breast Sandwich", calories: 480, protein: 35, carbs: 40, fats: 12, servings: 1, mealType: "lunch" },
      { id: "f3y3", name: "Steak and Potatoes", calories: 810, protein: 48, carbs: 60, fats: 32, servings: 1, mealType: "dinner" },
      { id: "f3y4", name: "Mixed Fruit Bowl", calories: 150, protein: 2, carbs: 35, fats: 0.5, servings: 1, mealType: "snacks" }
    ],
    exercises: [
      { id: "e3y1", name: "Cycling", duration: 40, calories: 350 }
    ],
    waterIntake: 2750,
    weight: 74.5
  };

  newState.dailyLogs[fourDaysAgoStr] = {
    foods: [
      { id: "f4y1", name: "Greek Yogurt & Fruit", calories: 250, protein: 18, carbs: 30, fats: 3, servings: 1, mealType: "breakfast" },
      { id: "f4y2", name: "Turkey Wrap & Chips", calories: 600, protein: 30, carbs: 65, fats: 20, servings: 1, mealType: "lunch" },
      { id: "f4y3", name: "Chicken Stir Fry", calories: 550, protein: 40, carbs: 50, fats: 14, servings: 1, mealType: "dinner" }
    ],
    exercises: [
      { id: "e4y1", name: "Brisk Walking", duration: 30, calories: 150 }
    ],
    waterIntake: 2000,
    weight: 74.6
  };

  newState.dailyLogs[fiveDaysAgoStr] = {
    foods: [
      { id: "f5y1", name: "Protein Pancakes", calories: 420, protein: 35, carbs: 45, fats: 6, servings: 1, mealType: "breakfast" },
      { id: "f5y2", name: "Salmon Sushi Roll", calories: 450, protein: 24, carbs: 55, fats: 12, servings: 2, mealType: "lunch" },
      { id: "f5y3", name: "Tofu & Vegetable Rice", calories: 490, protein: 22, carbs: 70, fats: 10, servings: 1, mealType: "dinner" }
    ],
    exercises: [
      { id: "e5y1", name: "Weightlifting", duration: 60, calories: 250 }
    ],
    waterIntake: 2500,
    weight: 74.8
  };

  newState.dailyLogs[sixDaysAgoStr] = {
    foods: [
      { id: "f6y1", name: "Eggs & Oatmeal", calories: 450, protein: 25, carbs: 45, fats: 18, servings: 1, mealType: "breakfast" },
      { id: "f6y2", name: "Burrito Bowl", calories: 750, protein: 35, carbs: 80, fats: 28, servings: 1, mealType: "lunch" },
      { id: "f6y3", name: "Beef Burger & Fries", calories: 950, protein: 42, carbs: 100, fats: 40, servings: 1, mealType: "dinner" }
    ],
    exercises: [],
    waterIntake: 1500,
    weight: 75.0
  };

  return newState;
}

// --- SYNTHESIZED SOUND EFFECTS ENGINE ---
const SoundEffects = {
  ctx: null,
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  playWater() {
    try {
      this.init();
      const ctx = this.ctx;
      const now = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.3);
      
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {
      console.warn("Web Audio failed to play sound:", e);
    }
  },

  playComplete() {
    try {
      this.init();
      const ctx = this.ctx;
      const now = ctx.currentTime;
      
      const playTone = (freq, time, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(0.1, time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(time);
        osc.stop(time + duration);
      };

      playTone(523.25, now, 0.1);
      playTone(783.99, now + 0.08, 0.25);
    } catch (e) {
      console.warn("Web Audio failed to play sound:", e);
    }
  }
};

// --- HARDWARE SENSOR & MOTION CONTROLLERS ---
let sensorHistory = [];
let isSensorListening = false;
let isAboveThreshold = false;
let lastStepTime = 0;
let lastMagSmooth = 9.8;
const alpha = 0.25;
let prevX = 0, prevY = 0, prevZ = 0;
let lastShakeTime = 0;
let workoutSteps = 0;
let workoutStartTime = 0;
let isWorkoutActive = false;
let animationFrameId = null;

function initMotionSensors() {
  const enableBtn = document.getElementById("enable-sensors-btn");
  const toggleWorkoutBtn = document.getElementById("toggle-workout-btn");
  
  if (enableBtn) {
    enableBtn.onclick = () => {
      requestSensorPermission();
    };
  }
  
  if (toggleWorkoutBtn) {
    toggleWorkoutBtn.onclick = () => {
      toggleActiveWorkout();
    };
  }
  
  renderSensorGraph();
}

function checkSensorsAvailable() {
  const banner = document.getElementById("sensor-permission-banner");
  if (typeof DeviceMotionEvent !== 'undefined') {
    if (banner) banner.classList.remove("hidden");
  }
}

function requestSensorPermission() {
  if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
    DeviceMotionEvent.requestPermission()
      .then(response => {
        if (response === 'granted') {
          startDeviceMotionListener();
          const banner = document.getElementById("sensor-permission-banner");
          if (banner) banner.classList.add("hidden");
        } else {
          alert("Motion sensor permission denied. You can still simulate sensors on desktop using 'W' (step) and 'S' (shake) keys!");
        }
      })
      .catch(error => {
        console.error("DeviceMotion permission error:", error);
        startDeviceMotionListener();
        const banner = document.getElementById("sensor-permission-banner");
        if (banner) banner.classList.add("hidden");
      });
  } else {
    startDeviceMotionListener();
    const banner = document.getElementById("sensor-permission-banner");
    if (banner) banner.classList.add("hidden");
  }
}

function startDeviceMotionListener() {
  if (isSensorListening) return;
  
  window.addEventListener('devicemotion', (e) => {
    let x = 0, y = 0, z = 0;
    let hasGravity = false;
    
    if (e.acceleration && e.acceleration.x !== null) {
      x = e.acceleration.x;
      y = e.acceleration.y;
      z = e.acceleration.z;
    } else if (e.accelerationIncludingGravity && e.accelerationIncludingGravity.x !== null) {
      x = e.accelerationIncludingGravity.x;
      y = e.accelerationIncludingGravity.y;
      z = e.accelerationIncludingGravity.z;
      hasGravity = true;
    } else {
      return;
    }
    
    const accelVals = document.getElementById("accel-values");
    if (accelVals) {
      accelVals.textContent = `X: ${x.toFixed(1)} | Y: ${y.toFixed(1)} | Z: ${z.toFixed(1)}`;
    }
    
    sensorHistory.push({ x, y, z, hasGravity });
    if (sensorHistory.length > 100) sensorHistory.shift();
    
    detectShake(x, y, z, hasGravity);
    handleStepDetection(x, y, z, hasGravity);
  }, true);
  
  isSensorListening = true;
  
  const shakeDot = document.getElementById("shake-sensor-dot");
  const shakeText = document.getElementById("shake-sensor-text");
  const workoutBadge = document.getElementById("workout-sensor-badge");
  
  if (shakeDot) {
    shakeDot.classList.remove("inactive");
    shakeDot.classList.add("active");
  }
  if (shakeText) {
    shakeText.textContent = "Shake to hydrate: Active";
  }
  if (workoutBadge) {
    workoutBadge.textContent = "Sensors Active";
    workoutBadge.classList.add("active");
  }
}

function detectShake(x, y, z, hasGravity) {
  const now = Date.now();
  if (now - lastShakeTime < 1500) return;
  
  const dx = Math.abs(x - prevX);
  const dy = Math.abs(y - prevY);
  const dz = Math.abs(z - prevZ);
  const force = dx + dy + dz;
  
  const threshold = 18;
  if (force > threshold) {
    lastShakeTime = now;
    triggerShakeHydration();
  }
  
  prevX = x;
  prevY = y;
  prevZ = z;
}

function triggerShakeHydration() {
  const log = getLogForDate(state.currentDate);
  log.waterIntake = (log.waterIntake || 0) + 250;
  
  saveToLocalStorage();
  updateStreak();
  SoundEffects.playWater();
  
  const glass = document.getElementById("interactive-water-glass");
  const dot = document.getElementById("shake-sensor-dot");
  
  if (glass) {
    glass.style.transform = "scale(1.15) rotate(10deg)";
    setTimeout(() => {
      glass.style.transform = "scale(1) rotate(-10deg)";
      setTimeout(() => {
        glass.style.transform = "scale(1.05) rotate(5deg)";
        setTimeout(() => {
          glass.style.transform = "scale(1) rotate(0deg)";
        }, 150);
      }, 150);
    }, 150);
  }
  
  if (dot) {
    dot.style.backgroundColor = "var(--color-blue)";
    dot.style.boxShadow = "0 0 15px var(--color-blue)";
    setTimeout(() => {
      dot.style.backgroundColor = "";
      dot.style.boxShadow = "";
    }, 1000);
  }
  
  for (let i = 0; i < 15; i++) {
    sensorHistory.push({
      x: Math.sin(i) * 12,
      y: Math.cos(i) * 12,
      z: 9.8 + Math.sin(i * 1.5) * 12,
      hasGravity: true
    });
    if (sensorHistory.length > 100) sensorHistory.shift();
  }
  
  renderCurrentTab();
  console.log("Shake triggered! Hydration +250ml.");
}

function handleStepDetection(x, y, z, hasGravity) {
  if (!isWorkoutActive) return;
  
  const mag = Math.sqrt(x*x + y*y + z*z);
  const smoothMag = alpha * mag + (1 - alpha) * lastMagSmooth;
  lastMagSmooth = smoothMag;
  
  const now = Date.now();
  const threshold = hasGravity ? 11.8 : 2.0;
  const resetThreshold = hasGravity ? 10.0 : 0.8;
  
  if (smoothMag > threshold) {
    if (!isAboveThreshold && (now - lastStepTime > 350)) {
      isAboveThreshold = true;
      workoutSteps++;
      lastStepTime = now;
      
      const stepsDisp = document.getElementById("workout-steps-display");
      const calsDisp = document.getElementById("workout-calories-display");
      if (stepsDisp) stepsDisp.textContent = workoutSteps;
      if (calsDisp) calsDisp.textContent = (workoutSteps * 0.04).toFixed(1);
    }
  } else if (smoothMag < resetThreshold) {
    isAboveThreshold = false;
  }
}

function toggleActiveWorkout() {
  const toggleBtn = document.getElementById("toggle-workout-btn");
  const card = document.getElementById("card-motion-workout");
  const overlay = document.getElementById("canvas-overlay-prompt");
  
  if (!isWorkoutActive) {
    isWorkoutActive = true;
    workoutSteps = 0;
    workoutStartTime = Date.now();
    
    if (toggleBtn) {
      toggleBtn.textContent = "Stop Active Workout";
      toggleBtn.classList.remove("btn-primary");
      toggleBtn.classList.add("btn-danger");
    }
    if (card) {
      card.classList.add("tracking");
    }
    if (overlay) {
      overlay.textContent = "Live Accelerometer Active";
    }
    
    const stepsDisp = document.getElementById("workout-steps-display");
    const calsDisp = document.getElementById("workout-calories-display");
    if (stepsDisp) stepsDisp.textContent = "0";
    if (calsDisp) calsDisp.textContent = "0.0";
  } else {
    isWorkoutActive = false;
    
    if (toggleBtn) {
      toggleBtn.textContent = "Start Active Workout";
      toggleBtn.classList.remove("btn-danger");
      toggleBtn.classList.add("btn-primary");
    }
    if (card) {
      card.classList.remove("tracking");
    }
    
    const elapsedMinutes = Math.max(1, Math.round((Date.now() - workoutStartTime) / 60000));
    const caloriesBurned = Math.round(workoutSteps * 0.04);
    
    if (overlay) {
      overlay.textContent = `Workout Stopped. Saved ${workoutSteps} steps.`;
    }
    
    if (workoutSteps > 0) {
      const log = getLogForDate(state.currentDate);
      const newEx = {
        id: "ex_sensor_" + Date.now(),
        name: "Active Sensor Workout",
        duration: elapsedMinutes,
        calories: caloriesBurned
      };
      log.exercises.push(newEx);
      
      saveToLocalStorage();
      updateStreak();
      renderCurrentTab();
      
      alert(`Workout Logged!\nSteps: ${workoutSteps}\nDuration: ${elapsedMinutes} min\nCalories Burned: ${caloriesBurned} kcal`);
    } else {
      alert("Workout stopped. No steps were recorded.");
    }
  }
}

function renderSensorGraph() {
  const canvas = document.getElementById("sensor-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  
  ctx.clearRect(0, 0, width, height);
  
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 1;
  for (let i = 20; i < width; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, height);
    ctx.stroke();
  }
  for (let j = 10; j < height; j += 20) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(width, j);
    ctx.stroke();
  }
  
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();
  
  if (sensorHistory.length > 0) {
    const drawLine = (color, getValue) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      
      const step = width / 100;
      for (let i = 0; i < sensorHistory.length; i++) {
        const val = getValue(sensorHistory[i]);
        const y = height / 2 - (val * (height / 35));
        const x = i * step;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };
    
    drawLine("rgba(236, 72, 153, 0.85)", d => d.x); 
    drawLine("rgba(14, 165, 233, 0.85)", d => d.y); 
    drawLine("rgba(234, 179, 8, 0.85)", d => d.z - (d.hasGravity ? 9.8 : 0)); 
  } else {
    ctx.strokeStyle = "rgba(99, 102, 241, 0.3)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const step = width / 100;
    for (let i = 0; i < 100; i++) {
      const noise = (Math.sin(i * 0.18 + Date.now() * 0.004) * 0.15) + (Math.random() * 0.08 - 0.04);
      const y = height / 2 - (noise * (height / 35));
      const x = i * step;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  
  animationFrameId = requestAnimationFrame(renderSensorGraph);
}

function initDesktopSimulation() {
  window.addEventListener("keydown", (e) => {
    const activeEl = document.activeElement;
    if (activeEl && (activeEl.tagName === "INPUT" || activeEl.tagName === "TEXTAREA" || activeEl.tagName === "SELECT")) {
      return;
    }
    
    const key = e.key.toLowerCase();
    if (key === 's') {
      console.log("Keypress 'S' detected: Simulating shake event...");
      triggerShakeHydration();
    } else if (key === 'w') {
      if (isWorkoutActive) {
        workoutSteps++;
        console.log(`Keypress 'W' detected: Simulating step ${workoutSteps}...`);
        
        const stepsDisp = document.getElementById("workout-steps-display");
        const calsDisp = document.getElementById("workout-calories-display");
        if (stepsDisp) stepsDisp.textContent = workoutSteps;
        if (calsDisp) calsDisp.textContent = (workoutSteps * 0.04).toFixed(1);
        
        sensorHistory.push({
          x: (Math.random() - 0.5) * 5,
          y: (Math.random() - 0.5) * 5,
          z: 9.8 + (Math.random() - 0.5) * 8,
          hasGravity: true
        });
        if (sensorHistory.length > 100) sensorHistory.shift();
      } else {
        console.log("Workout is not active. Click 'Start Active Workout' first, then press 'W' to count steps!");
      }
    }
  });
}
