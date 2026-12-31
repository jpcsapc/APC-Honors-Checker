# APC Honors Checker

A Next.js application that helps Asia Pacific College students compute their grades and check if they qualify for honors. Everything is calculated in the browser, and grades stay on the student's device.

## Features

- **College Grades Calculator** (`/honors`): term, yearly and cumulative GPA, the yearly Honors List, and graduation honors
- **SHS Grades Calculator** (`/honors-shs`): general average and Academic Excellence Awards
- **Honor Goal Calculator** (`/honors-goal`): the grades needed in the remaining years to reach a goal
- **Grade Converter** (`/grade-converter`): APC grades, percentages and other schools' grades
- **JSON Import**: loads grades saved from the RAMS grades viewer (the FAQ page explains how)
- **Lite Mode**: a quick estimate from term averages instead of every subject
- **FAQs** (`/faqs`): grading and honors rules, with handbook pages
- **Feedback** (`/feedback`): turns reports and suggestions into GitHub Issues
- Light and dark mode, on desktop and mobile

## Getting Started

### Prerequisites

- Node.js 22.12 or newer
- npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/jpcsapc/APC-Honors-Checker.git
cd APC-Honors-Checker
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables. Only the feedback form needs these, so you can skip this step for the calculators:
```bash
cp .env.example .env.local
```

Edit `.env.local` and add your configuration:
```env
# GitHub API (for feedback system)
GITHUB_TOKEN=your_github_token_here
GITHUB_OWNER=jpcsapc
GITHUB_REPO=APC-Honors-Checker
```

See [FEEDBACK_DOCUMENTATION.md](./FEEDBACK_DOCUMENTATION.md) for how to create the token.

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

### Checks

```bash
npm run lint
npx tsc --noEmit
npm test
```

GitHub runs these and a build on every pull request.

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                      # Pages, one folder per route
│   ├── api/
│   │   ├── changelog/        # Serves the "What's new" entries
│   │   └── feedback/         # Creates GitHub Issues from feedback
│   ├── honors/               # College calculator
│   ├── honors-shs/           # Senior high school calculator
│   ├── honors-goal/          # Goal calculator
│   ├── grade-converter/
│   ├── faqs/
│   ├── feedback/
│   ├── fonts/                # Self-hosted fonts
│   ├── layout.tsx
│   ├── page.tsx              # Home page
│   └── globals.css
├── components/               # Shared components, with shadcn/ui in ui/
└── lib/                      # Calculations and rules, with tests beside them
    ├── grades.ts             # Handbook rules for college grades
    ├── college-honors.ts     # Honors List and graduation honors
    ├── shs-honors.ts         # SHS averages and awards
    ├── goal.ts               # Goal calculator
    ├── grade-converter.ts    # Conversion table
    ├── import-grades.ts      # RAMS JSON import
    ├── feedback.ts           # Feedback validation and waiting time
    ├── changelog.ts          # "What's new" popup logic
    └── update-logs.json      # "What's new" entries
```

## Documentation

- [Feedback System](./FEEDBACK_DOCUMENTATION.md): setup, API and troubleshooting
- The grading rules follow the 2024 APC Student Handbook. Page numbers are noted in `src/lib`

## Technologies Used

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Theme**: [next-themes](https://github.com/pacocoursey/next-themes)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Tests**: [Vitest](https://vitest.dev/)

## Key Features Explained

### College Grades Calculator
- GPA is honor points divided by units, computed to four decimals and rounded to two
- R and NATSER subjects are not part of the GPA. R grades still count toward the limits below
- Yearly Honors List: GPA of 3.0 or higher, at least 36 units, and at most 2 R grades
- Graduation honors: CGPA of 3.0 or higher, no 0.0, at most 6 R grades, and 70% of courses taken at APC
- Accepted grades are 4.0, 3.5, 3.0, 2.5, 2.0, 1.5, 1.0, 0.0, R and NG. Arrow keys move between cells

### SHS Grades Calculator
- Awards need a general average of 88 or higher, with no subject below 85
- Strict Grades Mode averages all subjects directly and counts PE as one subject

### Feedback System
- Structured feedback collection (Bug/Feature/General)
- Automatic GitHub issue creation
- Auto-captured user context (browser, OS, screen resolution)
- Real-time form validation
- Success confirmation with issue number
- Users wait 3 minutes after an accepted submission. Rejected or failed ones don't start the wait
- To block abuse, add a rate limit rule in the Vercel project's **Firewall**: request path equals `/api/feedback`, 20 requests per 10 minutes, counted by IP address

### "What's New" Popup
- Announcements are stored in `src/lib/update-logs.json`, and the popup shows exactly what is in that file
- To announce something, add an entry at the end of the file and deploy:
    - `id: number` (one higher than the last entry)
    - `title: string`
    - `description: string`
    - `created_at: string` (for example, `2026-06-03T00:00:00Z`)
    - `is_visible: boolean` (set to `false` to hide an entry)
- New visitors see the 3 latest visible entries. Returning visitors only see entries they haven't dismissed

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [GitHub REST API](https://docs.github.com/en/rest)

## Contributing

Contributions are welcome! Please use the feedback system in the app to report bugs or suggest features.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add environment variables in project settings:
   - `GITHUB_TOKEN` (mark as secret)
   - `GITHUB_OWNER`
   - `GITHUB_REPO`
4. Deploy

### Other Platforms

The application can be deployed to any platform that supports Next.js:
- Netlify
- AWS Amplify
- Digital Ocean App Platform
- Self-hosted with Docker

Ensure environment variables are configured in your deployment platform.

## License

This project is developed by Junior Philippine Computer Society - Asia Pacific College.

## Credits

Created by the Developers of JPCS - APC:
- Edwin Gumba Jr. (SS221)
- Marwin John Gonzales (IT241)

---

**Note**: This application is for educational purposes and should be used alongside official academic records.
