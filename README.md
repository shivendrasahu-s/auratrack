# AuraTrack - Daily Routine & Calorie Tracker

A premium, responsive, and feature-rich client-side web application designed to track habits, routines, water intake, calories, and weight trends. Built with modern glassmorphism aesthetics, responsive layouts, web motion sensors (accelerometers), and synthesized audio effects.

## 🚀 Deployment to GitHub Pages

Since this is a static Single Page Application (SPA), it can be deployed to **GitHub Pages** for free in less than a minute!

### Step-by-Step Guide

1. **Create a new GitHub Repository**:
   - Go to [github.com/new](https://github.com/new).
   - Name your repository (e.g., `auratrack`).
   - Keep it **Public** (required for free GitHub Pages) and do **not** initialize it with a README, `.gitignore`, or License.

2. **Initialize Git and Push to GitHub**:
   Open your terminal in this project directory and run:
   ```bash
   # Initialize git repository
   git init

   # Add all files
   git add .

   # Commit changes
   git commit -m "Initial commit of AuraTrack"

   # Rename branch to main
   git branch -M main

   # Link to your GitHub repository (replace with your username and repo name)
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY_NAME.git

   # Push to GitHub
   git push -u origin main
   ```

3. **Enable GitHub Pages**:
   - Go to your repository on GitHub.
   - Click on the **Settings** tab.
   - Select **Pages** from the left sidebar.
   - Under **Build and deployment** -> **Source**, select **Deploy from a branch**.
   - Under **Branch**, select `main` and `/ (root)`, then click **Save**.
   - Wait 1–2 minutes, and GitHub will provide your live deployment URL (e.g., `https://username.github.io/repo-name/`).

---

## 🛠️ Features

* **Multi-User Client-Side Database**: Isolated account registration, login, and settings saved securely via `localStorage`.
* **Energy Summary (Calories)**: Net calorie SVG progress ring showing consumed food vs. active exercise burn.
* **Macronutrient Tracking**: Interactive protein, carb, and fat goals.
* **Water Hydration**: Animated glass filling widget with synthesized splash sounds and mobile shake detection.
* **Step Workout Counter**: Interactive Canvas graph mapping real-time $X, Y, Z$ motion forces. Active workouts count steps and calculate calorie burns.
* **Sound Synthesis**: Audio sweeps and chime alerts generated natively on-the-fly via Web Audio API (no external asset dependencies).
* **Keyboard Simulation Shortcuts**: 
  - Press `W` to simulate walking/running steps when in an active workout.
  - Press `S` to simulate a phone shake to log water.
