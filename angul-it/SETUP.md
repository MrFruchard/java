# Angul-It - Setup and Running Instructions

## Prerequisites

Before running this application, ensure you have:

1. **Node.js 18+ and npm**
   - Download from: https://nodejs.org/
   - Verify: `node -v` and `npm -v`

2. **Angular CLI (optional but recommended)**
   ```bash
   npm install -g @angular/cli@17
   ```

## Installation

### 1. Navigate to Project Directory

```bash
cd /Users/somaze/IdeaProjects/java/angul-it
```

### 2. Install Dependencies

```bash
npm install
```

This will install:
- Angular 17
- RxJS
- TypeScript
- All development dependencies

## Running the Application

### Development Server

```bash
npm start
```

Or using Angular CLI:
```bash
ng serve
```

The application will be available at: **http://localhost:4200**

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## Application Features

### 1. Home Page (`/`)
- Start a new captcha challenge
- Continue an existing challenge (if saved)

### 2. Captcha Challenges (`/captcha`)
- **Image Selection**: Select all images matching the instruction
- **Math Problems**: Solve arithmetic challenges
- **Text Input**: Type the displayed text correctly

### 3. Results Page (`/result`)
- View your performance
- See detailed results for each challenge
- Start a new challenge

## State Management

The application uses **LocalStorage** to save progress:
- Progress is automatically saved after each answer
- Refreshing the page won't lose your progress
- Data is stored in browser's localStorage under key: `angul-it-progress`

## Navigation

### Protected Routes

The `/result` page is **protected** by a Route Guard:
- ✅ Accessible only after completing all challenges
- ❌ Direct access attempts redirect to `/captcha`

### Back Navigation

- Use the "Previous" button to go back to earlier challenges
- Your previous answers are preserved

## Testing the Application

### Test Flow:

1. **Start Challenge**
   ```
   Home Page → Click "Start New Challenge"
   ```

2. **Complete Challenges**
   - Image Selection: Click on correct images
   - Math Problem: Enter the answer
   - Text Input: Type the exact text

3. **View Results**
   - After completing all challenges, you're redirected to results
   - See your score and performance

4. **Test State Persistence**
   - Start a challenge
   - Complete 1-2 challenges
   - Refresh the page (F5)
   - ✅ Progress should be maintained

5. **Test Route Protection**
   - Try accessing `/result` directly (before completing challenges)
   - ✅ Should redirect to `/captcha`

## Project Structure

```
angul-it/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── home/          # Home page component
│   │   │   ├── captcha/       # Captcha challenge component
│   │   │   └── result/        # Results display component
│   │   ├── services/
│   │   │   ├── state.service.ts     # State management
│   │   │   └── captcha.service.ts   # Challenge logic
│   │   ├── guards/
│   │   │   └── result.guard.ts      # Route protection
│   │   └── models/
│   │       ├── challenge.model.ts   # Challenge types
│   │       └── progress.model.ts    # Progress tracking
│   ├── main.ts
│   └── index.html
├── package.json
├── angular.json
└── tsconfig.json
```

## Key Features Implemented

### ✅ Functional Requirements
- Multiple challenge types (images, math, text)
- Form validation (can't proceed without answering)
- State management with localStorage
- Navigation between stages (forward and backward)
- Results page with statistics

### ✅ Technical Requirements
- Angular 17+ with standalone components
- TypeScript with strict typing
- Route guards for protection
- Reactive state management with BehaviorSubject
- Responsive design (mobile + desktop)

## Common Issues

### Port Already in Use

If port 4200 is taken:
```bash
ng serve --port 4300
```

### Node Modules Issues

If you encounter dependency issues:
```bash
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

Make sure you're using:
- Node 18+
- TypeScript 5.2+
```bash
npm install -D typescript@~5.2.0
```

## Browser Support

- Chrome 90+
- Firefox 90+
- Safari 14+
- Edge 90+

## Development Commands

```bash
# Start development server
npm start

# Run tests
npm test

# Build for production
npm run build

# Lint code
npm run lint

# Generate component
ng generate component components/my-component

# Generate service
ng generate service services/my-service
```

## Troubleshooting

### localStorage Not Working

Check browser settings:
- Make sure cookies/storage is enabled
- Try in incognito mode
- Check browser console for errors

### Challenges Not Loading

Check console for errors and verify:
- CaptchaService is properly injected
- Challenge data is initialized correctly

## Support

For issues or questions, refer to:
- COURSE.md for detailed Angular concepts
- README.md for project requirements
- [Angular Documentation](https://angular.io/docs)

---

Enjoy building with Angular! 🚀
