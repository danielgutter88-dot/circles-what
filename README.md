# Pizza Fire Kitchen

A full-featured React single-page application for a pizza restaurant with Firebase authentication, Firestore database, a loyalty points system, and kitchen printer integration via PrintNode cloud printing.

## Features

### Public Pages
- **Home** — Hero section, featured pizzas, rewards CTA
- **Menu** — Browsable pizza catalog with category filtering (Classic, Specialty, Build Your Own)
- **About** — Restaurant story, values, location, and hours

### User Authentication
- Email/password registration and login
- Google OAuth sign-in
- Password reset via email
- Protected routes for authenticated users

### Pizza Ordering System
- Pizza customization: size (S/M/L), crust type, extra toppings
- Shopping cart with quantity management (persisted to localStorage)
- Full checkout flow with pickup/delivery options
- Real-time order status tracking with progress bar
- Order history with status badges

### Loyalty Points System
- Earn 1 point per dollar spent
- 50 bonus points on first order
- Redeem 100 points = $10 off
- Points slider at checkout for discount application
- Full points history on profile page
- Admin manual adjustment with reason logging
- Negative balance prevention with server-side validation

### Kitchen Printer Integration (PrintNode)
- Cloud-based printing via PrintNode REST API
- Automatic printing when new orders are created (Firestore trigger)
- Formatted thermal receipt output (42-char width for 80mm paper)
- RUSH order indicators prominently displayed
- 3 retry attempts with exponential backoff
- Fallback email notification if all print attempts fail
- Admin panel for configuration, testing, and print job history
- Reprint capability from admin orders view

### Admin Dashboard
- Today's orders count and revenue
- Pending order count and total customers
- Order management with status updates (received → preparing → ready → delivery → completed)
- Menu item CRUD (add, edit, delete, toggle availability)
- Customer loyalty points viewer with manual adjustment
- Printer configuration, test printing, and job history

## Tech Stack

- **Frontend:** React 18, React Router v6, Tailwind CSS
- **Backend:** Firebase (Auth, Firestore, Cloud Functions, Storage, Hosting)
- **Printing:** PrintNode Cloud Printing API
- **Build:** Vite

## Project Structure

```
├── src/
│   ├── main.jsx              # App entry point
│   ├── App.jsx               # Router and layout
│   ├── firebase.js           # Firebase initialization
│   ├── index.css             # Tailwind + custom styles
│   ├── contexts/
│   │   ├── AuthContext.jsx    # Auth state, login/signup/logout
│   │   ├── CartContext.jsx    # Shopping cart state
│   │   └── LoyaltyContext.jsx # Points balance, earn/redeem
│   ├── components/
│   │   ├── Navbar.jsx         # Top navigation
│   │   ├── Footer.jsx         # Site footer
│   │   ├── CartDrawer.jsx     # Slide-out cart panel
│   │   ├── PizzaCard.jsx      # Pizza display + customization modal
│   │   ├── OrderStatusBadge.jsx
│   │   └── ProtectedRoute.jsx # Auth & admin route guards
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Menu.jsx
│   │   ├── About.jsx
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── ForgotPassword.jsx
│   │   ├── Profile.jsx
│   │   ├── Checkout.jsx
│   │   ├── OrderHistory.jsx
│   │   ├── OrderTracking.jsx
│   │   └── admin/
│   │       ├── Dashboard.jsx
│   │       ├── ManageMenu.jsx
│   │       ├── Orders.jsx
│   │       ├── LoyaltyAdmin.jsx
│   │       └── PrinterConfig.jsx
│   └── utils/
│       ├── printNode.js       # PrintNode API client
│       └── formatReceipt.js   # Thermal receipt formatter
├── functions/
│   ├── index.js               # Cloud Functions (print trigger, webhooks, points)
│   └── package.json
├── firestore.rules            # Security rules
├── firebase.json              # Firebase project config
├── seed-data.js               # Database seeder script
├── .env.example               # Required environment variables
└── package.json
```

## Setup Instructions

### 1. Prerequisites

- Node.js 18+
- Firebase CLI: `npm install -g firebase-tools`
- A Firebase project (create at [console.firebase.google.com](https://console.firebase.google.com))

### 2. Clone and Install

```bash
git clone <repo-url>
cd pizza-fire-kitchen
npm install
cd functions && npm install && cd ..
```

### 3. Firebase Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** providers:
   - Email/Password
   - Google
3. Create a **Firestore Database** (start in test mode, then apply rules)
4. Enable **Firebase Storage** (for pizza images)
5. Copy your Firebase config from Project Settings > General > Your apps > Web app

### 4. Environment Variables

```bash
cp .env.example .env
```

Fill in your Firebase config values in `.env`.

### 5. Seed the Database

```bash
# Download service account key from Firebase Console
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"
node seed-data.js
```

### 6. Deploy Firestore Rules

```bash
firebase login
firebase use --add  # Select your project
firebase deploy --only firestore:rules
```

### 7. Deploy Cloud Functions

```bash
firebase deploy --only functions
```

### 8. Run Development Server

```bash
npm run dev
```

### 9. Set Up Admin User

After creating an account, manually set the user's role to `admin` in Firestore:

1. Go to Firebase Console > Firestore
2. Find the user document in the `users` collection
3. Change the `role` field from `"customer"` to `"admin"`

## PrintNode Setup Guide

### Account Setup

1. Create a free account at [printnode.com](https://www.printnode.com) (100 prints/month free tier)
2. Generate an API key at [app.printnode.com/account/apikeys](https://app.printnode.com/account/apikeys)

### Client Software Installation

1. Download the PrintNode client for your OS from [printnode.com/download](https://www.printnode.com/en/download)
2. Install and sign in with your PrintNode account credentials
3. The client runs in the background and bridges your local printer to the PrintNode cloud

### Printer Configuration

1. Connect your thermal receipt printer to the restaurant computer via USB
2. Install the printer manufacturer's drivers
3. Verify the printer shows up in your OS printer list
4. Open the PrintNode client — it should detect the printer automatically
5. In Pizza Fire Kitchen admin panel (`/admin/printer`):
   - Enter your PrintNode API key
   - Click "Refresh" to load available printers
   - Select the kitchen printer
   - Click "Test Print" to verify
   - Enable automatic printing

### Recommended Printers

Any ESC/POS compatible 80mm thermal receipt printer works. Popular options:

| Printer | Interface | Price Range |
|---------|-----------|-------------|
| Epson TM-T88VI | USB/Ethernet/WiFi | $350-450 |
| Star TSP143IIIU | USB | $200-300 |
| MUNBYN ITPP047 | USB | $80-120 |
| Rongta RP326 | USB/WiFi | $60-100 |

### Testing the Printer Integration

1. Configure the printer in admin panel (`/admin/printer`)
2. Click "Test Print" — a test receipt should print
3. Place a test order through the app
4. The order receipt should auto-print to the kitchen

### Troubleshooting

| Issue | Solution |
|-------|----------|
| No printers found | Ensure PrintNode client is running and signed in |
| Test print doesn't arrive | Check printer is online in PrintNode dashboard |
| "Invalid API key" error | Regenerate API key at PrintNode dashboard |
| Print jobs show "failed" | Check printer has paper and is powered on |
| Orders not auto-printing | Verify "Enable automatic printing" is checked |
| Receipt formatting issues | Printer may not support raw text mode — try different content type |

## Firestore Collections

| Collection | Purpose |
|------------|---------|
| `users` | User profiles with loyalty points balances |
| `pizzas` | Menu items with prices and availability |
| `orders` | Customer orders with items, status, and totals |
| `pointsHistory` | Point earn/redeem transaction log |
| `printerConfig` | PrintNode API key and printer selection |
| `printJobs` | Print job tracking with status and error logs |

## Security Best Practices

- PrintNode API key is stored in Firestore (admin-only read access), not in client code
- Firestore security rules prevent users from modifying other users' data or points
- Points redemption validates balance server-side before deducting
- Admin role is stored in Firestore and checked on both client and via security rules
- Cloud Functions handle sensitive operations (printing, points calculation)
- Environment variables used for SMTP credentials (never committed to repo)

## Architecture

```
Customer places order → Firestore (orders collection)
                              ↓
              Cloud Function trigger (onOrderCreated)
                              ↓
                     PrintNode REST API
                              ↓
                    Kitchen thermal printer
                              ↓
              PrintNode webhook → update job status

If print fails (3 retries) → fallback email to admin
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `node seed-data.js` | Seed menu data to Firestore |

## License

MIT
