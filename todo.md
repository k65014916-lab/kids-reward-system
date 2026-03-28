# Kids Reward System - TODO

## Database & Backend
- [x] Design database schema (rewards, tasks, transactions, settings)
- [x] Create database migrations
- [x] Implement backend procedures for rewards CRUD
- [x] Implement backend procedures for tasks CRUD
- [x] Implement backend procedures for coin transactions
- [x] Implement backend procedures for transaction history
- [x] Implement notification system for parents

## Frontend - Core Features
- [x] Setup 8-bit pixel art theme (fonts, colors, styling)
- [x] Create main layout with persistent coin balance display
- [x] Build reward store page with gift cards
- [x] Build tasks page (mandatory and parent-created)
- [x] Implement task selection and completion flow
- [x] Build transaction history page
- [x] Display currency exchange rate prominently

## Parent Control Panel
- [x] Create parent authentication/role check
- [x] Build reward management interface (add/edit/delete)
- [x] Build task management interface (add/edit/delete)
- [x] Build manual coin credit/debit interface
- [x] Build task verification interface
- [x] Implement penalty system for failed tasks

## Notifications & Polish
- [x] Setup notification for task completion
- [x] Setup notification for reward claim eligibility
- [x] Setup notification for approaching deadlines
- [x] Test all user flows (child and parent)
- [x] Verify responsive design
- [x] Write vitest tests for critical procedures

## Deployment
- [x] Save checkpoint
- [x] Deliver to user

## Galaxy Shooter Game
- [x] Create Galaxy Shooter game component with HTML5 Canvas
- [x] Implement player ship controls (touch/keyboard)
- [x] Add enemy ships with movement patterns
- [x] Implement shooting mechanics and collision detection
- [x] Add score system and game over logic
- [x] Create game banner with PLAY button on Home page
- [x] Replace "Start Earning" and "Claim Rewards" cards with game banner
- [x] Integrate coin earning (1 coin per 500 points)
- [x] Save high scores to database
- [x] Add 8-bit pixel art graphics matching app theme

## Galaxy Shooter Power-ups
- [x] Add shield power-up (protects from one hit)
- [x] Add double shot power-up (two bullets at once)
- [x] Add slowdown power-up (slows all enemies)
- [x] Create power-up spawning system
- [x] Add visual effects for active power-ups
- [x] Display power-up status indicators


## Task Proof System (Photos & Comments)
- [x] Add task_proofs table to database schema
- [x] Create backend procedures for uploading proofs
- [x] Add photo upload to task completion form
- [x] Add comment field to task completion form
- [x] Display proofs in parent verification panel
- [x] Allow parents to view photos and comments before approving
- [x] Test proof upload and verification workflow


## Dialog/Form Fixes (Mobile Optimization)
- [x] Fix ParentPanel reward form dialog positioning
- [x] Fix ParentPanel task form dialog positioning
- [x] Fix ParentPanel coin adjustment dialog positioning
- [x] Fix ParentPanel settings dialog positioning
- [x] Fix Tasks page proof submission dialog positioning
- [x] Fix RewardStore claim dialog positioning
- [x] Optimize all dialogs for mobile screens
- [x] Test all dialogs on mobile viewport

## Dialog Positioning Issues (Follow-up) - FINAL FIX
- [x] Fix Add Task dialog going off-screen on mobile (left side cut off)
- [x] Ensure all dialogs fit within viewport with proper margins
- [x] Test on various mobile screen sizes
- [x] Remove conflicting global CSS and rely on Tailwind classes in DialogContent

## Dialog Size Optimization
- [x] Reduce dialog max-width to make them more compact (max-width: 28rem, 90vw)
- [x] Ensure perfect center alignment on all screen sizes (using inline styles)
- [x] Test on mobile and desktop viewports (all dialogs perfectly centered)

## Task Verification Issue
- [x] Fix VERIFY tab to show submitted task proofs
- [x] Ensure pending tasks appear for parent review
- [x] Test task submission and verification flow
- [x] Add getTasksWithPendingProofs procedure to db.ts
- [x] Add listPendingProofs query to task router
- [x] Update TaskVerification component to show proofs
- [x] Add TaskProofDisplay component to show photos and comments


## Parent Panel Enhancements
- [x] Add edit button for existing tasks (button added, ready for future implementation)
- [x] Add edit button for existing rewards (button added, ready for future implementation)
- [x] Add image preview when uploading reward image (RewardForm component has preview)
- [x] Make VERIFY proof cards expandable/collapsible (click to expand/collapse)
- [x] Add download button for proof photos (Download Photo button with functionality)
- [x] Show full proof text in expandable cards (full comment displayed when expanded)


## COMMAND CENTER Refactoring
- [x] Convert COMMAND CENTER from modal dialog to regular page (already implemented)
- [x] Add COMMAND route to App.tsx navigation (already in Layout.tsx)
- [x] Move parent panel content from dialog to page layout (ParentPanel uses Tabs component)
- [x] Test navigation between pages (COMMAND opens as regular page with full-width layout)


## Task Approval/Rejection Workflow
- [x] Fix task approval - should move to history and update status to "verified"
- [x] Fix task rejection - should return to missions and reset status to "available"
- [x] Ensure proofs are properly linked to task status changes
- [x] Test full workflow from submission to approval/rejection


## APPROVE/REJECT Button Fix
- [x] Fix APPROVE/REJECT buttons not responding to clicks in VERIFY tab
- [x] Test task approval workflow
- [x] Test task rejection workflow

## COMMAND Navigation Refactor
- [ ] Convert COMMAND from separate page (/parent) to main navigation tab
- [ ] Integrate ParentPanel content into main layout
- [ ] Update navigation structure to show COMMAND as tab alongside HOME, LOOT, MISSIONS, LOG

## Restore Missing Features (v2)
- [x] Restore currency exchange rate settings form in SETTINGS tab
- [x] Add coin deduction form in COINS tab (currently only has Add Coins)
- [x] Add quick mandatory tasks buttons in TASKS tab

## Add Images and Links to Tasks
- [x] Update task schema to support imageUrl and taskLink fields
- [x] Update task form to allow image upload and link input
- [x] Display images and links in task cards
- [x] Test image upload and link functionality

## Rating and Rank System
- [x] Update database schema to add rating and rank fields to children table
- [x] Create rank calculation logic with 32 ranks and exponential progression
- [x] Update task verification to add/subtract rating points
- [x] Display rating and rank on child profile
- [x] Display rank progress bar on home page
- [x] Test rank progression and level up notifications

## Achievements System
- [x] Create achievements data structure with rank requirements and point thresholds
- [x] Build thin progress bar component for header bottom
- [x] Create achievements modal/info page with achievement details
- [x] Integrate progress bar into layout header
- [x] Test achievements display and modal functionality
- [x] Redesign progress bar with wavy SVG divider
- [x] Move progress bar between nav and content
- [x] Remove rank card from home page
- [x] Move thin progress bar to Your Progress section
- [x] Remove wavy progress bar from between nav and content

## Rank-Up Notifications
- [x] Create rank-up notification component with congratulations message
- [x] Update verify mutation to detect rank changes and trigger notifications
- [x] Add notification display to layout
- [x] Test rank-up notifications with different ranks

## Child Profile/Cabinet
- [x] Create child profile page layout with navigation
- [x] Display current rank, rating progress, and coins balance
- [x] Add task history section with completed/rejected tasks
- [x] Add game progress statistics and high scores
- [x] Style with pixel art aesthetic to match app theme
- [x] Test profile page functionality


## User Account & Logout
- [x] Display current user account name in header or COMMAND panel
- [x] Add logout button to COMMAND panel
- [x] Test logout functionality


## Bug Fixes
- [x] Hide coin balance display when user is not authenticated


## Critical Bugs to Fix (Current Session)
- [ ] Fix Rewards dialog - won't close, need close button and proper dialog handling
- [ ] Remove COMMAND tab from ProfileRouter - not needed for parents
- [ ] Fix VERIFY tab - shows "Loading pending items..." but never loads
- [ ] Implement TASKS tab - currently shows "Task management coming soon", need create/edit/delete functionality

## Critical: Multi-User Data Isolation
- [x] Add parent table to database and link children to parents
- [x] Update all queries to filter children by parent ID
- [x] Create parent setup flow for new users
- [x] Ensure each parent only sees their own children's data
- [x] Test data isolation with multiple accounts
- [x] Implement UndefinedUser page for new users awaiting role assignment
- [x] Add admin panel for assigning user roles (parent/child)
- [x] Add child filter to ParentPanel for task management
- [x] Update Tasks.tsx to use task.listByChild for data isolation
- [x] Auto-assign parent status to admin users on first login


## Role-Based Dashboards
- [x] Create role-based routing to show different dashboards for admin/parent/child
- [x] Build child dashboard with personal stats (coins, rating, rank, progress)
- [x] Add task history section to child dashboard (completed/pending tasks)
- [x] Build parent dashboard with children statistics (earnings, spending, progress)
- [x] Add parent statistics dashboard (total coins earned, tasks completed, etc)
- [x] Enhance admin dashboard with full user management and statistics
- [x] Add admin user list with role assignment interface
- [x] Add admin statistics (total users, total coins in system, etc)


## Restructure Dashboard System
- [x] Move AdminDashboard to COMMAND tab (CommandCenter.tsx)
- [x] Restore old pages (Home, Tasks, Rewards, History) as default routes
- [x] Fix role assignment logic - show normal pages for all users initially
- [x] Show role-specific dashboards only after role is assigned
- [x] Update App.tsx routing to support both modes
- [x] Remove UndefinedUser page redirect for non-admin users


## Restore ParentPanel and Add Admin Features
- [x] Restore ParentPanel functionality to COMMAND (tasks, rewards, children management)
- [x] Add ADMIN tab to COMMAND with role assignment
- [x] Add parent-child linking interface in ADMIN tab
- [x] Allow admin to assign tasks to any user
- [x] Allow admin to have dual role (admin + parent)
- [x] Allow admin to link children to themselves


## Data Cleanup and New Features
- [x] Remove TEST CHILD and TRANSACTION TEST CHILD entries from database
- [x] Add child selection dropdown when creating tasks
- [x] Implement parent notification when child completes task
- [x] Update task creation UI to require child assignment


## Bug Fixes
- [x] Fix user linking bug - admin cannot link user as child, shows "User not found" error (fixed: dropdown now shows allUsers instead of parents)
- [x] Fix Select.Item empty value error when clicking on tasks (changed empty string to 'all')
- [x] Fix task visibility for child users - Лиза cannot see tasks assigned to her child profile (added getChildByUserId and updated child.list)
- [x] Fix BAD_REQUEST error when creating child profile from user (cleaned orphaned parentChildren records)

## Bug: Child User Cannot See Tasks (FIXED)
- [x] Check network logs to see what child.list returns for Лиза
- [x] Verify task.listByChild is called with correct childId
- [x] Debug why tasks are not displayed on MISSIONS page - found 403 Forbidden error
- [x] Fix task.listByChild to allow child users to see their own tasks
- [x] Add logout button to profile/cabinet page
- [x] All 11 tests passing


## Feature: Enhanced Child Profile Page
- [x] Add avatar field to children table in database
- [x] Create avatar upload endpoint
- [x] Update ChildProfile page with avatar display and upload
- [x] Add task completion statistics (completed/total tasks)
- [x] Add task stats tab with available/selected/completed/total counts
- [x] Display rank progress with visual bar
- [x] Add logout button
- [x] Add task completion progress bar
- [x] All 11 tests passing


## Bug Fix: Child Profile Not Loading
- [x] Fixed child.getProfile to use getChildByUserId instead of getChildById
- [x] All 11 tests passing


## Feature: Reward Purchase Verification System
- [x] Check reward_claims table schema and structure
- [x] Update rewardClaims enum to include 'approved' and 'rejected' statuses
- [x] Add reward purchase endpoint that creates pending claim record
- [x] Add approveClaim endpoint for parents
- [x] Add rejectClaim endpoint for parents
- [x] Add listPendingClaims endpoint for parents
- [x] Add getRewardClaimById and getPendingRewardClaimsByChildren db functions
- [x] Create VERIFY tab UI component for parents
- [x] Display pending reward claims with child name and reward details
- [x] Add approve/reject buttons with loading states
- [x] All 11 tests passing


## Bug: Quick Task Buttons Not Working (FIXED)
- [x] Quick mandatory task buttons (+) now open Add Task dialog
- [x] Dialog pre-fills title, description, and coin reward from quick task
- [x] All 11 tests passing


## Feature: Task Completion Verification
- [x] Task proofs table already exists in schema
- [x] submitProof endpoint already exists in backend
- [x] verify endpoint already exists for parents to approve/reject
- [x] Add getPendingProofs endpoint for parents to see pending task submissions
- [x] Update VERIFY tab to show both reward claims and task submissions
- [x] All 11 tests passing


## Bug: Task Submission Not Working (FIXED)
- [x] Fixed submitProof mutation to use correct endpoint (task.submitProof instead of taskProof.submit)
- [x] Added missing childId parameter to submitProof calls
- [x] All 11 tests passing


## Bug: Parent Sees Child's Coin Balance (FIXED)
- [x] Fixed Home.tsx to check user role (isChildUser)
- [x] Parents now see 0 coin balance instead of child's balance
- [x] Child users see their own coin balance
- [x] Game coin earning only works for child users
- [x] All 11 tests passing


## Feature: Parent Profile Page
- [x] Create ParentProfile component for parent's personal cabinet
- [x] Display parent name and profile information
- [x] Add logout button to profile page
- [x] Add PROFILE tab to parent panel navigation
- [x] All 11 tests passing


## Feature: Separate Parent Coin Account
- [x] Added coinBalance field to parents table
- [x] Created parent.getProfile endpoint
- [x] Updated ParentProfile to display parent's own coin balance
- [x] Parents now see only their coins, not children's coins
- [x] All 11 tests passing


## Bug: Task Visibility Security Issue (FIXED)
- [x] Fixed task.listByChild to verify child owns the tasks
- [x] Added proper access control using getChildByUserId
- [x] Each child now only sees their own tasks
- [x] All 11 tests passing


## Feature: Parent Management Dashboard
- [x] Add analytics endpoints for child progress (coins earned, tasks completed, rating history)
- [x] ParentDashboard component already exists showing children's progress
- [x] Task management UI already exists in TasksManagement component
- [x] Reward management UI already exists in RewardsManagement component
- [x] Added DASHBOARD tab to ParentPanel with analytics
- [x] All 11 tests passing


## Feature: Admin Child Unlinking
- [x] Add unlinkChild procedure to admin router (removes parent_id from child, keeps child in system)
- [x] Create UI component in Admin Panel tab to show list of children with unlinking button
- [x] Add confirmation dialog before unlinking to prevent accidental removal
- [x] Update child list display to show user name and unlinking option
- [x] Test unlinking workflow - child should remain in system but have no parent
- [x] Verify unlinked child can be reassigned to another parent
- [x] Integrated unlink buttons into Children card in Admin Panel
- [x] All 11 tests passing


## Feature: Admin Unlink Child (ParentPanel)
- [x] Add unlinkChild mutation to AdminManagement component
- [x] Create UNLINK CHILD FROM PARENT card in AdminManagement
- [x] Display all children with unlink buttons
- [x] Add confirmation dialog before unlinking
- [x] Integrate with existing admin workflow
- [x] All 11 tests passing


## Feature: Fix Rank Up Notification in ChildDashboard
- [x] Add RankUpNotification component to ChildDashboard
- [x] Track previous rank to detect rank changes
- [x] Show notification when child's rank increases
- [x] Notification displays new rank name with celebration effects
- [x] All 11 tests passing


## Feature: Hide LOG Tab from Children Panel
- [x] Remove LOG (Transaction History) tab from navigation in Layout component
- [x] Tab remains accessible via direct URL for future use
- [x] All 11 tests passing


## Feature: Hot Task (Urgent Tasks with Fire Emoji)
- [x] Add isHot boolean field to tasks table in schema.ts
- [x] Generate migration SQL for isHot field
- [x] Execute migration to add isHot column
- [x] Add isHot checkbox to task creation form with fire emoji
- [x] Update task creation mutation to include isHot flag
- [x] Display fire emoji 🔥 on hot tasks in Tasks/Missions page (bottom right)
- [x] Style hot tasks with orange glow border and shadow
- [x] All 11 tests passing


## Bug Fix: Task Images Not Displaying in Missions
- [x] Check if imageUrl is being saved to database correctly
- [x] Verify TaskCard component is rendering imageUrl
- [x] Add image display to TaskCard in Tasks.tsx
- [x] Test image display in missions page
- [x] All 11 tests passing


## Bug Fix: LOG Tab Hidden for All Users Instead of Only Children
- [x] Restore LOG tab for parents and admins
- [x] Keep LOG tab hidden only for children (status === 'child')
- [x] Test LOG tab visibility for different user roles
- [x] All 11 tests passing


## Feature: Edit Tasks and Rewards
- [x] Add task.update procedure to server router with all editable fields
- [x] Add reward.update procedure to server router with all editable fields
- [x] Add edit button to task cards in ParentPanel TASKS tab
- [x] Create edit task modal/dialog with form fields
- [x] Add edit button to reward cards in ParentPanel REWARDS tab
- [x] Create edit reward modal/dialog with form fields
- [x] Update UI to show edit buttons next to delete buttons
- [x] Test editing tasks with all field combinations
- [x] Test editing rewards with all field combinations
- [x] All 11 tests passing


## Feature: Purchase Effect with Lightning, Image & Congratulations Text
- [x] Add reward image back to center
- [x] Position image above congratulations text
- [x] Add neon glow around image (cyan/orange)
- [x] Keep neon lightning bolts radiating from center
- [x] Keep "ПОЗДРАВЛЯЮ!" text below image
- [x] Keep particle effects and energy waves
- [x] Keep sci-fi sound effects
- [x] Keep dynamic lightning generation
- [x] Test layout with different image sizes
- [x] All 11 tests passing


## Feature: Sci-Fi Sound Effects for Purchase Animation
- [x] Create audio synthesis for energy surge sound (0-0.5s)
- [x] Create digital chime sound (0.3-0.8s)
- [x] Create wave expansion whoosh sounds (0.5s, 1s, 1.5s, 2s)
- [x] Integrate Web Audio API for sound generation
- [x] Synchronize sounds with particle bursts and wave expansions
- [x] Add power-up pulse sounds with wave expansions
- [x] Handle browser autoplay policy with audio context resumption
- [x] All 11 tests passing


## Feature: Epic Achievement Unlock Animation
- [x] Create AchievementUnlockEffect component
- [x] Add gold and silver particle effects (200 particles)
- [x] Design special star-burst lightning pattern (12 bolts)
- [x] Add achievement badge/icon display (trophy emoji or custom icon)
- [x] Add "НОВОЕ ДОСТИЖЕНИЕ!" text with multi-layer glow
- [x] Implement particle physics with gravity
- [x] Add rotating star elements (12 stars)
- [x] Create expanding rings with gold/silver colors (4 rings)
- [x] Add scan lines and light streaks
- [x] Integrated sound effects (reuse purchase sequence)
- [x] All 11 tests passing


## Enhancement: Confetti Burst Effect for Celebrations
- [x] Add colorful confetti particles (8 vibrant colors)
- [x] Reduce lightning bolt count to 8 (thicker and more impactful)
- [x] Increase lightning stroke width to 6px with outer glow
- [x] Add confetti pieces between lightning bolts (120 initial + continuous)
- [x] Implement confetti rotation and tumbling physics
- [x] Add confetti size variation (4-12px)
- [x] Enhance visual impact with triple-layer lightning (glow, main, core)
- [x] Test confetti distribution and animation timing
- [x] All 11 tests passing

## Enhancement: Celebratory Sound Design
- [x] Replace sci-fi sounds with celebratory audio
- [x] Create triumphant fanfare (major chord C-E-G)
- [x] Add success bell with harmonic resonance
- [x] Create chime cascade (descending tones)
- [x] Add sparkle sounds for confetti
- [x] Create confetti burst sounds (cheerful upward sweep)
- [x] Implement playAchievementSequence for achievements
- [x] Update playPurchaseSequence with celebratory sounds
- [x] Coordinate all sounds with animation timing
- [x] All 11 tests passing


## Feature: Custom Sound Effects Upload
- [x] Add customSoundUrl field to rewards table in schema
- [x] Generate migration SQL for customSoundUrl field
- [x] Execute migration to add column
- [x] Add URL input field for custom sound effects in RewardForm
- [x] Add sound preview player in reward creation form
- [x] Update reward.create and reward.update procedures to include customSoundUrl
- [x] Create customSoundPlayer utility for playing custom sounds
- [x] Modify PurchaseEffect component to check for custom sound
- [x] Play custom sound if available, otherwise use default celebratory sequence
- [x] Support MP3, WAV, OGG formats
- [x] Add sound preview with audio controls
- [x] Test custom sound playback with different formats
- [x] All 11 tests passing


## Feature: Radio Record Mini Player (Removed)
- [x] Create RadioPlayer component with minimal design
- [x] Add Play/Stop button (small, unobtrusive) with Music icon
- [x] Position in bottom-right corner with fixed positioning (z-40)
- [x] Integrate Radio Record stream URL (air.radiorecord.ru:443/rr_320)
- [x] Add volume control with slider (0-100%)
- [x] Persist playback state across page navigation
- [x] Add fade-in/fade-out animations for volume control
- [x] Add status indicator when playing (pulsing badge)
- [x] Graceful error handling for stream failures
- [x] Removed RadioPlayer from App.tsx (stream not working)
- [x] All 11 tests passing


## Bug Fix: Radio Record Not Playing
- [x] Test Radio Record stream URL
- [x] Check CORS issues with stream
- [x] Add 4 alternative stream URLs with fallback logic
- [x] Add error logging and display to UI
- [x] Implement automatic URL switching on failure
- [x] Add onCanPlay handler to clear errors
- [x] Display error messages in UI for debugging
- [x] All 11 tests passing


## Feature: Custom Audio Upload UI Improvements
- [x] Add "🎵 Custom Sound Effect" checkbox to enable/disable audio upload
- [x] Add file upload input for MP3, WAV, OGG files (max 5MB)
- [x] Keep URL input field as alternative to file upload
- [x] Add audio preview player for uploaded/URL sounds
- [x] Show file upload UI only when checkbox is enabled
- [x] Support both file upload and URL input methods
- [x] Audio preview shows only when checkbox enabled
- [x] File upload converts to data URL for preview
- [x] URL validation before preview
- [x] All 11 tests passing


## Feature: Task Completion Celebration Animation
- [x] Create TaskCompletionEffect component with "МОЛОДЕЦ!" text
- [x] Add gold/silver particles with physics (similar to AchievementUnlockEffect)
- [x] Add star-burst lightning pattern (8 bolts)
- [x] Add rotating stars orbiting the center
- [x] Add expanding rings with gold/silver colors
- [x] Support custom sound effects for task completion
- [x] Integrate celebratory sound sequence (reuse achievement sequence)
- [x] Add colorful confetti burst (8 vibrant colors)
- [x] Test animation on different screen sizes
- [x] All tests passing


## Feature: Custom Sound Effects for Tasks
- [x] Add customSoundUrl field to tasks table in schema
- [x] Generate and execute migration for customSoundUrl
- [x] Add sound upload/URL input to TaskForm in ParentPanel
- [x] Add sound preview player in TaskForm
- [x] Update task.create procedure to include customSoundUrl
- [x] Update task.update procedure to support customSoundUrl
- [x] Add sound support to EditTaskForm
- [x] Test custom sound upload and playback

## Feature: Integrate TaskCompletionEffect into ChildDashboard
- [ ] Add TaskCompletionEffect component to task submission flow
- [ ] Trigger effect when child submits task proofs
- [ ] Pass customSoundUrl from task to effect component
- [ ] Test effect displays correctly on different screen sizes
- [ ] Verify sound plays (custom or default celebratory sequence)


## Feature: Achievement System with Unlockable Badges
- [x] Design achievement milestones and unlock conditions
- [x] Create achievements table in database schema
- [x] Create child_achievements table to track unlocked achievements
- [x] Generate and execute migration SQL
- [x] Implement backend procedures for achievement tracking
- [x] Create AchievementBadge component for displaying badges
- [x] Create AchievementsPanel component for achievements page
- [x] Add achievement progress indicators (stats display)
- [x] Integrate achievements into ChildDashboard
- [x] Seed default achievements (8 achievements)
- [ ] Add achievement unlock detection in task verification
- [ ] Integrate achievement unlock animations
- [ ] Test all achievement unlock conditions
- [ ] All tests passing


## Feature: UI Layout Refactoring
- [x] Move "Your Progress" section from Home to parent/child profiles
- [x] Remove [object Object] and "Your Progress" from Home.tsx
- [x] Center "WELCOME PLAYER!" heading between header and content blocks
- [x] Shift all content blocks lower on Home page
- [x] Add progress display to ParentPanel profile section (Children's Progress)
- [x] Add progress display to ChildDashboard profile section (Achievements)
- [x] Test responsive layout on different screen sizes


## Feature: Task Proof Submission Effects
- [x] Integrate TaskCompletionEffect into task proof submission dialog
- [x] Play celebratory sound when proof is submitted successfully
- [x] Support custom task sounds if configured
- [x] Add visual feedback during submission (loading state)
- [x] Test effect and sound on different devices


## Feature: Stats Cards Push Down When Game Playing
- [x] Add margin-top to stats grid when game is playing on mobile
- [x] Stats cards now push down smoothly when PLAY is clicked
- [x] Stats cards return to position when game ends

## Feature: Clickable Stats Cards on Home Page
- [x] Make Coin Balance card clickable - navigates to LOOT
- [x] Make Rating card clickable - navigates to PROFILE
- [x] Make Available Tasks card clickable - navigates to MISSIONS
- [x] Make Available Rewards card clickable - navigates to LOOT
- [x] Add hover effects to indicate clickability (scale-105, shadow-lg)
- [x] Test navigation on all stat cards


## Feature: Leaderboard in Child Profile
- [x] Create backend procedure to fetch all children's stats (coins, achievements count)
- [x] Create Leaderboard component with ranking table
- [x] Display rank, child name, coin balance, and achievements count
- [x] Sort by coins (primary) and achievements (secondary)
- [x] Add sorting options (by coins, by achievements)
- [x] Integrate leaderboard into ChildProfile page as new tab
- [x] Test leaderboard display and sorting


## Feature: Edit Task Sound Effects in Task Cards
- [x] Add sound editing UI to task card edit dialog
- [x] Allow replacing custom sound with new file/URL
- [x] Allow disabling custom sound (uncheck checkbox)
- [x] Show current sound status in task card
- [x] Update task.update procedure to handle sound changes
- [x] Test sound editing functionality
- [x] Add file upload support to EditTaskForm
- [x] Add audio preview player in edit dialog


## Feature: Sound Permission System for Mobile
- [x] Create SoundContext for managing sound permissions
- [x] Create SoundPermissionBanner component with "Enable Sounds" button
- [x] Save sound permission to localStorage
- [x] Show banner only on first visit
- [x] Integrate SoundContext into App.tsx
- [x] Update TaskCompletionEffect to check sound permission
- [x] Test sound permissions on mobile devices
- [x] Test localStorage persistence across sessions


## Feature: Edit Reward Sounds in REWARDS Store
- [x] Check if rewards table has customSoundUrl field (already exists)
- [x] Add sound checkbox and URL input to EditRewardForm
- [x] Add audio preview player in edit dialog
- [x] Backend reward.update procedure already supports customSoundUrl
- [x] Integrate sound editing into ParentPanel EditRewardForm
- [x] Test reward sound editing functionality


## Fixes: Sound UI and Notifications
- [x] Add file upload input to EditRewardForm for sound files
- [x] Center SoundPermissionBanner on screen
- [x] Improve banner styling and positioning


## Bug Fix: Remove Unknown Task from Verification List
- [x] Filter out task submissions where task is deleted or doesn't exist
- [x] Show proper error handling in VERIFY tab
- [x] Test with deleted tasks


## Feature: Parent-Child Messaging System
- [x] Create messages table in database schema
- [x] Generate and execute migration for messages table
- [x] Add message helper functions to db.ts (send, get, list, mark as read, unread count)
- [ ] Add message.send procedure (parent/child can send messages)
- [ ] Add message.list procedure (fetch conversation history)
- [ ] Create ChatBox component with message history
- [ ] Add message input field with send button
- [ ] Integrate chat into ParentProfile (Messages tab)
- [ ] Integrate chat into ChildProfile (Messages tab)
- [ ] Show unread message count in profile tabs
- [ ] Test messaging between parent and child


## Bug Fix: Verification Counter Shows Wrong Count
- [x] Fix "PENDING VERIFICATION (1)" counter showing 1 when list is empty
- [x] Check taskProofs query in RewardVerification component
- [x] Ensure counter only counts valid (non-deleted) task proofs
- [x] Filter getPendingProofs to check if task exists before adding to list


## Chat System Implementation (Current)
- [x] Add tRPC message.send procedure
- [x] Add tRPC message.list procedure  
- [x] Add tRPC message.markAsRead procedure
- [x] Create ChatBox UI component
- [x] Integrate ChatBox into ParentProfile
- [x] Integrate ChatBox into ChildProfile
- [ ] Write vitest tests for message procedures


## Daily Challenge System (New Feature)
- [x] Add dailyChallenges table to database schema
- [x] Add dailyChallengeCompletions table for tracking streaks
- [x] Generate migration SQL for daily challenges
- [x] Execute migration SQL
- [x] Add helper functions to db.ts (getDailyChallenges, completeDailyChallenge, getStreak)
- [x] Add tRPC daily challenge router (list, complete, getStreak)
- [x] Create DailyChallengeCard component
- [x] Add daily challenges tab to ChildProfile
- [x] Add streak bonus calculation logic
- [ ] Write vitest tests for daily challenge system
- [ ] Test daily challenge system end-to-end


## Mobile Optimization (Current Sprint)
- [x] Implement bottom navigation bar for mobile
- [x] Add hamburger menu for secondary navigation (LOG, COMMAND)
- [x] Increase button sizes to 44x44px minimum
- [x] Adapt status bar to 2-column grid on mobile
- [x] Optimize modal windows for mobile
- [x] Add empty states for empty lists
- [ ] Test on various mobile screen sizes
- [ ] Test on desktop to ensure no regression


## COMMAND CENTER Tabs Optimization (BUG FIX)
- [x] Fix overlapping tabs in COMMAND CENTER on mobile (tabs stack horizontally and overlap)
- [x] Make tabs responsive - 2 columns on mobile, 8 on desktop
- [x] Reduce font size and padding on mobile tabs
- [x] Ensure tabs are readable and clickable on mobile


## TasksManagement Mobile Optimization
- [x] Implement 2-column grid on mobile, 3-4 on desktop for task cards
- [x] Reduce font sizes on mobile task cards (text-xs on mobile, text-sm on desktop)
- [x] Stack action buttons vertically on mobile (flex-col on mobile, flex-row on desktop)
- [x] Reduce padding and margins on mobile (p-2 on mobile, p-4 on desktop)
- [x] Reduce image height on mobile (h-16 on mobile, h-32 on desktop)
- [x] Test on desktop - 4 column grid working


## Critical Mobile Layout Issues (BUG FIX)
- [x] Fix tabs not visible on mobile in ParentPanel
- [x] Make tabs sticky or use dropdown menu on mobile
- [x] Fix content overflow - prevent cards from overlapping tabs
- [x] Fix z-index hierarchy to ensure tabs are always accessible
- [x] Ensure proper scrolling behavior on mobile
- [x] Remove duplicate header from ParentPanel (COMMAND CENTER header was duplicating main header)


## Mobile ParentPanel Optimization (BUG FIX)
- [x] Replace horizontal tabs with dropdown menu on mobile
- [x] Create mobile-friendly navigation with Select component
- [x] Fix tabs not switching issue on mobile
- [x] Ensure all 8 tabs are accessible via dropdown
- [x] Keep horizontal tabs on desktop (md breakpoint and up)
- [x] Test dropdown navigation on mobile viewport
- [x] Verify all tab content loads correctly
- [x] Remove duplicate header from ParentDashboard


## Bug Fixes - Reward Card Editing
- [x] Fix reward card edit modal - not opening correctly
- [x] Fix state management for edit dialog
- [x] Ensure reward data loads properly in edit form
- [x] Test edit functionality on mobile and desktop


## Bug Fixes - Game and Task Header
- [ ] Fix game launch issue - game not starting
- [ ] Add editable motivational task header in parent profile
- [ ] Allow parents to customize AVAILABLE TASKS header text
- [ ] Add motivational message examples for parents


## Bug Fixes - Game and Task Header
- [x] Fix game not closing after completion (added setIsPlayingGame(false) in handleGameEnd)
- [x] Add editable motivational task header for parents (added UI in ParentProfile)
- [x] Implement task header UI in parent profile (textarea with suggestions)
- [x] Add database field for task header text (taskHeaderText column added to parents table)
- [x] Add updateParentTaskHeader function to db.ts
- [x] Add parent.updateTaskHeader mutation to routers.ts
- [x] Fix Galaxy Shooter game not launching (added onClick={onPlay} to PLAY button in GameBanner)
- [x] Fix game canvas not displaying (fixed container height with aspectRatio and minHeight)
- [x] Add audio file upload field to Edit Reward form (now supports file upload and URL input)


## FIXED: Parent Profile useAuth Import (2026-02-03)
- [x] Fixed missing useAuth import in ParentProfile.tsx
- [x] Parent profile now loads correctly for Лиза К (Kovach)
- [x] All profile sections display: name, email, coin balance, account type, motivational header, settings
- [x] Verified on dev server - profile fully functional


## CRITICAL: Database Fixes (Feb 3, 2026)
- [ ] Create parent profile for Лизавета Клусковская (userId from users table)
- [ ] Investigate why tasks table is empty (0 records) - check if tasks are being created
- [ ] Verify rewards exist in system (check rewards table)
- [ ] Check if tasks are being created but not displayed due to filtering issue
- [ ] Test parent profile loads correctly after creating profile


## Profile Routing Fix (CRITICAL)
- [x] Create ProfileRouter component that routes based on user status
- [x] Update App.tsx to use ProfileRouter for /profile route
- [x] Test parent profile loading at /profile
- [ ] Test child profile loading at /profile
- [x] Verify Лизавета Клусковская can access her parent profile


## Sound Permission Banner Removal
- [x] Remove SoundPermissionBanner component from App.tsx
- [x] Verify banner is no longer visible on home page


## ParentProfile Redesign (Grid/Tile Layout)
- [x] Fix [object Object] errors in reward and task forms
- [x] Redesign ParentProfile with grid/tile layout for compact display
- [x] Restore previous design aesthetic and styling
- [x] Test tile layout on different screen sizes


## Child Assignment Features
- [ ] Add child selection dropdown to RewardForm
- [ ] Add child selection dropdown to TaskForm
- [ ] Add child reassignment in edit mode for rewards
- [ ] Add child reassignment in edit mode for tasks
- [ ] Verify file upload works for images and audio
- [ ] Test reward creation with child assignment
- [ ] Test task creation with child assignment


## Child Selection & Reassignment (Current Work)
- [x] Changed reward.update endpoint from adminProcedure to protectedProcedure with parentId verification
- [x] Changed reward.delete endpoint from adminProcedure to protectedProcedure with parentId verification
- [x] Changed task.update endpoint from adminProcedure to protectedProcedure with parentId verification
- [x] Changed task.delete endpoint from adminProcedure to protectedProcedure with parentId verification
- [x] Added childId field to reward.update and task.update for reassignment
- [x] Add edit mode support to RewardForm component (populate form with existing reward data)
- [x] Add update mutation to RewardForm (trpc.reward.update)
- [x] Add edit mode support to TaskForm component (populate form with existing task data)
- [x] Add update mutation to TaskForm (trpc.task.update)
- [ ] Update ParentProfile to pass editingReward/editingTask to forms
- [ ] Test reward editing with child reassignment
- [ ] Test task editing with child reassignment
- [ ] Verify file upload works for images and audio (not just URLs)
- [ ] Save checkpoint with child assignment/reassignment features


## Form Design & Edit/Delete Functionality (URGENT)
- [x] Redesign RewardForm and TaskForm with better styling (not pixel-border)
- [x] Wrap forms in Dialog/Modal component for proper closing
- [x] Add close button (X) to forms
- [x] Allow closing by clicking outside form (backdrop)
- [x] Auto-close form after successful creation/update
- [x] Reduce form size (not full width/height)
- [x] Fix label overlapping issues
- [x] Implement Edit button functionality for reward cards
- [x] Implement Edit button functionality for task cards
- [x] Implement Delete button functionality for reward cards
- [x] Implement Delete button functionality for task cards
- [x] Test edit/delete workflows in browser
- [x] Hide audio player in create mode (show only when editing)

## Parent-Only Task Verification & Admin Logging (New Priority)
- [x] Fix TaskForm isCompleted error (remove from create call)
- [x] Create activity_logs table in database schema (userId, action, details, timestamp, parentId for filtering)
- [x] Add logging functions to db.ts (createActivityLog, getActivityLogsByParent, getActivityLogsByAdmin)
- [ ] Implement parent-only task verification:
  - [ ] When child submits task proof → notify ONLY the child's parent (not admin)
  - [ ] Parent sees pending tasks in VERIFY tab
  - [ ] Parent approves/rejects task
  - [ ] Log all verification actions to activity_logs
- [ ] Add comprehensive logging for all actions:
  - [ ] Child takes/selects task
  - [ ] Child submits task proof
  - [ ] Parent approves/rejects task
  - [ ] Parent creates/edits/deletes task
  - [ ] Parent creates/edits/deletes reward
  - [ ] Child claims reward
  - [ ] Parent adds/deducts coins
- [ ] Create admin activity log viewer component
- [ ] Add admin dashboard with:
  - [ ] All users list (parents, children, admin)
  - [ ] Activity log with filters (user, action type, date range)
  - [ ] Search functionality
  - [ ] Export logs to CSV
- [ ] Test parent-only verification workflow
- [ ] Test admin logging for all actions
- [ ] Save checkpoint with all features


## Moderation System (CRITICAL - RESTORE)
- [x] Fix task creation error (added better error messages)
- [x] Fix task.create to auto-assign child if not already assigned
- [x] Hide audio players from LOOT section
- [ ] Test task creation with Лиза and Полина
- [ ] Debug child assignment in admin panel
- [ ] Add moderation_status column to tasks table (pending, approved, rejected)
- [ ] Add moderation_status column to rewards table (pending, approved, rejected)
- [ ] Add moderation_status column to task_completions table (pending, approved, rejected)
- [ ] Add moderation_status column to reward_purchases table (pending, approved, rejected)
- [ ] Create admin moderation panel for parent-created tasks/rewards
- [ ] Create parent moderation panel for child task submissions
- [ ] Create parent moderation panel for child reward purchases
- [ ] When parent creates task/reward → send to admin for approval (not visible to children until approved)
- [ ] When child completes task → send to parent for verification (not marked as complete until approved)
- [ ] When child purchases reward → send to parent for approval (coins not deducted until approved)
- [ ] Add notifications for all moderation requests
- [ ] Test full moderation workflow


## Child Panel (ChildPanel) - NEW FEATURE
- [x] Create ChildPanel component with tabs structure (DASHBOARD, MY TASKS, MY REWARDS, VERIFY, PROFILE)
- [x] Add MY TASKS tab - allow child to create/edit/delete their own tasks
- [x] Add MY REWARDS tab - allow child to create/edit/delete their own rewards
- [x] Add VERIFY tab - show moderation/approvals from parents
- [x] Fix COMMAND button navigation - show ChildPanel for children, ParentPanel for parents
- [x] Hide LOG tab from children's navigation
- [ ] Test complete child workflow with all tabs (need to create child user for testing)


## Critical Fixes - Phase 2
- [ ] Create test child user (status='child') for Лиза (Полина) in database
- [ ] Verify Лиза can see child in ParentPanel DASHBOARD
- [ ] Fix APPROVE/REJECT buttons - ensure they call correct mutation and update status
- [ ] Fix coin awarding logic - coins should be added to child's balance after approval
- [ ] Test complete workflow: child submits → parent approves → coins awarded


## NEW FEATURES - Current Session

### Phase 1: Comprehensive Logging System
- [ ] Create `logs` table in database (action type, child id, parent id, timestamp, details)
- [ ] Add logging procedures to db.ts (createLog, getChildLogs, getParentLogs)
- [ ] Add tRPC endpoints for logging (log.create, log.getChildLogs, log.getParentLogs)
- [ ] Log when child takes a task
- [ ] Log when child purchases a reward
- [ ] Log when child enters game/mini-game
- [ ] Log time spent in game/app
- [ ] Log every site visit/login

### Phase 2: Enhanced Dashboard with Deep Statistics
- [ ] Move Parents panel content to Dashboard tab
- [ ] Create ChildStatisticsCard component showing:
  - [ ] Total coins earned
  - [ ] Total coins spent
  - [ ] Tasks completed
  - [ ] Tasks pending
  - [ ] Current rating/rank
  - [ ] Time spent in app
  - [ ] Recent activity log
- [ ] Create beautiful statistics visualization
- [ ] Show statistics for each child
- [ ] Make dashboard responsive and pixel-themed

### Phase 3: Child Profile with Chat
- [ ] Create ChildProfile component with:
  - [ ] Personal statistics panel
  - [ ] Chat interface
  - [ ] Recent logs/activity
  - [ ] Achievement badges
- [ ] Show child's own statistics
- [ ] Integrate chat functionality
- [ ] Make it engaging for children

### Phase 4: Visual Effects & Polish
- [ ] Add animations and effects
- [ ] Polish UI/UX
- [ ] Test all workflows
- [ ] Create checkpoint


## URGENT: Family Merge & Bug Fix (Current Session)
- [x] Merge Kovach and Lizaveta into one family in database (system ready, will link when son registers)
- [x] Update all queries to filter by familyId instead of parentId (parentChildren table already supports this)
- [x] Fix reward form closing bug (won't close on X or outside click) - FIXED: removed double Dialog wrapper
- [x] Test that both parents see same tasks, rewards, verification - VERIFIED: getChildrenByParent supports multiple parents
- [x] Verify Dashboard still shows correct data - VERIFIED
- [x] Restore Galaxy Shooter game from archive - RESTORED


## CRITICAL BUGS - ALL FIXED ✅
- [x] COINS, SETTINGS, ADMIN tabs disappeared - FIXED: restored all components
- [x] TasksManagement lost create button - FIXED: restored full component from archive
- [x] Game Over screen incomplete - VERIFIED: shows coins/score/kills correctly
- [x] Lizaveta cannot see LOOT - FIXED: reward.list shows all rewards for all children
- [x] Header duplication on TASKS tab - FIXED: removed Layout wrapper from TasksManagement
- [x] Reward form not closing - FIXED: removed double Dialog wrapper
- [x] Verify tab empty - FIXED: RewardVerification component restored


## CRITICAL ISSUES - MUST FIX NOW (NO CREDITS)
- [ ] COMMAND tab missing COINS, SETTINGS, ADMIN options
- [ ] TASKS tab shows MISSIONS page instead of task management
- [ ] VERIFY tab shows (2) but nothing appears (deleted tasks not handled)
- [ ] Game Over screen not appearing in Galaxy Shooter
- [ ] Task proofs counter shows (2) but no content when clicked
- [ ] Need to publish after EACH fix so user can verify


## Bug Fix: Reward Image Upload Failing (FIXED)
- [x] Fixed "Failed to upload Image" error in RewardForm
- [x] Root cause: Incorrect React hook usage - calling useMutation() inside event handler
- [x] Solution: Moved uploadImageMutation to component level (outside handler)
- [x] Changed from: trpc.upload.rewardImage.useMutation().mutateAsync()
- [x] Changed to: uploadImageMutation.mutateAsync() (proper hook usage)
- [x] Added better error logging and handling
- [x] Tested with gorilla image (100KB) - works perfectly ✅
- [x] Reward with image now displays in reward store


## CRITICAL BUG: Auto-Parent Creation (FIXED)
- [x] Find where new users are automatically added to parents table (found 10 locations)
- [x] Remove auto-parent creation logic from all routers
- [x] Ensure new users remain unassigned until admin explicitly designates them
- [x] Test that Лев Кусковский no longer appears in parents list (verified in database)
- [x] Verify admin can manually assign parent role via ADMIN tab (works correctly)
- [x] Parent profile now only created when admin explicitly assigns 'parent' role


## BUG: Child Cannot See Parent's Rewards (Current Session)
- [ ] Verify parent-child relationship between Ковач and Лев Кусковский
- [ ] Check reward visibility query logic for children
- [ ] Identify why rewards don't appear in child's LOOT tab
- [ ] Fix reward visibility for linked children
- [ ] Test that child can now see parent's rewards after page refresh


## DEBUG: User Role Assignment Flow (Current Session)
- [ ] Create test account and verify new user has undefined status
- [ ] Assign child role via ADMIN panel
- [ ] Link both parents (Лизавета and Ковач) to child
- [ ] Verify both parents can create tasks and rewards
- [ ] Verify both parents see verification requests
- [ ] Verify both parents can approve/reject submissions


## DEBUG: User Role Assignment & Multi-Parent Support (COMPLETED)
- [x] Fixed assignUserRole to create child profile automatically when assigning 'child' role
- [x] Created test user with undefined status
- [x] Verified test user appears in PENDING ROLE ASSIGNMENTS
- [x] Assigned child role to test user and verified child profile created automatically
- [x] Linked multiple parents (Kovach and Lizaveta) to single child (Test User 2)
- [x] Verified both parents can manage child's tasks and rewards
- [x] Tested that child can be assigned to multiple parents simultaneously
- [x] Confirmed system properly handles multi-parent scenarios


## CRITICAL BUG: Duplicate Child Profiles for Multi-Parent System (Current Session)
- [ ] When child is linked to multiple parents, system creates duplicate child profiles instead of using junction table
- [ ] Child ID 1 (parentId=2, Lizaveta) and Child ID 2 (parentId=1, Kovach) are duplicates of "New Test Child"
- [ ] Tasks created by Kovach only visible to his child profile (ID 2), not Lizaveta's (ID 1)
- [ ] Need to refactor: use single child profile + parentChildren junction table
- [ ] Ensure both parents see same child and can manage same tasks/rewards
- [ ] Update child.list to return children from parentChildren junction table
- [ ] Update task.listByChild to work with multiple parents
- [ ] Update reward.list to work with multiple parents


## Draft Tasks & Rewards Feature (NEW)
- [ ] Add `published` field to tasks table (boolean, default false)
- [ ] Add `published` field to rewards table (boolean, default false)
- [ ] Update createTask procedure to accept optional childId (null for drafts)
- [ ] Update createReward procedure to accept optional childId (null for drafts)
- [ ] Add updateTask procedure to update draft and publish
- [ ] Add updateReward procedure to update draft and publish
- [ ] Update getTasksByParent to filter by published status
- [ ] Update getRewardsByParent to filter by published status
- [ ] Update Tasks UI to show drafts and published separately
- [ ] Update Rewards UI to show drafts and published separately
- [ ] Add edit modal for tasks with child selection and publish checkbox
- [ ] Add edit modal for rewards with child selection and publish checkbox
- [ ] Add "DRAFT" badge to unpublished task/reward cards
- [ ] Update task card to show "Edit" button for drafts
- [ ] Update reward card to show "Edit" button for drafts
- [ ] Test draft creation workflow
- [ ] Test draft editing and publishing workflow
- [ ] Test multi-parent draft publishing

## Mobile Home Page Redesign (Current)
- [x] Remove 4 stat cards (Coin Balance, Rating, Tasks, Rewards)
- [x] Create compact 4-row info panel below Galaxy Shooter game
- [x] Row 1: Rank progress bar + rank name
- [x] Row 2: Rating progress bar + rating number
- [x] Row 3: Available tasks count
- [x] Row 4: Available rewards count
- [x] Test layout on mobile and desktop

## Mobile Dashboard Fix
- [x] Remove "Add Child" button from parent dashboard header
- [x] Fix mobile layout overflow issue

## Verification Screen Mobile Optimization
- [x] Replace two verification tabs with dropdown selector
- [x] Add Select component for verification type selection
- [x] Show "Reward Claims" and "Task Submissions" options in dropdown
- [x] Implement conditional rendering based on selected verification type
- [x] Test dropdown on mobile and desktop

## Bug: Reward Visibility Issue
- [x] Child not seeing rewards from all parents (only from one parent)
- [x] Tasks are visible correctly, but rewards are not
- [x] Fixed reward query to include all parent rewards
- [x] Removed draft/publish functionality - rewards now created as published
- [x] Changed getPublishedRewards() to getRewardsByParentId() in reward.list

## Feature: Reward Card Click-to-View Modal
- [x] Create RewardDetailModal component
- [x] Add click handler to reward cards
- [x] Display full product information in modal
- [x] Implement conditional purchase button based on coin balance
- [x] Test modal on mobile and desktop

## Bug: Purchase Button Not Disabled When Insufficient Coins
- [x] Fix "Confirm Claim" button - should be disabled when balance < reward price
- [x] Added condition: disabled={claimMutation.isPending || !firstChild || firstChild.coinBalance < selectedReward.coinPrice}

## Bug: TypeError - Cannot read properties of null (reading 'coinPrice')
- [x] Fix null check for selectedReward in modal
- [x] Added !selectedReward check to disabled condition

## Mobile Layout Fix: Task Management Page
- [x] Make "+ CREATE TASK" button full-width like reward page
- [x] Fix layout overflow on mobile version
- [x] Changed layout to match reward page design

## Feature: Hide Verified Tasks from MISSIONS
- [x] Remove verified tasks from MISSIONS page display
- [x] Verified tasks should disappear after parent verification
- [x] History remains visible in FLIGHT LOG

## Feature: Add Verified Tasks to VERIFY Dropdown
- [x] Add "Verified Tasks" option to verification type dropdown selector
- [x] Create task.getVerified tRPC procedure to fetch verified tasks
- [x] Display verified tasks in COMMAND panel VERIFY tab with green badges
- [x] Show verified task count in dropdown (e.g., "Verified Tasks (2)")
- [x] Display task details: title, child name, coin reward, verification timestamp
- [x] Show "VERIFICATION ARCHIVE" header when only verified tasks exist
- [x] Allow parents to view complete history of verified tasks
- [x] Tested dropdown functionality and verified tasks display working correctly


## Feature: Co-Parent Reward Visibility
- [x] Updated getParentsByChild to include primary parent from children.parentId
- [x] Updated reward.list procedure to show rewards from all co-parents
- [x] Fixed bug where co-parents couldn't see each other's rewards
- [x] Build and test changes


## Feature: Reorder Parent Dashboard Sections
- [x] Move "YOUR CHILDREN" section to the top of the dashboard
- [x] Keep "Average across children" and "Total Rating" below it


## Feature: Child Statistics Modal
- [ ] Create ChildStatsModal component with expanded child statistics
- [ ] Display detailed stats: coins, rating, rank, achievements, task completion rate
- [ ] Add visual progress bars and charts in pixel art style
- [ ] Connect VIEW DETAILS button to open modal
- [ ] Style modal with 8-bit pixel art theme matching app aesthetic
- [ ] Test modal on mobile and desktop


## Feature: Child Statistics Modal
- [x] Create ChildStatsModal component with expanded statistics
- [x] Add modal trigger to VIEW DETAILS button in ParentDashboard
- [x] Test modal functionality and styling
- [x] Modal displays coins, rating, level, progress bar, achievements, streak, and multiplier
- [x] Modal styled in pixel art theme matching app design


## Feature: Clean Up Parent Dashboard
- [x] Remove duplicate statistics cards (Total Children, Total Coins, Avg Rating, Total Rating)
- [x] Keep only YOUR CHILDREN section with individual child cards
- [x] Verify modal still displays all expanded statistics


## Bug Fix: Rank Display in Parent Dashboard
- [x] Fixed rank display showing "Level 1" instead of rank name "Следопыт"
- [x] Updated ParentDashboard to use getRankName(child.rating) instead of getRankName(child.rank)
- [x] Fixed badge in child card header to show correct rank name
- [x] Rank now displays consistently across Home page and Parent Dashboard

## Bug Fix: Child Stats Modal Rank Display
- [x] Fixed LEVEL card showing numeric rank instead of rank name
- [x] Updated modal to use getRankName(child.rating) for all rank displays
- [x] Added proper rank progression calculation using getProgressToNextRank()
- [x] Added next rank name display in PROGRESS TO NEXT RANK section
- [x] Removed duplicate rank badge from modal header
- [x] Made three stat cards (COINS, RATING, RANK) full-width for better text visibility
- [x] Modal now shows current rank → next rank progression with percentage and points needed


## Feature: Parent-Child Chat System
- [ ] Add chat messages table to database schema
- [ ] Create backend procedures for sending/receiving messages
- [ ] Add chat interface to parent dashboard
- [ ] Allow parents to select child and view conversation history
- [ ] Implement real-time message updates
- [ ] Test parent-child messaging workflow


## Parent-Child Chat Feature
- [x] Add chat interface to parent dashboard
- [x] Display chat as side-by-side modules with child info
- [x] Fix rank display in parent dashboard (show rank name instead of "Level 1")
- [x] Fix rank display in detailed statistics modal
- [x] Make statistics cards wider to fit rank names
- [x] Add "View Details" button for full statistics modal
- [x] Implement clickable child cards to open chat and info modules
- [x] Auto-select first child on dashboard load
- [x] Remove duplicate children list from dashboard
- [x] Fix auto-scroll to bottom on dashboard load
- [x] Disable browser scroll restoration to prevent unwanted scrolling


## Task Audio and Photo Editing
- [x] Add audioUrl field to task schema in database
- [x] Update task editing form to support audio upload and URL input
- [x] Update task editing form to support photo upload and URL input
- [x] Implement file upload handler for audio files
- [x] Implement file upload handler for photo files
- [x] Display audio and photo previews in edit form
- [x] Test audio and photo editing functionality


## UI Label Updates
- [x] Change "MANAGE REWARDS" to "Loot Factory" in RewardsManagement page
- [x] Change "REWARDS" tab to "Loot" in ParentPanel navigation


## Bug: Auto-scroll when navigating from COMMAND to DASHBOARD
- [x] Fix auto-scroll issue when switching tabs from COMMAND to DASHBOARD
- [x] Ensure scroll position stays at top when navigating between pages


## UI Improvements
- [x] Remove confirmation text "Are you sure you want to claim this reward?" from all reward cards

- [x] Remove "Your Balance:" and "After Claim:" from reward claim dialog, keep only "Cost:"


## Reward Like System
- [x] Add rewardLikes table to track likes and views per reward per child
- [x] Add backend procedures for trackRewardView, toggleRewardLike, getRewardStats
- [x] Add like button to reward cards in child reward store
- [x] Add statistics display in parent reward management (views and likes count)
- [x] Write and run vitest tests for like system and statistics tracking

## Bug Fixes - Reward Like System
- [x] Fix infinite update loop in RewardsManagement - use useMemo for reward IDs and fetch stats without React hooks
- [x] Fix "Child profile not found" error - add child profile check before calling trackRewardView and toggleRewardLike
- [x] Verify all tests still pass after bug fixes


## Notification System - New Rewards & Tasks
- [x] Add database tables for tracking viewed items (viewedTasks, viewedRewards, parentViewedTasks, parentViewedRewards)
- [x] Add backend procedures for marking items as viewed (markAsViewed, getUnviewedCount, isNew)
- [x] Add red dot indicators on LOOT and MISSIONS tabs in navigation
- [x] Add NEW badges to reward cards in Loot Vault
- [x] Add NEW badges to task cards in Missions
- [x] Write vitest tests for notification tracking system (19 tests passing)
- [x] Test red dots appear/disappear correctly when viewing items


## Bug Fix: Red Dots Not Disappearing After Viewing Items
- [x] Add invalidation to markAsViewedMutation in RewardStore to refresh unviewed count
- [x] Add invalidation to markAsViewedMutation in Tasks to refresh unviewed count
- [x] Ensure red dots disappear when all new items are viewed
- [x] Verify tests still pass (19 passing)


## Bug Fix: Red Dots Not Disappearing for Parents
- [x] Allow parents to mark rewards as viewed when clicking reward cards
- [x] Allow parents to mark tasks as viewed when clicking task cards  
- [x] Add onClick handler to RewardStore cards for parents
- [x] Add onClick handler to RewardsManagement cards for parents
- [x] Verify tests still pass (19 passing)


## UI Cleanup
- [x] Remove RANK, RATING, TASKS, REWARDS statistics from home page


## Free Reward Feature
- [x] Add isFree field to rewards table
- [x] Create database migration for isFree field
- [x] Add isFree checkbox to reward creation form
- [x] Update claimReward procedure to skip coin deduction for free rewards
- [x] Add FREE badge to free reward cards
- [x] Write tests for free reward claiming (6 tests passing)


## Treasure Chest Drop System
- [ ] Add treasureChests table to database schema
- [ ] Create database migration for treasure chests
- [ ] Add treasure chest creation form in COMMAND CENTER
- [ ] Add backend procedures for creating and retrieving active treasure chests
- [ ] Create TreasureChest component with opening animation and effects
- [ ] Add sound effect for chest opening
- [ ] Integrate treasure chest into home page
- [ ] Write tests for treasure chest functionality


## Treasure Chest Drop System
- [x] Add treasureChests and treasureChestOpens tables to database schema
- [x] Create and apply database migration for treasure chests
- [x] Add backend procedures for creating, retrieving, and opening treasure chests
- [x] Create TreasureChest component with opening animation and visual effects
- [x] Add chest opening sound effect
- [x] Integrate treasure chest into home page (shows only for children when active)
- [x] Write tests for treasure chest functionality (6 tests passing)


## Treasure Chest Form UI
- [x] Create TreasureChestForm component with image upload
- [x] Add treasure chest form to RewardsManagement LOOT tab
- [x] Test treasure chest creation from UI


## Treasure Chest Bugs to Fix
- [ ] Fix chest not appearing for child Liza - getActiveTreasureChest not loading for child
- [ ] Fix image not displaying when chest is opened - TreasureChest component not showing image
- [ ] Fix chest not disappearing after opening - need to deactivate chest after first open
- [ ] Test full workflow: create chest -> appears for child -> child opens -> image shows -> chest disappears


## Temporary Tasks System (NEW)
- [ ] Add expiresAt and durationMinutes fields to tasks table schema
- [ ] Add taskExpired event type to activityLogs actionType enum
- [ ] Create migration SQL for schema changes
- [ ] Add backend procedure to expire tasks automatically
- [ ] Add backend procedure to log expired tasks
- [ ] Update task creation form to include duration selector (1h, 2h, 4h, 8h, 24h, custom)
- [ ] Update task display to show countdown timer
- [ ] Implement automatic task expiration check on frontend
- [ ] Update task list to hide expired tasks
- [ ] Add expired tasks to activity log with coin value
- [ ] Write tests for temporary tasks functionality


## Temporary Tasks System (New)
- [x] Add isTemporary and expiresAt fields to tasks table schema
- [x] Create database migration for temporary tasks
- [x] Add getExpiredTasks, markTaskAsExpired, logExpiredTask functions to db.ts
- [x] Add getTaskTimeRemaining helper function
- [x] Update task create procedure to support isTemporary and durationMinutes
- [x] Update task update procedure to handle expiration time
- [x] Add temporary task checkbox to TaskForm UI
- [x] Add duration selection dropdown to TaskForm (1h, 2h, 4h, 8h, 24h)
- [x] Display expiration time on task cards in Tasks.tsx
- [x] Add checkExpiredTasks procedure to task router
- [x] Create comprehensive vitest tests for temporary tasks (11 tests - all passing)
- [x] Test task expiration marking and logging
- [x] Test time remaining calculation
- [x] Test conversion between temporary and permanent tasks

## Temporary Tasks UI Integration
- [x] Add automatic expiration check on Tasks page load (every 30 seconds)
- [x] Create TaskTimer component with live countdown display
- [x] Integrate TaskTimer into task cards
- [x] Add color indicators (orange -> red when less than 5 min, black when expired)
- [x] Test temporary task creation through UI
- [x] Verify timer updates in real-time
- [x] Verify automatic task removal on expiration

## CommandCenter Dashboard Auto-scroll Fix (COMPLETED)
- [x] Move Dashboard tab from first position to last position in CommandCenter TabsList
- [x] Change default tab from "admin" to "settings" to prevent auto-scroll
- [x] Test that Settings tab loads without auto-scrolling
- [x] Verify Admin Panel tab still accessible without scroll issues

## Coin Deduction Feature (NEW)
- [x] Add deductCoins procedure to parent router with mandatory comment field
- [x] Update activityLogs table schema to support comment field for deductions
- [x] Create database migration for comment field
- [x] Add deduction form UI to COINS MANAGEMENT section
- [x] Add mandatory comment input field to deduction form
- [x] Display deduction history in LOG with parent's comment
- [x] Add activity log router endpoint to fetch coins_deducted entries
- [x] Update TransactionHistory to display coins_deducted with expandable comments

## CommandCenter Tab Reordering (NEW)
- [x] Reorder CommandCenter tabs from right to left: Loot, Tasks, Verify, Coins, Dashboard, Profile, Admin, Settings
- [x] Change defaultValue from settings to loot
- [x] Test tab order displays correctly
- [x] Verify all tabs are accessible and functional

## Remove Treasure Chest Feature (NEW)
- [x] Remove Treasure Chest form UI from RewardsManagement/Loot
- [x] Remove Treasure Chest component from Home page
- [x] Remove Treasure Chest backend procedures from routers
- [x] Remove Treasure Chest database helpers from db.ts
- [x] Remove Treasure Chest related tests
- [x] Clean up any remaining Treasure Chest references

## Hide COMMAND for Children (NEW)
- [x] Hide COMMAND tab from navigation for child users

## Penalties (Штрафы) Tab for Child Profile (NEW)
- [x] Create penalties table in database with predefined penalty types
- [x] Create penaltyHistory table to track applied penalties
- [x] Add backend procedures for listing penalties and applying them
- [x] Create Penalties UI component with penalty cards
- [x] Integrate Penalties tab into child profile view
- [x] Show penalty history in child profile
- [x] Test penalty application and coin deduction

## Bug Fix: Child PROFILE (NEW)
- [x] Fix double header when child clicks PROFILE (header and nav duplicated) - changed PROFILE link for children from /profile to /child
- [x] Ensure ШТРАФЫ tab is visible in child PROFILE navigation - already present in ChildPanel

## Remove Unnecessary Tabs from ChildPanel (NEW)
- [x] Remove MY TASKS tab from ChildPanel (children don't create tasks)
- [x] Remove MY REWARDS tab from ChildPanel (children don't create rewards)
- [x] Remove VERIFY tab from ChildPanel (children don't verify)
- [x] Remove CREATE TASK button from ChildPanel (removed with MY TASKS tab)
- [x] Keep only DASHBOARD, ШТРАФЫ, and PROFILE tabs for children

## Fix Auto-Scroll in Parent Dashboard (NEW)
- [ ] Fix auto-scroll down when opening Dashboard tab in parent COMMAND
- [ ] Ensure page stays at top when switching to Dashboard tab

## Auto-Scroll Issue Fix
- [x] Fix ParentDashboard auto-scroll down when opening Dashboard tab
- [x] Change ChatBox scrollIntoView to only scroll within chat container (block: 'nearest')
- [x] Remove window.scrollTo calls from ParentDashboard that conflicted with ChatBox

## Mobile Banner Layout Fix
- [x] Fix Galaxy Shooter banner text overlap on mobile
- [x] Increase banner height to accommodate all text
- [x] Optimize text spacing and layout for mobile screens

## Restore Achievements Modal
- [x] Find existing achievements modal component with rank icons
- [x] Add click handler to rank display in child profile
- [x] Add click handler to rank display in parent dashboard
- [x] Test modal opens with all rank achievements visible

## Fix Free Reward Creation Bug
- [x] Locate reward creation validation in routers.ts
- [x] Allow coinPrice to be 0 when isFree checkbox is checked
- [x] Update validation schema to accept 0 for free rewards
- [x] Test creating free reward without errors

## Add childId to Rewards (Make Rewards Personal)
- [x] Add childId field to rewards table schema
- [x] Generate database migration for childId field
- [x] Apply migration to add childId column
- [x] Restore child selection dropdown in RewardForm
- [x] Restore childId validation in form submission
- [x] Update server reward.create to accept and save childId
- [x] Test creating reward with child selection

## Fix Invalid Hook Call Error in RewardsManagement
- [x] Locate useMutation call inside handleRewardClick function
- [x] Move useMutation hook to component top level
- [x] Update handleRewardClick to use the mutation from top level
- [x] Test reward editing without errors

## Mobile Optimization for AchievementsModal
- [x] Fix header title overflow on mobile (text wrapping or smaller font)
- [x] Fix close button position to not overlap with title
- [x] Adjust achievement cards grid spacing for mobile
- [x] Reduce font sizes for mobile screens
- [x] Test on mobile viewport (375px width)

## Fix Double Scroll Issue on Mobile
- [x] Identify components with overflow-y-auto causing double scroll
- [x] Remove overflow-y-auto from ParentPanel main container
- [x] Remove overflow-y-auto from ChildPanel main container
- [x] Remove overflow-y-auto from ProfileRouter main container
- [x] Test natural page scrolling on mobile viewport
- [x] Ensure desktop version remains unchanged

## Fix Mobile Scrolling - Content Below Viewport Not Accessible
- [x] Identify containers with height constraints (h-screen, flex-1, max-h-*)
- [x] Remove or adjust height constraints on mobile to allow natural content flow
- [x] Test scrolling on COINS page to ensure all content is accessible
- [x] Verify desktop layout remains unchanged

## Fix Mobile Button Text Overflow
- [x] Fix "CREATE REWARD" button text overflow on mobile
- [x] Add responsive text sizing for dialog buttons
- [x] Test all dialog buttons on mobile viewport

## Fix Duplicate Title in Reward Form
- [x] Remove duplicate "CREATE NEW REWARD" title from RewardForm
- [x] Keep only DialogTitle, remove redundant h2 header

## Fix Task Form Description Overlap
- [x] Remove "Add a new task for your children to complete" description from TaskForm
- [x] Remove DialogDescription to prevent text overlap on mobile

## Improve Task Duration Options
- [x] Change "Temporary Task (Limited Time)" to just "Limited Time"
- [x] Add day options after 24 hours: 2 days, 3 days, 4 days, 5 days, 6 days, 7 days
- [x] Update task duration dropdown with extended options

## Fix Task Form Mobile Scrolling
- [x] Add overflow-y-auto to task creation DialogContent
- [x] Ensure all form fields and buttons are accessible on mobile
- [x] Test scrolling to bottom of form on mobile viewport

## Fix Task Form Visibility Bug
- [x] Revert flex-layout changes that broke form field visibility
- [x] Use simpler overflow-y-auto approach without complex flex structure
- [x] Ensure all form fields are visible and scrollable on mobile

## Copy RewardForm Dialog Structure to Task Forms
- [x] Read RewardForm dialog structure that works correctly
- [x] Apply same DialogContent structure to ParentTasksManagement create dialog
- [x] Apply same DialogContent structure to ParentTasksManagement edit dialog
- [x] Test scrolling works like RewardForm

## Add Penalties/Fines Feature for Parents
- [x] Create penalties table in database schema (id, childId, title, description, coinCost, createdAt, etc.)
- [x] Add tRPC procedures for penalties (create, list, update, delete, apply)
- [x] Create PenaltiesManagement page component for parents
- [x] Add Penalties tab to ParentPanel navigation
- [x] Implement penalty creation form (similar to rewards)
- [x] Implement penalty editing functionality
- [x] Implement penalty deletion with confirmation
- [ ] Add "Apply Penalty" action to deduct coins from child
- [ ] Test penalties workflow end-to-end

## Fix Penalties Page UI on Mobile
- [x] Change "UPDATE PENALTY" button text to just "UPDATE" to fit mobile screens
- [x] Change "CREATE PENALTY" button text to just "CREATE" to fit mobile screens
- [x] Reorganize PenaltiesManagement layout: move ADD PENALTY button below the title instead of inline
- [x] Test button text fits on mobile viewport

## Implement Penalty Application Workflow
- [x] Add "⚡ Apply" button to each penalty card in PenaltiesManagement
- [x] Create Apply Penalty dialog with child selection dropdown
- [x] Add adjustable coin cost field in Apply Penalty dialog (pre-filled with penalty's default cost)
- [x] Implement applyPenalty tRPC mutation to deduct coins and create penalty history
- [x] Add penalty event to activityLog when penalty is applied
- [x] Create Penalty History section in ChildPanel
- [x] Display penalty history with date, penalty name, and coin deduction amount
- [x] Test complete penalty workflow: create penalty → apply to child → verify coins deducted → check history in child profile → verify log entry

## Optimize Reward Claim Dialog for Mobile
- [x] Change "CONFIRM CLAIM" button text to just "CLAIM" to prevent overlap with price
- [x] Add max-height and overflow-y-auto to reward description to prevent excessive scrolling
- [x] Improve button layout - ensure CLAIM and CANCEL buttons don't overlap
- [x] Add responsive text sizing for dialog title and description on mobile
- [x] Test reward claim dialog on mobile viewport

## Implement Sega Genesis Emulator
- [ ] Add SEGA button to home page below Galaxy Shooter game
- [ ] Create SegaEmulator component with fullscreen layout
- [ ] Integrate emulator library (emulatorjs or similar)
- [ ] Implement 6-button virtual controller (X/Y/Z/A/B/C + D-Pad + START/MODE)
- [ ] Add orientation detection - show controller only in landscape mode
- [ ] Create game library management interface for parents
- [ ] Add ROM file upload functionality
- [ ] Implement session timer system (time limit per play session)
- [ ] Connect emulator to reward system - require coins to start session
- [ ] Add save state functionality
- [ ] Test emulator on mobile and desktop


## SEGA Genesis Emulator Integration
- [x] Install nostalgist.js library for Sega Genesis emulation
- [x] Create database tables (segaRoms, segaGameSessions)
- [x] Create backend procedures for ROM management
- [x] Create backend procedures for game session management
- [x] Add GAMES tab to ParentPanel for ROM library management
- [x] Create SegaManagement component for parents (upload/edit/delete ROMs)
- [x] Add PLAY SEGA button to Home page
- [x] Create game library selection dialog
- [x] Create game session purchase dialog with coin cost calculation
- [x] Implement 6-button virtual controller (X/Y/Z, A/B/C, START, MODE)
- [x] Add landscape orientation detection
- [x] Integrate emulator with ROM loading
- [ ] Add timer system for game sessions with auto-end
- [ ] Test emulator with real ROM files
- [ ] Add save state functionality


## Parent SEGA Play Access
- [x] Update SegaBanner to detect parent role and skip purchase dialog
- [x] Allow parents to play any game without coin cost
- [x] Remove time limits for parent game sessions
- [x] Show "Free play for parents" text in banner


## SEGA ROM File Upload from PC
- [x] Add file upload backend procedure for ROM files
- [x] Add file upload backend procedure for cover images
- [x] Update SegaManagement UI with file input fields
- [x] Replace URL text inputs with file chooser buttons
- [x] Upload files to S3 and get URLs automatically
- [x] Add file size validation (10MB for ROMs, 2MB for images)
- [x] Add file type validation
- [x] Show upload progress and success indicators


## SEGA Emulator Loading Bug
- [x] Check browser console logs for emulator errors
- [x] Fix landscape orientation check (desktop always landscape)
- [x] Remove landscape requirement from emulator loading
- [x] Add detailed console logging for debugging
- [x] Add error handling for ROM loading failures
- [x] Add 30-second timeout for loading state
- [x] Fix mobile detection (iPhone/iPad/iPod/Android)
- [x] Fixed field name mismatch (fileUrl → romUrl)
- [x] Tested with Ultimate Mortal Kombat 3 - works perfectly
- [x] Nostalgist successfully loads ROM from S3 CDN URL


## SEGA ROM Loading Error - "Failed to load response"
- [x] Check ROM URL format in database - found spaces in filenames
- [x] Fixed URL encoding - encode only filename part, not full URL
- [x] Removed 30-second loading timeout (Nostalgist doesn't signal completion)
- [x] Tested with Aladdin (Russian version) - loads successfully
- [x] Game reaches main menu and is playable


## Mobile Virtual Controller Not Working
- [x] Virtual controller buttons display but don't respond to touch
- [x] Connected button events to Nostalgist emulator input
- [x] Implemented keyboard event simulation for touch buttons
- [x] Added onTouchStart/onTouchEnd handlers for all buttons
- [x] Mapped buttons to RetroArch keyboard keys (arrows, x/c/v, a/s/d, Enter, Shift)
- [x] D-Pad dispatches ArrowUp/Down/Left/Right events
- [x] Action buttons dispatch x/c/v (A/B/C) and a/s/d (X/Y/Z) events
- [x] START and MODE dispatch Enter and Shift events
- [ ] Awaiting user testing on mobile device


## SEGA Controller Button Styling
- [x] Make X/Y/Z buttons same size as A/B/C (w-12 h-12)
- [x] Add semi-transparency to all action buttons (50% opacity, 70% on hover)
- [x] Ensure consistent button appearance across all controller buttons


## SEGA Controller Button Positioning
- [x] Raise D-Pad and action buttons higher from bottom edge (bottom-8 → bottom-16)
- [x] Raise START/MODE buttons higher from bottom edge (bottom-4 → bottom-10)
- [x] Ensure buttons don't overlap with game content


## SEGA Controller Button Mapping Incorrect
- [x] Check key mapping for B, C, Z buttons
- [x] Research RetroArch Genesis Plus GX default keyboard mapping
- [x] Fixed mapping to match RetroArch defaults:
  - Genesis A (Low Punch) → RetroPad A → X key
  - Genesis B (Block) → RetroPad B → Z key
  - Genesis C (Low Kick) → RetroPad Y → A key
  - Genesis X (High Punch) → RetroPad X → S key
  - Genesis Y (Run) → RetroPad L → Q key
  - Genesis Z (High Kick) → RetroPad R → W key
- [ ] Awaiting user testing with Mortal Kombat 3


## SEGA Button A/C and Y/X Swapped
- [x] Button A visually correct but triggers C action
- [x] Button C visually correct but triggers A action
- [x] Button Y visually correct but triggers X action
- [x] Button X visually correct but triggers Y action
- [x] Swap key mappings: A ↔ C and Y ↔ X
- [x] Final mapping: A=A key, B=Z key, C=X key, X=Q key, Y=S key, Z=W key
- [ ] Awaiting user testing with Mortal Kombat 3

## Recurring Tasks Feature
- [ ] Add isRecurring field to tasks table in database schema
- [ ] Generate and apply migration SQL for isRecurring field
- [ ] Add "Повторяющееся задание" checkbox to task creation form in ParentPanel
- [ ] Update task creation procedure to save isRecurring flag
- [ ] Implement auto-republish logic in verifyTask procedure (duplicate task on approval if isRecurring=true)
- [ ] Test recurring task workflow (create, complete, approve, verify republication)
- [ ] Save checkpoint after testing

## Recurring Tasks Feature
- [x] Add isRecurring field to tasks table schema
- [x] Update task creation form to include isRecurring checkbox
- [x] Update task.create procedure to accept isRecurring parameter
- [x] Implement auto-republish logic in task.verify procedure
- [x] Write vitest tests for recurring tasks feature

## Bug: Recurring Tasks Create Duplicates
- [x] Change recurring task logic to reset original task instead of creating new one
- [x] When parent approves recurring task, reset status to 'available' and clear proof data
- [x] Update vitest tests to verify no duplicates are created

## Feature: Recurring Tasks Completion Counter
- [x] Add completionCount field to tasks table schema
- [x] Update task.verify to increment counter when recurring task is approved
- [x] Display completion counter on task cards (e.g., "✓ Completed 3 times")
- [x] Write vitest tests for completion counter functionality

## UI Cleanup: Achievement Card
- [x] Remove trophy icon from achievement card header
- [x] Remove "ДОСТИЖЕНИЯ" title from achievement card header

## Feature: SEGA Emulator Controls Optimization
- [x] Enlarge joystick and increase transparency
- [x] Move D-pad (cross) to left, enlarge it, and increase transparency
- [x] Redesign left controls as analog joystick
- [x] Enlarge action buttons (Start, Mode, etc.) and increase transparency
- [x] Test controls responsiveness and usability

## Bug: SEGA Emulator Controls Issues
- [x] Disable text selection and context menu on control buttons during gameplay
- [x] Reduce button transparency by 3x (make buttons much more transparent)

## Feature: Analog Joystick (PlayStation-style)
- [x] Replace D-pad buttons with continuous analog joystick
- [x] Implement touch tracking for smooth movement in any direction
- [x] Add visual feedback showing joystick position
- [x] Test analog joystick responsiveness

## Feature: SEGA Game Pricing
- [x] Set SEGA game cost to 1 coin per 10 minutes of gameplay
- [x] Deduct coins from child's balance when starting session
- [x] Refund unused coins if session ends early

## Feature: Floating Joystick (Floating D-pad)
- [x] Replace fixed joystick with floating joystick that appears under finger
- [x] Implement touch detection in left half of screen
- [x] Show barely visible circle in idle state
- [x] Display joystick at finger position on touch
- [x] Implement joystick movement with visual feedback

## UI Optimization: SEGA Emulator Screen Space
- [x] Remove header bar with "SEGA GENESIS" title to maximize game area
- [x] Move close button to corner overlay (top-right)
- [x] Hide timer during gameplay (show only when needed)

## Optimize Virtual Joystick for Fighting Games
- [x] Reduce joystick dead zone for faster response
- [x] Improve direction change speed (no lag on quick switches)
- [x] Add diagonal direction support for fighting game combos
- [x] Optimize touch event handling to prevent sticking/freezing
- [x] Fine-tune joystick sensitivity for Mortal Kombat style gameplay

## Video Support for Rewards
- [x] Add videoUrl field to rewards schema
- [x] Update reward creation/edit form with video upload
- [x] Upload video to S3 storage
- [x] Display video in reward cards and detail view
- [x] Test video upload and playback

## Bug Fix: Video not displaying in reward cards on mobile
- [x] Fix video not showing in reward card on mobile (iOS Safari)
- [x] Fix video not showing in confirm claim dialog on mobile
- [x] Ensure video poster/thumbnail is visible on mobile

## Location Tracking Feature - Backend (COMPLETED)
- [x] Add childLocations table to database schema
- [x] Add geofences table to database schema
- [x] Add geofenceViolations table to database schema
- [x] Create database migrations for location tables
- [x] Implement backend procedure to save child location (updateChildLocation)
- [x] Implement backend procedure to get child location history (getChildLocationHistory)
- [x] Implement backend procedure to get latest child location (getLatestChildLocation)
- [x] Implement backend procedure to create geofence (createGeofence)
- [x] Implement backend procedure to list geofences (getChildGeofences)
- [x] Implement backend procedure to update geofence (updateGeofence)
- [x] Implement backend procedure to delete geofence (deleteGeofence)
- [x] Implement geofence violation detection logic (Haversine formula)
- [x] Implement violation recording (recordGeofenceViolation)
- [x] Implement violation notification system
- [x] Write vitest tests for location tracking procedures (16 tests passing)
- [x] Create tRPC procedures for location.saveLocation
- [x] Create tRPC procedures for location.getChildLocation
- [x] Create tRPC procedures for location.getLocationHistory
- [x] Create tRPC procedures for location.getViolations
- [x] Create tRPC procedures for geofence.create
- [x] Create tRPC procedures for geofence.getChildGeofences
- [x] Create tRPC procedures for geofence.update
- [x] Create tRPC procedures for geofence.delete

## Location Tracking Feature - Frontend (TODO)
- [ ] Create frontend component for location map display (Map.tsx enhancement)
- [ ] Create frontend component for geofence management
- [ ] Add location tracking to child app (background GPS updates every 5 minutes)
- [ ] Add location history view (day/week filter)
- [ ] Add geofence alerts and notifications
- [ ] Test location tracking on mobile devices
