# Fit Gym — Assignment 1: Responsive React Website

A frontend-only version of Fit Gym for the Full Stack Development course. It keeps the original four pages (Home, About, Services, Contact) and adds responsiveness and JavaScript interactivity.

## Requirements demonstrated
- HTML5 semantic elements and React JSX for four navigable pages.
- CSS3 Flexbox for header, navigation and hero layout; CSS Grid for service cards.
- Media queries for mobile layouts and a collapsible navigation menu.
- React state for the Join Now form, service filters and contact-form feedback.
- Client-side validation for name, email, message and optional phone.
- Hash-based routing for GitHub Pages refreshes and bookmarks.

The forms are **frontend demonstrations**. No details are sent or stored. Node/Express, MongoDB and authentication belong to later assignments. The original main branch is unchanged.

## Run locally
```bash
npm ci
npm start
```

## Test
```bash
npm test -- --watchAll=false
npm run build
```

## Publish
The build targets the Assignment 1 subfolder on GitHub Pages. If the repository is configured to deploy from the root of the gh-pages branch, run:
```bash
npm run deploy
```
The deploy command adds files to the separate assignment-1 subfolder so other published files are preserved.

Website: https://shubhamraykar100-bot.github.io/fit-gym/assignment-1/

## Classroom submission
Submit the assignment-1 branch URL, the GitHub Pages link after it opens successfully, and screenshots:
- Home, About, Services and Contact pages.
- Mobile-sized page with the hamburger menu open.
- Services filtered to one category.
- Contact form with validation errors and a valid-input confirmation.

## Source files
- `src/pages/`: four pages
- `src/components/Header.js`: responsive navigation
- `src/style.css`: Flexbox, Grid and responsive layout
- `src/validation.js`: client-side validation rules

## Push the isolated source version to the existing GitHub repository

If this folder was downloaded as a ZIP, extract it into a new folder (do not overwrite the original Fit Gym project). Open PowerShell in the extracted folder that contains package.json and run:
```powershell
git init -b assignment-1
git add .
git commit -m "Assignment 1 - Responsive React frontend"
git remote add origin https://github.com/shubhamraykar100-bot/fit-gym.git
git push -u origin assignment-1
npm ci
npm run deploy
```
This publishes a new source branch and then deploys the static build to the assignment-1 subfolder on the existing gh-pages branch. No changes are pushed to main. If a branch with that name already exists, stop and inspect it before proceeding; do not force-push.

In GitHub Settings > Pages, confirm the publishing source is gh-pages / (root). Wait for the site build and open the website URL above. Submit the link only after it opens.

## Verification
The production build compiled successfully and six automated validation/component tests passed before packaging. The GitHub write was not completed from this environment, so the website link requires deployment by the repository owner.
