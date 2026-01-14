# Aakaran - Premium 3D Printed Anime Collectibles

An e-commerce platform for selling premium 3D printed anime figures and collectibles.

## Features

- 🛍️ Product catalog with categories and search
- 🛒 Shopping cart and wishlist
- 👤 User authentication and profiles
- 📦 Order management
- 💳 Payment integration (Esewa)
- 📧 Email notifications
- 🎨 Admin dashboard
- 📱 Responsive design

## Tech Stack

### Frontend
- React 19
- Vite
- React Router
- Tailwind CSS
- Framer Motion
- React Hot Toast

### Backend
- Node.js
- Express
- MongoDB (Mongoose)
- JWT Authentication
- Nodemailer

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd animewebsite
```

2. Install frontend dependencies
```bash
npm install
```

3. Install backend dependencies
```bash
cd server
npm install
cd ..
```

4. Set up environment variables

Create a `.env` file in the root directory:
```env
VITE_API_BASE_URL=http://localhost:5000
```

Create a `.env` file in the `server` directory:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/animewebsite
JWT_SECRET=your-secret-key
CLIENT_ORIGIN=http://localhost:5173
ESEWA_MERCHANT_CODE=EPAYTEST
ESEWA_BASE_URL=https://uat.esewa.com.np
ESEWA_SUCCESS_URL=http://localhost:5173/esewa/success
ESEWA_FAILURE_URL=http://localhost:5173/esewa/failure
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=Aakaran <no-reply@aakaran.com>
BRAND_NAME=Aakaran
```

### Development

1. Start the backend server
```bash
cd server
npm run dev
```

2. Start the frontend (in a new terminal)
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

## Building for Production

### Frontend

```bash
npm run build
```

The built files will be in the `dist` directory. You can preview the build with:
```bash
npm run preview
```

### Backend

```bash
cd server
npm start
```

Make sure to set `NODE_ENV=production` in your production environment variables.

## Deployment

### Frontend Deployment

1. Build the frontend:
```bash
npm run build
```

2. Deploy the `dist` folder to your hosting service (Vercel, Netlify, etc.)

3. Set the `VITE_API_BASE_URL` environment variable to your backend URL

### Backend Deployment

1. Set up your production environment variables (see `.env.example` in server directory)

2. Deploy to your hosting service (Heroku, Railway, DigitalOcean, etc.)

3. Make sure MongoDB is accessible from your server

4. Update `CLIENT_ORIGIN` to your frontend domain

### Important Notes

- **Security**: Change `JWT_SECRET` to a strong random string in production
- **Database**: Use MongoDB Atlas or a secure database service for production
- **CORS**: Update `CLIENT_ORIGIN` to match your frontend domain
- **Payment**: Update Esewa credentials for production (currently using test credentials)
- **Email**: Configure SMTP settings for email notifications

## Project Structure

```
animewebsite/
├── src/                 # Frontend source code
│   ├── components/     # React components
│   ├── pages/          # Page components
│   ├── context/        # React contexts
│   ├── services/       # API services
│   └── utils/          # Utility functions
├── server/             # Backend source code
│   ├── src/
│   │   ├── config/     # Configuration files
│   │   ├── controllers/# Route controllers
│   │   ├── middleware/ # Express middleware
│   │   ├── models/     # Mongoose models
│   │   ├── routes/     # API routes
│   │   └── utils/      # Utility functions
└── public/             # Static assets
```

## License

This project is private and proprietary.
