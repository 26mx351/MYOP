# MYOP: Make Your Own Plushie (frontend)

## Run
1. Open this folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.
(Internet is needed for Three.js and the font. Designs are saved in the browser's local storage.)

## Structure
```
index.html              start page
login.html              login / sign up (choose Customer or Admin)
customer/
  customization.html    image upload or start from scratch
  studio.html           full-screen 3D studio (hierarchy, options, undo/redo)
  validate.html         design validation report
  dashboard.html        my plushies
  share.html            share page
admin/
  admin.html            review queue and decisions
css/  base.css (shared), home.css, customer.css, studio.css, admin.css
js/   common.js (shared), auth.js, customization.js, studio.js,
      validate.js, dashboard.js, share.js, admin.js
```
Shared code lives in `css/base.css` and `js/common.js`. Each page has its own CSS/JS file, so teammates can work on separate parts.

## Access rules
- First load shows only the start page (no menu, just the Login button).
- Customer: menu is Home, Create, My plushies. Admin: only the Admin page.
- Pages check the logged-in role (`guard()` in `js/common.js`) and redirect if the role does not match.
