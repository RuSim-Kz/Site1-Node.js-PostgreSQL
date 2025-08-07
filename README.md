# Travel Agency Website

A modern travel agency website built with Node.js, Express, and PostgreSQL, featuring tour booking functionality.

## Features

- Modern, responsive design
- Tour listing and details
- Booking system
- PostgreSQL database integration
- RESTful API

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd travel-agency
```

2. Install dependencies:
```bash
npm install
```

3. Set up PostgreSQL:
- Create a new database named 'travel_agency'
- Update the database configuration in `config/database.js` with your PostgreSQL credentials

4. Create a `.env` file in the root directory with the following variables:
```
PORT=3000
DB_NAME=travel_agency
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

## Running the Application

1. Start the server:
```bash
npm start
```

2. For development with auto-reload:
```bash
npm run dev
```

3. Access the website at `http://localhost:3000`

## Project Structure

```
travel-agency/
├── config/
│   └── database.js
├── models/
│   ├── Tour.js
│   ├── Booking.js
│   └── index.js
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   └── main.js
│   └── index.html
├── routes/
│   └── api.js
├── server.js
├── package.json
└── README.md
```

## API Endpoints

- GET `/api/tours` - Get all tours
- GET `/api/tours/:id` - Get tour by ID
- POST `/api/bookings` - Create a new booking
- GET `/api/bookings` - Get all bookings

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request 