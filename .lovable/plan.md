
# FitFlow - AI-Powered Personalized Workout App

## Overview
An intelligent workout application that creates personalized exercise routines based on your equipment, goals, health conditions, and daily energy levels. Features a vibrant, high-energy design with dynamic workout generation powered by AI.

---

## Core Features

### 1. User Authentication & Onboarding
- Email/password signup and login
- Guided onboarding flow to capture initial preferences
- Secure profile management

### 2. Profile Setup (One-Time)
- **Equipment Inventory**: Multi-select checklist for all your gym equipment (dumbbells, barbells, resistance bands, kettlebells, pull-up bar, bench, cables, machines, etc.)
- **Fitness Goals**: Select from options like build muscle, lose weight, improve endurance, increase flexibility, general fitness
- **Gender**: Dropdown selection (affects workout recommendations for things like hormonal considerations)
- **Medical Conditions**: Text input for conditions like back pain, knee issues, heart conditions, pregnancy, etc. (AI considers these for safe exercise selection)

### 3. Daily Workout Generator
Before each workout, you'll answer quick daily check-in questions:
- **Did you warm up?** (Yes/No toggle)
- **Available time**: Slider or preset options (15, 30, 45, 60+ minutes)
- **How are you feeling today?**: Multiple choice options including:
  - Feeling great/energized
  - Slightly tired
  - Sore from previous workout
  - Exhausted/low energy
  - On PMS/menstrual cycle
  - Recovering from illness
  - Stressed/anxious

### 4. AI-Generated Workouts
Based on all your inputs, the AI will generate:
- **Warm-up routine** (if you didn't already warm up)
- **Main workout** - exercises with sets, reps, and rest times
- **Cooldown/stretching** routine
- Exercise difficulty automatically adjusted based on energy levels
- Alternative exercises suggested for any equipment or health limitations

### 5. Workout Experience
- Clean exercise cards with exercise names, sets × reps, and instructions
- Built-in rest timer between sets
- Exercise demonstration images/icons
- Mark exercises as complete
- Skip or swap exercises if needed

### 6. Progress Tracking
- Workout history log with dates and duration
- Visual progress charts (workouts per week, total time trained)
- Streak tracking for motivation
- Notes section to log how workouts felt

---

## Design Direction
- **Bold & Energetic**: Vibrant gradients (electric blue, hot pink, energizing orange)
- **High-contrast cards** with rounded corners
- **Animated transitions** and micro-interactions
- **Dark mode support** for gym-friendly viewing
- **Large, tappable buttons** for sweaty-finger-friendly interaction

---

## Technical Approach
- User accounts powered by Supabase (authentication + database)
- AI workout generation using Lovable AI (Google Gemini)
- Responsive design for both mobile and desktop
- Real-time workout customization based on daily inputs

